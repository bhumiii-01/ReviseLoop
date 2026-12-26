import { useState } from 'react';

const RATINGS = ['again', 'hard', 'good', 'easy'];
const CONFIDENCE = ['low', 'medium', 'high'];

export default function QuestionCard({ question, onReview, onEdit, onDelete }) {
  const [showAnswer, setShowAnswer] = useState(false);
  const [confidence, setConfidence] = useState('');
  const [busy, setBusy] = useState(false);
  const due = new Date(question.nextReviewAt) <= new Date();

  // Disable the buttons while a request runs, to prevent double clicks.
  async function run(action) {
    setBusy(true);
    try {
      await action();
    } finally {
      setBusy(false);
    }
  }

  function reveal(level) {
    setConfidence(level);
    setShowAnswer(true);
  }

  function hide() {
    setConfidence('');
    setShowAnswer(false);
  }

  return (
    <li className={`card question box-${question.box}`}>
      <p className="meta">
        {question.topic} · Box {question.box} of 5 ·{' '}
        {due ? 'Due now' : `Next: ${new Date(question.nextReviewAt).toLocaleDateString()}`}
      </p>
      <h3>{question.prompt}</h3>

      {due && !showAnswer && (
        <div className="row">
          <span>How sure are you?</span>
          {CONFIDENCE.map((level) => (
            <button key={level} onClick={() => reveal(level)}>
              {level}
            </button>
          ))}
        </div>
      )}
      {showAnswer && <p className="answer">{question.answer || 'No answer saved.'}</p>}

      <div className="row">
        <button onClick={showAnswer ? hide : () => reveal('')}>
          {showAnswer ? 'Hide answer' : 'Show answer'}
        </button>
        <button onClick={() => onEdit(question)}>Edit</button>
        <button disabled={busy} onClick={() => run(() => onDelete(question))}>Delete</button>
      </div>

      {showAnswer && due && (
        <div className="row">
          <span>How did you do?</span>
          {RATINGS.map((rating) => (
            <button
              key={rating}
              disabled={busy}
              onClick={() => run(() => onReview(question, rating, confidence || undefined))}
            >
              {rating}
            </button>
          ))}
        </div>
      )}
    </li>
  );
}
