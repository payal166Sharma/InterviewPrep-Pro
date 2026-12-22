const fs = require('fs/promises');
const path = require('path');
const { Resume, ResumeAnalysis } = require('../models');
const { asyncHandler, ApiError, logActivity } = require('../utils/helpers');
const { extractText, analyzeResume } = require('../services/resumeService');

const dir = path.join(__dirname, '..', 'uploads', 'resumes');
const fmt = (a) => a && { ...a.toJSON() };

async function runAnalysis(resume, userId, jobDescription) {
  const result = await analyzeResume({ text: resume.textContent, jobDescription });
  const d = result.data;
  const arr = (v) => (Array.isArray(v) ? v : []);
  const analysis = await ResumeAnalysis.create({
    resumeId: resume.id, userId, jobDescription: jobDescription || null,
    technicalSkills: arr(d.technicalSkills), softSkills: arr(d.softSkills), strengths: arr(d.strengths),
    weaknesses: arr(d.weaknesses), suggestions: arr(d.suggestions), missingSkills: arr(d.missingSkills),
    matchScore: typeof d.matchScore === 'number' ? d.matchScore : null,
    overallScore: typeof d.overallScore === 'number' ? d.overallScore : null, isMock: result.isMock,
  });
  return { analysis, note: result.note };
}

exports.upload = asyncHandler(async (req, res) => {
  if (!req.file) throw new ApiError(400, 'Choose a PDF or DOCX file to upload.');
  const ext = path.extname(req.file.originalname).toLowerCase().slice(1);
  let text;
  try { text = await extractText(req.file.path, ext); }
  catch { await fs.unlink(req.file.path).catch(() => {}); throw new ApiError(422, 'We could not read this file. Make sure it is not corrupted or password protected.'); }
  if (text.trim().length < 50) { await fs.unlink(req.file.path).catch(() => {}); throw new ApiError(422, 'No readable text was found. Scanned images are not supported; upload a text-based PDF or DOCX.'); }
  const resume = await Resume.create({ userId: req.user.id, originalName: req.file.originalname, storedName: req.file.filename, fileType: ext, size: req.file.size, textContent: text });
  const { analysis, note } = await runAnalysis(resume, req.user.id, req.body.jobDescription);
  await logActivity(req.user.id, 'resume', `Analyzed resume ${resume.originalName}`);
  res.status(201).json({ resume: { id: resume.id, originalName: resume.originalName, fileType: ext, size: resume.size, createdAt: resume.createdAt }, analysis: fmt(analysis), note });
});

exports.list = asyncHandler(async (req, res) => {
  const rows = await Resume.findAll({ where: { userId: req.user.id }, attributes: ['id', 'originalName', 'fileType', 'size', 'createdAt'], order: [['createdAt', 'DESC']] });
  res.json({ resumes: rows });
});

exports.get = asyncHandler(async (req, res) => {
  const resume = await Resume.findOne({ where: { id: req.params.id, userId: req.user.id }, attributes: ['id', 'originalName', 'fileType', 'size', 'createdAt'] });
  if (!resume) throw new ApiError(404, 'Resume not found.');
  const analyses = await ResumeAnalysis.findAll({ where: { resumeId: resume.id, userId: req.user.id }, order: [['createdAt', 'DESC']] });
  res.json({ resume, analyses });
});

exports.match = asyncHandler(async (req, res) => {
  const resume = await Resume.findOne({ where: { id: req.params.id, userId: req.user.id } });
  if (!resume) throw new ApiError(404, 'Resume not found.');
  const { analysis, note } = await runAnalysis(resume, req.user.id, req.body.jobDescription);
  res.json({ analysis: fmt(analysis), note });
});

exports.remove = asyncHandler(async (req, res) => {
  const resume = await Resume.findOne({ where: { id: req.params.id, userId: req.user.id } });
  if (!resume) throw new ApiError(404, 'Resume not found.');
  await fs.unlink(path.join(dir, path.basename(resume.storedName))).catch(() => {});
  await ResumeAnalysis.destroy({ where: { resumeId: resume.id } });
  await resume.destroy();
  res.json({ message: 'Resume deleted.' });
});
