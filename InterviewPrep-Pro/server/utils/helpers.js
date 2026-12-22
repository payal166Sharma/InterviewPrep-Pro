const { Activity } = require('../models');

const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

class ApiError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}

const logActivity = (userId, action, description) =>
  Activity.create({ userId, action, description }).catch(() => {});

// Only allow listed fields to be written from req.body (prevents mass-assignment)
const pick = (obj, keys) =>
  keys.reduce((acc, k) => { if (obj[k] !== undefined) acc[k] = obj[k] === '' ? null : obj[k]; return acc; }, {});

module.exports = { asyncHandler, ApiError, logActivity, pick };
