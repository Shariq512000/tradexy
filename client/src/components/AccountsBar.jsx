import { useApp } from '../context/AppContext.jsx';

export default function AccountsBar() {
  const { accounts, trades, selected, setSelected, setUi } = useApp();
  const count = (id) => trades.filter((t) => t.account === id).length;
  const current = accounts.find((a) => a._id === selected);
  return (
    <>
      <div className="card row wrap" style={{ padding: '10px 14px' }}>
        <span className="icon-btn" style={{ border: 'none', background: 'var(--soft)' }}>⇌</span>
        <b>Trading Accounts</b><span className="badge accent">{accounts.length}</span>
        <span className="spacer" />
        {current && <span className="badge" style={{ background: '#fef3c7', color: '#92400e' }}>{current.name}</span>}
        <button className="btn primary sm" onClick={() => setUi((u) => ({ ...u, addAccount: {} }))}>+ Add</button>
        <button className="btn sm" title="Import Trades from MT5 / Tradovate / Futures" onClick={() => setUi((u) => ({ ...u, settings: 'import' }))}>↗ Import</button>
        {current && <button className="btn sm" title="Edit account" onClick={() => setUi((u) => ({ ...u, addAccount: current }))}>✏️</button>}
      </div>
      <div className="row wrap">
        <button className={'pill' + (selected === 'all' ? ' active' : '')} onClick={() => setSelected('all')}>🌐 All <span className="badge">{trades.length}</span></button>
        {accounts.map((a) => (
          <button key={a._id} className={'pill' + (selected === a._id ? ' active' : '')} onClick={() => setSelected(a._id)}>
            <span style={{ color: '#d97706' }}>●</span> {a.name} <span className="badge accent">{a.type === 'mt5' ? 'MT5' : a.type === 'futures' ? 'Futures' : 'Demo'}</span> <span className="badge">{count(a._id)}</span>
          </button>
        ))}
      </div>
    </>
  );
}
