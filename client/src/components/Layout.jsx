import { useEffect, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import { THEMES } from '../lib/constants.js';
import { money0, pct } from '../lib/format.js';
import { startingBalance, summary } from '../lib/stats.js';
import { IconCal, IconBrain, IconGear, IconGrid, IconList, IconPulse } from './Icons.jsx';
import AccountsBar from './AccountsBar.jsx';
import TradeForm from './TradeForm.jsx';
import LotCalculator from './LotCalculator.jsx';
import SettingsModal from './SettingsModal.jsx';
import AccountModal from './AccountModal.jsx';
import Tour from './Tour.jsx';

const NAV = [
  ['/', 'Overview', IconGrid], ['/analytics', 'Analytics', IconPulse], ['/calendar', 'Calendar', IconCal],
  ['/psychology', 'Psychology', IconBrain], ['/trades', 'Trade Log', IconList],
];
const TITLES = { '/': 'Overview', '/analytics': 'Analytics', '/calendar': 'Calendar', '/psychology': 'Psychology', '/trades': 'Full Trades' };

export default function Layout({ children }) {
  const app = useApp();
  const { user, accounts, accountTrades, selected, settings, ui, setUi, openForm } = app;
  const [collapsed, setCollapsed] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false); // mobile slide-out sidebar
  const [balOpen, setBalOpen] = useState(false);
  const loc = useLocation();
  useEffect(() => setMenuOpen(false), [loc.pathname]);
  const start = startingBalance(accounts, selected);
  const s = summary(accountTrades, start);

  // "N" anywhere opens the trade form
  useEffect(() => {
    const k = (e) => {
      if ((e.key === 'n' || e.key === 'N') && !e.ctrlKey && !e.metaKey && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName)) { e.preventDefault(); openForm(); }
    };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [openForm]);

  const cycleTheme = () => {
    const i = THEMES.findIndex((t) => t.id === settings.theme);
    app.saveSettings({ theme: THEMES[(i + 1) % THEMES.length].id });
  };

  return (
    <div className="app">
      {menuOpen && <div className="side-backdrop" onClick={() => setMenuOpen(false)} />}
      <aside className={'sidebar' + (collapsed ? ' collapsed' : '') + (menuOpen ? ' open' : '')}>
        <div className="brand">
          <img src="/logo.svg" alt="Tradexy" />
          <div className="hide-c"><div className="brand-name">Tradexy</div><div className="brand-sub">Trading Journal</div></div>
          <span className="spacer" />
          <button className="icon-btn hide-c collapse-btn" onClick={() => setCollapsed(true)} aria-label="Collapse sidebar">‹</button>
          <button className="icon-btn menu-close" onClick={() => setMenuOpen(false)} aria-label="Close menu">×</button>
        </div>
        {collapsed && <button className="icon-btn" style={{ margin: '0 auto 12px' }} onClick={() => setCollapsed(false)} aria-label="Expand sidebar">›</button>}
        <button className="log-btn" onClick={() => { setMenuOpen(false); openForm(); }}><span className="plus">+</span><span className="hide-c">Log Trade</span></button>
        {NAV.map(([to, label, Icon]) => (
          <NavLink key={to} to={to} end className={({ isActive }) => 'nav-item' + (isActive ? ' active' : '')}>
            {({ isActive }) => (<><Icon /><span className="hide-c">{label}</span>{isActive && <span className="dot hide-c" />}</>)}
          </NavLink>
        ))}
        <div className="side-foot">
          <div className="row" style={{ padding: '4px 2px 10px' }}>
            <div className="avatar">{(user.displayName || 'T')[0].toUpperCase()}</div>
            <div className="hide-c" style={{ minWidth: 0 }}>
              <div className="bold" style={{ fontSize: 13 }}>{user.displayName}</div>
              <div className="tiny muted">{s.total} trades · <span className={s.net >= 0 ? 'accent' : 'red'}>{pct(s.netPct)}</span></div>
            </div>
          </div>
          <div className="tiny muted hide-c" style={{ textAlign: 'center' }}>
            Tradexy · v1.0 · <a href="#" onClick={(e) => { e.preventDefault(); app.auth.logout(); }}>Sign out</a>
          </div>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <button className="icon-btn menu-btn" onClick={() => setMenuOpen(true)} aria-label="Open menu">☰</button>
          <h1>{TITLES[loc.pathname] || 'Tradexy'}</h1>
          <span className="spacer" />
          <div style={{ position: 'relative' }}>
            <button className="balance-btn" onClick={() => setBalOpen((v) => !v)} aria-label="Account Balance">
              💳 <span className="col" style={{ gap: 0, textAlign: 'left' }}><span className="tiny muted bal-label" style={{ fontSize: 9, letterSpacing: '.06em' }}>BALANCE</span><b>{money0(s.balance)}</b></span> ▾
            </button>
            {balOpen && (
              <div className="card" style={{ position: 'absolute', right: 0, top: 46, width: 260, maxWidth: 'calc(100vw - 24px)', zIndex: 30 }}>
                <div className="card-title">Balance</div>
                <div className="row small"><span className="muted">Starting</span><span className="spacer" />{money0(start)}</div>
                <div className="row small"><span className="muted">Net P&L</span><span className="spacer" /><span className={s.net >= 0 ? 'green' : 'red'}>{money0(s.net)} ({pct(s.netPct)})</span></div>
                <div className="row small"><span className="muted">Current</span><span className="spacer" /><b>{money0(s.balance)}</b></div>
                <label className="lbl" style={{ marginTop: 12 }}>Daily loss limit ($)</label>
                <input className="input" type="number" min="0" defaultValue={settings.dailyLossLimit || ''} placeholder="e.g. 200"
                  onBlur={(e) => app.saveSettings({ dailyLossLimit: Number(e.target.value) || 0 })} />
                <div className="tiny muted" style={{ marginTop: 6 }}>You'll see a warning when today's losses reach this amount.</div>
              </div>
            )}
          </div>
          <button className="icon-btn theme-btn" title="Cycle theme" aria-label="Cycle theme" onClick={cycleTheme}>{THEMES.find((t) => t.id === settings.theme)?.icon || '⚪'}</button>
          <button className="icon-btn" title="Position Size Calculator" aria-label="Position Size Calculator" onClick={() => setUi((u) => ({ ...u, calc: !u.calc }))}>🧮</button>
          <button className="icon-btn" title="Settings" aria-label="Settings" onClick={() => setUi((u) => ({ ...u, settings: 'appearance' }))}><IconGear /></button>
        </header>
        <div className="content">
          <AccountsBar />
          <DailyLimitWarning />
          {children}
        </div>
      </main>

      {ui.form && <TradeForm />}
      {ui.calc && <LotCalculator />}
      {ui.settings && <SettingsModal />}
      {ui.addAccount && <AccountModal />}
      {ui.tour && <Tour />}
    </div>
  );
}

function DailyLimitWarning() {
  const { settings, accountTrades } = useApp();
  if (!settings.dailyLossLimit) return null;
  const today = new Date().toISOString().slice(0, 10);
  const lost = accountTrades.filter((t) => t.date === today).reduce((s, t) => s + t.pnl, 0);
  if (lost > -settings.dailyLossLimit) return null;
  return <div className="banner" style={{ borderColor: 'var(--red)' }}>🛑 <span>Daily loss limit reached ({money0(lost)} today). Step away from the charts.</span></div>;
}
