import { useState } from 'react';

export default function Topbar({
  user, search, onSearch, streak, daysLeft, due, onAdd, onPractise, onStreak, onInterview, onLogout, themeButton,
}) {
  const [menu, setMenu] = useState(''); // '', 'alerts' or 'profile'
  const toggle = (name) => setMenu(menu === name ? '' : name);

  return (
    <div className="topbar" onKeyDown={(e) => e.key === 'Escape' && setMenu('')}>
      <input
        type="search"
        aria-label="Search questions"
        placeholder="Search questions or topics..."
        value={search}
        onChange={(e) => onSearch(e.target.value)}
      />
      <button className="pill streak" onClick={onStreak}>🔥 {streak} day streak</button>
      <button className="pill" onClick={onInterview}>
        📅 {daysLeft > 0 ? `Interview in ${daysLeft} ${daysLeft === 1 ? 'day' : 'days'}` : 'Set interview date'}
      </button>
      <button className="primary" onClick={onAdd}>+ Add Question</button>
      {themeButton}

      <div className="menu-wrap">
        <button aria-label="Notifications" aria-expanded={menu === 'alerts'} onClick={() => toggle('alerts')}>
          🔔{due.length > 0 && <span className="badge">{due.length}</span>}
        </button>
        {menu === 'alerts' && (
          <div className="menu card">
            <strong>{due.length ? 'Due for revision' : 'You are all caught up.'}</strong>
            {due.slice(0, 5).map((q) => (
              <button
                key={q._id}
                onClick={() => {
                  setMenu('');
                  onPractise(q._id);
                }}
              >
                {q.prompt}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="menu-wrap">
        <button
          className="avatar"
          aria-label="Profile"
          aria-expanded={menu === 'profile'}
          onClick={() => toggle('profile')}
        >
          {user.name[0].toUpperCase()}
        </button>
        {menu === 'profile' && (
          <div className="menu card">
            <strong>{user.name}</strong>
            <span className="muted">{user.email}</span>
            <button onClick={onLogout}>Log out</button>
          </div>
        )}
      </div>
    </div>
  );
}
