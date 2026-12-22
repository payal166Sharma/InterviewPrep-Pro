// Builds reminder notifications from the user's real data. Each reminder has a unique refKey so it is only created once.
const { Op } = require('sequelize');
const { Notification, JobApplication, StudyTopic, UserProfile } = require('../models');

const dayStr = (d) => d.toISOString().slice(0, 10);
const addDays = (n) => new Date(Date.now() + n * 86400000);

exports.syncReminders = async (userId) => {
  const prefs = (await UserProfile.findOne({ where: { userId } })) || { notifyInterview: true, notifyStudy: true, notifyFollowup: true };
  const wanted = [];

  if (prefs.notifyInterview) {
    const upcoming = await JobApplication.findAll({ where: { userId, interviewDate: { [Op.between]: [new Date(), addDays(3)] } } });
    upcoming.forEach((a) => wanted.push({ type: 'interview', refKey: `interview-${a.id}-${dayStr(a.interviewDate)}`, title: `Interview soon: ${a.company}`, message: `${a.jobRole} interview on ${a.interviewDate.toLocaleString()}. Review the job description and practise key questions.` }));
  }
  if (prefs.notifyStudy) {
    const topics = await StudyTopic.findAll({ where: { userId, completed: false, deadline: { [Op.lte]: dayStr(addDays(2)) } }, limit: 20 });
    topics.forEach((t) => {
      const overdue = t.deadline < dayStr(new Date());
      wanted.push({ type: 'study', refKey: `topic-${t.id}-${overdue ? 'over' : 'due'}`, title: overdue ? `Overdue topic: ${t.title}` : `Topic due soon: ${t.title}`, message: `${t.category} topic deadline: ${t.deadline}.` });
    });
  }
  if (prefs.notifyFollowup) {
    const stale = await JobApplication.findAll({ where: { userId, status: 'Applied', applicationDate: { [Op.lte]: dayStr(addDays(-7)) } }, limit: 20 });
    stale.forEach((a) => wanted.push({ type: 'followup', refKey: `followup-${a.id}`, title: `Follow up with ${a.company}`, message: `You applied for ${a.jobRole} on ${a.applicationDate} and have no update yet. Consider sending a polite follow-up email.` }));
  }

  if (!wanted.length) return;
  const existing = await Notification.findAll({ where: { userId, refKey: wanted.map((w) => w.refKey) }, attributes: ['refKey'] });
  const have = new Set(existing.map((e) => e.refKey));
  const fresh = wanted.filter((w) => !have.has(w.refKey)).map((w) => ({ ...w, userId }));
  if (fresh.length) await Notification.bulkCreate(fresh);
};
