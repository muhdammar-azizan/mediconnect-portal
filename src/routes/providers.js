const router = require('express').Router();
const providers = require('../services/providers');
const { text, email, id: toId } = require('../utils/validate');
const { friendlyError, flash } = require('../utils/forms');
const { notFound } = require('../middleware/errors');

// Only providers of the same clinic can be found
router.param('id', async (req, res, next, value) => {
  const id = toId(value);
  req.provider = id ? await providers.findForClinic(id, req.user.clinic_id) : null;
  if (!req.provider) return notFound(req, res);
  next();
});

const readProvider = (body) => ({
  fullName: text(body, 'fullName', { label: 'Full name', max: 120 }),
  specialty: text(body, 'specialty', { label: 'Specialty', max: 100 }),
  phone: text(body, 'phone', { label: 'Phone', max: 20 }),
});

const renderForm = (res, current, values, error = null) =>
  res.status(error ? 400 : 200).render('providers/form', {
    title: current ? 'Edit provider' : 'Add provider',
    current,
    values,
    error,
  });

const DUPLICATE = { duplicate: 'A provider with this email already exists.' };

router.get('/', async (req, res) => {
  res.render('providers/list', { title: 'Providers', items: await providers.listForClinic(req.user.clinic_id) });
});

router.get('/new', (req, res) => renderForm(res, null, {}));

router.post('/', async (req, res) => {
  try {
    await providers.create(req.user.clinic_id, { ...readProvider(req.body), email: email(req.body, 'email') });
    flash(req, 'success', 'Provider record created.');
    res.redirect('/providers');
  } catch (error) {
    renderForm(res, null, req.body, friendlyError(error, DUPLICATE));
  }
});

router.get('/:id/edit', (req, res) => {
  const p = req.provider;
  renderForm(res, p, { fullName: p.full_name, email: p.email, phone: p.phone, specialty: p.specialty });
});

router.post('/:id', async (req, res) => {
  try {
    const newEmail = req.body.email ? email(req.body, 'email') : '';
    await providers.update(req.provider.id, { ...readProvider(req.body), email: newEmail });
    flash(req, 'success', 'Provider record updated.');
    res.redirect('/providers');
  } catch (error) {
    renderForm(res, req.provider, req.body, friendlyError(error, DUPLICATE));
  }
});

router.post('/:id/delete', async (req, res) => {
  if (req.provider.id === req.user.id) {
    flash(req, 'error', 'You cannot delete your own record.');
  } else {
    try {
      await providers.remove(req.provider.id);
      flash(req, 'success', 'Provider record deleted from the database.');
    } catch (error) {
      flash(req, 'error', friendlyError(error, {
        inUse: 'This provider still has appointments. Delete those appointments first.',
      }));
    }
  }
  res.redirect('/providers');
});

module.exports = router;
