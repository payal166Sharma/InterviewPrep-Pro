const fs = require('fs/promises');
const { generateJSON } = require('./aiService');
const { SKILLS, SOFT_SKILLS } = require('../utils/roleKeywords');

exports.extractText = async (filePath, ext) => {
  const buffer = await fs.readFile(filePath);
  if (ext === 'pdf') {
    const pdfParse = require('pdf-parse');
    return (await pdfParse(buffer)).text || '';
  }
  const mammoth = require('mammoth');
  return (await mammoth.extractRawText({ buffer })).value || '';
};

const has = (text, term) => new RegExp(`(^|[^a-z0-9])${term.replace(/[.+*?^${}()|[\]\\]/g, '\\$&')}([^a-z0-9]|$)`, 'i').test(text);

function mockAnalyze(text, jobDescription) {
  const technicalSkills = SKILLS.filter((s) => has(text, s));
  const softSkills = SOFT_SKILLS.filter((s) => has(text, s));
  const words = text.split(/\s+/).filter(Boolean).length;
  const hasMetrics = /\d+\s?(%|percent|x\b|users|customers|ms|k\b)/i.test(text);
  const hasEmail = /[\w.+-]+@[\w-]+\.[\w.]+/.test(text);
  const sections = ['experience', 'education', 'projects', 'skills', 'summary', 'certification'].filter((s) => has(text, s));
  const strengths = [], weaknesses = [], suggestions = [];

  if (technicalSkills.length >= 8) strengths.push(`Broad technical skill set (${technicalSkills.length} skills detected).`);
  if (hasMetrics) strengths.push('Uses numbers to show impact, which recruiters value.');
  if (sections.includes('projects')) strengths.push('Includes a projects section that shows hands-on work.');
  if (hasEmail) strengths.push('Contact details are present.');
  if (words >= 250 && words <= 900) strengths.push('Resume length is in a healthy range.');
  if (!strengths.length) strengths.push('Your resume was read successfully; build on it using the suggestions below.');

  if (technicalSkills.length < 5) { weaknesses.push('Few technical skills are visible.'); suggestions.push('Add a dedicated Skills section grouped by area (languages, frameworks, databases, tools).'); }
  if (!hasMetrics) { weaknesses.push('No measurable results found.'); suggestions.push('Quantify achievements, e.g. "Reduced page load time by 35%" or "Built an API used by 500 users".'); }
  if (words < 200) { weaknesses.push('Resume looks very short.'); suggestions.push('Expand project and experience descriptions to 2-4 bullet points each.'); }
  if (words > 1000) { weaknesses.push('Resume is long.'); suggestions.push('Trim to one page (freshers) or two pages (experienced) and keep only relevant points.'); }
  if (!sections.includes('projects')) suggestions.push('Add a Projects section with tech stack and your contribution.');
  if (!sections.includes('summary')) suggestions.push('Start with a 2-3 line professional summary tailored to your target role.');
  if (softSkills.length < 2) suggestions.push('Show soft skills through examples (leading a team, presenting, mentoring) rather than just listing them.');
  if (!weaknesses.length) weaknesses.push('No major structural problems detected.');
  suggestions.push('Use action verbs (built, designed, optimized) at the start of each bullet.');

  let matchScore = null, missingSkills = [];
  if (jobDescription && jobDescription.trim().length > 20) {
    const required = SKILLS.filter((s) => has(jobDescription, s));
    missingSkills = required.filter((s) => !has(text, s));
    matchScore = required.length ? Math.round(((required.length - missingSkills.length) / required.length) * 100) : null;
    if (missingSkills.length) suggestions.unshift(`Learn or highlight these skills from the job description: ${missingSkills.join(', ')}.`);
  }
  const overallScore = Math.max(20, Math.min(95, Math.round(30 + Math.min(technicalSkills.length, 12) * 3 + (hasMetrics ? 12 : 0) + sections.length * 3 + (words >= 200 && words <= 900 ? 8 : 0))));
  return { technicalSkills, softSkills, strengths, weaknesses, suggestions, missingSkills, matchScore, overallScore };
}

exports.analyzeResume = ({ text, jobDescription }) =>
  generateJSON({
    system: 'You are an expert resume reviewer and ATS specialist.',
    prompt: `Analyze this resume${jobDescription ? ' against the job description' : ''}.
RESUME:\n${text.slice(0, 12000)}\n${jobDescription ? `\nJOB DESCRIPTION:\n${jobDescription.slice(0, 5000)}\n` : ''}
Return JSON: {"technicalSkills":[],"softSkills":[],"strengths":[],"weaknesses":[],"suggestions":[],"missingSkills":[],"matchScore":number or null,"overallScore":0-100}`,
    maxTokens: 2500,
    mockFn: () => mockAnalyze(text, jobDescription),
  });
