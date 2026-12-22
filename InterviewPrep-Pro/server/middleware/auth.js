const jwt = require('jsonwebtoken');
const config = require('../config');
const { User } = require('../models');
const { ApiError, asyncHandler } = require('../utils/helpers');

module.exports = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) throw new ApiError(401, 'Please log in to continue.');
  let payload;
  try { payload = jwt.verify(token, config.jwtSecret); }
  catch { throw new ApiError(401, 'Your session has expired. Please log in again.'); }
  const user = await User.findByPk(payload.id, { attributes: { exclude: ['password', 'resetTokenHash', 'resetExpires'] } });
  if (!user) throw new ApiError(401, 'Account no longer exists.');
  req.user = user;
  next();
});
