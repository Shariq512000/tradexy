import { useState } from 'react';
import { useApp } from '../context/AppContext.jsx';
import Modal from './Modal.jsx';

export default function AccountModal() {
  const { ui, setUi, addAccount, updateAccount, deleteAccount, setSelected } = useApp();
  const editing = ui.addAccount?._id;
  const [f, setF] = useState({ name: '', type: 'demo', startingBalance: 10000, broker: '', login: '', server: '', ...ui.addAccount });
  const [err, setErr] = useState('');
  const close = () => setUi((u) => ({ ...u, addAccount: null }));
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    if (!f.name.trim()) return setErr('Give the account a name.');
    if (f.type !== 'demo' && !(Number(f.startingBalance) > 0)) return setErr('Starting capital is required for live accounts.');
    try {
      const data = { ...f, startingBalance: Number(f.startingBalance) || 0 };
      if (editing) await updateAccount(editing, data);
      else { const a = await addAccount(data); setSelected(a._id); }
      close();
    } catch (x) { setErr(x.message); }
  }
  async function remove() {
    if (!confirm(`Delete "${f.name}" and all of its trades? This cannot be undone.`)) return;
    await deleteAccount(editing); close();
  }

  return (
    <Modal title={editing ? 'Edit Account' : 'Add Trading Account'} icon="🏦" onClose={close} width={480}>
      <form onSubmit={submit} className="col" style={{ gap: 12 }}>
        <div className="grid3">
          {[['demo', '🧪 Demo', 'Paper trading'], ['mt5', '📈 MT5', 'Live broker'], ['futures', '📊 Futures', 'Tradovate / ProjectX']].map(([id, l, d]) => (
            <button type="button" key={id} className={'theme-tile' + (f.type === id ? ' on' : '')} onClick={() => setF({ ...f, type: id })}><b>{l}</b><span className="tiny muted">{d}</span></button>
          ))}
        </div>
        <div><label className="lbl">Account name</label><input className="input" value={f.name} onChange={set('name')} placeholder="e.g. FTMO 100k" autoFocus /></div>
        <div><label className="lbl">Starting capital ($)</label><input className="input" type="number" value={f.startingBalance} onChange={set('startingBalance')} /></div>
        {f.type !== 'demo' && (
          <div className="grid3">
            <div><label className="lbl">Broker</label><input className="input" value={f.broker} onChange={set('broker')} /></div>
            <div><label className="lbl">Login #</label><input className="input" value={f.login} onChange={set('login')} /></div>
            <div><label className="lbl">Server</label><input className="input" value={f.server} onChange={set('server')} /></div>
          </div>
        )}
        {f.type !== 'demo' && <div className="tiny muted">Bring this account's trades in with ↗ Import (MT5 history CSV, Tradovate or ProjectX export). Never enter your broker password here.</div>}
        {err && <div className="red small">{err}</div>}
        <div className="row">
          {editing && <button type="button" className="btn danger" onClick={remove}>Delete account</button>}
          <span className="spacer" />
          <button type="button" className="btn" onClick={close}>Cancel</button>
          <button className="btn primary">{editing ? 'Save' : 'Create'}</button>
        </div>
      </form>
    </Modal>
  );
}
