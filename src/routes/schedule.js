const router = require('express').Router();
const slots = require('../services/slots');
const { SLOT_TIMES, today } = require('../utils/time');
const { isDate } = require('../utils/validate');
const { friendlyError, flash } = require('../utils/forms');

router.get('/', async (req, res) => {
  const date = isDate(String(req.query.date || '')) ? req.query.date : today();
  res.render('schedule', { title: 'My schedule', date, slots: await slots.listDay(req.user.id, date) });
});

router.post('/', async (req, res) => {
  const date = String(req.body.date || '');
  const { time, action } = req.body;
  if (!isDate(date) || !SLOT_TIMES.includes(time)) return res.redirect('/schedule');
  try {
    if (action === 'close') await slots.close(req.user.id, `${date}T${time}`);
    else await slots.open(req.user.id, `${date}T${time}`);
  } catch (error) {
    flash(req, 'error', friendlyError(error, { duplicate: 'This slot is already closed.' }));
  }
  res.redirect(`/schedule?date=${date}`);
});

module.exports = router;
