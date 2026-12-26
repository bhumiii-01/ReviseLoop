const express = require('express');
const cors = require('cors');
const questionRoutes = require('./routes/questions');
const authRoutes = require('./routes/auth');
const requireAuth = require('./middleware/requireAuth');
const errorHandler = require('./middleware/errorHandler');

// The app is kept separate from server.js so tests can use it without a real port.
const app = express();

app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173' }));
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/questions', requireAuth, questionRoutes);

app.use((req, res) => res.status(404).json({ error: 'Route not found' }));
app.use(errorHandler);

module.exports = app;
