import { useApp } from '../context/AppContext.jsx';
import { money, pct } from '../lib/format.js';
import { startingBalance, summary } from '../lib/stats.js';

export default function DateFilter() {
  const { range, setRange, rangedTrades, accounts, selected } = useApp();
  const s = summary(rangedTrades, startingBalance(accounts, selected));
  const P = (id, label) => <button className={'pill' + (range.preset === id ? ' active' : '')} onClick={() => setRange({ preset: id, from: '', to: '' })}>{label}</button>;
  return (
    <div className="card row wrap date-filter" style={{ padding: '10px 14px' }}>
      {P('all', 'All')}{P('week', 'This Week')}{P('month', 'Month')}{P('30', '30 Days')}
      <span className="spacer" />
      <input type="date" className="input date-input" value={range.from} onChange={(e) => setRange({ ...range, preset: 'custom', from: e.target.value })} aria-label="From date" />
      <span className="muted date-arrow">→</span>
      <input type="date" className="input date-input" value={range.to} onChange={(e) => setRange({ ...range, preset: 'custom', to: e.target.value })} aria-label="To date" />
      <span className="small accent date-total">{money(s.net, true).replace('.00', '')} · {pct(s.netPct)} · {s.total} trades</span>
    </div>
  );
}
