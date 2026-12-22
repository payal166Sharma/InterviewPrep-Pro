require('dotenv').config();
const config = require('./config');
const { sequelize, ensureDatabase } = require('./config/db');
require('./models');
const app = require('./app');
const { seedQuestions } = require('./seeders/seedQuestions');

async function start() {
  if (!config.jwtSecret || config.jwtSecret.length < 16 || config.jwtSecret.startsWith('change_this')) {
    console.error('\n[Config error] JWT_SECRET is missing or still the example value.\nOpen server\\.env and set JWT_SECRET to a long random string.\n');
    process.exit(1);
  }
  try {
    await ensureDatabase();
    await sequelize.authenticate();
    await sequelize.sync();
    await seedQuestions();
  } catch (err) {
    console.error('\n[Database error]', err.message);
    console.error('Check that MySQL is running and that DB_HOST, DB_USER, DB_PASSWORD in server\\.env are correct.\n');
    process.exit(1);
  }
  app.listen(config.port, () => {
    const { status } = require('./services/aiService');
    console.log(`\nInterviewPrep Pro API running on http://localhost:${config.port}/api  (AI mode: ${status().mode})\n`);
  });
}
start();
