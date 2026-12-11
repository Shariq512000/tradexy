import { useState } from 'react';
import { useApp } from '../context/AppContext.jsx';
import DateFilter from '../components/DateFilter.jsx';
import DemoBanner from '../components/DemoBanner.jsx';
import { money, pct } from '../lib/format.js';
import { best, groupBy, startingBalance, summary } from '../lib/stats.js';

const TABS = [['confluences', 'Confluences'], ['session', 'Sessions'], ['strategy', 'Models'], ['symbol', 'Symbols'], ['keyLevels', 'Key Levels'], ['grade', 'Grade Quality']];
const rr = (s) => parseFloat(String(s || '').split(':')[1]) || 0;

function GroupTable({ rows, label }) {
  if (!rows.length) return <div className="empty">No data yet</div>;
  return (
    <div className="table-wrap"><table className="tbl">
      <thead><tr><th>{label}</th><th>Trades</th><th>Win rate</th><th>Avg P&L%</th><th>Net P&L $</th></tr></thead>
      <tbody>{rows.map((g) => (
        <tr key={g.key}><td className="bold">{g.key}</td><td>{g.trades}</td>
          <td><span className={'badge ' + (g.winRate >= 50 ? 'win' : 'loss')}>{g.winRate.toFixed(0)}%</span></td>
          <td className={g.avgPct >= 0 ? 'green' : 'red'}>{pct(g.avgPct)}</td><td className={g.net >= 0 ? 'green bold' : 'red bold'}>{money(g.net, true)}</td></tr>
      ))}</tbody>
    </table></div>
  );
}

export default function Analytics() {
  const { rangedTrades: trades, accounts, accountsById, selected } = useApp();
  const [tab, setTab] = useState('confluences');
  const start = startingBalance(accounts, selected);
  const s = summary(trades, start);
  const g = (f) => groupBy(trades, f, accountsById);
  const avgTarget = trades.filter((t) => rr(t.targetRR)).reduce((a, t, _i, arr) => a + rr(t.targetRR) / arr.length, 0);
  const actual = trades.filter((t) => rr(t.actualRR));
  const avgActual = actual.reduce((a, t) => a + rr(t.actualRR) / actual.length, 0);
  const pf = s.profitFactor === Infinity ? '∞' : s.profitFactor.toFixed(2);

  const metric = (title, value, sub, cls = '') => (
    <div className="card top-accent"><div className="card-title">{title}</div><div className={'stat-value ' + cls} style={{ fontSize: 24 }}>{value}</div><div className="small muted">{sub}</div></div>
  );
  const bestCard = (title, b) => (
    <div className="card"><div className="card-title">{title}</div><div className="bold" style={{ fontSize: 16 }}>{b?.key || '—'}</div><div className="small green">{b ? b.winRate.toFixed(0) + '% win rate' : 'Not enough data'}</div></div>
  );
  const byTarget = groupBy(trades, 'targetRR', accountsById).sort((a, b) => rr(a.key) - rr(b.key));

  return (
    <>
      <DateFilter />
      <DemoBanner />
      <div className="card-title" style={{ margin: '4px 0 -6px' }}>Performance Metrics</div>
      <div className="grid4">
        {metric('Max Drawdown', pct(s.maxDD, false, 1), 'Peak-to-trough', 'red')}
        {metric('Profit Factor', pf, s.profitFactor >= 2 ? 'Strong edge' : s.profitFactor >= 1 ? 'Profitable' : 'Losing edge')}
        {metric('Avg Target RR', avgTarget ? '1:' + avgTarget.toFixed(1) : '—', 'Planned reward ratio')}
        {metric('Avg Actual RR', avgActual ? '1:' + avgActual.toFixed(1) : '—', avgActual >= avgTarget ? 'On target ✓' : 'Below target')}
      </div>
      <div className="grid3">
        {metric('Current Streak', (s.streak > 0 ? '+' : '') + s.streak, s.streak >= 0 ? 'Win Streak · consecutive wins' : 'Loss Streak · consecutive losses', s.streak >= 0 ? 'green' : 'red')}
        {metric('Best Win Streak', s.bestStreak, 'in a row', 'green')}
        {metric('Worst Loss Streak', s.worstStreak, 'in a row', 'red')}
      </div>
      <div className="card-title" style={{ margin: '4px 0 -6px' }}>Market Breakdown</div>
      <div className="grid5">
        {bestCard('Top Confluence', best(g('confluences')))}
        {bestCard('Best Session', best(g('session')))}
        {bestCard('Best Strategy', best(g('strategy')))}
        {bestCard('Best Instrument', best(g('symbol')))}
        {bestCard('Best Key Level', best(g('keyLevels')))}
      </div>
      <div className="card">
        <div className="row wrap" style={{ marginBottom: 12 }}>
          {TABS.map(([id, l]) => <button key={id} className={'pill' + (tab === id ? ' active' : '')} onClick={() => setTab(id)}>{l}</button>)}
          <span className="spacer" /><span className="badge accent">⚡ Edge Finder</span>
        </div>
        <GroupTable rows={g(tab).sort((a, b) => b.winRate - a.winRate || b.net - a.net)} label="Factor" />
      </div>
      <div className="card">
        <div className="card-title">Target RR vs Actual Execution</div>
        <div className="grid4">
          {byTarget.map((b) => (
            <div key={b.key} className="card" style={{ background: 'var(--soft)' }}>
              <b className="accent">Target {b.key}</b>
              <div className="row small" style={{ marginTop: 8 }}><span className="muted">Trades</span><span className="spacer" />{b.trades}</div>
              <div className="row small"><span className="muted">Win rate</span><span className="spacer" />{b.winRate.toFixed(0)}%</div>
              <div className="row small"><span className="muted">Avg P&L</span><span className="spacer" /><span className={b.avgPct >= 0 ? 'green' : 'red'}>{pct(b.avgPct, true, 1)}</span></div>
            </div>
          ))}
          {!byTarget.length && <div className="empty">No data</div>}
        </div>
      </div>
      <div className="card"><div className="card-title">By Symbol</div><GroupTable rows={g('symbol').sort((a, b) => b.trades - a.trades)} label="Symbol" /></div>
    </>
  );
}
