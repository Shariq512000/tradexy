// Pure functions that turn a list of trades into the numbers every page shows.
export const isWin = (t) => t.pnl > 0;

export function pnlPct(t, accountsById) {
  const bal = accountsById[t.account]?.startingBalance || 10000;
  return (t.pnl / bal) * 100;
}

export function startingBalance(accounts, selected) {
  const list = selected === 'all' ? accounts : accounts.filter((a) => a._id === selected);
  return list.reduce((s, a) => s + (a.startingBalance || 0), 0);
}

const sortAsc = (trades) => [...trades].sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));

export function summary(trades, start) {
  const wins = trades.filter(isWin), losses = trades.filter((t) => t.pnl < 0);
  const grossWin = wins.reduce((s, t) => s + t.pnl, 0);
  const grossLoss = losses.reduce((s, t) => s + t.pnl, 0);
  const net = grossWin + grossLoss;
  const avgWin = wins.length ? grossWin / wins.length : 0;
  const avgLoss = losses.length ? grossLoss / losses.length : 0;

  // Equity curve, drawdown and streaks
  let eq = start, peak = start, maxDD = 0, cur = 0, bestW = 0, worstL = 0;
  const curve = [{ i: 0, label: 'Start', pnl: 0, pct: 0 }];
  sortAsc(trades).forEach((t, i) => {
    eq += t.pnl;
    peak = Math.max(peak, eq);
    maxDD = Math.min(maxDD, peak ? ((eq - peak) / peak) * 100 : 0);
    if (t.pnl > 0) cur = cur > 0 ? cur + 1 : 1; else if (t.pnl < 0) cur = cur < 0 ? cur - 1 : -1;
    bestW = Math.max(bestW, cur); worstL = Math.min(worstL, cur);
    curve.push({ i: i + 1, label: t.date, pnl: eq - start, pct: start ? ((eq - start) / start) * 100 : 0 });
  });

  return {
    total: trades.length, wins: wins.length, losses: losses.length,
    winRate: trades.length ? (wins.length / trades.length) * 100 : 0,
    net, netPct: start ? (net / start) * 100 : 0, balance: start + net,
    avgWin, avgLoss, avgWinPct: start ? (avgWin / start) * 100 : 0, avgLossPct: start ? (avgLoss / start) * 100 : 0,
    winLoss: avgLoss ? avgWin / Math.abs(avgLoss) : avgWin ? Infinity : 0,
    profitFactor: grossLoss ? grossWin / Math.abs(grossLoss) : grossWin ? Infinity : 0,
    maxDD, streak: cur, bestStreak: bestW, worstStreak: Math.abs(worstL), curve,
  };
}

// Group trades by a field (string or array field) and compute per-group stats.
export function groupBy(trades, field, accountsById) {
  const map = new Map();
  for (const t of trades) {
    const raw = t[field];
    const keys = Array.isArray(raw) ? raw : [raw];
    for (const k of keys) {
      if (!k || k === 'None') continue;
      if (!map.has(k)) map.set(k, []);
      map.get(k).push(t);
    }
  }
  return [...map.entries()].map(([key, list]) => {
    const w = list.filter(isWin).length;
    return {
      key, trades: list.length, wins: w, winRate: (w / list.length) * 100,
      net: list.reduce((s, t) => s + t.pnl, 0),
      avgPct: list.reduce((s, t) => s + pnlPct(t, accountsById), 0) / list.length,
    };
  }).sort((a, b) => b.winRate - a.winRate || b.net - a.net);
}

export const best = (groups) => groups[0];

export function byHour(trades) {
  const hours = Array.from({ length: 24 }, (_, h) => ({ hour: h, trades: 0, wins: 0, net: 0 }));
  for (const t of trades) {
    const h = parseInt((t.time || '0').slice(0, 2), 10) || 0;
    hours[h].trades++; hours[h].net += t.pnl; if (isWin(t)) hours[h].wins++;
  }
  return hours.map((h) => ({ ...h, winRate: h.trades ? (h.wins / h.trades) * 100 : 0, avg: h.trades ? h.net / h.trades : 0 }));
}

export function byMonth(trades, start) {
  const map = {};
  for (const t of trades) { const m = t.date.slice(0, 7); map[m] = (map[m] || 0) + t.pnl; }
  return Object.entries(map).sort().map(([month, net]) => ({ month, net, pct: start ? (net / start) * 100 : 0 }));
}

export function byDay(trades) {
  const map = {};
  for (const t of trades) { (map[t.date] ||= { net: 0, trades: [] }); map[t.date].net += t.pnl; map[t.date].trades.push(t); }
  return map;
}

export function psychology(trades) {
  const withMistake = trades.filter((t) => (t.mistakes || []).some((m) => m && m !== 'None'));
  const adherence = trades.length ? ((trades.length - withMistake.length) / trades.length) * 100 : 0;
  const mistakeCounts = {};
  for (const t of withMistake) for (const m of t.mistakes) if (m && m !== 'None') {
    (mistakeCounts[m] ||= { count: 0, losses: 0 }); mistakeCounts[m].count++; if (t.pnl < 0) mistakeCounts[m].losses++;
  }
  const topMistakes = Object.entries(mistakeCounts).map(([k, v]) => ({ key: k, ...v })).sort((a, b) => b.count - a.count);
  return { adherence, errorRate: trades.length ? 100 - adherence : 0, topMistakes, withMistake };
}
