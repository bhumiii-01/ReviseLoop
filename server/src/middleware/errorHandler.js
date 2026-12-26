// Turns every error into a consistent JSON response: { "error": "message" }
function errorHandler(err, req, res, next) {
  if (err.name === 'ValidationError') {
    const message = Object.values(err.errors)
      .map((e) => e.message)
      .join(', ');
    return res.status(400).json({ error: message });
  }
  if (err.name === 'CastError') {
    return res.status(400).json({ error: `Invalid ${err.path}` });
  }

  const status = err.status || 500;
  if (status >= 500) console.error(err);
  // Do not leak internal details to the client.
  res.status(status).json({ error: status >= 500 ? 'Something went wrong' : err.message });
}

module.exports = errorHandler;
