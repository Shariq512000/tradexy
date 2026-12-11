import { Area, AreaChart, Bar, BarChart, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { money, pct } from '../lib/format.js';

export function EquityChart({ data, height = 220 }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ top: 10, right: 6, left: -18, bottom: 0 }}>
        <defs><linearGradient id="eq" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="var(--accent)" stopOpacity={0.25} /><stop offset="100%" stopColor="var(--accent)" stopOpacity={0} /></linearGradient></defs>
        <XAxis dataKey="i" hide />
        <YAxis tickFormatter={(v) => v.toFixed(0) + '%'} tick={{ fontSize: 10, fill: 'var(--muted)' }} axisLine={false} tickLine={false} />
        <Tooltip contentStyle={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 }} labelFormatter={(i) => data[i]?.label}
          formatter={(v, _n, p) => [`${pct(v)} (${money(p.payload.pnl, true)})`, 'Cumulative']} />
        <Area type="monotone" dataKey="pct" stroke="var(--accent)" strokeWidth={2.2} fill="url(#eq)" />
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function HourChart({ data, height = 150 }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={{ top: 6, right: 0, left: -30, bottom: 0 }}>
        <XAxis dataKey="hour" tickFormatter={(h) => String(h).padStart(2, '0')} interval={2} tick={{ fontSize: 10, fill: 'var(--muted)' }} axisLine={false} tickLine={false} />
        <YAxis hide />
        <Tooltip cursor={{ fill: 'var(--soft)' }} contentStyle={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 }}
          labelFormatter={(h) => String(h).padStart(2, '0') + ':00'} formatter={(_v, _n, p) => [`${p.payload.trades} trades · ${p.payload.winRate.toFixed(0)}% WR · avg ${money(p.payload.avg)}`, '']} />
        <Bar dataKey="trades" radius={[4, 4, 0, 0]}>
          {data.map((d) => <Cell key={d.hour} fill={d.net >= 0 ? 'var(--accent)' : 'var(--border)'} />)}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

export function Donut({ value, label, color = 'var(--green)', size = 130 }) {
  const r = 52, c = 2 * Math.PI * r;
  return (
    <svg width={size} height={size} viewBox="0 0 130 130">
      <circle cx="65" cy="65" r={r} fill="none" stroke="var(--soft)" strokeWidth="12" />
      <circle cx="65" cy="65" r={r} fill="none" stroke={color} strokeWidth="12" strokeLinecap="round" strokeDasharray={`${(value / 100) * c} ${c}`} transform="rotate(-90 65 65)" />
      <text x="65" y="66" textAnchor="middle" fontSize="22" fontWeight="800" fill="var(--text)">{Math.round(value)}%</text>
      <text x="65" y="84" textAnchor="middle" fontSize="9" fontWeight="600" fill="var(--muted)" letterSpacing="1">{label}</text>
    </svg>
  );
}
