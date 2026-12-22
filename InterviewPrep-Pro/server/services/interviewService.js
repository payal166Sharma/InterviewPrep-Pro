const { generateJSON } = require('./aiService');
const bank = require('../seeders/questionsData');
const { categoriesForRole } = require('../utils/roleKeywords');

const STOP = new Set('that this with from have will your their about which when what into than then them they been were also such more most make like only some can the and for are not you but all any its use used using'.split(' '));
const keywords = (text = '') => [...new Set(text.toLowerCase().match(/[a-z][a-z+#.]{3,}/g) || [])].filter((w) => !STOP.has(w));

const shuffle = (arr) => [...arr].sort(() => Math.random() - 0.5);

function mockQuestions({ role, type, count }) {
  const hr = bank.filter((q) => q.type === 'hr');
  const tech = bank.filter((q) => q.type === 'technical' && categoriesForRole(role).includes(q.category));
  const pool = type === 'HR' ? hr : type === 'Technical' ? tech : [...shuffle(tech).slice(0, Math.ceil(count / 2)), ...shuffle(hr)];
  return shuffle(pool).slice(0, count).map((q) => ({ question: q.question, answer: q.answer, explanation: q.explanation }));
}

exports.generatePrep = ({ role, level, technicalCount = 5, hrCount = 4 }) =>
  generateJSON({
    system: 'You are an expert technical recruiter and interview coach.',
    prompt: `Create interview preparation material for a "${role}" candidate with experience level "${level}".
Return JSON: {"technical":[{"question":"","answer":"","explanation":"simple explanation for a beginner"}],"hr":[same shape],"recommendations":["..."]}
Give ${technicalCount} technical and ${hrCount} HR items, plus 5 practical interview recommendations.`,
    maxTokens: 3500,
    mockFn: () => ({
      technical: mockQuestions({ role, type: 'Technical', count: technicalCount }),
      hr: mockQuestions({ role, type: 'HR', count: hrCount }),
      recommendations: [
        `Revise the core topics for a ${role} role and be ready to explain them in simple words.`,
        level === 'Fresher' ? 'Prepare 2 projects you can discuss end-to-end: problem, design, challenges and result.' : 'Prepare measurable achievements from your previous work (performance gains, delivery times, scale).',
        'Practise answers aloud using the STAR method for behavioural questions.',
        'Research the company: product, tech stack and recent news. Prepare 2-3 questions to ask the interviewer.',
        'Solve at least one DSA problem daily and explain your thinking while you code.',
      ],
    }),
  });

exports.generateMockQuestions = ({ role, type, level, count = 5 }) =>
  generateJSON({
    system: 'You are a strict but fair interviewer.',
    prompt: `Generate ${count} ${type} interview questions for a "${role}" role (${level} level).
Return JSON: [{"question":"","idealAnswer":"a concise model answer"}]`,
    maxTokens: 2500,
    mockFn: () => mockQuestions({ role, type, count }).map((q) => ({ question: q.question, idealAnswer: q.answer })),
  });

function mockEvaluate(items) {
  const results = items.map(({ idealAnswer, answer }) => {
    const text = (answer || '').trim();
    if (text.length < 5) return { score: 0, feedback: 'No answer was given. Even a short attempt earns partial credit, so try explaining what you know.' };
    const ideal = keywords(idealAnswer);
    const given = new Set(keywords(text));
    const overlap = ideal.length ? ideal.filter((k) => given.has(k)).length / ideal.length : 0.5;
    const words = text.split(/\s+/).length;
    const lengthScore = Math.min(words / 40, 1);
    const score = Math.round((overlap * 6 + lengthScore * 3 + (/(for example|e\.g\.|because|such as)/i.test(text) ? 1 : 0)) * 10) / 10;
    const tips = [];
    if (overlap < 0.35) tips.push('Cover more of the key concepts in the model answer.');
    if (words < 25) tips.push('Add more detail: define the term, then give an example.');
    if (!/(for example|e\.g\.|such as)/i.test(text)) tips.push('Back your answer with a short real example.');
    return { score: Math.min(score, 10), feedback: tips.length ? tips.join(' ') : 'Good answer: clear, detailed and on topic.' };
  });
  const avg = results.reduce((s, r) => s + r.score, 0) / (results.length || 1);
  const overallScore = Math.round(avg * 10) / 10;
  const feedback = overallScore >= 7.5 ? 'Strong performance. Keep practising to stay sharp and polish your examples.'
    : overallScore >= 5 ? 'Decent attempt. Focus on covering the key points and adding concrete examples to each answer.'
    : 'You need more practice. Review the model answers, then retry with fuller explanations.';
  return { overallScore, feedback, results };
}

exports.evaluateAnswers = ({ role, type, items }) =>
  generateJSON({
    system: 'You are an interview evaluator. Score each answer from 0 to 10 honestly.',
    prompt: `Role: ${role}. Interview type: ${type}.
Evaluate these answers: ${JSON.stringify(items.map((i) => ({ question: i.question, idealAnswer: i.idealAnswer, answer: i.answer })))}
Return JSON: {"overallScore":0-10,"feedback":"overall improvement feedback","results":[{"score":0-10,"feedback":"specific feedback"}]} with one result per item in the same order.`,
    maxTokens: 2500,
    mockFn: () => mockEvaluate(items),
  });
