const { Op, fn, col } = require('sequelize');
const { JobApplication, StudyTopic, MockInterview, Activity, Notification } = require('../models');
const { asyncHandler } = require('../utils/helpers');
const { syncReminders } = require('../services/notificationService');

exports.get = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  await syncReminders(userId);
  const [topics, apps, upcoming, mocks, activities, unread] = await Promise.all([
    StudyTopic.findAll({ where: { userId }, attributes: ['id', 'title', 'category', 'completed', 'deadline'] }),
    JobApplication.findAll({ where: { userId }, attributes: ['status'] }),
    JobApplication.findAll({ where: { userId, interviewDate: { [Op.gte]: new Date() } }, order: [['interviewDate', 'ASC']], limit: 5 }),
    MockInterview.findAll({ where: { userId, status: 'completed' }, order: [['completedAt', 'ASC']], limit: 10, attributes: ['id', 'jobRole', 'overallScore', 'completedAt'] }),
    Activity.findAll({ where: { userId }, order: [['createdAt', 'DESC'], ['id', 'DESC']], limit: 8 }),
    Notification.count({ where: { userId, isRead: false } }),
  ]);
  const completed = topics.filter((t) => t.completed).length;
  const byCategory = {};
  topics.forEach((t) => { byCategory[t.category] ||= { category: t.category, total: 0, completed: 0 }; byCategory[t.category].total++; if (t.completed) byCategory[t.category].completed++; });
  const statusCount = {};
  apps.forEach((a) => { statusCount[a.status] = (statusCount[a.status] || 0) + 1; });
  const today = new Date().toISOString().slice(0, 10);

  res.json({
    stats: {
      progress: topics.length ? Math.round((completed / topics.length) * 100) : 0,
      totalApplications: apps.length,
      upcomingInterviews: upcoming.length,
      selected: statusCount.Selected || 0,
      completedTopics: completed,
      pendingTasks: topics.length - completed,
      overdueTasks: topics.filter((t) => !t.completed && t.deadline && t.deadline < today).length,
      unreadNotifications: unread,
    },
    categoryProgress: Object.values(byCategory).map((c) => ({ ...c, percent: Math.round((c.completed / c.total) * 100) })),
    applicationStatus: Object.entries(statusCount).map(([status, count]) => ({ status, count })),
    upcomingInterviews: upcoming,
    mockScores: mocks.map((m) => ({ id: m.id, jobRole: m.jobRole, score: m.overallScore, date: m.completedAt })),
    activities,
  });
});
