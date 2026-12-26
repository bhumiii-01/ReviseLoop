import { useCallback, useEffect, useState } from 'react';
import { setSession } from './api.js';
import { read, write } from './storage.js';
import AuthScreen from './components/AuthScreen.jsx';
import Workspace from './Workspace.jsx';

const SESSION_KEY = 'reviseloop.session';
const THEME_KEY = 'reviseloop.theme.v2';

function readSession() {
  try {
    return JSON.parse(read(SESSION_KEY, 'null'));
  } catch {
    return null;
  }
}

// Decides between the login screen and the app, and owns the theme.
export default function App() {
  const [session, setSessionState] = useState(readSession);
  const [theme, setTheme] = useState(() => read(THEME_KEY, 'dark'));

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    write(THEME_KEY, theme);
  }, [theme]);

  const logout = useCallback(() => {
    setSessionState(null);
    write(SESSION_KEY, 'null');
  }, []);

  function login(newSession) {
    setSessionState(newSession);
    write(SESSION_KEY, JSON.stringify(newSession));
  }

  // Set during render so the token is ready before the app makes its first request.
  setSession(session?.token, logout);

  const themeButton = (
    <button
      role="switch"
      aria-checked={theme === 'dark'}
      aria-label="Dark mode"
      onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
    >
      {theme === 'light' ? '🌙' : '☀️'}
    </button>
  );

  return session ? (
    <Workspace key={session.user.email} user={session.user} onLogout={logout} themeButton={themeButton} />
  ) : (
    <AuthScreen onLogin={login} themeButton={themeButton} />
  );
}
