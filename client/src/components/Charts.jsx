import { dailyActivity, mastery } from '../insights.js';

export const STAGES = ['New / Shaky', 'Warming Up', 'Getting There', 'Strong', 'Mastered'];

// Line chart of reviews per day, drawn with plain SVG.
export function ProgressChart({ questions }) {
  const days = dailyActivity(questions, 14);
  const max = Math.max(4, ...days.map((d) => d.count));
  const points = days.map((d, i) => [20 + i * 35, 130 - (d.count / max) * 110]);
  const line = points.map((p) => p.join(',')).join(' ');
  const label = (date) => date.toLocaleDateString(undefined, { day: 'numeric', month: 'short' });

  return (
    <svg className="chart" viewBox="0 0 495 160" role="img" aria-label="Reviews per day, last 14 days">
      {[20, 75, 130].map((y) => (
        <line key={y} x1="20" x2="475" y1={y} y2={y} className="grid-line" />
      ))}
      <text x="0" y="24">{max}</text>
      <text x="4" y="134">0</text>
      <polygon points={`20,130 ${line} 475,130`} className="area" />
      <polyline points={line} className="line" />
      {points.map(([x, y], i) => (
        <circle key={x} cx={x} cy={y} r="3.5" className="dot">
          <title>{`${label(days[i].date)}: ${days[i].count} reviews`}</title>
        </circle>
      ))}
      <text x="20" y="152">{label(days[0].date)}</text>
      <text x="475" y="152" textAnchor="end">Today</text>
    </svg>
  );
}

// Donut showing how the questions are spread across the five boxes.
export function Donut({ questions }) {
  let start = 0;
  const slices = STAGES.map((_, i) => {
    const share = questions.length
      ? (questions.filter((q) => q.box === i + 1).length / questions.length) * 100
      : 0;
    const slice = `var(--box${i + 1}) ${start}% ${start + share}%`;
    start += share;
    return slice;
  });

  return (
    <>
      <div
        className="donut"
        style={{ background: questions.length ? `conic-gradient(${slices.join(',')})` : 'var(--line)' }}
      >
        <div>
          <strong>{mastery(questions)}%</strong>
          <span>Ready</span>
        </div>
      </div>
      <ul className="legend">
        {STAGES.map((name, i) => (
          <li key={name} className={`box-${i + 1}`}>{name}</li>
        ))}
      </ul>
    </>
  );
}

// Last four weeks: darker squares mean more reviews.
export function ActivityGrid({ questions }) {
  return (
    <div className="activity">
      {dailyActivity(questions, 28).map(({ date, count }) => (
        <span
          key={date.toDateString()}
          className={`level-${Math.min(count, 3)}`}
          title={`${date.toLocaleDateString()}: ${count} reviews`}
        />
      ))}
    </div>
  );
}
