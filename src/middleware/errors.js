function notFound(req, res) {
  res.status(404).render('error', { title: 'Page not found', message: 'This page or record does not exist.' });
}

// Details are logged on the server only
function errorHandler(error, req, res, next) {
  console.error(error);
  if (res.headersSent) return next(error);
  res.locals.user ??= null;
  res.locals.path ??= req.path;
  res.locals.flash ??= null;
  res.locals.search ??= '';
  res.locals.csrfToken ??= '';
  res.status(500).render('error', { title: 'Something went wrong', message: 'Please try again in a moment.' });
}

module.exports = { notFound, errorHandler };
