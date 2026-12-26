// Spaced repetition: a question sits in a "box" from 1 (weak) to 5 (strong).
// The higher the box, the longer the wait before it comes back.
const INTERVAL_DAYS = [1, 2, 4, 8, 16];
const MAX_BOX = INTERVAL_DAYS.length;
const DAY_MS = 24 * 60 * 60 * 1000;

// How far each rating moves a question.
const BOX_CHANGE = {
  again: -MAX_BOX, // forgot it: back to box 1
  hard: 0,
  good: 1,
  easy: 2,
};
const RATINGS = Object.keys(BOX_CHANGE);

function schedule(currentBox, rating, now = new Date()) {
  if (!RATINGS.includes(rating)) {
    throw new RangeError(`Unknown rating: ${rating}`);
  }

  const box = Math.min(MAX_BOX, Math.max(1, currentBox + BOX_CHANGE[rating]));
  const nextReviewAt = new Date(now.getTime() + INTERVAL_DAYS[box - 1] * DAY_MS);

  return { box, nextReviewAt };
}

const HOUR_MS = 60 * 60 * 1000;

// The latest a review should happen: one day before an upcoming interview
// (but at least an hour from now). Returns null if there is no upcoming interview.
function interviewCutoff(interviewDate, now = new Date()) {
  const interview = new Date(interviewDate || NaN);
  if (Number.isNaN(interview.getTime()) || interview <= now) return null;
  return new Date(Math.min(interview.getTime(), Math.max(interview.getTime() - DAY_MS, now.getTime() + HOUR_MS)));
}

// Applies a review. Practising early (as in a mock interview) must not push a
// question further away, so only "again" reschedules a question that is not due.
function applyReview(question, rating, { now = new Date(), interviewDate } = {}) {
  const early = question.nextReviewAt > now;
  const next =
    early && rating !== 'again'
      ? { box: question.box, nextReviewAt: question.nextReviewAt }
      : schedule(question.box, rating, now);

  const cutoff = interviewCutoff(interviewDate, now);
  if (cutoff && next.nextReviewAt > cutoff) next.nextReviewAt = cutoff;
  return next;
}

module.exports = { schedule, applyReview, interviewCutoff, RATINGS, MAX_BOX };
