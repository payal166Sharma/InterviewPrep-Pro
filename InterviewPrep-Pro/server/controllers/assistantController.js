const { AIConversation, UserProfile } = require('../models');
const { asyncHandler } = require('../utils/helpers');
const { chat } = require('../services/careerService');

exports.history = asyncHandler(async (req, res) => {
  const messages = await AIConversation.findAll({ where: { userId: req.user.id }, order: [['id', 'ASC']], limit: 100 });
  res.json({ messages });
});

exports.send = asyncHandler(async (req, res) => {
  const message = req.body.message.trim();
  const recent = await AIConversation.findAll({ where: { userId: req.user.id }, order: [['id', 'DESC']], limit: 10 });
  const profile = await UserProfile.findOne({ where: { userId: req.user.id } });
  const result = await chat({ history: recent.reverse(), message, profile });
  const userMsg = await AIConversation.create({ userId: req.user.id, role: 'user', content: message, isMock: result.isMock });
  const reply = await AIConversation.create({ userId: req.user.id, role: 'assistant', content: result.data, isMock: result.isMock });
  res.status(201).json({ messages: [userMsg, reply], note: result.note });
});

exports.clear = asyncHandler(async (req, res) => {
  await AIConversation.destroy({ where: { userId: req.user.id } });
  res.json({ message: 'Conversation cleared.' });
});
