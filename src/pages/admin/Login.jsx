import { useState } from 'react';
import { signIn } from '../../lib/adminApi';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError(''); setBusy(true);
    const { error: err } = await signIn(email.trim(), password);
    setBusy(false);
    if (err) setError('Wrong email or password.'); // same message either way, so it doesn't reveal which emails exist
  };

  return (
    <div className="login-wrap">
      <form className="login" onSubmit={submit}>
        <h1>Rushitha Fashions</h1>
        <p className="muted">Shop admin — sign in</p>
        <label className="f"><span>Email</span><input type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required autoFocus /></label>
        <label className="f"><span>Password</span><input type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required /></label>
        {error && <div className="banner err">{error}</div>}
        <button className="btn-main" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
      </form>
    </div>
  );
}
