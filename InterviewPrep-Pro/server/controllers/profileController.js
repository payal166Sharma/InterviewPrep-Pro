const fs = require('fs/promises');
const path = require('path');
const { User, UserProfile } = require('../models');
const { asyncHandler, pick, logActivity } = require('../utils/helpers');

const PROFILE_FIELDS = ['phone', 'headline', 'location', 'targetRole', 'experienceLevel', 'bio', 'dailyGoalMinutes'];
const PREF_FIELDS = ['notifyInterview', 'notifyStudy', 'notifyFollowup', 'dailyGoalMinutes'];

const load = async (userId) => (await UserProfile.findOne({ where: { userId } })) || UserProfile.create({ userId });

exports.get = asyncHandler(async (req, res) => {
  res.json({ user: { id: req.user.id, name: req.user.name, email: req.user.email, createdAt: req.user.createdAt }, profile: await load(req.user.id) });
});

exports.update = asyncHandler(async (req, res) => {
  if (req.body.name) await User.update({ name: req.body.name.trim() }, { where: { id: req.user.id } });
  const profile = await load(req.user.id);
  await profile.update(pick(req.body, PROFILE_FIELDS));
  await logActivity(req.user.id, 'profile', 'Updated your profile');
  res.json({ message: 'Profile saved.', profile, name: req.body.name || req.user.name });
});

exports.preferences = asyncHandler(async (req, res) => {
  const profile = await load(req.user.id);
  await profile.update(pick(req.body, PREF_FIELDS));
  res.json({ message: 'Settings saved.', profile });
});

exports.avatar = asyncHandler(async (req, res) => {
  if (!req.file) return res.status(400).json({ message: 'Choose an image (png, jpg or webp, up to 2 MB).' });
  const profile = await load(req.user.id);
  if (profile.avatar) await fs.unlink(path.join(__dirname, '..', 'uploads', 'avatars', path.basename(profile.avatar))).catch(() => {});
  await profile.update({ avatar: `/uploads/avatars/${req.file.filename}` });
  res.json({ message: 'Profile picture updated.', avatar: profile.avatar });
});
