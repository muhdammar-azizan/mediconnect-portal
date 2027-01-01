const router = require('express').Router();
const patients = require('../services/patients');
const { email, id: toId } = require('../utils/validate');
const { friendlyError, flash } = require('../utils/forms');
const { notFound } = require('../middleware/errors');
const { today } = require('../utils/time');
const readPatient = require('../utils/patient-form');

router.param('id', async (req, res, next, value) => {
  const id = toId(value);
  req.patient = id ? await patients.findForClinic(id, req.user.clinic_id) : null;
  if (!req.patient) return notFound(req, res);
  next();
});

const renderForm = (res, current, values, error = null) =>
  res.status(error ? 400 : 200).render('patients/form', {
    title: current ? 'Edit patient' : 'Add patient',
    current,
    values,
    today: today(),
    error,
  });

router.get('/', async (req, res) => {
  const search = String(req.query.q || '').slice(0, 100);
  res.render('patients/list', {
    title: 'Patients',
    search,
    items: await patients.listForClinic(req.user.clinic_id, search),
  });
});

router.get('/new', (req, res) => renderForm(res, null, {}));

router.post('/', async (req, res) => {
  try {
    await patients.create(req.user.clinic_id, { ...readPatient(req.body), email: email(req.body, 'email') });
    flash(req, 'success', 'Patient record created.');
    res.redirect('/patients');
  } catch (error) {
    renderForm(res, null, req.body, friendlyError(error, { duplicate: 'A patient with this email already exists.' }));
  }
});

router.get('/:id/edit', (req, res) => {
  const p = req.patient;
  renderForm(res, p, { fullName: p.full_name, email: p.email, phone: p.phone, dateOfBirth: p.date_of_birth });
});

router.post('/:id', async (req, res) => {
  try {
    const newEmail = req.body.email ? email(req.body, 'email') : '';
    await patients.update(req.patient.id, { ...readPatient(req.body), email: newEmail });
    flash(req, 'success', 'Patient record updated.');
    res.redirect('/patients');
  } catch (error) {
    renderForm(res, req.patient, req.body, friendlyError(error, { duplicate: 'A patient with this email already exists.' }));
  }
});

router.post('/:id/delete', async (req, res) => {
  try {
    await patients.remove(req.patient.id);
    flash(req, 'success', 'Patient record deleted from the database.');
  } catch (error) {
    flash(req, 'error', friendlyError(error, {
      inUse: 'This patient still has appointments. Delete those appointments first.',
    }));
  }
  res.redirect('/patients');
});

module.exports = router;
