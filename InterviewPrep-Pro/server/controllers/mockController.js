const { MockInterview, InterviewQuestion, InterviewAnswer } = require('../models');
const { asyncHandler, ApiError, logActivity } = require('../utils/helpers');
const { generateMockQuestions, evaluateAnswers } = require('../services/interviewService');

const include = [{ model: InterviewQuestion, as: 'questions', include: [{ model: InterviewAnswer, as: 'answer' }] }];
const order = [[{ model: InterviewQuestion, as: 'questions' }, 'orderIndex', 'ASC']];

const owned = async (id, userId, withQuestions = true) => {
  const m = await MockInterview.findOne({ where: { id, userId }, include: withQuestions ? include : [], order: withQuestions ? order : [] });
  if (!m) throw new ApiError(404, 'Interview not found.');
  return m;
};

// Hide model answers until the interview is completed
const present = (m) => {
  const j = m.toJSON();
  if (j.status !== 'completed') j.questions = (j.questions || []).map(({ idealAnswer, ...q }) => q);
  return j;
};

exports.start = asyncHandler(async (req, res) => {
  const { jobRole, interviewType, experienceLevel } = req.body;
  const count = Math.min(Math.max(Number(req.body.count) || 5, 3), 10);
  const gen = await generateMockQuestions({ role: jobRole, type: interviewType, level: experienceLevel, count });
  const list = (Array.isArray(gen.data) ? gen.data : []).filter((q) => q?.question).slice(0, count);
  if (!list.length) throw new ApiError(502, 'Could not generate questions. Please try again.');
  const interview = await MockInterview.create({ userId: req.user.id, jobRole, interviewType, experienceLevel, isMock: gen.isMock });
  await InterviewQuestion.bulkCreate(list.map((q, i) => ({ interviewId: interview.id, question: q.question, idealAnswer: q.idealAnswer || q.answer || '', orderIndex: i })));
  await logActivity(req.user.id, 'mock', `Started ${interviewType} mock interview for ${jobRole}`);
  res.status(201).json({ interview: present(await owned(interview.id, req.user.id)), note: gen.note });
});

exports.history = asyncHandler(async (req, res) => {
  const rows = await MockInterview.findAll({ where: { userId: req.user.id }, order: [['createdAt', 'DESC']] });
  res.json({ interviews: rows });
});

exports.get = asyncHandler(async (req, res) => res.json({ interview: present(await owned(req.params.id, req.user.id)) }));

exports.submit = asyncHandler(async (req, res) => {
  const interview = await owned(req.params.id, req.user.id);
  if (interview.status === 'completed') throw new ApiError(400, 'This interview is already completed.');
  const answers = req.body.answers || {}; // { [questionId]: "text" }
  const items = interview.questions.map((q) => ({ id: q.id, question: q.question, idealAnswer: q.idealAnswer, answer: String(answers[q.id] || '') }));
  const ev = await evaluateAnswers({ role: interview.jobRole, type: interview.interviewType, items });
  const results = Array.isArray(ev.data.results) ? ev.data.results : [];
  await InterviewAnswer.destroy({ where: { questionId: items.map((i) => i.id) } });
  await InterviewAnswer.bulkCreate(items.map((it, i) => ({
    questionId: it.id, answer: it.answer, score: Number(results[i]?.score) || 0, feedback: results[i]?.feedback || '', isMock: ev.isMock,
  })));
  const overall = Number.isFinite(Number(ev.data.overallScore)) ? Number(ev.data.overallScore) : results.reduce((s, r) => s + (Number(r.score) || 0), 0) / (results.length || 1);
  await interview.update({ status: 'completed', overallScore: Math.round(overall * 10) / 10, feedback: ev.data.feedback || '', isMock: ev.isMock, completedAt: new Date() });
  await logActivity(req.user.id, 'mock', `Completed mock interview for ${interview.jobRole} (${Math.round(overall * 10) / 10}/10)`);
  res.json({ interview: present(await owned(interview.id, req.user.id)), note: ev.note });
});

exports.remove = asyncHandler(async (req, res) => {
  const interview = await owned(req.params.id, req.user.id, false);
  const qs = await InterviewQuestion.findAll({ where: { interviewId: interview.id }, attributes: ['id'] });
  await InterviewAnswer.destroy({ where: { questionId: qs.map((q) => q.id) } });
  await InterviewQuestion.destroy({ where: { interviewId: interview.id } });
  await interview.destroy();
  res.json({ message: 'Interview deleted.' });
});
