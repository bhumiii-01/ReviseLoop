import { useCallback, useEffect, useState } from 'react';
import { api } from './api.js';
import { read, write } from './storage.js';
import Topbar from './components/Topbar.jsx';
import {
  accuracy,
  confidenceMessage,
  mastery,
  pickMockQuestions,
  revisionStreak,
  toInterviewTime,
  weakTopics,
  dailyActivity,
} from './insights.js';
import QuestionForm from './components/QuestionForm.jsx';
import QuestionCard from './components/QuestionCard.jsx';
import MockInterview from './components/MockInterview.jsx';
import InterviewDate from './components/InterviewDate.jsx';
import Confetti from './components/Confetti.jsx';
import Modal from './components/Modal.jsx';
import { ActivityGrid, Donut, ProgressChart, STAGES } from './components/Charts.jsx';

const DAILY_GOAL = 10;

const isDue = (question) => new Date(question.nextReviewAt) <= new Date();
const scrollTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });

export default function Workspace({ user, onLogout, themeButton }) {
  const dateKey = `reviseloop.interviewDay.${user.email}`;
  const [questions, setQuestions] = useState([]);
  const [search, setSearch] = useState('');
  const [topic, setTopic] = useState('');
  const [box, setBox] = useState(0); // 0 means all boxes
  const [dueOnly, setDueOnly] = useState(false);
  const [form, setForm] = useState(null); // null, 'new' or the question being edited
  const [practiceId, setPracticeId] = useState(null);
  const [mock, setMock] = useState(null);
  const [interviewDay, setInterviewDay] = useState(() => read(dateKey, ''));
  const [party, setParty] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const load = useCallback(async () => {
    try {
      setQuestions(await api.list());
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // Runs an action, then refreshes the list and shows any error.
  async function act(action) {
    setNotice('');
    try {
      await action();
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function save(values) {
    if (form === 'new') await api.create(values);
    else await api.update(form._id, values);
    setForm(null);
    await load();
  }

  const review = (question, rating, confidence) =>
    api.review(question._id, { rating, confidence, interviewDate: toInterviewTime(interviewDay) });

  const reviewFromCard = (question, rating, confidence) =>
    act(async () => {
      await review(question, rating, confidence);
      setNotice(confidenceMessage(confidence, rating));
      setPracticeId(null);
      if (rating === 'good' || rating === 'easy') setParty((n) => n + 1);
    });

  const setInterview = (day) =>
    act(async () => {
      if (day) {
        const { updated } = await api.reschedule(toInterviewTime(day));
        setNotice(`Interview date saved. ${updated} review(s) moved earlier.`);
      }
      setInterviewDay(day);
      write(dateKey, day);
    });

  const remove = (question) => {
    if (!window.confirm('Delete this question?')) return undefined;
    setPracticeId(null);
    return act(() => api.remove(question._id));
  };

  const topics = [...new Set(questions.map((q) => q.topic))].sort();
  const activeTopic = topics.includes(topic) ? topic : '';
  const visible = questions.filter(
    (q) =>
      `${q.prompt} ${q.topic}`.toLowerCase().includes(search.toLowerCase()) &&
      (!activeTopic || q.topic === activeTopic) &&
      (!box || q.box === box) &&
      (!dueOnly || isDue(q))
  );
  const due = questions.filter(isDue);
  const weak = weakTopics(questions);
  const streak = revisionStreak(questions);
  const score = accuracy(questions);
  const reviewedToday = dailyActivity(questions, 1)[0].count;
  const daysLeft = interviewDay
    ? Math.ceil((new Date(`${interviewDay}T00:00:00`) - new Date()) / 86400000)
    : 0;
  const practising = questions.find((q) => q._id === practiceId);
  const startMock = () => setMock(pickMockQuestions(questions));

  const stats = [
    { icon: '🔥', value: streak, label: 'Day streak' },
    { icon: '❓', value: questions.length, label: 'Total questions' },
    { icon: '✅', value: score === null ? '–' : `${score}%`, label: 'Accuracy rate' },
    { icon: '⚠️', value: weak.length, label: 'Weak topics' },
  ];

  return (
    <div className="shell">
      {party > 0 && <Confetti key={party} />}

      <aside className="sidebar">
        <div className="brand"><img src="/favicon.svg" alt="" className="logo" /> <span>ReviseLoop</span></div>
        <nav>
          <button onClick={() => scrollTo('top')}>🏠 Dashboard</button>
          <button onClick={() => setForm('new')}>➕ Add Question</button>
          <button onClick={startMock} disabled={!questions.length}>🎤 Mock Interview</button>
          <button onClick={() => scrollTo('analytics')}>📊 Analytics</button>
        </nav>
        <div className="side-box">
          <p>Last 4 weeks</p>
          <ActivityGrid questions={questions} />
          <p className="motto">Revise smart. Crack big!</p>
        </div>
      </aside>

      <main id="top">
        <Topbar
          user={user}
          search={search}
          onSearch={(value) => {
            setSearch(value);
            if (value && !mock) scrollTo('queue');
          }}
          streak={streak}
          daysLeft={daysLeft}
          due={due}
          onAdd={() => setForm('new')}
          onPractise={setPracticeId}
          onStreak={() => scrollTo('analytics')}
          onInterview={() => scrollTo('interview')}
          onLogout={onLogout}
          themeButton={themeButton}
        />
        <header>
          <div>
            <h1>Hello, {user.name}! 👋</h1>
            <p className="muted">Keep going! Your next great interview is closer than you think.</p>
          </div>
        </header>

        {notice && <p className="toast" role="status">{notice}</p>}
        {error && <p className="error" role="alert">{error}</p>}

        {mock ? (
          <MockInterview
            questions={mock}
            onRate={(question, rating) => review(question, rating)}
            onExit={() => {
              setMock(null);
              load();
            }}
          />
        ) : (
          <>
            <section className="card hero">
              <div>
                <h2>{due.length} {due.length === 1 ? 'question' : 'questions'} due today</h2>
                <p className="muted">
                  {weak.length ? `Weakest topics: ${weak.slice(0, 2).map((t) => t.topic).join(', ')}` : 'No weak topics yet.'}
                </p>
                <label className="goal">
                  Daily goal: {reviewedToday}/{DAILY_GOAL}
                  <progress value={reviewedToday} max={DAILY_GOAL} />
                </label>
              </div>
              <button className="primary" disabled={!due.length} onClick={() => setPracticeId(due[0]._id)}>
                Start revising →
              </button>
            </section>

            <div className="stats">
              {stats.map((s) => (
                <div key={s.label} className="card stat">
                  <span className="icon">{s.icon}</span>
                  <div><strong>{s.value}</strong><p className="muted">{s.label}</p></div>
                </div>
              ))}
            </div>

            <div className="boxes">
              {STAGES.map((name, i) => {
                const count = questions.filter((q) => q.box === i + 1).length;
                return (
                  <button
                    key={name}
                    className={`box-card box-${i + 1}`}
                    aria-pressed={box === i + 1}
                    onClick={() => setBox(box === i + 1 ? 0 : i + 1)}
                  >
                    <span>{name}</span>
                    <strong>{count}</strong>
                    <progress value={count} max={questions.length || 1} />
                  </button>
                );
              })}
            </div>

            <div className="columns">
              <div>
                <section className="card" id="analytics">
                  <h2>Your progress</h2>
                  <p className="muted">Reviews per day, last 14 days</p>
                  <ProgressChart questions={questions} />
                </section>

                <section className="card" id="queue">
                  <div className="head">
                    <h2>Question queue <small className="muted">{visible.length}</small></h2>
                    <button className="primary" onClick={() => setForm('new')}>+ Add question</button>
                  </div>
                  <div className="row">
                    {['', ...topics].map((name) => (
                      <button key={name} className="chip" aria-pressed={activeTopic === name} onClick={() => setTopic(name)}>
                        {name || 'All topics'}
                      </button>
                    ))}
                    <label className="toggle">
                      <input type="checkbox" checked={dueOnly} onChange={(e) => setDueOnly(e.target.checked)} />
                      Due only
                    </label>
                  </div>

                  {loading && <p>Loading…</p>}
                  {!loading && !error && !visible.length && (
                    <p>{questions.length ? 'No matching questions.' : 'No questions yet. Add your first one.'}</p>
                  )}
                  <ul className="queue">
                    {visible.map((q) => (
                      <li key={q._id}>
                        <span className="tag">{q.topic}</span>
                        <span className="prompt">{q.prompt}</span>
                        <span className={`tag box-${q.box} status`}>{STAGES[q.box - 1]}</span>
                        <span className="muted">
                          {isDue(q) ? '🔴 Due now' : `📅 ${new Date(q.nextReviewAt).toLocaleDateString()}`}
                        </span>
                        <button onClick={() => setPracticeId(q._id)}>Practice</button>
                      </li>
                    ))}
                  </ul>
                </section>
              </div>

              <div>
                <section className="card mock">
                  <h2>✨ Mock interview</h2>
                  <p>Practise your weakest questions with a 2 minute timer.</p>
                  <span className="bot" aria-hidden="true">🤖</span>
                  <button disabled={!questions.length} onClick={startMock}>Start interview →</button>
                </section>

                <section className="card">
                  <h2>Confidence breakdown</h2>
                  <Donut questions={questions} />
                </section>

                <section className="card">
                  <h2>Weak topics</h2>
                  {!weak.length && <p className="muted">Rate some questions to see this.</p>}
                  {weak.slice(0, 4).map((t) => {
                    const percent = mastery(questions.filter((q) => q.topic === t.topic));
                    return (
                      <label key={t.topic} className="goal">
                        {t.topic} <span className="muted">({percent}% mastery)</span>
                        <progress value={percent} max="100" />
                      </label>
                    );
                  })}
                </section>

                <InterviewDate interviewDay={interviewDay} onSetInterview={setInterview} />
              </div>
            </div>
          </>
        )}
      </main>

      {form && (
        <Modal onClose={() => setForm(null)}>
          <QuestionForm initial={form === 'new' ? null : form} onSave={save} onCancel={() => setForm(null)} />
        </Modal>
      )}
      {practising && (
        <Modal onClose={() => setPracticeId(null)}>
          <ul>
            <QuestionCard
              key={practising._id}
              question={practising}
              onReview={reviewFromCard}
              onEdit={(q) => {
                setPracticeId(null);
                setForm(q);
              }}
              onDelete={remove}
            />
          </ul>
        </Modal>
      )}
    </div>
  );
}
