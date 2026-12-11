import Papa from 'papaparse';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

const COLS = ['symbol', 'date', 'time', 'direction', 'session', 'strategy', 'grade', 'entry', 'exit', 'pnl', 'targetRR', 'actualRR', 'risk', 'mindsetBefore', 'mindsetAfter', 'mistakes', 'confluences', 'keyLevels', 'notes'];

function download(name, content, type) {
  const blob = content instanceof Blob ? content : new Blob([content], { type });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

export function exportCSV(trades) {
  const rows = trades.map((t) => Object.fromEntries(COLS.map((c) => [c, Array.isArray(t[c]) ? t[c].join('|') : t[c] ?? ''])));
  download('tradexy-trades.csv', Papa.unparse(rows, { columns: COLS }), 'text/csv');
}
export function exportJSON(trades) {
  const rows = trades.map((t) => Object.fromEntries(COLS.map((c) => [c, t[c]])));
  download('tradexy-trades.json', JSON.stringify(rows, null, 2), 'application/json');
}
export function exportPDF(trades, title = 'Tradexy — Trade Log') {
  const doc = new jsPDF({ orientation: 'landscape' });
  doc.setFontSize(14); doc.text(title, 14, 14);
  const net = trades.reduce((s, t) => s + t.pnl, 0);
  doc.setFontSize(9); doc.text(`${trades.length} trades · Net P&L $${net.toFixed(2)} · exported ${new Date().toLocaleString()}`, 14, 20);
  autoTable(doc, {
    startY: 25, styles: { fontSize: 8 }, headStyles: { fillColor: [79, 70, 229] },
    head: [['Symbol', 'Date', 'Time', 'Side', 'Session', 'Model', 'Grade', 'Entry', 'Exit', 'P&L $', 'RR', 'Emotion']],
    body: trades.map((t) => [t.symbol, t.date, t.time, t.direction, t.session, t.strategy, t.grade, t.entry ?? '', t.exit ?? '', t.pnl.toFixed(2), t.targetRR, t.mindsetBefore]),
  });
  doc.save('tradexy-trades.pdf');
}

// ---------- Import ----------
const norm = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
const pickCol = (row, ...names) => {
  const keys = Object.keys(row);
  for (const n of names) { const k = keys.find((x) => norm(x) === norm(n)); if (k !== undefined && row[k] !== '') return row[k]; }
  return undefined;
};
const toNum = (v) => { if (v === undefined || v === null || v === '') return undefined; const n = parseFloat(String(v).replace(/[$,\s]/g, '').replace(/^\((.*)\)$/, '-$1')); return isNaN(n) ? undefined : n; };
function splitDateTime(v) {
  if (!v) return {};
  const s = String(v).trim().replace(/\./g, '-').replace('T', ' ');
  let m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})(?:\s+(\d{1,2}:\d{2}(?::\d{2})?))?/);
  if (m) return { date: `${m[1]}-${m[2].padStart(2, '0')}-${m[3].padStart(2, '0')}`, time: (m[4] || '00:00:00').padStart(8, '0') };
  m = s.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})(?:\s+(\d{1,2}:\d{2}(?::\d{2})?)\s*(AM|PM)?)?/i); // US m/d/yyyy (Tradovate)
  if (m) {
    let time = m[4] || '00:00:00';
    if (m[5]) { let [h, mi, se = '00'] = time.split(':'); h = (+h % 12) + (m[5].toUpperCase() === 'PM' ? 12 : 0); time = `${String(h).padStart(2, '0')}:${mi}:${se}`; }
    return { date: `${m[3]}-${m[1].padStart(2, '0')}-${m[2].padStart(2, '0')}`, time: time.length === 5 ? time + ':00' : time.padStart(8, '0') };
  }
  const d = new Date(s);
  return isNaN(d) ? {} : { date: d.toISOString().slice(0, 10), time: d.toTimeString().slice(0, 8) };
}
const sideOf = (v) => (/^(s|sell|short)/i.test(String(v || '')) ? 'Short' : 'Long');
const listOf = (v) => (Array.isArray(v) ? v : String(v || '').split('|').map((x) => x.trim()).filter(Boolean));

function rowToTrade(row) {
  // Tradexy's own export
  if (row.pnl !== undefined && row.symbol !== undefined && row.date !== undefined) {
    return {
      ...row, pnl: toNum(row.pnl), entry: toNum(row.entry), exit: toNum(row.exit), risk: toNum(row.risk),
      direction: sideOf(row.direction), mistakes: listOf(row.mistakes), confluences: listOf(row.confluences), keyLevels: listOf(row.keyLevels),
    };
  }
  // MT5 history / Tradovate performance / ProjectX trades
  const symbol = pickCol(row, 'Symbol', 'Contract', 'ContractName', 'Instrument', 'Product');
  const profit = toNum(pickCol(row, 'Profit', 'P/L', 'PnL', 'ProfitAndLoss', 'Net P&L', 'Realized PnL', 'RealizedPnl'));
  if (!symbol || profit === undefined) return null;
  const fees = (toNum(pickCol(row, 'Commission', 'Fees', 'Fee')) || 0) + (toNum(pickCol(row, 'Swap')) || 0);
  const dt = splitDateTime(pickCol(row, 'Time', 'Open Time', 'boughtTimestamp', 'EnteredAt', 'Entry Time', 'Date', 'Timestamp'));
  const buyPrice = toNum(pickCol(row, 'buyPrice')), sellPrice = toNum(pickCol(row, 'sellPrice'));
  const type = pickCol(row, 'Type', 'Side', 'Direction', 'B/S');
  let direction = type ? sideOf(type) : 'Long';
  // Tradovate: if sold before bought, it was a short
  const bt = pickCol(row, 'boughtTimestamp'), st = pickCol(row, 'soldTimestamp');
  if (bt && st && new Date(st) < new Date(bt)) { direction = 'Short'; Object.assign(dt, splitDateTime(st)); }
  return {
    symbol: String(symbol).toUpperCase(), ...dt, direction,
    entry: toNum(pickCol(row, 'Price', 'Open Price', 'EntryPrice', 'Entry')) ?? (direction === 'Long' ? buyPrice : sellPrice),
    exit: toNum(pickCol(row, 'Close Price', 'ExitPrice', 'Exit', 'Price_1')) ?? (direction === 'Long' ? sellPrice : buyPrice),
    pnl: +(profit + fees).toFixed(2), source: 'import',
  };
}

export async function parseImportFile(file) {
  const text = await file.text();
  let rows;
  if (file.name.toLowerCase().endsWith('.json')) {
    const data = JSON.parse(text);
    rows = Array.isArray(data) ? data : data.trades || [];
  } else {
    // MT5 exports sometimes have report headers above the table: start at the first row that looks like a header.
    const lines = text.split(/\r?\n/);
    const hdr = lines.findIndex((l) => /symbol|contract|instrument/i.test(l) && /profit|p\/?l|pnl/i.test(l));
    const body = hdr > 0 ? lines.slice(hdr).join('\n') : text;
    rows = Papa.parse(body, { header: true, skipEmptyLines: true, delimiter: '' }).data;
  }
  const trades = rows.map(rowToTrade).filter((t) => t && t.symbol && t.date && typeof t.pnl === 'number' && !isNaN(t.pnl));
  return { trades, skipped: rows.length - trades.length };
}
