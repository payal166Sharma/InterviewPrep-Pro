const multer = require('multer');
const path = require('path');
const crypto = require('crypto');
const { ApiError } = require('../utils/helpers');

const make = (dir, allowed, maxMb) =>
  multer({
    storage: multer.diskStorage({
      destination: path.join(__dirname, '..', 'uploads', dir),
      filename: (req, file, cb) =>
        cb(null, `${req.user.id}-${Date.now()}-${crypto.randomBytes(6).toString('hex')}${path.extname(file.originalname).toLowerCase()}`),
    }),
    limits: { fileSize: maxMb * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase();
      if (!allowed.includes(ext)) return cb(new ApiError(400, `Only ${allowed.join(', ')} files are allowed.`));
      cb(null, true);
    },
  });

exports.resumeUpload = make('resumes', ['.pdf', '.docx'], 5);
exports.avatarUpload = make('avatars', ['.png', '.jpg', '.jpeg', '.webp'], 2);
