import { useState } from 'react';

export default function InterviewDate({ interviewDay, onSetInterview }) {
  const [day, setDay] = useState(interviewDay);

  return (
    <section className="card" id="interview">
      <h2>Interview date</h2>
      <p className="muted">Reviews are scheduled to finish before it.</p>
      <div className="row">
        <input aria-label="Interview date" type="date" value={day} onChange={(e) => setDay(e.target.value)} />
        <button className="primary" disabled={!day} onClick={() => onSetInterview(day)}>Set</button>
        {interviewDay && (
          <button
            onClick={() => {
              setDay('');
              onSetInterview('');
            }}
          >
            Clear
          </button>
        )}
      </div>
    </section>
  );
}
