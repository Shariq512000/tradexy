import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, getToken, setToken } from '../lib/api.js';
import { ACCENTS, DEFAULT_LISTS, DEFAULT_UI_BLOCKS } from '../lib/constants.js';
import { iso } from '../lib/format.js';

const Ctx = createContext(null);
export const useApp = () => useContext(Ctx);

function rangeBounds(range) {
  const now = new Date();
  if (range.preset === 'week') { const d = new Date(now); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return [iso(d), null]; }
  if (range.preset === 'month') return [iso(new Date(now.getFullYear(), now.getMonth(), 1)), null];
  if (range.preset === '30') { const d = new Date(now); d.setDate(d.getDate() - 30); return [iso(d), null]; }
  if (range.preset === 'custom') return [range.from || null, range.to || null];
  return [null, null];
}

export function AppProvider({ children }) {
  const [user, setUser] = useState(null);
  const [booting, setBooting] = useState(!!getToken());
  const [accounts, setAccounts] = useState([]);
  const [trades, setTrades] = useState([]);
  const [settings, setSettings] = useState({ theme: 'zinc', accent: 'indigo' });
  const [selected, setSelected] = useState('all');
  const [range, setRange] = useState({ preset: 'all', from: '', to: '' });
  const [ui, setUi] = useState({ form: null, calc: false, settings: null, addAccount: null, tour: false });

  const loadAll = useCallback(async () => {
    const [a, t, s] = await Promise.all([api('/accounts'), api('/trades'), api('/settings')]);
    setAccounts(a); setTrades(t); setSettings(s);
    if (!s.onboardingDone) setUi((u) => ({ ...u, tour: true }));
  }, []);

  useEffect(() => {
    if (!getToken()) return;
    api('/auth/me').then(({ user }) => { setUser(user); return loadAll(); }).catch(() => setToken(null)).finally(() => setBooting(false));
  }, [loadAll]);

  // Apply theme + accent to <html>
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = settings.theme || 'zinc';
    root.style.setProperty('--accent', ACCENTS[settings.accent] || ACCENTS.indigo);
  }, [settings.theme, settings.accent]);

  const auth = {
    async login(email, password) { const r = await api('/auth/login', { method: 'POST', body: { email, password } }); setToken(r.token); setUser(r.user); await loadAll(); },
    async register(email, password, displayName) { const r = await api('/auth/register', { method: 'POST', body: { email, password, displayName } }); setToken(r.token); setUser(r.user); await loadAll(); },
    logout() { setToken(null); setUser(null); setAccounts([]); setTrades([]); setSelected('all'); },
    async rename(displayName) { const r = await api('/auth/me', { method: 'PATCH', body: { displayName } }); setUser(r.user); },
    async clearAll() { await api('/auth/me/data', { method: 'DELETE' }); setSelected('all'); await loadAll(); },
  };

  const actions = {
    async saveSettings(patch) { setSettings((s) => ({ ...s, ...patch })); const s = await api('/settings', { method: 'PATCH', body: patch }); setSettings(s); },
    async addAccount(data) { const a = await api('/accounts', { method: 'POST', body: data }); setAccounts((x) => [...x, a]); return a; },
    async updateAccount(id, data) { const a = await api(`/accounts/${id}`, { method: 'PUT', body: data }); setAccounts((x) => x.map((y) => (y._id === id ? a : y))); },
    async deleteAccount(id) { await api(`/accounts/${id}`, { method: 'DELETE' }); setAccounts((x) => x.filter((y) => y._id !== id)); setTrades((x) => x.filter((t) => t.account !== id)); if (selected === id) setSelected('all'); },
    async saveTrade(data, id) {
      if (id) { const t = await api(`/trades/${id}`, { method: 'PUT', body: data }); setTrades((x) => x.map((y) => (y._id === id ? t : y))); }
      else { const t = await api('/trades', { method: 'POST', body: data }); setTrades((x) => [t, ...x]); }
    },
    async deleteTrade(id) { await api(`/trades/${id}`, { method: 'DELETE' }); setTrades((x) => x.filter((t) => t._id !== id)); },
    async deleteSamples() { await api('/trades/samples', { method: 'DELETE' }); setTrades((x) => x.filter((t) => !t.isSample)); },
    async importTrades(account, list) { const r = await api('/trades/bulk', { method: 'POST', body: { account, trades: list } }); setTrades(await api('/trades')); return r.imported; },
    async upload(files) { // one image per request: Vercel limits request size to 4.5 MB
      const urls = [];
      for (const f of files) { const form = new FormData(); form.append('files', f); urls.push(...(await api('/files', { method: 'POST', form })).urls); }
      return urls;
    },
  };

  const accountsById = useMemo(() => Object.fromEntries(accounts.map((a) => [a._id, a])), [accounts]);
  const accountTrades = useMemo(() => (selected === 'all' ? trades : trades.filter((t) => t.account === selected)), [trades, selected]);
  const rangedTrades = useMemo(() => {
    const [from, to] = rangeBounds(range);
    return accountTrades.filter((t) => (!from || t.date >= from) && (!to || t.date <= to));
  }, [accountTrades, range]);

  const lists = { ...DEFAULT_LISTS, ...(settings.lists || {}) };
  const uiBlocks = { ...DEFAULT_UI_BLOCKS, ...(settings.uiBlocks || {}) };

  const value = {
    user, booting, auth, accounts, accountsById, trades, accountTrades, rangedTrades, settings, lists, uiBlocks,
    selected, setSelected, range, setRange, ui, setUi, ...actions,
    openForm: (trade = {}) => setUi((u) => ({ ...u, form: trade })),
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
