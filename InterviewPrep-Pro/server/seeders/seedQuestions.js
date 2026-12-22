const { Question } = require('../models');
const data = require('./questionsData');
// Adds the built-in questions only when none exist yet (safe to run repeatedly)
exports.seedQuestions = async () => {
  if ((await Question.count({ where: { userId: null } })) > 0) return 0;
  await Question.bulkCreate(data.map((q) => ({ ...q, userId: null })));
  return data.length;
};
