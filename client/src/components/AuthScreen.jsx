import { useState } from 'react';
import { api } from '../api.js';

// The server checks this again; checking here just gives faster feedback.
const EMAIL_PATTERN = /^[A-Za-z0-9._%+-]+@([A-Za-z0-9]([A-Za-z0-9-]*[A-Za-z0-9])?\.)+[A-Za-z]{2,}$/;

export default function AuthScreen({ onLogin, themeButton }) {
  const [mode, setMode] = useState('login');
  const [values, setValues] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const signingUp = mode === 'signup';

  const change = (e) => setValues({ ...values, [e.target.name]: e.target.value });

  async function submit(event) {
    event.preventDefault();
    if (signingUp && !values.name.trim()) return setError('Name is required');
    if (!EMAIL_PATTERN.test(values.email.trim())) {
      return setError('Enter a valid email address, like name@example.com');
    }
    if (values.password.length < 8) return setError('Password must be at least 8 characters');
    setBusy(true);
    setError('');
    try {
      onLogin(await (signingUp ? api.signup(values) : api.login(values)));
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <div className="auth">
      <div className="auth-theme">{themeButton}</div>
      <form className="card" onSubmit={submit} noValidate>
        <h1><img src="/favicon.svg" alt="" className="logo" /> ReviseLoop</h1>
        <p className="muted">
          {signingUp ? 'Create your account.' : 'Log in to continue revising.'}
        </p>
        {signingUp && (
          <label>
            Name
            <input name="name" value={values.name} onChange={change} autoComplete="name" />
          </label>
        )}
        <label>
          Email
          <input name="email" type="email" value={values.email} onChange={change} autoComplete="email" />
        </label>
        <label htmlFor="password">Password</label>
        <div className="password">
          <input
            id="password"
            name="password"
            type={showPassword ? 'text' : 'password'}
            value={values.password}
            onChange={change}
            autoComplete={signingUp ? 'new-password' : 'current-password'}
          />
          <button
            type="button"
            className="eye"
            aria-label="Show password"
            aria-pressed={showPassword}
            onClick={() => setShowPassword(!showPassword)}
          >
            {showPassword ? '🙈' : '👁️'}
          </button>
        </div>
        {signingUp && (
          <p className={values.password.length >= 8 ? 'rule met' : 'rule'}>
            {values.password.length >= 8 ? '✓' : '○'} At least 8 characters
          </p>
        )}
        {error && <p className="error" role="alert">{error}</p>}
        <button type="submit" disabled={busy}>
          {busy ? 'Please wait…' : signingUp ? 'Sign up' : 'Log in'}
        </button>
        <button
          type="button"
          className="link"
          onClick={() => {
            setMode(signingUp ? 'login' : 'signup');
            setError('');
          }}
        >
          {signingUp ? 'Have an account? Log in' : 'New here? Sign up'}
        </button>
      </form>
    </div>
  );
}
