const router = require('express').Router();
const patients = require('../services/patients');
const readPatient = require('../utils/patient-form');
const { friendlyError, flash } = require('../utils/forms');
const { today } = require('../utils/time');

const renderProfile = (res, values, error = null) =>
  res.status(error ? 400 : 200).render('profile', { title: 'My profile', values, today: today(), error });

router.get('/', async (req, res) => {
  const p = await patients.findById(req.user.id);
  renderProfile(res, { fullName: p.full_name, phone: p.phone, dateOfBirth: p.date_of_birth });
});

router.post('/', async (req, res) => {
  try {
    await patients.update(req.user.id, { ...readPatient(req.body), email: '' });
    flash(req, 'success', 'Profile updated.');
    res.redirect('/profile');
  } catch (error) {
    renderProfile(res, req.body, friendlyError(error));
  }
});

module.exports = router;
