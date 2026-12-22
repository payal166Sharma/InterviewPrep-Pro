const multer = require('multer');
const config = require('../config');

exports.notFound = (req, res) => res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });

// eslint-disable-next-line no-unused-vars
exports.errorHandler = (err, req, res, next) => {
  let status = err.status || 500;
  let message = err.message || 'Something went wrong.';
  if (err instanceof multer.MulterError) {
    status = 400;
    message = err.code === 'LIMIT_FILE_SIZE' ? 'File is too large. Check the maximum size and try again.' : err.message;
  } else if (err.name === 'SequelizeValidationError' || err.name === 'SequelizeUniqueConstraintError') {
    status = err.name === 'SequelizeUniqueConstraintError' ? 409 : 422;
    message = err.errors?.[0]?.message || message;
  }
  if (status >= 500) console.error(err);
  res.status(status).json({ message: status >= 500 && config.env === 'production' ? 'Internal server error.' : message });
};
