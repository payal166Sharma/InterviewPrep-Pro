const { StudyPlan, StudyTopic } = require('../models');
const { asyncHandler, ApiError, pick, logActivity } = require('../utils/helpers');

const PLAN_FIELDS = ['title', 'description', 'startDate', 'deadline', 'dailyGoalMinutes', 'weeklyGoalTopics'];
const TOPIC_FIELDS = ['title', 'category', 'notes', 'deadline', 'priority'];

const withProgress = (plan) => {
  const p = plan.toJSON();
  const total = p.topics?.length || 0;
  const done = (p.topics || []).filter((t) => t.completed).length;
  return { ...p, totalTopics: total, completedTopics: done, progress: total ? Math.round((done / total) * 100) : 0 };
};

const ownedPlan = async (id, userId) => {
  const plan = await StudyPlan.findOne({ where: { id, userId } });
  if (!plan) throw new ApiError(404, 'Study plan not found.');
  return plan;
};
const ownedTopic = async (id, userId) => {
  const topic = await StudyTopic.findOne({ where: { id, userId } });
  if (!topic) throw new ApiError(404, 'Topic not found.');
  return topic;
};

exports.listPlans = asyncHandler(async (req, res) => {
  const plans = await StudyPlan.findAll({ where: { userId: req.user.id }, include: [{ model: StudyTopic, as: 'topics' }], order: [['createdAt', 'DESC'], [{ model: StudyTopic, as: 'topics' }, 'id', 'ASC']] });
  res.json({ plans: plans.map(withProgress) });
});

exports.createPlan = asyncHandler(async (req, res) => {
  const plan = await StudyPlan.create({ ...pick(req.body, PLAN_FIELDS), userId: req.user.id });
  await logActivity(req.user.id, 'study', `Created study plan "${plan.title}"`);
  res.status(201).json({ plan: withProgress({ toJSON: () => ({ ...plan.toJSON(), topics: [] }) }) });
});

exports.updatePlan = asyncHandler(async (req, res) => {
  const plan = await ownedPlan(req.params.id, req.user.id);
  await plan.update(pick(req.body, PLAN_FIELDS));
  res.json({ plan });
});

exports.deletePlan = asyncHandler(async (req, res) => {
  const plan = await ownedPlan(req.params.id, req.user.id);
  await StudyTopic.destroy({ where: { planId: plan.id, userId: req.user.id } });
  await plan.destroy();
  res.json({ message: 'Study plan deleted.' });
});

exports.addTopic = asyncHandler(async (req, res) => {
  const plan = await ownedPlan(req.params.planId, req.user.id);
  const topic = await StudyTopic.create({ ...pick(req.body, TOPIC_FIELDS), planId: plan.id, userId: req.user.id });
  res.status(201).json({ topic });
});

exports.updateTopic = asyncHandler(async (req, res) => {
  const topic = await ownedTopic(req.params.id, req.user.id);
  await topic.update(pick(req.body, TOPIC_FIELDS));
  res.json({ topic });
});

exports.toggleTopic = asyncHandler(async (req, res) => {
  const topic = await ownedTopic(req.params.id, req.user.id);
  const completed = req.body.completed !== undefined ? Boolean(req.body.completed) : !topic.completed;
  await topic.update({ completed, completedAt: completed ? new Date() : null });
  if (completed) await logActivity(req.user.id, 'study', `Completed topic "${topic.title}"`);
  res.json({ topic });
});

exports.deleteTopic = asyncHandler(async (req, res) => {
  const topic = await ownedTopic(req.params.id, req.user.id);
  await topic.destroy();
  res.json({ message: 'Topic deleted.' });
});
