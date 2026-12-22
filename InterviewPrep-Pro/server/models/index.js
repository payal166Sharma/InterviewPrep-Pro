const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const id = { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true };
const S = (n = 255, extra = {}) => ({ type: DataTypes.STRING(n), ...extra });
const T = (extra = {}) => ({ type: DataTypes.TEXT('long'), ...extra });
const B = (def = false) => ({ type: DataTypes.BOOLEAN, defaultValue: def });

const User = sequelize.define('User', {
  id,
  name: S(100, { allowNull: false, validate: { len: [2, 100] } }),
  email: S(150, { allowNull: false, unique: true, validate: { isEmail: true } }),
  password: S(255, { allowNull: false }),
  resetTokenHash: S(128),
  resetExpires: DataTypes.DATE,
});

const UserProfile = sequelize.define('UserProfile', {
  id,
  phone: S(30), headline: S(150), location: S(120), targetRole: S(120),
  experienceLevel: S(30, { defaultValue: 'Fresher' }),
  bio: DataTypes.TEXT, avatar: S(255),
  dailyGoalMinutes: { type: DataTypes.INTEGER, defaultValue: 60 },
  notifyInterview: B(true), notifyStudy: B(true), notifyFollowup: B(true),
});

const StudyPlan = sequelize.define('StudyPlan', {
  id, title: S(150, { allowNull: false }), description: DataTypes.TEXT,
  startDate: DataTypes.DATEONLY, deadline: DataTypes.DATEONLY,
  dailyGoalMinutes: { type: DataTypes.INTEGER, defaultValue: 60 },
  weeklyGoalTopics: { type: DataTypes.INTEGER, defaultValue: 5 },
});

const StudyTopic = sequelize.define('StudyTopic', {
  id, title: S(200, { allowNull: false }),
  category: S(40, { allowNull: false, defaultValue: 'JavaScript' }),
  notes: DataTypes.TEXT, deadline: DataTypes.DATEONLY,
  priority: S(10, { defaultValue: 'Medium' }),
  completed: B(false), completedAt: DataTypes.DATE,
});

const Question = sequelize.define('Question', {
  id,
  type: S(15, { allowNull: false, defaultValue: 'technical', validate: { isIn: [['technical', 'hr']] } }),
  category: S(40, { allowNull: false }),
  difficulty: S(10, { allowNull: false, defaultValue: 'Medium', validate: { isIn: [['Easy', 'Medium', 'Hard']] } }),
  question: DataTypes.TEXT('long'),
  answer: T(), explanation: T(),
});

const FavoriteQuestion = sequelize.define('FavoriteQuestion', { id });

const JobApplication = sequelize.define('JobApplication', {
  id, company: S(150, { allowNull: false }), jobRole: S(150, { allowNull: false }),
  jobDescription: T(), requiredSkills: S(500), location: S(120),
  applicationDate: DataTypes.DATEONLY, interviewDate: DataTypes.DATE,
  salary: S(100), notes: DataTypes.TEXT,
  status: { type: DataTypes.STRING(30), defaultValue: 'Applied', validate: { isIn: [['Applied', 'Shortlisted', 'Interview Scheduled', 'Selected', 'Rejected']] } },
});

const MockInterview = sequelize.define('MockInterview', {
  id, jobRole: S(150, { allowNull: false }), interviewType: S(30, { defaultValue: 'Technical' }),
  experienceLevel: S(30), status: S(20, { defaultValue: 'in_progress' }),
  overallScore: DataTypes.FLOAT, feedback: DataTypes.TEXT, isMock: B(true), completedAt: DataTypes.DATE,
});

const InterviewQuestion = sequelize.define('InterviewQuestion', {
  id, question: DataTypes.TEXT, idealAnswer: DataTypes.TEXT, orderIndex: { type: DataTypes.INTEGER, defaultValue: 0 },
});

const InterviewAnswer = sequelize.define('InterviewAnswer', {
  id, answer: DataTypes.TEXT('long'), score: DataTypes.FLOAT, feedback: DataTypes.TEXT, isMock: B(true),
});

const Resume = sequelize.define('Resume', {
  id, originalName: S(255), storedName: S(255), fileType: S(10), size: DataTypes.INTEGER, textContent: T(),
});

const ResumeAnalysis = sequelize.define('ResumeAnalysis', {
  id, technicalSkills: DataTypes.JSON, softSkills: DataTypes.JSON, strengths: DataTypes.JSON,
  weaknesses: DataTypes.JSON, suggestions: DataTypes.JSON, missingSkills: DataTypes.JSON,
  jobDescription: T(), matchScore: DataTypes.FLOAT, overallScore: DataTypes.FLOAT, isMock: B(true),
});

const Notification = sequelize.define('Notification', {
  id, type: S(30, { defaultValue: 'info' }), title: S(200), message: DataTypes.TEXT,
  isRead: B(false), refKey: S(120),
});

const Activity = sequelize.define('Activity', { id, action: S(60), description: S(300) });

const AIConversation = sequelize.define('AIConversation', {
  id, role: S(15, { allowNull: false }), content: DataTypes.TEXT('long'), isMock: B(true),
});

// ---- Associations ----
const own = (Model) => {
  User.hasMany(Model, { foreignKey: { name: 'userId', allowNull: false }, onDelete: 'CASCADE' });
  Model.belongsTo(User, { foreignKey: 'userId' });
};
[StudyPlan, StudyTopic, FavoriteQuestion, JobApplication, MockInterview, Resume, ResumeAnalysis, Notification, Activity, AIConversation].forEach(own);

User.hasOne(UserProfile, { foreignKey: { name: 'userId', allowNull: false }, onDelete: 'CASCADE' });
UserProfile.belongsTo(User, { foreignKey: 'userId' });

User.hasMany(Question, { foreignKey: 'userId', onDelete: 'CASCADE' }); // null userId = built-in question
Question.belongsTo(User, { foreignKey: 'userId' });

StudyPlan.hasMany(StudyTopic, { foreignKey: 'planId', as: 'topics', onDelete: 'CASCADE' });
StudyTopic.belongsTo(StudyPlan, { foreignKey: 'planId' });

Question.hasMany(FavoriteQuestion, { foreignKey: { name: 'questionId', allowNull: false }, onDelete: 'CASCADE' });
FavoriteQuestion.belongsTo(Question, { foreignKey: 'questionId' });

MockInterview.hasMany(InterviewQuestion, { foreignKey: { name: 'interviewId', allowNull: false }, as: 'questions', onDelete: 'CASCADE' });
InterviewQuestion.belongsTo(MockInterview, { foreignKey: 'interviewId' });

InterviewQuestion.hasOne(InterviewAnswer, { foreignKey: { name: 'questionId', allowNull: false }, as: 'answer', onDelete: 'CASCADE' });
InterviewAnswer.belongsTo(InterviewQuestion, { foreignKey: 'questionId' });

Resume.hasMany(ResumeAnalysis, { foreignKey: { name: 'resumeId', allowNull: false }, as: 'analyses', onDelete: 'CASCADE' });
ResumeAnalysis.belongsTo(Resume, { foreignKey: 'resumeId' });

module.exports = {
  sequelize, User, UserProfile, StudyPlan, StudyTopic, Question, FavoriteQuestion, JobApplication,
  MockInterview, InterviewQuestion, InterviewAnswer, Resume, ResumeAnalysis, Notification, Activity, AIConversation,
};
