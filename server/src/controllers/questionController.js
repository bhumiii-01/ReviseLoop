const Question = require('../models/Question');
const { applyReview, interviewCutoff, RATINGS } = require('../services/scheduler');
const HttpError = require('../utils/HttpError');

// Only these fields may be set by the client. Scheduling fields are server-controlled.
const EDITABLE_FIELDS = ['prompt', 'answer', 'topic'];

function pickEditable(body = {}) {
  return Object.fromEntries(
    EDITABLE_FIELDS.filter((field) => body[field] !== undefined).map((field) => [field, body[field]])
  );
}

function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Filtering by owner means one user can never read or change another's question.
async function findOr404(req) {
  const question = await Question.findOne({ _id: req.params.id, owner: req.userId });
  if (!question) throw new HttpError(404, 'Question not found');
  return question;
}

// GET /api/questions?topic=React&search=hook&due=true
async function listQuestions(req, res) {
  const { topic, search, due } = req.query;
  const filter = { owner: req.userId };

  if (typeof topic === 'string' && topic) filter.topic = topic;
  if (typeof search === 'string' && search) {
    filter.prompt = { $regex: escapeRegex(search), $options: 'i' };
  }
  if (due === 'true') filter.nextReviewAt = { $lte: new Date() };

  // Most overdue first; among equals, weakest first.
  const questions = await Question.find(filter).sort({ nextReviewAt: 1, box: 1 });
  res.json(questions);
}

async function getQuestion(req, res) {
  res.json(await findOr404(req));
}

async function createQuestion(req, res) {
  const question = await Question.create({ ...pickEditable(req.body), owner: req.userId });
  res.status(201).json(question);
}

async function updateQuestion(req, res) {
  const question = await findOr404(req);
  question.set(pickEditable(req.body));
  await question.save(); // runs schema validation
  res.json(question);
}

async function deleteQuestion(req, res) {
  const question = await findOr404(req);
  await question.deleteOne();
  res.status(204).end();
}

// POST /api/questions/:id/reviews  { "rating": "good", "confidence": "high", "interviewDate": "..." }
async function reviewQuestion(req, res) {
  const { rating, confidence, interviewDate } = req.body || {};
  if (!RATINGS.includes(rating)) {
    throw new HttpError(400, `Rating must be one of: ${RATINGS.join(', ')}`);
  }

  const question = await findOr404(req);
  const now = new Date();
  question.set(applyReview(question, rating, { now, interviewDate }));
  question.reviews.push({ rating, confidence, reviewedAt: now });
  await question.save();
  res.json(question);
}

// POST /api/questions/reschedule  { "interviewDate": "..." }
// Pulls every review that falls too late forward, to before the interview.
async function rescheduleForInterview(req, res) {
  const cutoff = interviewCutoff(req.body?.interviewDate);
  if (!cutoff) throw new HttpError(400, 'Interview date must be in the future');

  const result = await Question.updateMany(
    { owner: req.userId, nextReviewAt: { $gt: cutoff } },
    { nextReviewAt: cutoff }
  );
  res.json({ updated: result.modifiedCount });
}

module.exports = {
  rescheduleForInterview,
  listQuestions,
  getQuestion,
  createQuestion,
  updateQuestion,
  deleteQuestion,
  reviewQuestion,
};
