import { useState } from 'react';
import { useApp } from '../context/AppContext.jsx';

export default function AuthPage() {
  const { auth } = useApp();
  const [mode, setMode] = useState('login');
  const [f, setF] = useState({ email: '', password: '', name: '' });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault(); setErr(''); setBusy(true);
    try { mode === 'login' ? await auth.login(f.email, f.password) : await auth.register(f.email, f.password, f.name); }
    catch (x) { setErr(x.message); } finally { setBusy(false); }
  }

  return (
    <div className="auth-wrap">
      <form className="card col" style={{ width: '100%', maxWidth: 380, gap: 12, padding: 28 }} onSubmit={submit}>
        <div className="brand" style={{ justifyContent: 'center' }}>
          <img src="/logo.svg" alt="Tradexy" />
          <div><div className="brand-name">Tradexy</div><div className="brand-sub">Trading Journal</div></div>
        </div>
        <h2 style={{ margin: '0 0 4px', textAlign: 'center' }}>{mode === 'login' ? 'Welcome back' : 'Create your journal'}</h2>
        <p className="small muted" style={{ margin: 0, textAlign: 'center' }}>{mode === 'login' ? 'Sign in to see your trades.' : 'Starts with a demo account full of sample trades.'}</p>
        {mode === 'register' && <div><label className="lbl">Display name</label><input className="input" value={f.name} onChange={set('name')} placeholder="Trader" /></div>}
        <div><label className="lbl">Email</label><input className="input" type="email" required value={f.email} onChange={set('email')} autoComplete="email" /></div>
        <div><label className="lbl">Password</label><input className="input" type="password" required minLength={6} value={f.password} onChange={set('password')} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} /></div>
        {err && <div className="red small">{err}</div>}
        <button className="btn primary" style={{ justifyContent: 'center', padding: 11 }} disabled={busy}>{busy ? '…' : mode === 'login' ? 'Sign in' : 'Create account'}</button>
        <div className="small muted" style={{ textAlign: 'center' }}>
          {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
          <a href="#" onClick={(e) => { e.preventDefault(); setErr(''); setMode(mode === 'login' ? 'register' : 'login'); }}>{mode === 'login' ? 'Sign up' : 'Sign in'}</a>
        </div>
      </form>
    </div>
  );
}
