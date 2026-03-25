function notFound(_req, res) {
  res.status(404).json({ message: "Not found" });
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, _req, res, _next) {
  const status = err.statusCode || 500;
  res.status(status).json({
    message: err.message || "Server error"
  });
}

module.exports = { notFound, errorHandler };

