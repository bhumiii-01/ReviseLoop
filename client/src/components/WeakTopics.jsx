import { useEffect, useState } from 'react';
import { api } from '../api.js';

// A "miss" is a review rated "again" or "hard".
function findWeakTopics(questions) {
  const totals = new Map();
  for (const { topic, reviews } of questions) {
    const entry = totals.get(topic) || { topic, misses: 0, total: 0 };
    entry.total += reviews.length;
    entry.misses += reviews.filter((r) => r.rating === 'again' || r.rating === 'hard').length;
    totals.set(topic, entry);
  }
  return [...totals.values()]
    .filter((entry) => entry.misses > 0)
    .sort((a, b) => b.misses / b.total - a.misses / a.total || b.misses - a.misses);
}

// "version" changes whenever the question list reloads, which refreshes the report.
export default function WeakTopics({ version }) {
  const [topics, setTopics] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    api.list({})
      .then((all) => {
        if (cancelled) return;
        setTopics(findWeakTopics(all));
        setError('');
      })
      .catch((err) => !cancelled && setError(err.message));
    return () => {
      cancelled = true;
    };
  }, [version]);

  return (
    <section className="card">
      <h2>Weak topics</h2>
      {error && <p className="error">{error}</p>}
      {!error && topics.length === 0 && <p>No weak topics yet.</p>}
      <ul>
        {topics.map(({ topic, misses, total }) => (
          <li key={topic}>
            {topic}: {misses} of {total} reviews rated again or hard ({Math.round((misses / total) * 100)}%)
          </li>
        ))}
      </ul>
    </section>
  );
}
