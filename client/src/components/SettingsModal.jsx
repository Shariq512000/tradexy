import { useState } from 'react';
import { useApp } from '../context/AppContext.jsx';
import { ACCENTS, DEFAULT_LISTS, DEFAULT_UI_BLOCKS, THEMES, UI_BLOCKS } from '../lib/constants.js';
import { parseImportFile } from '../lib/importExport.js';
import { money } from '../lib/format.js';
import Modal from './Modal.jsx';

const TABS = [['appearance', '🎨 Appearance'], ['profile', '👤 Profile'], ['lists', '📝 Lists'], ['import', '📥 Import Trades'], ['editui', '🧩 Edit UI'], ['guide', '📖 Guide']];

export default function SettingsModal() {
  const { ui, setUi } = useApp();
  const tab = ui.settings;
  const close = () => setUi((u) => ({ ...u, settings: null }));
  return (
    <Modal title="Settings" onClose={close} width={860}>
      <div className="tabs">{TABS.map(([id, l]) => <button key={id} className={'tab' + (tab === id ? ' active' : '')} onClick={() => setUi((u) => ({ ...u, settings: id }))}>{l}</button>)}</div>
      {tab === 'appearance' && <Appearance />}
      {tab === 'profile' && <Profile />}
      {tab === 'lists' && <Lists />}
      {tab === 'import' && <Import />}
      {tab === 'editui' && <EditUI />}
      {tab === 'guide' && <Guide />}
    </Modal>
  );
}

function Appearance() {
  const { settings, saveSettings } = useApp();
  return (
    <div className="grid2">
      <div>
        <div className="section-lbl" style={{ marginTop: 0 }}>Theme mode</div>
        <div className="grid4" style={{ gap: 8 }}>
          {THEMES.map((t) => <button key={t.id} className={'theme-tile' + (settings.theme === t.id ? ' on' : '')} onClick={() => saveSettings({ theme: t.id })}><span style={{ fontSize: 20 }}>{t.icon}</span>{t.label}</button>)}
        </div>
        <div className="card" style={{ marginTop: 14, background: 'var(--soft)' }}>
          <div className="card-title">Live preview</div>
          <div className="card row" style={{ borderColor: 'var(--accent)' }}><span className="small">NET P&L</span><span className="spacer" /><b className="accent" style={{ fontSize: 20 }}>+10.4%</b></div>
          <div className="grid2" style={{ marginTop: 10 }}><button className="btn primary" style={{ justifyContent: 'center' }}>+ Log Trade</button><span className="badge win" style={{ display: 'grid', placeItems: 'center' }}>Win ✓</span></div>
          <div className="tiny muted" style={{ textAlign: 'center', marginTop: 8 }}>Changes apply instantly</div>
        </div>
      </div>
      <div>
        <div className="section-lbl" style={{ marginTop: 0 }}>Accent colour</div>
        <div className="grid4" style={{ gap: 8 }}>
          {Object.entries(ACCENTS).map(([id, c]) => <button key={id} className={'theme-tile' + (settings.accent === id ? ' on' : '')} onClick={() => saveSettings({ accent: id })}><span className="swatch" style={{ background: c }} />{id[0].toUpperCase() + id.slice(1)}</button>)}
        </div>
        <div className="banner small" style={{ marginTop: 14 }}>✓ Changes apply instantly · Edit Confluences, Sessions & Mistakes in 📝 Lists tab</div>
      </div>
    </div>
  );
}

function Profile() {
  const { user, auth } = useApp();
  const [name, setName] = useState(user.displayName);
  const [saved, setSaved] = useState(false);
  return (
    <div className="col" style={{ gap: 16 }}>
      <div>
        <label className="lbl">Display name</label>
        <div className="row"><input className="input" value={name} onChange={(e) => { setName(e.target.value); setSaved(false); }} /><button className="btn primary" onClick={async () => { await auth.rename(name); setSaved(true); }}>Save</button></div>
        <div className="tiny muted" style={{ marginTop: 4 }}>{saved ? '✓ Saved' : 'Shown in the sidebar and trade summaries'}</div>
      </div>
      <div className="small muted">Signed in as <b>{user.email}</b></div>
      <div className="card" style={{ background: 'var(--soft)' }}>
        <b>Data Storage</b>
        <p className="small muted">Your accounts, trades and settings are stored in your Tradexy cloud account (MongoDB), so they follow you to any device you sign in on.</p>
        <button className="btn danger" onClick={async () => { if (confirm('Delete ALL your accounts, trades and settings? This cannot be undone.')) await auth.clearAll(); }}>Clear All Data</button>
      </div>
    </div>
  );
}

function Lists() {
  const { lists, saveSettings, settings } = useApp();
  const SECTIONS = [['confluences', '📌 Confluences', 'Setups shown in trade form'], ['sessions', '⏰ Sessions', 'Sessions shown in dropdowns'], ['mistakes', '⚠️ Mistakes', 'Mistakes in psychology section'], ['strategies', '🎯 Strategies', 'Strategies shown in trade form'], ['keyLevels', '📍 Key Levels', 'Levels shown in trade form']];
  const save = (k, arr) => saveSettings({ lists: { ...(settings.lists || {}), [k]: arr } });
  return (
    <div className="col" style={{ gap: 18 }}>
      {SECTIONS.map(([k, title, sub]) => (
        <div key={k}>
          <div className="row" style={{ marginBottom: 8 }}>
            <div><b>{title}</b><div className="tiny muted">{sub}</div></div><span className="spacer" />
            <button className="btn sm primary" onClick={() => { const v = prompt(`Add to ${title.slice(3)}`); if (v?.trim() && !lists[k].includes(v.trim())) save(k, [...lists[k], v.trim()]); }}>+ Add</button>
            <button className="btn sm" onClick={() => save(k, DEFAULT_LISTS[k])}>Reset</button>
          </div>
          <div className="chips">
            {lists[k].map((item) => (
              <span key={item} className="chip row" style={{ gap: 4 }}>{item}
                <button className="btn sm" style={{ border: 'none', padding: 0, background: 'none' }} title="Rename" onClick={() => { const v = prompt('Rename', item); if (v?.trim()) save(k, lists[k].map((x) => (x === item ? v.trim() : x))); }}>✏️</button>
                <button className="btn sm" style={{ border: 'none', padding: 0, background: 'none' }} title="Remove" onClick={() => save(k, lists[k].filter((x) => x !== item))}>×</button>
              </span>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function Import() {
  const { accounts, selected, importTrades, setUi } = useApp();
  const [account, setAccount] = useState(selected !== 'all' ? selected : accounts[0]?._id || '');
  const [parsed, setParsed] = useState(null);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  async function onFile(file) {
    setMsg('');
    try { const r = await parseImportFile(file); setParsed(r); if (!r.trades.length) setMsg('No trades found. Export a closed-positions / performance report as CSV and try again.'); }
    catch (x) { setParsed(null); setMsg('Could not read file: ' + x.message); }
  }
  async function doImport() {
    setBusy(true);
    try { const n = await importTrades(account, parsed.trades); setMsg(`✓ Imported ${n} trades. Review them in the Trade Log.`); setParsed(null); }
    catch (x) { setMsg(x.message); } finally { setBusy(false); }
  }
  if (!accounts.length) return <div className="empty">Create a trading account first. <button className="btn primary sm" onClick={() => setUi((u) => ({ ...u, settings: null, addAccount: {} }))}>+ Add account</button></div>;
  return (
    <div className="col" style={{ gap: 14 }}>
      <div className="row"><span style={{ fontSize: 22 }}>📥</span><b>Import Trades (MT5 / Tradovate / ProjectX / Tradexy CSV / JSON)</b></div>
      <div className="grid3 small">
        <div className="card"><b>MT5</b><div className="muted tiny">History tab → right-click → Report → save as CSV/HTML→CSV. Needs Symbol, Type, Time, Price, Profit.</div></div>
        <div className="card"><b>Tradovate</b><div className="muted tiny">Reports → Performance → Export CSV. Uses symbol, buy/sell price & timestamps, pnl.</div></div>
        <div className="card"><b>ProjectX / Tradexy</b><div className="muted tiny">Trades export CSV, or a Tradexy CSV / JSON from the Trade Log.</div></div>
      </div>
      <div><label className="lbl">Import into account</label>
        <select className="input" value={account} onChange={(e) => setAccount(e.target.value)}>{accounts.map((a) => <option key={a._id} value={a._id}>{a.name}</option>)}</select></div>
      <label className="card row" style={{ borderStyle: 'dashed', cursor: 'pointer', justifyContent: 'center' }}>
        📄 <b>Choose CSV or JSON file</b><input type="file" accept=".csv,.json,.txt" hidden onChange={(e) => e.target.files[0] && onFile(e.target.files[0])} />
      </label>
      {parsed?.trades.length > 0 && (
        <div className="card">
          <div className="row"><b>{parsed.trades.length} trades found</b>{parsed.skipped > 0 && <span className="tiny muted">({parsed.skipped} rows skipped)</span>}<span className="spacer" />
            <span className="small">Net {money(parsed.trades.reduce((s, t) => s + t.pnl, 0), true)}</span></div>
          <div className="table-wrap" style={{ maxHeight: 200, marginTop: 8 }}>
            <table className="tbl"><thead><tr><th>Symbol</th><th>Date</th><th>Time</th><th>Side</th><th>P&L</th></tr></thead>
              <tbody>{parsed.trades.slice(0, 50).map((t, i) => <tr key={i}><td>{t.symbol}</td><td>{t.date}</td><td>{t.time}</td><td>{t.direction}</td><td className={t.pnl >= 0 ? 'green' : 'red'}>{money(t.pnl, true)}</td></tr>)}</tbody></table>
          </div>
          <button className="btn primary" style={{ marginTop: 10 }} disabled={busy} onClick={doImport}>Import {parsed.trades.length} trades</button>
        </div>
      )}
      {msg && <div className="small">{msg}</div>}
    </div>
  );
}

function EditUI() {
  const { uiBlocks, saveSettings } = useApp();
  return (
    <div>
      <b>Customise Dashboard Blocks</b>
      <div className="small muted" style={{ marginBottom: 12 }}>Toggle which cards and sections are visible on your dashboard.</div>
      <div className="grid3" style={{ gap: 8 }}>
        {UI_BLOCKS.map(([k, l]) => (
          <label key={k} className="card row" style={{ padding: 10, cursor: 'pointer' }}>
            <input type="checkbox" checked={!!uiBlocks[k]} onChange={(e) => saveSettings({ uiBlocks: { ...uiBlocks, [k]: e.target.checked } })} /> {l}
          </label>
        ))}
      </div>
      <button className="btn" style={{ marginTop: 12 }} onClick={() => saveSettings({ uiBlocks: DEFAULT_UI_BLOCKS })}>Reset to Defaults</button>
    </div>
  );
}

function Guide() {
  const { setUi } = useApp();
  const STEPS = [
    ['🏦', 'Add Your Account', ['Click "+ Add" in the Trading Accounts panel', 'Choose Demo (paper trading), MT5 (live broker) or Futures', 'Enter your starting capital — required for live accounts', 'Click Create — account appears ready to use']],
    ['✍️', 'Log Your Trades', ['Press N anywhere to open the trade form instantly', 'Fill symbol, entry/exit, Net P&L ($), session, grade', 'Add emotions, confluences & mistakes for psychology tracking', 'Click "Log Trade" — saved to selected account']],
    ['📊', 'Analyse Performance', ['Overview: win rate, profit factor, equity curve', 'Analytics: breakdown by session, model, confluence, grade', 'Calendar: heat-map of your best and worst days', 'Psychology: spot emotion patterns hurting your edge']],
    ['📥', 'Import from Broker', ['Go to Settings → Import Trades', 'Upload CSV from MT5, Tradovate, or ProjectX', 'Trades are mapped automatically to your account', 'Review imported trades in the Trade Log tab']],
    ['⌨️', 'Tips & Shortcuts', ['N = open new trade form from anywhere', '←→ arrow keys = navigate the interactive guide', 'Settings → Appearance = change theme & accent colour', 'Click any calendar day to review trades from that day']],
  ];
  return (
    <div className="col" style={{ gap: 12 }}>
      <div className="row"><span style={{ fontSize: 24 }}>📖</span><div><b>How to use Tradexy</b><div className="small muted">Step-by-step guide to get the most from your journal</div></div><span className="spacer" />
        <button className="btn primary" onClick={() => setUi((u) => ({ ...u, settings: null, tour: true }))}>🚀 Open Interactive Guide</button></div>
      {STEPS.map(([ic, t, items], i) => (
        <div key={t} className="card">
          <div className="row"><span style={{ fontSize: 20 }}>{ic}</span><span className="tiny muted bold">STEP 0{i + 1}</span><b>{t}</b></div>
          <ol className="small" style={{ margin: '8px 0 0', paddingLeft: 22 }}>{items.map((x) => <li key={x}>{x}</li>)}</ol>
        </div>
      ))}
    </div>
  );
}
