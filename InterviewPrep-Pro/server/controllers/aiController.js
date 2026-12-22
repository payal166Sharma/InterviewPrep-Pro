const { asyncHandler, logActivity } = require('../utils/helpers');
const interviewService = require('../services/interviewService');
const aiService = require('../services/aiService');

exports.status = asyncHandler(async (req, res) => res.json(aiService.status()));

exports.prep = asyncHandler(async (req, res) => {
  const { role, level } = req.body;
  const result = await interviewService.generatePrep({ role, level });
  await logActivity(req.user.id, 'ai', `Generated interview prep for ${role}`);
  res.json({ ...result.data, isMock: result.isMock, note: result.note });
});
