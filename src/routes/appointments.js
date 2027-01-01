const router = require('express').Router();
const appointments = require('../services/appointments');
const patients = require('../services/patients');
const providers = require('../services/providers');
const slots = require('../services/slots');
const notes = require('../services/notes');
const analysis = require('../services/analysis');
const { requireRole } = require('../middleware/auth');
const { SLOT_TIMES, nowLocal, today } = require('../utils/time');
const { ValidationError, text, date, isDate, id: toId } = require('../utils/validate');
const { friendlyError, flash } = require('../utils/forms');
const { notFound } = require('../middleware/errors');

const STATUSES = ['PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED'];
const SLOT_TAKEN = { duplicate: 'That time slot has just been booked. Choose another one.' };

const isProvider = (req) => req.user.role === 'PROVIDER';

const patientCanChange = (item) => ['PENDING', 'CONFIRMED'].includes(item.status) && item.start_time > nowLocal();

// Every route with an id only finds appointments owned by the signed-in user
router.param('id', async (req, res, next, value) => {
  const id = toId(value);
  req.appointment = id ? await appointments.findFor(req.user.role, req.user.id, id) : null;
  if (!req.appointment) return notFound(req, res);
  next();
});

async function renderForm(req, res, values, error = null) {
  const current = req.appointment || null;
  const doctorId = isProvider(req) ? req.user.id : toId(current?.provider_id || values.providerId);
  const day = isDate(values.date || '') ? values.date : current?.start_time.slice(0, 10) || '';
  const daySlots = doctorId && day ? await slots.listDay(doctorId, day, current?.id) : [];
  const currentTime = current && current.start_time.startsWith(day) ? current.start_time.slice(11) : '';

  res.status(error ? 400 : 200).render('appointments/form', {
    title: current ? 'Edit appointment' : 'Book appointment',
    current,
    values: { ...values, providerId: doctorId, date: day },
    times: daySlots.filter((slot) => slot.state === 'open' || slot.time === currentTime).map((slot) => slot.time),
    currentTime,
    patients: isProvider(req) && !current ? await patients.listForClinic(req.user.clinic_id) : [],
    doctors: !isProvider(req) && !current ? await providers.search() : [],
    statuses: STATUSES,
    today: today(),
    error,
  });
}

// Validates the form and checks that the chosen slot is still free
async function readForm(req, providerId) {
  const current = req.appointment;
  const day = date(req.body, 'date', 'Date');
  const time = text(req.body, 'time', { label: 'Time' });
  const startTime = `${day}T${time}`;

  if (startTime !== current?.start_time) {
    if (!SLOT_TIMES.includes(time)) throw new ValidationError('Choose a valid time slot.');
    const slot = (await slots.listDay(providerId, day, current?.id)).find((item) => item.time === time);
    if (slot.state !== 'open') throw new ValidationError('That time slot is not available.');
  }
  return {
    startTime,
    reason: text(req.body, 'reason', { label: 'Reason', max: 300 }),
    symptoms: text(req.body, 'symptoms', { label: 'Symptoms', max: 1000, required: false }),
  };
}

router.get('/', async (req, res) => {
  const search = String(req.query.q || '').slice(0, 100);
  const all = await appointments.listFor(req.user.role, req.user.id);
  const items = all.filter((item) =>
    `${item.patient_name} ${item.provider_name} ${item.reason} ${item.status}`.toLowerCase().includes(search.toLowerCase())
  );
  res.render('appointments/list', { title: 'Appointments', search, items });
});

router.get('/new', (req, res) => renderForm(req, res, req.query));

router.post('/', async (req, res) => {
  try {
    const providerId = isProvider(req) ? req.user.id : toId(req.body.providerId);
    if (!providerId) throw new ValidationError('Choose a doctor.');

    let patientId = req.user.id;
    if (isProvider(req)) {
      patientId = toId(req.body.patientId);
      const patient = patientId && (await patients.findForClinic(patientId, req.user.clinic_id));
      if (!patient) throw new ValidationError('Choose a patient.');
    }

    const data = await readForm(req, providerId);
    const newId = await appointments.create({
      ...data,
      patientId,
      providerId,
      status: isProvider(req) ? 'CONFIRMED' : 'PENDING',
    });
    analysis.start(newId, data.symptoms);
    flash(req, 'success', 'Appointment created.');
    res.redirect(`/appointments/${newId}`);
  } catch (error) {
    await renderForm(req, res, req.body, friendlyError(error, SLOT_TAKEN));
  }
});

router.get('/:id', async (req, res) => {
  const item = req.appointment;
  res.render('appointments/detail', {
    title: 'Appointment details',
    item,
    note: await notes.findByAppointment(item.id),
    // The analysis is a tool for the provider only
    analysis: isProvider(req) ? await analysis.findByAppointment(item.id) : null,
    canChange: isProvider(req) || patientCanChange(item),
  });
});

router.get('/:id/edit', (req, res) => {
  const item = req.appointment;
  if (!isProvider(req) && !patientCanChange(item)) return res.redirect(`/appointments/${item.id}`);
  return renderForm(req, res, { ...item, date: req.query.date });
});

router.post('/:id', async (req, res) => {
  const item = req.appointment;
  if (!isProvider(req) && !patientCanChange(item)) return res.redirect(`/appointments/${item.id}`);
  try {
    const data = await readForm(req, item.provider_id);
    let status = item.status;
    if (isProvider(req)) {
      if (!STATUSES.includes(req.body.status)) throw new ValidationError('Choose a valid status.');
      status = req.body.status;
    } else if (data.startTime !== item.start_time) {
      // A rescheduled appointment needs to be confirmed again
      status = 'PENDING';
    }
    await appointments.update(item.id, { ...data, status });
    if (data.symptoms !== (item.symptoms || '')) analysis.start(item.id, data.symptoms);
    flash(req, 'success', 'Appointment updated.');
    res.redirect(`/appointments/${item.id}`);
  } catch (error) {
    await renderForm(req, res, req.body, friendlyError(error, SLOT_TAKEN));
  }
});

router.post('/:id/cancel', async (req, res) => {
  const item = req.appointment;
  if (isProvider(req) || patientCanChange(item)) {
    await appointments.cancel(item.id);
    flash(req, 'success', 'Appointment cancelled.');
  }
  res.redirect(`/appointments/${item.id}`);
});

router.post('/:id/delete', requireRole('PROVIDER'), async (req, res) => {
  await appointments.remove(req.appointment.id);
  flash(req, 'success', 'Appointment deleted from the database.');
  res.redirect('/appointments');
});

router.post('/:id/notes', requireRole('PROVIDER'), async (req, res) => {
  try {
    await notes.save(req.appointment.id, {
      notes: text(req.body, 'notes', { label: 'Notes', max: 2000 }),
      prescription: text(req.body, 'prescription', { label: 'Prescription', max: 1000, required: false }),
    });
    flash(req, 'success', 'Consultation note saved.');
  } catch (error) {
    flash(req, 'error', friendlyError(error));
  }
  res.redirect(`/appointments/${req.appointment.id}`);
});

router.post('/:id/notes/delete', requireRole('PROVIDER'), async (req, res) => {
  await notes.remove(req.appointment.id);
  flash(req, 'success', 'Consultation note deleted.');
  res.redirect(`/appointments/${req.appointment.id}`);
});

module.exports = router;
