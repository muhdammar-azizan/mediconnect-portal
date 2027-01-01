const router = require('express').Router();
const providers = require('../services/providers');
const appointments = require('../services/appointments');
const patients = require('../services/patients');
const { requireAuth } = require('../middleware/auth');
const { nowLocal } = require('../utils/time');

router.get('/', (req, res) => {
  if (req.user) return res.redirect('/dashboard');
  res.render('home', { title: 'Home' });
});

router.get('/doctors', async (req, res) => {
  const search = String(req.query.q || '').slice(0, 100);
  res.render('doctors', { title: 'Find a doctor', search, doctors: await providers.search(search) });
});

router.get('/dashboard', requireAuth, async (req, res) => {
  const { role, id, clinic_id: clinicId } = req.user;
  const all = await appointments.listFor(role, id);
  const now = nowLocal();
  const active = (item) => ['PENDING', 'CONFIRMED'].includes(item.status) && item.start_time >= now;
  const groups = {
    upcoming: all.filter(active).reverse(),
    past: all.filter((item) => !active(item) && item.status !== 'CANCELLED'),
    cancelled: all.filter((item) => item.status === 'CANCELLED'),
  };
  const tab = Object.hasOwn(groups, req.query.tab) ? req.query.tab : 'upcoming';
  const stats = [
    { label: 'Upcoming appointments', value: groups.upcoming.length },
    { label: 'Pending confirmation', value: groups.upcoming.filter((item) => item.status === 'PENDING').length },
    role === 'PROVIDER'
      ? { label: 'Patients', value: (await patients.listForClinic(clinicId)).length }
      : { label: 'Completed visits', value: all.filter((item) => item.status === 'COMPLETED').length },
  ];
  res.render('dashboard', { title: 'Home', tab, items: groups[tab], stats });
});

router.get('/demo-call', requireAuth, (req, res) => {
  res.render('demo-call', { title: 'Video consultation (Demo)' });
});

module.exports = router;
