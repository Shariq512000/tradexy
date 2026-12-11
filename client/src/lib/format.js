export const money = (n, sign = false) => {
  const v = Number(n) || 0;
  const s = Math.abs(v).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return (v < 0 ? '-$' : sign && v > 0 ? '+$' : '$') + s;
};
export const money0 = (n) => '$' + Math.round(Number(n) || 0).toLocaleString('en-US');
export const pct = (n, sign = true, d = 2) => {
  const v = Number(n) || 0;
  return (sign && v > 0 ? '+' : '') + v.toFixed(d) + '%';
};
export const num = (n) => (n === undefined || n === null || n === '' ? '—' : Number(n).toLocaleString('en-US', { maximumFractionDigits: 5 }));
export const todayISO = () => {
  const d = new Date();
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
};
export const iso = (d) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
