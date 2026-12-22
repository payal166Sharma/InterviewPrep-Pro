// Run with: npm run seed   (setup.bat does this for you)
// Creates tables, built-in questions and a demo account with sample data so the dashboard is useful immediately.
require('dotenv').config();
const bcrypt = require('bcryptjs');
const { sequelize, ensureDatabase } = require('../config/db');
const M = require('../models');
const { seedQuestions } = require('./seedQuestions');

const day = (n) => new Date(Date.now() + n * 86400000);
const d = (n) => day(n).toISOString().slice(0, 10);

(async () => {
  try {
    await ensureDatabase();
    await sequelize.sync();
    const q = await seedQuestions();
    console.log(q ? `Added ${q} built-in questions.` : 'Built-in questions already exist.');

    if (await M.User.findOne({ where: { email: 'demo@interviewprep.com' } })) { console.log('Demo account already exists. Done.'); process.exit(0); }
    const user = await M.User.create({ name: 'Demo User', email: 'demo@interviewprep.com', password: await bcrypt.hash('Demo@12345', 12) });
    const uid = user.id;
    await M.UserProfile.create({ userId: uid, headline: 'Aspiring Full-Stack Developer', targetRole: 'Full-Stack Developer', experienceLevel: 'Fresher', location: 'India', dailyGoalMinutes: 90 });

    const plan = await M.StudyPlan.create({ userId: uid, title: 'Full-Stack Placement Plan', description: 'Core topics for MERN-style interviews', startDate: d(-14), deadline: d(30), dailyGoalMinutes: 90, weeklyGoalTopics: 5 });
    const topics = [
      ['JavaScript Closures & Scope', 'JavaScript', -10, true], ['Promises & async/await', 'JavaScript', -6, true], ['Event Loop', 'JavaScript', 2, false],
      ['React Hooks', 'React.js', -4, true], ['React Router & Context', 'React.js', 5, false], ['REST APIs with Express', 'Express.js', 3, false],
      ['Node.js Streams & Modules', 'Node.js', 7, false], ['SQL Joins & Indexes', 'MySQL', -2, true], ['Normalization & ACID', 'MySQL', 9, false],
      ['Arrays & Hashing problems', 'DSA', -8, true], ['Linked Lists', 'DSA', 6, false], ['OOP Pillars & SOLID', 'OOPs', 10, false],
      ['STAR answers for HR round', 'HR', 4, false], ['Tell me about yourself', 'HR', -1, true],
    ];
    for (const [title, category, dl, done] of topics)
      await M.StudyTopic.create({ userId: uid, planId: plan.id, title, category, deadline: d(dl), completed: done, completedAt: done ? day(dl) : null });

    const apps = [
      ['TCS', 'Software Engineer', 'Applied', -12, null, '3.6 LPA', 'JavaScript, SQL'],
      ['Infosys', 'Systems Engineer', 'Shortlisted', -9, null, '3.6 LPA', 'Java, SQL, OOP'],
      ['Zoho', 'Member Technical Staff', 'Interview Scheduled', -6, day(2), '6 LPA', 'DSA, Problem solving'],
      ['Freshworks', 'Frontend Developer', 'Interview Scheduled', -5, day(5), '8 LPA', 'React, JavaScript, CSS'],
      ['Wipro', 'Project Engineer', 'Selected', -25, null, '3.5 LPA', 'Aptitude, Programming'],
      ['Capgemini', 'Analyst', 'Rejected', -20, null, '4 LPA', 'Java, SQL'],
    ];
    for (const [company, jobRole, status, off, interviewDate, salary, requiredSkills] of apps)
      await M.JobApplication.create({ userId: uid, company, jobRole, status, applicationDate: d(off), interviewDate, salary, requiredSkills, location: 'India', notes: 'Sample record' });

    const interview = await M.MockInterview.create({ userId: uid, jobRole: 'Full-Stack Developer', interviewType: 'Technical', experienceLevel: 'Fresher', status: 'completed', overallScore: 6.8, feedback: 'Sample result. Add more examples to your answers.', completedAt: day(-3) });
    await M.MockInterview.create({ userId: uid, jobRole: 'Frontend Developer', interviewType: 'Mixed', experienceLevel: 'Fresher', status: 'completed', overallScore: 7.5, feedback: 'Sample result. Good explanations.', completedAt: day(-1) });
    await M.InterviewQuestion.create({ interviewId: interview.id, question: 'What is a closure?', idealAnswer: 'A function remembering its lexical scope.', orderIndex: 0 });

    await M.Activity.bulkCreate([
      { userId: uid, action: 'study', description: 'Completed topic "Tell me about yourself"' },
      { userId: uid, action: 'mock', description: 'Completed mock interview for Frontend Developer (7.5/10)' },
      { userId: uid, action: 'application', description: 'Zoho: status changed to Interview Scheduled' },
    ]);
    await M.Notification.create({ userId: uid, type: 'info', title: 'Welcome to InterviewPrep Pro', message: 'This demo account has sample data. Explore every module!' });
    console.log('Demo account created ->  email: demo@interviewprep.com   password: Demo@12345');
    process.exit(0);
  } catch (err) {
    console.error('Seeding failed:', err.message);
    console.error('Check your MySQL settings in server\\.env');
    process.exit(1);
  }
})();
