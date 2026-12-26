import test from 'node:test';
import assert from 'node:assert';
import { revisionStreak, weakTopics, pickMockQuestions } from '../src/insights.js';

const now = new Date(2026, 0, 10, 12);
const review = (day, rating = 'good') => ({ reviewedAt: new Date(2026, 0, day, 12), rating });

test('streak counts consecutive days and survives until a day is missed', () => {
  assert.strictEqual(revisionStreak([{ reviews: [review(8), review(9)] }], now), 2);
  assert.strictEqual(revisionStreak([{ reviews: [review(7)] }], now), 0);
});

test('weak topics are ranked by share of weak ratings', () => {
  const result = weakTopics([
    { topic: 'React', reviews: [review(1, 'hard'), review(2)] },
    { topic: 'Node', reviews: [review(1, 'again')] },
    { topic: 'CSS', reviews: [review(1)] },
  ]);
  assert.deepStrictEqual(result.map((t) => t.topic), ['Node', 'React']);
});

test('mock interview picks at most 5 questions, weakest first', () => {
  const questions = [5, 1, 4, 2, 3, 1].map((box) => ({ box, nextReviewAt: now }));
  assert.deepStrictEqual(pickMockQuestions(questions).map((q) => q.box), [1, 1, 2, 3, 4]);
});

test('mastery, accuracy and daily activity come from real data', async () => {
  const { mastery, accuracy, dailyActivity } = await import('../src/insights.js');
  const questions = [{ box: 1, reviews: [review(10, 'good'), review(9, 'again')] }, { box: 5, reviews: [] }];
  assert.strictEqual(mastery(questions), 50);
  assert.strictEqual(accuracy(questions), 50);
  assert.strictEqual(accuracy([]), null);
  assert.deepStrictEqual(dailyActivity(questions, 3, now).map((d) => d.count), [0, 1, 1]);
});
