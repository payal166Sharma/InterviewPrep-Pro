// Maps a free-text job role to question categories used by the mock generators.
const map = [
  [/react|front[\s-]?end|ui\b|web developer/i, ['React.js', 'JavaScript']],
  [/node|back[\s-]?end|express|api/i, ['Node.js', 'Express.js', 'MySQL']],
  [/full[\s-]?stack|mern|software|developer|engineer/i, ['JavaScript', 'React.js', 'Node.js', 'MySQL']],
  [/data|sql|database|dba/i, ['MySQL', 'DSA']],
  [/java|oop|c\+\+|python/i, ['OOPs', 'DSA']],
];
exports.categoriesForRole = (role = '') => {
  for (const [re, cats] of map) if (re.test(role)) return cats;
  return ['JavaScript', 'DSA', 'OOPs'];
};

exports.SKILLS = [
  'JavaScript','TypeScript','React','Redux','Next.js','Vue','Angular','HTML','CSS','Tailwind','Bootstrap','Node.js','Express','REST','GraphQL',
  'MySQL','PostgreSQL','MongoDB','SQL','Sequelize','Redis','Python','Java','C++','C#','PHP','Django','Flask','Spring','Git','GitHub','Docker',
  'Kubernetes','AWS','Azure','Linux','CI/CD','Jest','Testing','Postman','JWT','Agile','Scrum','DSA','Data Structures','Algorithms','OOP','Machine Learning','Figma',
];
exports.SOFT_SKILLS = [
  'communication','teamwork','leadership','problem solving','problem-solving','adaptability','time management','critical thinking','collaboration','creativity','ownership','mentoring','presentation','analytical',
];
