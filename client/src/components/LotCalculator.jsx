import { useRef, useState } from 'react';
import { useApp } from '../context/AppContext.jsx';
import { INSTRUMENTS } from '../lib/constants.js';
import { money0 } from '../lib/format.js';
import { startingBalance, summary } from '../lib/stats.js';

export default function LotCalculator() {
  const { setUi, accounts, selected, accountTrades } = useApp();
  const bal = Math.round(summary(accountTrades, startingBalance(accounts, selected)).balance) || 10000;
  const [acct, setAcct] = useState(bal);
  const [editAcct, setEditAcct] = useState(false);
  const [inst, setInst] = useState('xau');
  const [mode, setMode] = useState('pct');
  const [risk, setRisk] = useState(1);
  const [slMode, setSlMode] = useState('pips');
  const [sl, setSl] = useState('');
  const [entry, setEntry] = useState('');
  const [custom, setCustom] = useState({ pipValue: 10, pipSize: 0.0001 });
  const [pos, setPos] = useState({ x: Math.max(20, window.innerWidth / 2 - 210), y: 90 });
  const drag = useRef(null);

  const spec = inst === 'custom' ? custom : INSTRUMENTS[inst];
  const riskUSD = mode === 'pct' ? (acct * (Number(risk) || 0)) / 100 : Number(risk) || 0;
  const pips = slMode === 'pips' ? Number(sl) : Math.abs(Number(entry) - Number(sl)) / spec.pipSize;
  const lots = riskUSD > 0 && pips > 0 ? riskUSD / (pips * spec.pipValue) : null;

  const onDown = (e) => {
    drag.current = { dx: e.clientX - pos.x, dy: e.clientY - pos.y };
    const move = (ev) => setPos({ x: ev.clientX - drag.current.dx, y: Math.max(0, ev.clientY - drag.current.dy) });
    const up = () => { window.removeEventListener('mousemove', move); window.removeEventListener('mouseup', up); };
    window.addEventListener('mousemove', move); window.addEventListener('mouseup', up);
  };

  const Toggle = ({ v, set, opts }) => (
    <div className="row" style={{ background: 'var(--soft)', borderRadius: 10, padding: 3, gap: 3 }}>
      {opts.map(([id, l]) => <button key={id} className="btn sm" style={{ flex: 1, justifyContent: 'center', border: 'none', background: v === id ? 'var(--card)' : 'transparent', color: v === id ? 'var(--accent)' : undefined }} onClick={() => set(id)}>{l}</button>)}
    </div>
  );

  return (
    <div className="floating card calc-panel" style={{ left: pos.x, top: pos.y, width: 420, boxShadow: '0 30px 60px -20px rgba(0,0,0,.35)' }}>
      <div className="row" style={{ cursor: 'move', marginBottom: 12 }} onMouseDown={onDown}>
        <span style={{ fontSize: 20 }}>🧮</span>
        <div><b>Lot Size Calculator</b><div className="tiny muted">Drag to move · Know your size before you enter</div></div>
        <span className="spacer" /><button className="icon-btn" onClick={() => setUi((u) => ({ ...u, calc: false }))}>×</button>
      </div>
      <div className="row card" style={{ padding: '8px 12px', background: 'var(--soft)' }}>
        <span className="tiny muted bold">ACCOUNT</span><span className="spacer" />
        {editAcct ? <input className="input" type="number" style={{ width: 120 }} value={acct} autoFocus onChange={(e) => setAcct(Number(e.target.value))} onBlur={() => setEditAcct(false)} />
          : <><b>{money0(acct)}</b><button className="btn sm" style={{ border: 'none', background: 'none' }} onClick={() => setEditAcct(true)}>✏️</button></>}
      </div>
      <label className="lbl" style={{ marginTop: 12 }}>Instrument</label>
      <select className="input" value={inst} onChange={(e) => setInst(e.target.value)}>{Object.entries(INSTRUMENTS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}</select>
      {inst === 'custom' && (
        <div className="grid2" style={{ marginTop: 8 }}>
          <div><label className="lbl">$ per pip per lot</label><input className="input" type="number" value={custom.pipValue} onChange={(e) => setCustom({ ...custom, pipValue: Number(e.target.value) })} /></div>
          <div><label className="lbl">Pip size</label><input className="input" type="number" step="any" value={custom.pipSize} onChange={(e) => setCustom({ ...custom, pipSize: Number(e.target.value) })} /></div>
        </div>
      )}
      <label className="lbl" style={{ marginTop: 12 }}>Risk</label>
      <Toggle v={mode} set={setMode} opts={[['pct', '% Account'], ['fixed', 'Fixed $']]} />
      <div className="row" style={{ marginTop: 6 }}><input className="input" type="number" step="any" value={risk} onChange={(e) => setRisk(e.target.value)} /><span className="small muted" style={{ whiteSpace: 'nowrap' }}>= {money0(riskUSD)}</span></div>
      <label className="lbl" style={{ marginTop: 12 }}>Stop loss</label>
      <Toggle v={slMode} set={setSlMode} opts={[['pips', 'Pips'], ['price', 'Price']]} />
      {slMode === 'pips' ? <input className="input" style={{ marginTop: 6 }} type="number" step="any" placeholder="e.g. 240" value={sl} onChange={(e) => setSl(e.target.value)} />
        : <div className="grid2" style={{ marginTop: 6 }}><input className="input" type="number" step="any" placeholder="Entry price" value={entry} onChange={(e) => setEntry(e.target.value)} /><input className="input" type="number" step="any" placeholder="Stop price" value={sl} onChange={(e) => setSl(e.target.value)} /></div>}
      <div className="card" style={{ marginTop: 14, textAlign: 'center', background: 'var(--accent-soft)', borderColor: 'transparent' }}>
        {lots ? <><div className="tiny muted bold">POSITION SIZE</div><div className="stat-value accent">{lots.toFixed(2)} lots</div><div className="tiny muted">{pips.toFixed(1)} pips · risking {money0(riskUSD)}</div></>
          : <span className="small muted">Fill in the fields to calculate lot size</span>}
      </div>
      <div className="tiny muted" style={{ marginTop: 10 }}>⚠️ Always verify with your broker. Size down during drawdown.</div>
    </div>
  );
}
