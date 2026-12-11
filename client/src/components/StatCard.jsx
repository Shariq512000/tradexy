export default function StatCard({ title, value, sub, subClass = 'accent', green }) {
  return (
    <div className={'card ' + (green ? 'top-green' : 'top-accent')}>
      <div className="row"><span className="card-title" style={{ margin: 0 }}>{title}</span><span className="spacer" /><span style={{ color: green ? 'var(--green)' : 'var(--accent)', fontSize: 8 }}>●</span></div>
      <div className="stat-value">{value}</div>
      {sub && <div className={'small ' + subClass}>{sub}</div>}
    </div>
  );
}
