import { useState } from 'react';
import { useApp } from '../context/AppContext.jsx';
import { GRADES, KEY_LEVEL_PRESETS, MINDSET_AFTER, MINDSET_BEFORE, TARGET_RR } from '../lib/constants.js';
import { todayISO } from '../lib/format.js';
import Modal from './Modal.jsx';

const EMPTY = { symbol: '', date: '', time: '09:00', direction: 'Long', entry: '', exit: '', pnl: '', grade: '', targetRR: '1:2', actualRR: '', session: '', strategy: '', risk: '', mindsetBefore: '', mindsetAfter: '', mistakes: [], confluences: [], keyLevels: [], notes: '', screenshots: [] };

export default function TradeForm() {
  const { ui, setUi, accounts, selected, lists, saveTrade, upload } = useApp();
  const editing = ui.form?._id;
  const [f, setF] = useState(() => ({
    ...EMPTY, date: todayISO(), ...ui.form,
    account: ui.form?.account || (selected !== 'all' ? selected : accounts[0]?._id) || '',
    time: (ui.form?.time || '09:00').slice(0, 5),
  }));
  const [customRR, setCustomRR] = useState(f.targetRR && !TARGET_RR.includes(f.targetRR));
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const close = () => setUi((u) => ({ ...u, form: null }));
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const toggle = (k, v) => {
    if (k === 'mistakes' && v === 'None') return setF({ ...f, mistakes: f.mistakes.includes('None') ? [] : ['None'] });
    const cur = f[k].filter((x) => !(k === 'mistakes' && x === 'None'));
    setF({ ...f, [k]: cur.includes(v) ? cur.filter((x) => x !== v) : [...cur, v] });
  };

  async function submit(e) {
    e.preventDefault();
    setErr('');
    if (!accounts.length) return setErr('Add a trading account first (+ Add in the Trading Accounts bar).');
    if (!f.symbol.trim()) return setErr('Instrument is required.');
    if (f.pnl === '' || isNaN(Number(f.pnl))) return setErr('Net P&L ($) is required.');
    setBusy(true);
    try {
      const num = (v) => (v === '' || v === null || v === undefined ? undefined : Number(v));
      await saveTrade({ ...f, symbol: f.symbol.trim().toUpperCase(), time: f.time.length === 5 ? f.time + ':00' : f.time, pnl: Number(f.pnl), entry: num(f.entry), exit: num(f.exit), risk: num(f.risk) }, editing);
      close();
    } catch (x) { setErr(x.message); } finally { setBusy(false); }
  }

  async function addShots(files) {
    try { const urls = await upload(files); setF((p) => ({ ...p, screenshots: [...p.screenshots, ...urls] })); } catch (x) { setErr(x.message); }
  }

  const Sel = ({ k, opts, ph }) => (
    <select className="input" value={f[k]} onChange={set(k)}><option value="">{ph}</option>{opts.map((o) => <option key={o}>{o}</option>)}</select>
  );
  const ChipGroup = ({ k, opts }) => (
    <div className="chips">{opts.map((o) => <button type="button" key={o} className={'chip' + (f[k].includes(o) ? ' on' : '')} onClick={() => toggle(k, o)}>{o}</button>)}</div>
  );

  return (
    <Modal title={editing ? 'Edit Trade' : 'Log New Trade'} icon="📊" onClose={close} width={900}>
      <form onSubmit={submit}>
        <div className="row" style={{ marginBottom: 6 }}>
          <label className="lbl" style={{ margin: 0 }}>Account</label>
          <select className="input" style={{ width: 200 }} value={f.account} onChange={set('account')}>
            {accounts.map((a) => <option key={a._id} value={a._id}>{a.name}</option>)}
          </select>
          <span className="spacer" />
          <button type="button" className="btn sm" onClick={() => setUi((u) => ({ ...u, settings: 'lists' }))}>📝 Manage Lists</button>
        </div>

        <div className="section-lbl">Price & P&L</div>
        <div className="grid4">
          <div><label className="lbl">Instrument</label><input className="input" placeholder="e.g. XAUUSD" value={f.symbol} onChange={set('symbol')} autoFocus /></div>
          <div><label className="lbl">Date</label><input type="date" className="input" value={f.date} onChange={set('date')} required /></div>
          <div><label className="lbl">Entry time</label><input type="time" className="input" value={f.time} onChange={set('time')} /></div>
          <div><label className="lbl">Direction</label><select className="input" value={f.direction} onChange={set('direction')}><option>Long</option><option>Short</option></select></div>
        </div>
        <div className="grid3" style={{ marginTop: 12 }}>
          <div><label className="lbl">Entry price ($)</label><input type="number" step="any" className="input" placeholder="e.g. 2150.00" value={f.entry ?? ''} onChange={set('entry')} /></div>
          <div><label className="lbl">Exit price ($)</label><input type="number" step="any" className="input" placeholder="e.g. 2165.00 (optional)" value={f.exit ?? ''} onChange={set('exit')} /></div>
          <div><label className="lbl">Net P&L ($)</label><input type="number" step="any" className="input" placeholder="e.g. 85.00 or -42.50" value={f.pnl} onChange={set('pnl')} /></div>
        </div>

        <div className="section-lbl">Trade details</div>
        <div className="grid4">
          <div><label className="lbl">Grade</label>{Sel({ k: "grade", opts: GRADES, ph: "Grade" })}</div>
          <div><label className="lbl">Target RR</label>
            {customRR ? <input className="input" placeholder="1:7" value={f.targetRR} onChange={set('targetRR')} />
              : <select className="input" value={f.targetRR} onChange={(e) => (e.target.value === 'custom' ? (setCustomRR(true), setF({ ...f, targetRR: '' })) : set('targetRR')(e))}>
                {TARGET_RR.map((o) => <option key={o}>{o}</option>)}<option value="custom">Custom</option></select>}
          </div>
          <div><label className="lbl">Actual RR</label><input className="input" placeholder="e.g. 1:2.5 (Optional)" value={f.actualRR} onChange={set('actualRR')} /></div>
          <div><label className="lbl">Session</label>{Sel({ k: "session", opts: lists.sessions, ph: "Session" })}</div>
          <div><label className="lbl">Strategy</label>{Sel({ k: "strategy", opts: lists.strategies, ph: "Strategy" })}</div>
          <div><label className="lbl">Risk ($)</label><input type="number" step="any" className="input" placeholder="Risk $ (Optional)" value={f.risk ?? ''} onChange={set('risk')} /></div>
        </div>

        <div className="section-lbl">Psychology</div>
        <div className="grid2">
          <div><label className="lbl">Mindset before</label>{Sel({ k: "mindsetBefore", opts: MINDSET_BEFORE, ph: "Mindset" })}</div>
          <div><label className="lbl">Mindset after</label>{Sel({ k: "mindsetAfter", opts: MINDSET_AFTER, ph: "Mindset" })}</div>
        </div>
        <div className="section-lbl">Mistakes — select all that apply</div>
        {ChipGroup({ k: "mistakes", opts: lists.mistakes.filter((m) => m !== 'None') })}
        <div className="chips" style={{ marginTop: 6 }}><button type="button" className={'chip' + (f.mistakes.includes('None') ? ' on' : '')} onClick={() => toggle('mistakes', 'None')}>✓ None — clean execution</button></div>

        <div className="section-lbl">Confluences — select all that apply</div>
        {ChipGroup({ k: "confluences", opts: lists.confluences })}

        <div className="section-lbl row">Key levels
          <span className="spacer" />
          {Object.entries(KEY_LEVEL_PRESETS).map(([name, lv]) => (
            <button type="button" key={name} className="btn sm" title="Apply preset" onClick={() => setF({ ...f, keyLevels: [...new Set([...f.keyLevels, ...lv])] })}>⚙️ {name}</button>
          ))}
        </div>
        {ChipGroup({ k: "keyLevels", opts: lists.keyLevels })}
        {!f.keyLevels.length && <div className="tiny muted" style={{ marginTop: 6 }}>No key levels selected — use presets above or add in Settings → Lists</div>}

        <div className="section-lbl">Trade rationale & notes</div>
        <textarea className="input" rows={3} value={f.notes} onChange={set('notes')} placeholder="Why did you take this trade? What did you learn?" />

        <div className="section-lbl">📸 Chart screenshots</div>
        <label className="card row" style={{ borderStyle: 'dashed', cursor: 'pointer', justifyContent: 'center', flexDirection: 'column' }}>
          <span style={{ fontSize: 22 }}>📸</span><b className="small">Attach chart screenshots</b><span className="tiny muted">PNG, JPG, WebP — select multiple, saved with trade</span>
          <input type="file" accept="image/png,image/jpeg,image/webp" multiple hidden onChange={(e) => e.target.files.length && addShots(e.target.files)} />
        </label>
        {!!f.screenshots.length && (
          <div className="row wrap" style={{ marginTop: 8 }}>
            {f.screenshots.map((u) => (
              <div key={u} style={{ position: 'relative' }}>
                <a href={u} target="_blank" rel="noreferrer"><img src={u} alt="" style={{ width: 120, height: 75, objectFit: 'cover', borderRadius: 8, border: '1px solid var(--border)' }} /></a>
                <button type="button" className="icon-btn" style={{ position: 'absolute', top: 2, right: 2, width: 22, height: 22 }} onClick={() => setF({ ...f, screenshots: f.screenshots.filter((x) => x !== u) })}>×</button>
              </div>
            ))}
          </div>
        )}

        {err && <div className="red small" style={{ marginTop: 12 }}>{err}</div>}
        <div className="row" style={{ marginTop: 16 }}>
          <span className="spacer" />
          <button type="button" className="btn" onClick={close}>Cancel</button>
          <button className="btn primary" disabled={busy}>✓ {editing ? 'Save Changes' : 'Log Trade'}</button>
        </div>
      </form>
    </Modal>
  );
}
