import { useEffect, useState } from 'react';

const SECONDS = 120;
const RATINGS = ['again', 'hard', 'good', 'easy'];

// One question at a time. The parent gives it a "key", so state and timer reset for each question.
function MockQuestion({ question, onRate }) {
  const [seconds, setSeconds] = useState(SECONDS);
  const [revealed, setRevealed] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (revealed || seconds === 0) return undefined;
    const timer = setTimeout(() => setSeconds(seconds - 1), 1000);
    return () => clearTimeout(timer);
  }, [seconds, revealed]);

  async function rate(rating) {
    setSaving(true);
    try {
      await onRate(rating);
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  }

  const showAnswer = revealed || seconds === 0;

  return (
    <div className="card">
      <p className="meta">{question.topic}</p>
      <h3>{question.prompt}</h3>
      <progress aria-label="Time left" value={seconds} max={SECONDS} />
      <p className="timer">
        {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, '0')}
      </p>
      {seconds === 0 && <p className="error">Time is up.</p>}
      {showAnswer ? (
        <>
          <p className="answer">{question.answer || 'No answer saved.'}</p>
          <div className="row">
            <span>How did you do?</span>
            {RATINGS.map((rating) => (
              <button key={rating} disabled={saving} onClick={() => rate(rating)}>
                {rating}
              </button>
            ))}
          </div>
        </>
      ) : (
        <button onClick={() => setRevealed(true)}>Show answer</button>
      )}
      {error && <p className="error" role="alert">{error}</p>}
    </div>
  );
}

export default function MockInterview({ questions, onRate, onExit }) {
  const [ratings, setRatings] = useState([]);
  const current = questions[ratings.length];

  async function rate(rating) {
    await onRate(current, rating);
    setRatings([...ratings, rating]);
  }

  if (!current) {
    const strong = ratings.filter((r) => r === 'good' || r === 'easy').length;
    return (
      <div className="card">
        <h2>Interview complete</h2>
        <p>
          You answered {strong} of {questions.length} well.
        </p>
        <ul>
          {questions.map((question, i) => (
            <li key={question._id}>
              {question.prompt}: {ratings[i]}
            </li>
          ))}
        </ul>
        <button onClick={onExit}>Back to questions</button>
      </div>
    );
  }

  return (
    <>
      <div className="row">
        <h2>
          Question {ratings.length + 1} of {questions.length}
        </h2>
        <button onClick={onExit}>Quit</button>
      </div>
      <MockQuestion key={current._id} question={current} onRate={rate} />
    </>
  );
}
