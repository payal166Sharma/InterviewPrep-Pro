const { generateText } = require('./aiService');

const SYSTEM = `You are InterviewPrep Pro's AI Career Assistant. Give practical, encouraging, concise career guidance:
job role recommendations, skill improvement plans, career paths, interview guidance and learning resources.
Use short paragraphs or bullet lists. Be honest about uncertainty.`;

function mockReply(message, profile) {
  const m = message.toLowerCase();
  const role = profile?.targetRole || 'software developer';
  if (/(role|job|career path|become|which career)/.test(m))
    return `Based on your interest in ${role}, here are good paths to consider:\n\n• Frontend Developer (React, JavaScript, CSS)\n• Backend Developer (Node.js, Express, MySQL)\n• Full-Stack Developer (combine both)\n• QA / Automation Engineer (testing, scripting)\n\nPick one, build 2-3 solid projects for it, and tailor your resume to that role. Tell me your strongest skill and I can narrow it down.`;
  if (/(skill|learn|improve|roadmap|study)/.test(m))
    return `A simple 8-week plan:\n\n• Weeks 1-2: JavaScript fundamentals (closures, async, ES6)\n• Weeks 3-4: React (hooks, routing, state) with a small app\n• Weeks 5-6: Node.js + Express + MySQL REST API with JWT login\n• Weeks 7-8: DSA practice and mock interviews\n\nStudy daily, even 60 minutes, and track progress in your Study Plan.`;
  if (/(interview|question|prepare|hr)/.test(m))
    return `Interview tips:\n\n• Practise explaining concepts in simple words with an example.\n• Use STAR (Situation, Task, Action, Result) for behavioural questions.\n• Think aloud while solving coding problems.\n• Prepare questions for the interviewer.\n\nTry the Mock Interview page for a timed practice round with scoring.`;
  if (/(resume|cv)/.test(m))
    return 'Upload your resume in the Resume Analyzer. Meanwhile: keep it to one page, lead bullets with action verbs, add measurable results and list projects with tech stack and impact.';
  if (/(salary|negotiat)/.test(m))
    return 'Research the market range for the role and city, state a range (not one number), and mention you are flexible depending on growth and the full package. Freshers can also ask for the standard band.';
  return `I'm here to help with your career. You can ask me about job roles, skill roadmaps, interview preparation, resume tips or salary negotiation. What would you like to focus on for your ${role} goal?`;
}

exports.chat = ({ history, message, profile }) =>
  generateText({
    system: `${SYSTEM}${profile?.targetRole ? `\nThe user's target role: ${profile.targetRole}.` : ''}${profile?.experienceLevel ? ` Experience level: ${profile.experienceLevel}.` : ''}`,
    messages: [...history.map((h) => ({ role: h.role, content: h.content })), { role: 'user', content: message }],
    maxTokens: 1000,
    mockFn: () => mockReply(message, profile),
  });
