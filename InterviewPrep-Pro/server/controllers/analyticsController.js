const { Op } = require('sequelize');
const { JobApplication, StudyTopic, MockInterview } = require('../models');
const { asyncHandler } = require('../utils/helpers');

const dayStr = (d) => new Date(d).toISOString().slice(0, 10);
const weekStart = (d) => { const x = new Date(d); x.setUTCDate(x.getUTCDate() - ((x.getUTCDay() + 6) % 7)); return dayStr(x); };

// period=weekly -> last 8 weeks grouped by week; period=monthly -> last 6 months grouped by month
exports.get = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const monthly = req.query.period === 'monthly';
  const buckets = [];
  const now = new Date();
  if (monthly) for (let i = 5; i >= 0; i--) { const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i, 1)); buckets.push({ key: dayStr(d).slice(0, 7), label: d.toLocaleString('en', { month: 'short', year: '2-digit', timeZone: 'UTC' }) }); }
  else for (let i = 7; i >= 0; i--) { const d = new Date(now.getTime() - i * 7 * 86400000); const k = weekStart(d); buckets.push({ key: k, label: k.slice(5) }); }
  const keyOf = (date) => (monthly ? dayStr(date).slice(0, 7) : weekStart(date));
  const since = new Date(monthly ? Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 5, 1) : now.getTime() - 8 * 7 * 86400000);

  const [topics, apps, mocks, allTopics, allApps] = await Promise.all([
    StudyTopic.findAll({ where: { userId, completed: true, completedAt: { [Op.gte]: since } }, attributes: ['completedAt'] }),
    JobApplication.findAll({ where: { userId, createdAt: { [Op.gte]: since } }, attributes: ['createdAt'] }),
    MockInterview.findAll({ where: { userId, status: 'completed' }, order: [['completedAt', 'ASC']], attributes: ['id', 'jobRole', 'interviewType', 'overallScore', 'completedAt'] }),
    StudyTopic.findAll({ where: { userId }, attributes: ['category', 'completed'] }),
    JobApplication.findAll({ where: { userId }, attributes: ['status'] }),
  ]);

  const series = buckets.map((b) => ({ period: b.label, topicsCompleted: 0, applications: 0, mockInterviews: 0, avgMockScore: null, _scores: [] }));
  const idx = Object.fromEntries(buckets.map((b, i) => [b.key, i]));
  topics.forEach((t) => { const i = idx[keyOf(t.completedAt)]; if (i !== undefined) series[i].topicsCompleted++; });
  apps.forEach((a) => { const i = idx[keyOf(a.createdAt)]; if (i !== undefined) series[i].applications++; });
  mocks.forEach((m) => { const i = idx[keyOf(m.completedAt)]; if (i !== undefined) { series[i].mockInterviews++; series[i]._scores.push(m.overallScore || 0); } });
  series.forEach((s) => { if (s._scores.length) s.avgMockScore = Math.round((s._scores.reduce((a, b) => a + b, 0) / s._scores.length) * 10) / 10; delete s._scores; });

  const cat = {};
  allTopics.forEach((t) => { cat[t.category] ||= { category: t.category, total: 0, completed: 0 }; cat[t.category].total++; if (t.completed) cat[t.category].completed++; });
  const statusCount = {};
  allApps.forEach((a) => { statusCount[a.status] = (statusCount[a.status] || 0) + 1; });
  const scores = mocks.map((m) => m.overallScore || 0);
  const done = allTopics.filter((t) => t.completed).length;

  res.json({
    period: monthly ? 'monthly' : 'weekly',
    summary: {
      overallPerformance: Math.round((allTopics.length ? (done / allTopics.length) * 50 : 0) + (scores.length ? (scores.reduce((a, b) => a + b, 0) / scores.length) * 5 : 0)),
      topicCompletion: allTopics.length ? Math.round((done / allTopics.length) * 100) : 0,
      avgMockScore: scores.length ? Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 10) / 10 : null,
      mockInterviews: mocks.length,
      totalApplications: allApps.length,
      successRate: allApps.length ? Math.round(((statusCount.Selected || 0) / allApps.length) * 100) : 0,
    },
    series,
    topicStats: Object.values(cat).map((c) => ({ ...c, percent: Math.round((c.completed / c.total) * 100) })),
    applicationStats: Object.entries(statusCount).map(([status, count]) => ({ status, count })),
    mockScores: mocks.map((m) => ({ id: m.id, label: `${m.jobRole}`, type: m.interviewType, score: m.overallScore, date: m.completedAt })),
  });
});
