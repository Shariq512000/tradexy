import { useMemo, useState } from 'react';
import { useApp } from '../context/AppContext.jsx';
import DateFilter from '../components/DateFilter.jsx';
import DemoBanner from '../components/DemoBanner.jsx';
import { moodEmoji } from '../lib/constants.js';
import { money, num, pct } from '../lib/format.js';
import { exportCSV, exportJSON, exportPDF } from '../lib/importExport.js';
import { pnlPct, startingBalance } from '../lib/stats.js';

const COLS = [['symbol', 'Symbol'], ['date', 'Date'], ['time', 'Time'], ['direction', 'Side'], ['session', 'Session'], ['strategy', 'Model'], ['grade', 'Grade'], ['entry', 'Entry'], ['exit', 'Exit'], ['pnl', 'P&L%'], ['targetRR', 'Exp.RR'], ['mindsetBefore', 'Emotion']];
const PAGE = 10;

export default function TradeLog() {
  const { rangedTrades, accounts, accountsById, selected, lists, openForm, deleteTrade, deleteSamples, trades: allTrades } = useApp();
  const [sym, setSym] = useState('All');
  const [sort, setSort] = useState({ k: 'date', dir: -1 });
  const [page, setPage] = useState(0);
  const [showAll, setShowAll] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [flt, setFlt] = useState({ side: '', session: '', strategy: '', grade: '', result: '', q: '' });

  const symbols = [...new Set(rangedTrades.map((t) => t.symbol))].sort();
  const rows = useMemo(() => {
    let r = rangedTrades.filter((t) => (sym === 'All' || t.symbol === sym)
      && (!flt.side || t.direction === flt.side) && (!flt.session || t.session === flt.session) && (!flt.strategy || t.strategy === flt.strategy)
      && (!flt.grade || t.grade === flt.grade) && (!flt.result || (flt.result === 'win' ? t.pnl > 0 : t.pnl < 0))
      && (!flt.q || JSON.stringify([t.symbol, t.notes, t.confluences, t.mistakes]).toLowerCase().includes(flt.q.toLowerCase())));
    return r.sort((a, b) => {
      const x = sort.k === 'date' ? a.date + a.time : a[sort.k], y = sort.k === 'date' ? b.date + b.time : b[sort.k];
      return (x > y ? 1 : x < y ? -1 : 0) * sort.dir;
    });
  }, [rangedTrades, sym, sort, flt]);
  const visible = showAll ? rows : rows.slice(page * PAGE, page * PAGE + PAGE);
  const pages = Math.max(1, Math.ceil(rows.length / PAGE));
  const start = startingBalance(accounts, selected) || 1;
  const netPct = (rows.reduce((s, t) => s + t.pnl, 0) / start) * 100;
  const setS = (k) => setSort((s) => ({ k, dir: s.k === k ? -s.dir : -1 }));
  const F = (k, opts, ph) => <select className="input" value={flt[k]} onChange={(e) => { setFlt({ ...flt, [k]: e.target.value }); setPage(0); }}><option value="">{ph}</option>{opts.map((o) => (Array.isArray(o) ? <option key={o[0]} value={o[0]}>{o[1]}</option> : <option key={o}>{o}</option>))}</select>;

  return (
    <>
      <DateFilter />
      <DemoBanner />
      <div className="row wrap">
        <button className="btn primary" onClick={() => openForm()}>+ Log Trade</button>
        {['All', ...symbols].map((s) => <button key={s} className={'pill' + (sym === s ? ' active' : '')} onClick={() => { setSym(s); setPage(0); }}>{s}</button>)}
        <span className="spacer" />
        <button className="btn sm" onClick={() => exportCSV(rows)}>↓ CSV</button>
        <button className="btn sm" onClick={() => exportJSON(rows)}>↓ JSON</button>
        <button className="btn sm" onClick={() => exportPDF(rows)}>↓ PDF</button>
        <button className={'btn sm' + (filtersOpen ? ' primary' : '')} onClick={() => setFiltersOpen((v) => !v)}>⚲ Filters</button>
        {allTrades.some((t) => t.isSample) && <button className="btn sm danger" onClick={() => confirm('Delete all sample (demo) trades?') && deleteSamples()}>🗑 Delete sample trades</button>}
      </div>
      {filtersOpen && (
        <div className="card grid3" style={{ gap: 10 }}>
          {F('side', ['Long', 'Short'], 'Any side')}{F('session', lists.sessions, 'Any session')}{F('strategy', lists.strategies, 'Any model')}
          {F('grade', ['A+', 'A', 'B', 'C', 'D'], 'Any grade')}{F('result', [['win', 'Wins'], ['loss', 'Losses']], 'Wins & losses')}
          <input className="input" placeholder="Search notes, confluences…" value={flt.q} onChange={(e) => setFlt({ ...flt, q: e.target.value })} />
        </div>
      )}
      <div className="card" style={{ padding: 0 }}>
        <div className="table-wrap">
          <table className="tbl">
            <thead><tr>{COLS.map(([k, l]) => <th key={k} onClick={() => setS(k)}>{l} {sort.k === k ? (sort.dir < 0 ? '↓' : '↑') : '↕'}</th>)}<th>Actions</th></tr></thead>
            <tbody>
              {visible.map((t) => (
                <tr key={t._id}>
                  <td className="bold">{t.symbol}</td><td>{t.date}</td><td>{t.time}</td>
                  <td><span className={'badge ' + (t.direction === 'Long' ? 'win' : 'loss')}>{t.direction === 'Long' ? '↑ Long' : '↓ Short'}</span></td>
                  <td>{t.session && <span className="badge">{t.session}</span>}</td><td>{t.strategy?.split(' ')[0]}</td>
                  <td>{t.grade && <span className="grade" style={{ color: 'var(--accent)' }}>{t.grade}</span>}</td>
                  <td>{num(t.entry)}</td><td>{num(t.exit)}</td>
                  <td><div className={t.pnl >= 0 ? 'green bold' : 'red bold'}>{money(t.pnl, true)}</div><div className="tiny muted">{pct(pnlPct(t, accountsById))}</div></td>
                  <td>{t.targetRR}</td><td>{t.mindsetBefore && `${moodEmoji(t.mindsetBefore)} ${t.mindsetBefore}`}</td>
                  <td>
                    <button className="btn sm" title="Edit" onClick={() => openForm(t)}>✏️</button>{' '}
                    <button className="btn sm danger" title="Delete" onClick={() => confirm(`Delete ${t.symbol} trade on ${t.date}?`) && deleteTrade(t._id)}>🗑</button>
                  </td>
                </tr>
              ))}
              {!visible.length && <tr><td colSpan={13} className="empty">No trades match. Press <span className="kbd">N</span> to log one.</td></tr>}
            </tbody>
          </table>
        </div>
        <div className="row small" style={{ padding: 12 }}>
          <span className="muted">{visible.length} of {rows.length} trades</span><span className="spacer" />
          {!showAll && <><button className="icon-btn" disabled={page === 0} onClick={() => setPage(page - 1)}>‹</button><span>Page {page + 1} / {pages}</span><button className="icon-btn" disabled={page >= pages - 1} onClick={() => setPage(page + 1)}>›</button></>}
          <b className={netPct >= 0 ? 'accent' : 'red'}>P&L: {pct(netPct)}</b>
          <button className="btn sm" onClick={() => setShowAll((v) => !v)}>{showAll ? 'Paginate' : 'See All'}</button>
        </div>
      </div>
    </>
  );
}
