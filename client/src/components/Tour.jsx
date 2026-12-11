import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import { TOUR_STEPS } from '../lib/constants.js';

const ROUTE = { 2: '/', 3: '/analytics', 4: '/analytics', 5: '/calendar', 6: '/psychology', 7: '/trades' };

export default function Tour() {
  const { setUi, saveSettings } = useApp();
  const [i, setI] = useState(0);
  const nav = useNavigate();
  const done = () => { setUi((u) => ({ ...u, tour: false })); saveSettings({ onboardingDone: true }); };
  const go = (n) => { if (n >= TOUR_STEPS.length) return done(); const k = Math.max(0, n); setI(k); if (ROUTE[k]) nav(ROUTE[k]); };

  useEffect(() => {
    const k = (e) => { if (e.key === 'ArrowRight') go(i + 1); if (e.key === 'ArrowLeft') go(i - 1); if (e.key === 'Escape') done(); };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  });

  const [title, body] = TOUR_STEPS[i];
  return (
    <div className="floating card tour-panel" style={{ bottom: 24, right: 24, width: 360, boxShadow: '0 30px 60px -20px rgba(0,0,0,.35)', borderTop: '3px solid var(--accent)' }}>
      <div className="row"><span className="tiny muted">{i + 1} · {TOUR_STEPS.length}</span><span className="spacer" /><button className="icon-btn" onClick={done}>×</button></div>
      <h3 style={{ margin: '6px 0' }}>{title}</h3>
      <p className="small muted" style={{ margin: '0 0 14px' }}>{body}</p>
      <div className="bar" style={{ marginBottom: 12 }}><div style={{ width: `${((i + 1) / TOUR_STEPS.length) * 100}%` }} /></div>
      <div className="row">
        {i === 0 ? <button className="btn" onClick={done}>Skip</button> : <button className="btn" onClick={() => go(i - 1)}>← Back</button>}
        <span className="spacer" />
        <button className="btn primary" onClick={() => go(i + 1)}>{i === 0 ? 'Take the tour →' : i === TOUR_STEPS.length - 1 ? 'Finish ✓' : 'Next →'}</button>
      </div>
    </div>
  );
}
