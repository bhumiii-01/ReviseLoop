// Pure functions that turn review history into useful information.

// Consecutive days with at least one review. The streak stays alive until a whole day is missed.
export function revisionStreak(questions, now = new Date()) {
  const days = new Set(
    questions.flatMap((q) => q.reviews.map((r) => new Date(r.reviewedAt).toDateString()))
  );
  const day = new Date(now);
  if (!days.has(day.toDateString())) day.setDate(day.getDate() - 1);

  let streak = 0;
  while (days.has(day.toDateString())) {
    streak += 1;
    day.setDate(day.getDate() - 1);
  }
  return streak;
}

// Topics ranked by the share of reviews rated "again" or "hard".
export function weakTopics(questions) {
  const totals = new Map();
  for (const { topic, reviews } of questions) {
    for (const { rating } of reviews) {
      const entry = totals.get(topic) || { topic, weak: 0, total: 0 };
      entry.total += 1;
      if (rating === 'again' || rating === 'hard') entry.weak += 1;
      totals.set(topic, entry);
    }
  }
  return [...totals.values()]
    .filter((t) => t.weak > 0)
    .sort((a, b) => b.weak / b.total - a.weak / a.total || b.weak - a.weak);
}

// Weakest box first; among equals, the one due soonest.
export function pickMockQuestions(questions, count = 5) {
  return [...questions]
    .sort((a, b) => a.box - b.box || new Date(a.nextReviewAt) - new Date(b.nextReviewAt))
    .slice(0, count);
}

export function confidenceMessage(confidence, rating) {
  const struggled = rating === 'again' || rating === 'hard';
  if (confidence === 'high' && struggled) return 'You felt sure but struggled. Revisit this one.';
  if (confidence === 'low' && !struggled) return 'You knew more than you thought.';
  return 'Review saved.';
}

// The interview date is chosen as a calendar day in the user's own time zone.
export const toInterviewTime = (day) => (day ? new Date(`${day}T00:00:00`).toISOString() : undefined);

// Average progress through the boxes: box 1 = 0%, box 5 = 100%.
export const mastery = (questions) =>
  questions.length
    ? Math.round((questions.reduce((sum, q) => sum + (q.box - 1) / 4, 0) / questions.length) * 100)
    : 0;

// Share of all reviews rated "good" or "easy", or null before the first review.
export function accuracy(questions) {
  const reviews = questions.flatMap((q) => q.reviews);
  if (!reviews.length) return null;
  const good = reviews.filter((r) => r.rating === 'good' || r.rating === 'easy').length;
  return Math.round((good / reviews.length) * 100);
}

// Number of reviews on each of the last "days" days, oldest first.
export function dailyActivity(questions, days, now = new Date()) {
  const reviewed = questions.flatMap((q) => q.reviews.map((r) => new Date(r.reviewedAt).toDateString()));
  return Array.from({ length: days }, (_, i) => {
    const date = new Date(now);
    date.setDate(date.getDate() - (days - 1 - i));
    return { date, count: reviewed.filter((d) => d === date.toDateString()).length };
  });
}
