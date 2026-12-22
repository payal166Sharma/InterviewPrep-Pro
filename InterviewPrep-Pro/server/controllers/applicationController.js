const { Op } = require('sequelize');
const { JobApplication } = require('../models');
const { asyncHandler, ApiError, pick, logActivity } = require('../utils/helpers');

const FIELDS = ['company', 'jobRole', 'jobDescription', 'requiredSkills', 'location', 'applicationDate', 'interviewDate', 'salary', 'notes', 'status'];
const SORTABLE = ['company', 'jobRole', 'applicationDate', 'interviewDate', 'status', 'createdAt'];

const owned = async (id, userId) => {
  const a = await JobApplication.findOne({ where: { id, userId } });
  if (!a) throw new ApiError(404, 'Application not found.');
  return a;
};

exports.list = asyncHandler(async (req, res) => {
  const { status, search, sortBy = 'createdAt', order = 'DESC' } = req.query;
  const where = { userId: req.user.id };
  if (status) where.status = status;
  if (search) where[Op.or] = ['company', 'jobRole', 'requiredSkills', 'location'].map((f) => ({ [f]: { [Op.like]: `%${search}%` } }));
  const col = SORTABLE.includes(sortBy) ? sortBy : 'createdAt';
  const rows = await JobApplication.findAll({ where, order: [[col, String(order).toUpperCase() === 'ASC' ? 'ASC' : 'DESC'], ['id', 'DESC']] });
  res.json({ applications: rows });
});

exports.get = asyncHandler(async (req, res) => res.json({ application: await owned(req.params.id, req.user.id) }));

exports.create = asyncHandler(async (req, res) => {
  const data = pick(req.body, FIELDS);
  if (!data.applicationDate) data.applicationDate = new Date().toISOString().slice(0, 10);
  const app = await JobApplication.create({ ...data, userId: req.user.id });
  await logActivity(req.user.id, 'application', `Added application: ${app.jobRole} at ${app.company}`);
  res.status(201).json({ application: app });
});

exports.update = asyncHandler(async (req, res) => {
  const app = await owned(req.params.id, req.user.id);
  const before = app.status;
  await app.update(pick(req.body, FIELDS));
  if (before !== app.status) await logActivity(req.user.id, 'application', `${app.company}: status changed to ${app.status}`);
  res.json({ application: app });
});

exports.remove = asyncHandler(async (req, res) => {
  const app = await owned(req.params.id, req.user.id);
  await app.destroy();
  await logActivity(req.user.id, 'application', `Deleted application at ${app.company}`);
  res.json({ message: 'Application deleted.' });
});
