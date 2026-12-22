const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const path = require('path');
const config = require('./config');
const routes = require('./routes');
const { notFound, errorHandler } = require('./middleware/error');

const app = express();
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(cors({ origin: config.clientUrl, credentials: true }));
app.use(express.json({ limit: '1mb' }));
if (config.env !== 'test') app.use(morgan('dev'));
app.use('/uploads/avatars', express.static(path.join(__dirname, 'uploads', 'avatars'))); // only avatars are public; resumes stay private
app.use('/api', routes);
app.use(notFound);
app.use(errorHandler);

module.exports = app;
