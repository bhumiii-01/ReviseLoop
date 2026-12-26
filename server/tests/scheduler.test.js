const test = require('node:test');
const assert = require('node:assert');
const { schedule, applyReview, interviewCutoff, MAX_BOX } = require('../src/services/scheduler');

const now = new Date('2026-01-01T00:00:00Z');
const daysFromNow = (date) => (date - now) / (24 * 60 * 60 * 1000);

test('"good" moves up one box and waits longer', () => {
  const result = schedule(1, 'good', now);
  assert.strictEqual(result.box, 2);
  assert.strictEqual(daysFromNow(result.nextReviewAt), 2);
});

test('"again" sends a strong question back to box 1', () => {
  const result = schedule(5, 'again', now);
  assert.strictEqual(result.box, 1);
  assert.strictEqual(daysFromNow(result.nextReviewAt), 1);
});

test('"hard" keeps the same box', () => {
  assert.strictEqual(schedule(3, 'hard', now).box, 3);
});

test('the box never goes above the maximum', () => {
  assert.strictEqual(schedule(MAX_BOX, 'easy', now).box, MAX_BOX);
});

test('an unknown rating is rejected', () => {
  assert.throws(() => schedule(1, 'great', now), RangeError);
});

const later = new Date('2026-01-05T00:00:00Z');

test('practising early does not push a question further away', () => {
  const result = applyReview({ box: 3, nextReviewAt: later }, 'easy', { now });
  assert.strictEqual(result.box, 3);
  assert.strictEqual(result.nextReviewAt, later);
});

test('forgetting an early question still resets it', () => {
  assert.strictEqual(applyReview({ box: 3, nextReviewAt: later }, 'again', { now }).box, 1);
});

test('reviews are pulled to before the interview', () => {
  const result = applyReview({ box: 4, nextReviewAt: now }, 'good', {
    now,
    interviewDate: '2026-01-04T00:00:00Z',
  });
  assert.strictEqual(daysFromNow(result.nextReviewAt), 2);
});

test('a past or missing interview date is ignored', () => {
  assert.strictEqual(interviewCutoff('2025-12-01', now), null);
  assert.strictEqual(interviewCutoff(undefined, now), null);
});

test('the cutoff is never after the interview', () => {
  const interview = new Date(now.getTime() + 30 * 60 * 1000);
  assert.deepStrictEqual(interviewCutoff(interview, now), interview);
});