import { useApp } from '../context/AppContext.jsx';
import DateFilter from '../components/DateFilter.jsx';
import DemoBanner from '../components/DemoBanner.jsx';
import StatCard from '../components/StatCard.jsx';
import { Donut, EquityChart, HourChart } from '../components/Charts.jsx';
import MonthCalendar from '../components/MonthCalendar.jsx';
import { money, pct } from '../lib/format.js';
import { best, byHour, byMonth, groupBy, psychology, startingBalance, summary } from '../lib/stats.js';

export default function Overview() {
  const { rangedTrades: trades, accounts, accountsById, selected, uiBlocks: ui } = useApp();
  const start = startingBalance(accounts, selected);
  const s = summary(trades, start);
  const hours = byHour(trades);
  const peak = hours.filter((h) => h.trades).sort((a, b) => b.net - a.net)[0];
  const months = byMonth(trades, start);
  const maxMonth = Math.max(1, ...months.map((m) => Math.abs(m.net)));
  const psy = psychology(trades);
  const mind = groupBy(trades, 'mindsetBefore', accountsById);
  const wl = s.winLoss === Infinity ? '∞' : s.winLoss.toFixed(2);

  const extra = [
    ui.bestGrade && ['Best Trade Grade', best(groupBy(trades, 'grade', accountsById))?.key || '—', 'highest win rate'],
    ui.discipline && ['Discipline Score', psy.adherence.toFixed(0) + '%', 'trades without mistakes'],
    ui.bestMindset && ['Best Mindset', best(mind)?.key || '—', best(mind) ? best(mind).winRate.toFixed(0) + '% win rate' : ''],
    ui.worstMindset && ['Worst Mindset', mind.at(-1)?.key || '—', mind.at(-1) ? mind.at(-1).winRate.toFixed(0) + '% win rate' : ''],
    ui.mistakeRate && ['Mistake Rate', psy.errorRate.toFixed(0) + '%', psy.topMistakes[0] ? 'Most common: ' + psy.topMistakes[0].key : ''],
  ].filter(Boolean);

  return (
    <>
      <DateFilter />
      <DemoBanner />
      <div className="grid2 stats-grid">
        <StatCard title="Total Trades" value={s.total} sub={`${s.wins}W · ${s.losses}L`} subClass="muted" />
        {ui.winRateCard && <StatCard title="Win Rate" value={s.winRate.toFixed(1) + '%'} sub={s.winRate >= 50 ? 'Above average' : 'Below average'} subClass={s.winRate >= 50 ? 'accent' : 'red'} />}
        <StatCard title="Net P&L" value={money(s.net)} sub={pct(s.netPct)} subClass={s.net >= 0 ? 'accent' : 'red'} />
        <StatCard title="Win/Loss Ratio" value={wl} sub={s.winLoss >= 1.5 ? 'Excellent' : s.winLoss >= 1 ? 'Good' : 'Needs work'} subClass={s.winLoss >= 1 ? 'green' : 'red'} green />
      </div>
      {!!extra.length && <div className="grid5">{extra.map(([t, v, sub]) => <StatCard key={t} title={t} value={<span style={{ fontSize: 20 }}>{v}</span>} sub={sub} subClass="muted" />)}</div>}

      {ui.equity && (
        <div className="card">
          <div className="row wrap">
            <div><div className="card-title">Cumulative P&L</div><span className="stat-value accent" style={{ fontSize: 26 }}>{pct(s.netPct)}</span> <span className="muted small">{money(s.net, true)}</span></div>
            <span className="spacer" />
            <div style={{ textAlign: 'center', padding: '0 14px' }}><div className="bold accent" style={{ fontSize: 18 }}>{s.wins}</div><div className="tiny muted">WINS</div></div>
            <div style={{ textAlign: 'center', padding: '0 14px', borderLeft: '1px solid var(--border)' }}><div className="bold" style={{ fontSize: 18 }}>{s.losses}</div><div className="tiny muted">LOSSES</div></div>
          </div>
          {trades.length ? <EquityChart data={s.curve} /> : <div className="empty">No trades in this range yet.</div>}
        </div>
      )}

      <MonthCalendar compact />

      <div className="grid2">
        <div className="card">
          <div className="card-title">Performance Breakdown</div>
          <div className="row" style={{ gap: 24 }}>
            <Donut value={s.winRate} label="WIN RATE" />
            <div className="col" style={{ flex: 1, gap: 10 }}>
              <div className="row small"><span>Winning Trades</span><span className="spacer" /><b className="green">{s.winRate.toFixed(0)}%</b></div>
              <div className="row small"><span>Losing Trades</span><span className="spacer" /><b>{(s.total ? 100 - s.winRate : 0).toFixed(0)}%</b></div>
              <div className="row small"><span>Avg Win</span><span className="spacer" /><b className="green">{pct(s.avgWinPct)}</b></div>
              <div className="row small"><span>Avg Loss</span><span className="spacer" /><b className="red">{pct(s.avgLossPct)}</b></div>
            </div>
          </div>
        </div>
        {ui.monthly && (
          <div className="card">
            <div className="card-title">Monthly P&L</div>
            {months.length ? months.map((m) => (
              <div key={m.month} className="row small" style={{ marginBottom: 10 }}>
                <span style={{ width: 60 }}>{m.month}</span>
                <div className="bar" style={{ flex: 1 }}><div style={{ width: `${(Math.abs(m.net) / maxMonth) * 100}%`, background: m.net >= 0 ? 'var(--accent)' : 'var(--red)' }} /></div>
                <b className={m.net >= 0 ? 'accent' : 'red'} style={{ width: 70, textAlign: 'right' }}>{money(m.net, true).replace('.00', '')}</b>
                <span className="muted tiny" style={{ width: 44, textAlign: 'right' }}>{pct(m.pct, true, 1)}</span>
              </div>
            )) : <div className="empty">No data</div>}
          </div>
        )}
      </div>

      {(ui.gradeBreakdown || ui.sessionBreakdown || ui.modelBreakdown) && (
        <div className="grid3">
          {[['gradeBreakdown', 'grade', 'Grade Breakdown'], ['sessionBreakdown', 'session', 'Session Breakdown'], ['modelBreakdown', 'strategy', 'Model Breakdown']].filter(([k]) => ui[k]).map(([k, field, title]) => (
            <div key={k} className="card"><div className="card-title">{title}</div>
              {groupBy(trades, field, accountsById).map((g) => (
                <div key={g.key} className="row small" style={{ marginBottom: 8 }}><span>{g.key}</span><span className="spacer" /><span className="muted">{g.trades}</span><b style={{ width: 44, textAlign: 'right' }}>{g.winRate.toFixed(0)}%</b><span className={g.net >= 0 ? 'green' : 'red'} style={{ width: 70, textAlign: 'right' }}>{money(g.net, true)}</span></div>
              ))}
            </div>
          ))}
        </div>
      )}

      <div className="card">
        <div className="card-title">Best Time of Day</div>
        <HourChart data={hours} />
        {peak && <div className="small" style={{ background: 'var(--soft)', borderRadius: 8, padding: '6px 10px', marginTop: 8 }}>Peak <b className="accent">{String(peak.hour).padStart(2, '0')}:00</b> · {peak.trades} trades · {peak.winRate.toFixed(0)}% WR · avg {money(peak.avg)}</div>}
      </div>
    </>
  );
}
