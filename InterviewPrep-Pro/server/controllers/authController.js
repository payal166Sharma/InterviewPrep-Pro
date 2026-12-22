const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { Op } = require('sequelize');
const config = require('../config');
const { User, UserProfile, Notification } = require('../models');
const { asyncHandler, ApiError, logActivity } = require('../utils/helpers');

const sign = (user) => jwt.sign({ id: user.id }, config.jwtSecret, { expiresIn: config.jwtExpiresIn });
const publicUser = (u) => ({ id: u.id, name: u.name, email: u.email });

exports.register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  if (await User.findOne({ where: { email: email.toLowerCase() } })) throw new ApiError(409, 'An account with this email already exists.');
  const user = await User.create({ name: name.trim(), email: email.toLowerCase(), password: await bcrypt.hash(password, 12) });
  await UserProfile.create({ userId: user.id });
  await Notification.create({ userId: user.id, type: 'info', title: 'Welcome to InterviewPrep Pro', message: 'Start by creating a study plan and adding your first job application.' });
  await logActivity(user.id, 'account', 'Created your account');
  res.status(201).json({ token: sign(user), user: publicUser(user) });
});

exports.login = asyncHandler(async (req, res) => {
  const user = await User.findOne({ where: { email: req.body.email.toLowerCase() } });
  // Same message for unknown email and wrong password so accounts cannot be guessed
  if (!user || !(await bcrypt.compare(req.body.password, user.password))) throw new ApiError(401, 'Incorrect email or password.');
  await logActivity(user.id, 'login', 'Logged in');
  res.json({ token: sign(user), user: publicUser(user) });
});

exports.me = asyncHandler(async (req, res) => {
  const profile = await UserProfile.findOne({ where: { userId: req.user.id } });
  res.json({ user: { ...publicUser(req.user), profile } });
});

exports.forgotPassword = asyncHandler(async (req, res) => {
  const user = await User.findOne({ where: { email: req.body.email.toLowerCase() } });
  const response = { message: 'If that email is registered, a password reset link has been created.' };
  if (user) {
    const token = crypto.randomBytes(32).toString('hex');
    user.resetTokenHash = crypto.createHash('sha256').update(token).digest('hex');
    user.resetExpires = new Date(Date.now() + 30 * 60 * 1000);
    await user.save();
    const link = `${config.clientUrl}/reset-password/${token}`;
    // No email server is configured in this project. In development the link is printed to the
    // backend terminal and returned so you can test the flow. In production, plug in an email service here.
    console.log(`\n[Password reset] ${user.email}\n${link}\n`);
    if (config.env !== 'production') { response.devResetLink = link; response.devNote = 'Development only: email sending is not configured, so the link is shown here.'; }
  }
  res.json(response);
});

exports.resetPassword = asyncHandler(async (req, res) => {
  const hash = crypto.createHash('sha256').update(req.params.token).digest('hex');
  const user = await User.findOne({ where: { resetTokenHash: hash, resetExpires: { [Op.gt]: new Date() } } });
  if (!user) throw new ApiError(400, 'This reset link is invalid or has expired. Request a new one.');
  user.password = await bcrypt.hash(req.body.password, 12);
  user.resetTokenHash = null; user.resetExpires = null;
  await user.save();
  res.json({ message: 'Password updated. You can log in now.' });
});

exports.changePassword = asyncHandler(async (req, res) => {
  const user = await User.findByPk(req.user.id);
  if (!(await bcrypt.compare(req.body.currentPassword, user.password))) throw new ApiError(400, 'Current password is incorrect.');
  user.password = await bcrypt.hash(req.body.newPassword, 12);
  await user.save();
  await logActivity(user.id, 'security', 'Changed your password');
  res.json({ message: 'Password changed successfully.' });
});
