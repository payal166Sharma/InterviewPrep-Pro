const router = require('express').Router();
const { body, param } = require('express-validator');
const validate = require('../middleware/validate');
const auth = require('../middleware/auth');
const { resumeUpload, avatarUpload } = require('../middleware/upload');
const rateLimit = require('express-rate-limit');

const c = {
  auth: require('../controllers/authController'),
  profile: require('../controllers/profileController'),
  dash: require('../controllers/dashboardController'),
  study: require('../controllers/studyController'),
  q: require('../controllers/questionController'),
  app: require('../controllers/applicationController'),
  ai: require('../controllers/aiController'),
  resume: require('../controllers/resumeController'),
  mock: require('../controllers/mockController'),
  assistant: require('../controllers/assistantController'),
  notif: require('../controllers/notificationController'),
  analytics: require('../controllers/analyticsController'),
};

const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 100, standardHeaders: true, legacyHeaders: false, message: { message: 'Too many attempts. Please wait a few minutes and try again.' } });
const idParam = param('id').isInt({ min: 1 }).withMessage('Invalid id.');
const email = body('email').isEmail().withMessage('Enter a valid email address.').normalizeEmail({ gmail_remove_dots: false });
const strongPw = (f) => body(f).isLength({ min: 8 }).withMessage('Password must be at least 8 characters.').matches(/[A-Za-z]/).withMessage('Password needs a letter.').matches(/\d/).withMessage('Password needs a number.');

router.get('/health', (req, res) => res.json({ status: 'ok', time: new Date().toISOString() }));

// ---- Auth (public) ----
router.post('/auth/register', authLimiter, [body('name').trim().isLength({ min: 2, max: 100 }).withMessage('Name must be 2-100 characters.'), email, strongPw('password')], validate, c.auth.register);
router.post('/auth/login', authLimiter, [email, body('password').notEmpty().withMessage('Password is required.')], validate, c.auth.login);
router.post('/auth/forgot-password', authLimiter, [email], validate, c.auth.forgotPassword);
router.post('/auth/reset-password/:token', authLimiter, [strongPw('password')], validate, c.auth.resetPassword);

// ---- Everything below needs a valid JWT ----
router.use(auth);
router.get('/auth/me', c.auth.me);
router.put('/auth/change-password', [body('currentPassword').notEmpty().withMessage('Enter your current password.'), strongPw('newPassword')], validate, c.auth.changePassword);

router.get('/profile', c.profile.get);
router.put('/profile', [body('name').optional().trim().isLength({ min: 2, max: 100 }).withMessage('Name must be 2-100 characters.')], validate, c.profile.update);
router.put('/profile/preferences', c.profile.preferences);
router.post('/profile/avatar', avatarUpload.single('avatar'), c.profile.avatar);

router.get('/dashboard', c.dash.get);
router.get('/analytics', c.analytics.get);

// Study plans & topics
const title = body('title').trim().notEmpty().withMessage('Title is required.');
router.get('/study/plans', c.study.listPlans);
router.post('/study/plans', [title], validate, c.study.createPlan);
router.put('/study/plans/:id', [idParam], validate, c.study.updatePlan);
router.delete('/study/plans/:id', [idParam], validate, c.study.deletePlan);
router.post('/study/plans/:planId/topics', [title, body('category').optional().isIn(['JavaScript', 'React.js', 'Node.js', 'Express.js', 'MySQL', 'DSA', 'OOPs', 'HR']).withMessage('Choose a valid category.')], validate, c.study.addTopic);
router.put('/study/topics/:id', [idParam], validate, c.study.updateTopic);
router.patch('/study/topics/:id/toggle', [idParam], validate, c.study.toggleTopic);
router.delete('/study/topics/:id', [idParam], validate, c.study.deleteTopic);

// Question bank
router.get('/questions', c.q.list);
router.post('/questions', [body('question').trim().notEmpty().withMessage('Question is required.'), body('category').trim().notEmpty().withMessage('Category is required.'), body('difficulty').isIn(['Easy', 'Medium', 'Hard']).withMessage('Difficulty must be Easy, Medium or Hard.'), body('type').isIn(['technical', 'hr']).withMessage('Type must be technical or hr.')], validate, c.q.create);
router.delete('/questions/:id', [idParam], validate, c.q.remove);
router.post('/questions/:id/favorite', [idParam], validate, c.q.toggleFavorite);

// Applications
const appRules = [body('company').trim().notEmpty().withMessage('Company name is required.'), body('jobRole').trim().notEmpty().withMessage('Job role is required.'), body('status').optional().isIn(['Applied', 'Shortlisted', 'Interview Scheduled', 'Selected', 'Rejected']).withMessage('Invalid status.')];
router.get('/applications', c.app.list);
router.get('/applications/:id', [idParam], validate, c.app.get);
router.post('/applications', appRules, validate, c.app.create);
router.put('/applications/:id', [idParam, ...appRules], validate, c.app.update);
router.delete('/applications/:id', [idParam], validate, c.app.remove);

// AI
router.get('/ai/status', c.ai.status);
router.post('/ai/prep', [body('role').trim().notEmpty().withMessage('Choose a job role.').isLength({ max: 120 }), body('level').trim().notEmpty().withMessage('Choose an experience level.')], validate, c.ai.prep);

router.get('/resumes', c.resume.list);
router.post('/resumes', resumeUpload.single('resume'), c.resume.upload);
router.get('/resumes/:id', [idParam], validate, c.resume.get);
router.post('/resumes/:id/match', [idParam, body('jobDescription').trim().isLength({ min: 20 }).withMessage('Paste a job description (at least 20 characters).')], validate, c.resume.match);
router.delete('/resumes/:id', [idParam], validate, c.resume.remove);

router.get('/mock', c.mock.history);
router.post('/mock', [body('jobRole').trim().notEmpty().withMessage('Job role is required.').isLength({ max: 150 }), body('interviewType').isIn(['Technical', 'HR', 'Mixed']).withMessage('Choose Technical, HR or Mixed.'), body('experienceLevel').trim().notEmpty().withMessage('Choose an experience level.')], validate, c.mock.start);
router.get('/mock/:id', [idParam], validate, c.mock.get);
router.post('/mock/:id/submit', [idParam], validate, c.mock.submit);
router.delete('/mock/:id', [idParam], validate, c.mock.remove);

router.get('/assistant', c.assistant.history);
router.post('/assistant', [body('message').trim().notEmpty().withMessage('Type a message.').isLength({ max: 2000 }).withMessage('Message is too long (2000 characters max).')], validate, c.assistant.send);
router.delete('/assistant', c.assistant.clear);

router.get('/notifications', c.notif.list);
router.get('/notifications/unread-count', c.notif.unreadCount);
router.patch('/notifications/read-all', c.notif.markAllRead);
router.patch('/notifications/:id/read', [idParam], validate, c.notif.markRead);
router.delete('/notifications/:id', [idParam], validate, c.notif.remove);

module.exports = router;
