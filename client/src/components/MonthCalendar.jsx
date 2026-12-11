import { useState } from 'react';
import { useApp } from '../context/AppContext.jsx';
import { iso, money, pct } from '../lib/format.js';
import { byDay, startingBalance } from '../lib/stats.js';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function MonthCalendar({ compact }) {
  const { accountTrades, accounts, selected, openForm } = useApp();
  const now = new Date();
  const [view, setView] = useState('monthly');
  const [y, setY] = useState(now.getFullYear());
  const [m, setM] = useState(now.getMonth());
  const [unit, setUnit] = useState('$');
  const [day, setDay] = useState(null);
  const start = startingBalance(accounts, selected) || 1;
  const days = byDay(accountTrades);
  const fmt = (v) => (unit === '$' ? money(v, true) : pct((v / start) * 100));
  // Short form for small calendar cells: whole dollars / 1-decimal %
  const cellFmt = (v) => (unit === '$' ? (v < 0 ? '-$' : '+$') + Math.abs(Math.round(v)).toLocaleString('en-US') : pct((v / start) * 100, true, 1));
  const years = [...new Set([now.getFullYear() - 2, now.getFullYear() - 1, now.getFullYear(), now.getFullYear() + 1, ...accountTrades.map((t) => +t.date.slice(0, 4))])].sort();

  const shift = (d) => { if (view === 'yearly') return setY(y + d); const n = new Date(y, m + d, 1); setY(n.getFullYear()); setM(n.getMonth()); };
  const monthTotal = (yy, mm) => Object.entries(days).filter(([d]) => d.startsWith(`${yy}-${String(mm + 1).padStart(2, '0')}`)).reduce((s, [, v]) => s + v.net, 0);

  // Build weeks for the month grid
  const first = new Date(y, m, 1), last = new Date(y, m + 1, 0);
  const cells = [...Array(first.getDay()).fill(null), ...Array.from({ length: last.getDate() }, (_, i) => new Date(y, m, i + 1))];
  while (cells.length % 7) cells.push(null);
  const weeks = []; for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  const today = iso(now);

  // This week's summary (compact mode)
  const ws = new Date(now); ws.setDate(now.getDate() - now.getDay());
  const weekTrades = accountTrades.filter((t) => t.date >= iso(ws) && t.date <= today);

  return (
    <div className="card">
      <div className="row wrap" style={{ marginBottom: 12 }}>
        <button className={'pill' + (view === 'monthly' ? ' active' : '')} onClick={() => setView('monthly')}>Monthly</button>
        <button className={'pill' + (view === 'yearly' ? ' active' : '')} onClick={() => setView('yearly')}>Yearly</button>
        <span className="spacer" />
        <button className="icon-btn" onClick={() => shift(-1)}>‹</button>
        {view === 'monthly' && <select className="input" style={{ width: 130 }} value={m} onChange={(e) => setM(+e.target.value)}>{MONTHS.map((n, i) => <option key={n} value={i}>{n}</option>)}</select>}
        <select className="input" style={{ width: 90 }} value={y} onChange={(e) => setY(+e.target.value)}>{years.map((v) => <option key={v}>{v}</option>)}</select>
        <button className="icon-btn" onClick={() => shift(1)}>›</button>
        <button className={'pill' + (unit === '%' ? ' active' : '')} onClick={() => setUnit('%')}>%</button>
        <button className={'pill' + (unit === '$' ? ' active' : '')} onClick={() => setUnit('$')}>$</button>
        <b className="small">Total: {fmt(view === 'monthly' ? monthTotal(y, m) : MONTHS.reduce((s, _, i) => s + monthTotal(y, i), 0))}</b>
      </div>

      {view === 'monthly' ? (
        <div className="cal">
          {DAYS.map((d) => <div key={d} className="cal-h">{d}</div>)}<div className="cal-h week-h">WEEK</div>
          {weeks.map((w, wi) => {
            const wNet = w.filter(Boolean).reduce((s, d) => s + (days[iso(d)]?.net || 0), 0);
            const wCount = w.filter(Boolean).reduce((s, d) => s + (days[iso(d)]?.trades.length || 0), 0);
            return [
              ...w.map((d, di) => {
                if (!d) return <div key={wi + '-' + di} className="cal-cell empty" />;
                const k = iso(d), v = days[k];
                return (
                  <div key={k} className={'cal-cell' + (v ? (v.net >= 0 ? ' win' : ' loss') : '') + (k === today ? ' today' : '')} onClick={() => v && setDay(k)} style={compact ? { minHeight: 52 } : undefined}>
                    <span className="muted">{d.getDate()}</span>
                    {v && <><b className={v.net >= 0 ? 'green' : 'red'}>{cellFmt(v.net)}</b><span className="tiny muted">{v.trades.length} trade{v.trades.length > 1 ? 's' : ''}</span></>}
                  </div>
                );
              }),
              <div key={'w' + wi} className="cal-week"><div className="tiny muted">Week {wi + 1}</div>{wCount ? <><b className={wNet >= 0 ? 'green' : 'red'}>{fmt(wNet)}</b><div className="tiny muted">{wCount} trades</div></> : <span className="tiny muted">—</span>}</div>,
            ];
          })}
        </div>
      ) : (
        <div className="grid4">
          {MONTHS.map((n, i) => {
            const v = monthTotal(y, i);
            const c = accountTrades.filter((t) => t.date.startsWith(`${y}-${String(i + 1).padStart(2, '0')}`)).length;
            return (
              <div key={n} className={'cal-cell' + (c ? (v >= 0 ? ' win' : ' loss') : '')} onClick={() => { setM(i); setView('monthly'); }} style={{ cursor: 'pointer' }}>
                <b>{n}</b>{c ? <><b className={v >= 0 ? 'green' : 'red'}>{fmt(v)}</b><span className="tiny muted">{c} trades</span></> : <span className="tiny muted">No trades</span>}
              </div>
            );
          })}
        </div>
      )}

      {compact && (
        <div className="card" style={{ marginTop: 14, textAlign: 'center', background: 'var(--card2)' }}>
          {weekTrades.length ? (
            <><div className="card-title">This week</div><b className={weekTrades.reduce((s, t) => s + t.pnl, 0) >= 0 ? 'green' : 'red'} style={{ fontSize: 20 }}>{money(weekTrades.reduce((s, t) => s + t.pnl, 0), true)}</b>
              <div className="small muted">{weekTrades.length} trades · {Math.round((weekTrades.filter((t) => t.pnl > 0).length / weekTrades.length) * 100)}% win rate</div></>
          ) : (<><div style={{ fontSize: 22 }}>🗓️</div><b>No trades this week yet</b><div className="small muted">Your weekly summary will appear here</div></>)}
        </div>
      )}

      {day && (
        <div className="card" style={{ marginTop: 14 }}>
          <div className="row"><b>Trades on {day}</b><span className="spacer" /><button className="icon-btn" onClick={() => setDay(null)}>×</button></div>
          <table className="tbl" style={{ marginTop: 8 }}><tbody>
            {days[day].trades.map((t) => (
              <tr key={t._id} onClick={() => openForm(t)} style={{ cursor: 'pointer' }}><td className="bold">{t.symbol}</td><td>{t.time}</td><td>{t.direction}</td><td>{t.session}</td><td>{t.strategy}</td><td className={t.pnl >= 0 ? 'green bold' : 'red bold'}>{money(t.pnl, true)}</td></tr>
            ))}
          </tbody></table>
        </div>
      )}
    </div>
  );
}
