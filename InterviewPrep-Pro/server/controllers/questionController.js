const { Op } = require('sequelize');
const { Question, FavoriteQuestion } = require('../models');
const { asyncHandler, ApiError, pick } = require('../utils/helpers');

exports.list = asyncHandler(async (req, res) => {
  const { type, category, difficulty, search, favorites } = req.query;
  const where = { [Op.or]: [{ userId: null }, { userId: req.user.id }] };
  const and = [];
  if (type) where.type = type;
  if (category) where.category = category;
  if (difficulty) where.difficulty = difficulty;
  if (search) and.push({ [Op.or]: [{ question: { [Op.like]: `%${search}%` } }, { answer: { [Op.like]: `%${search}%` } }] });
  const favs = await FavoriteQuestion.findAll({ where: { userId: req.user.id }, attributes: ['questionId'] });
  const favIds = new Set(favs.map((f) => f.questionId));
  if (favorites === 'true') and.push({ id: { [Op.in]: [...favIds, 0] } });
  if (and.length) where[Op.and] = and;
  const rows = await Question.findAll({ where, order: [['type', 'ASC'], ['category', 'ASC'], ['id', 'ASC']] });
  res.json({ questions: rows.map((q) => ({ ...q.toJSON(), isFavorite: favIds.has(q.id), isCustom: q.userId === req.user.id })) });
});

exports.create = asyncHandler(async (req, res) => {
  const q = await Question.create({ ...pick(req.body, ['type', 'category', 'difficulty', 'question', 'answer', 'explanation']), userId: req.user.id });
  res.status(201).json({ question: { ...q.toJSON(), isFavorite: false, isCustom: true } });
});

exports.remove = asyncHandler(async (req, res) => {
  const q = await Question.findOne({ where: { id: req.params.id, userId: req.user.id } });
  if (!q) throw new ApiError(404, 'Only questions you created can be deleted.');
  await q.destroy();
  res.json({ message: 'Question deleted.' });
});

exports.toggleFavorite = asyncHandler(async (req, res) => {
  const q = await Question.findOne({ where: { id: req.params.id, [Op.or]: [{ userId: null }, { userId: req.user.id }] } });
  if (!q) throw new ApiError(404, 'Question not found.');
  const existing = await FavoriteQuestion.findOne({ where: { userId: req.user.id, questionId: q.id } });
  if (existing) { await existing.destroy(); return res.json({ isFavorite: false }); }
  await FavoriteQuestion.create({ userId: req.user.id, questionId: q.id });
  res.json({ isFavorite: true });
});
