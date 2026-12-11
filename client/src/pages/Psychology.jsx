import { useApp } from '../context/AppContext.jsx';
import DemoBanner from '../components/DemoBanner.jsx';
import { moodEmoji } from '../lib/constants.js';
import { groupBy, psychology } from '../lib/stats.js';

export default function Psychology() {
  const { accountTrades: trades, accountsById } = useApp();
  const p = psychology(trades);
  const before = groupBy(trades, 'mindsetBefore', accountsById).sort((a, b) => b.trades - a.trades || b.winRate - a.winRate);
  const after = groupBy(trades, 'mindsetAfter', accountsById).sort((a, b) => b.trades - a.trades);
  const peak = [...before].sort((a, b) => b.winRate - a.winRate || b.trades - a.trades)[0];
  const risky = before.filter((g) => g.trades >= 2).sort((a, b) => a.winRate - b.winRate)[0];
  const risk = risky && risky.winRate < 50 ? risky : null;
  const last20 = [...trades].sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time)).slice(0, 20).reverse();
  const hasMistake = (t) => (t.mistakes || []).some((m) => m && m !== 'None');

  if (!trades.length) return <><DemoBanner /><div className="card empty">Log some trades with mindset and mistakes to see your psychology stats.</div></>;
  return (
    <>
      <DemoBanner />
      <div className="grid4">
        <div className="card top-accent"><div className="card-title">Rule Adherence</div><div className="stat-value">{p.adherence.toFixed(0)}%</div><div className="small muted">{p.adherence >= 80 ? 'Strong — keep it up' : p.adherence >= 60 ? 'Moderate — review rule breaks' : 'Low — tighten your rules'}</div></div>
        <div className="card top-green"><div className="card-title">Peak Mindset</div><div className="stat-value" style={{ fontSize: 22 }}>{peak?.key.split(' ')[0] || '—'}</div><div className="small green">{peak ? `${peak.winRate.toFixed(0)}% win rate when in this state` : 'Not enough data'}</div></div>
        <div className="card top-accent"><div className="card-title">Risk Mindset</div><div className="stat-value" style={{ fontSize: 22 }}>{risk?.key || '—'}</div><div className="small muted">{risk ? `${risk.winRate.toFixed(0)}% win rate — be careful` : 'Not enough data'}</div></div>
        <div className="card top-accent"><div className="card-title">Error Rate</div><div className="stat-value red">{p.errorRate.toFixed(0)}%</div><div className="small muted">{p.topMistakes[0] ? 'Most common: ' + p.topMistakes[0].key : 'No mistakes logged'}</div></div>
      </div>

      <div className="card">
        <div className="card-title">Pre-trade mindset → win rate</div>
        <div className="grid5">
          {before.map((g) => (
            <div key={g.key} className="card" style={{ background: 'var(--soft)', padding: 12 }}>
              <div className="small bold">{moodEmoji(g.key)} {g.key}</div>
              <div className={'bold ' + (g.winRate >= 50 ? 'green' : 'red')} style={{ fontSize: 20, margin: '4px 0' }}>{g.winRate.toFixed(0)}%</div>
              <div className="tiny muted">{g.trades} trades</div>
            </div>
          ))}
        </div>
        <div className="banner small" style={{ marginTop: 12 }}>💡 Your best trades happen when you're calm and prepared. If you spot FOMO, Greed, or Anxiety before a trade — sit on your hands.</div>
      </div>

      <div className="grid2">
        <div className="card">
          <div className="card-title">Top rule breaks (by frequency)</div>
          {p.topMistakes.length ? p.topMistakes.map((m) => (
            <div key={m.key} className="row small" style={{ padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
              <b>{m.key}</b><span className="muted">{m.count} times</span><span className="spacer" /><span className="badge loss">{Math.round((m.losses / m.count) * 100)}% ended in loss</span>
            </div>
          )) : <div className="empty">No mistakes logged 🎉</div>}
        </div>
        <div className="card">
          <div className="card-title">Trade quality timeline (last 20 trades)</div>
          <div className="row wrap" style={{ gap: 6 }}>
            {last20.map((t) => (
              <div key={t._id} title={`${t.date} ${t.symbol} ${t.pnl}`} className="grade" style={{ background: t.pnl > 0 ? 'var(--accent)' : 'var(--soft)', color: t.pnl > 0 ? '#fff' : 'var(--muted)', borderColor: hasMistake(t) ? 'var(--red)' : 'var(--border)', borderWidth: hasMistake(t) ? 2 : 1 }}>
                {t.grade || '·'}{hasMistake(t) && <sup className="red">!</sup>}
              </div>
            ))}
          </div>
          <div className="tiny muted row wrap" style={{ marginTop: 10 }}><span className="accent">● Accent = Win</span><span>● Gray = Loss</span><span className="red">! = Mistake</span><span>Border = mistake flag</span></div>
        </div>
      </div>

      <div className="card">
        <div className="card-title">Post-trade feeling → actual outcome</div>
        <div className="grid5">
          {after.map((g) => (
            <div key={g.key} className="card" style={{ background: 'var(--soft)', padding: 12 }}>
              <div className="small bold">{moodEmoji(g.key)} {g.key}</div>
              <div className="row tiny" style={{ marginTop: 6 }}><span className="muted">Win Rate</span><span className="spacer" /><b className={g.winRate >= 50 ? 'green' : 'red'}>{g.winRate.toFixed(0)}%</b></div>
              <div className="row tiny"><span className="muted">Count</span><span className="spacer" /><b>{g.trades}</b></div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
