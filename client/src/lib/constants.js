export const DEFAULT_LISTS = {
  confluences: ['Break of Structure', 'Fair Value Gap', 'Order Block', 'Liquidity Sweep', 'Inducement', 'Change of Character', 'Market Structure Shift', 'Premium/Discount', 'VWAP', 'EMA Confluence', 'Supply/Demand Zone', 'Fibonacci Level', 'Session Open', 'News Catalyst', 'Trendline Bounce', 'Divergence', 'Volume Spike', 'Pin Bar', 'Engulfing', 'Inside Bar', 'Liq Sweep', 'TL BO', 'RTO Bullish', 'V Shape', 'TL BD', '4H Bullish', 'IFVG', 'Rejection Candle', '4H Bearish', 'RTO Bearish', 'NYO Rejection', '4H Flip', 'S/D Zone', '1H Flip', 'RTO Flip'],
  sessions: ['London Open', 'New York', 'Out of Session', 'London Mid', 'Asia'],
  mistakes: ['None', 'Moved Stop Loss', 'Position Too Large', 'Revenge Trading', 'FOMO Entry', 'Early Exit', 'Late Entry', 'No Trading Plan', 'Ignored Rules', 'Overtraded', 'Chased Price', 'Poor RR Setup', 'Wrong Timeframe', 'Emotional Decision', 'Skipped Analysis'],
  strategies: ['In Session', 'Off Session', 'Off Session Reversal', 'In Session Reversal', 'SMC (Smart Money)', 'ICT Concepts', 'Price Action', 'Scalping', 'Swing Trade', 'Trend Following', 'Counter Trend', 'Breakout', 'Reversal', 'Range', 'Momentum', 'VWAP Strategy', 'News Play'],
  keyLevels: ['Demand Zone', 'Supply Zone', 'Previous Day High', 'Previous Day Low', 'Weekly High', 'Weekly Low', 'Asia High', 'Asia Low', 'Round Number', 'Monthly Open'],
};

export const KEY_LEVEL_PRESETS = {
  'Session levels': ['Asia High', 'Asia Low', 'Previous Day High', 'Previous Day Low'],
  'HTF levels': ['Weekly High', 'Weekly Low', 'Monthly Open'],
  'Zones': ['Demand Zone', 'Supply Zone'],
};

export const MINDSET_BEFORE = ['Calm & Focused', 'Confident', 'Neutral', 'Slightly Anxious', 'FOMO', 'Greedy', 'Fearful', 'Overconfident', 'Tired/Unfocused', 'Excited', 'Impatient', 'Revenge Mindset', 'Bored', 'Stressed', 'Doubtful', 'Impulsive', 'Motivated', 'Distracted', 'Sharp & Alert', 'Patient', 'Reckless', 'Hesitant'];
export const MINDSET_AFTER = ['Satisfied', 'Disciplined', 'Neutral', 'Slightly Regretful', 'Regretful', 'Euphoric', 'Frustrated', 'Angry', 'Relieved', 'Disappointed', 'Proud', 'Lesson Learned', 'Calm', 'Energized', 'Burned Out', 'Motivated', 'Detached', 'Overthinking', 'At Peace', 'Confused', 'Confident', 'Humbled', 'Sharp', 'Grateful'];
const GOOD = ['Calm & Focused', 'Confident', 'Satisfied', 'Proud', 'Neutral', 'Disciplined', 'At Peace', 'Grateful'];
const BAD = ['FOMO', 'Overconfident', 'Greedy', 'Fearful', 'Revenge Mindset', 'Reckless', 'Impulsive', 'Slightly Anxious'];
export const moodEmoji = (m) => (GOOD.includes(m) ? '😌' : BAD.includes(m) ? '😰' : '😐');

export const GRADES = ['A+', 'A', 'B', 'C', 'D'];
export const TARGET_RR = ['1:0.5', '1:1', '1:1.5', '1:2', '1:2.5', '1:3', '1:4', '1:5', '1:6+'];

export const THEMES = [
  { id: 'zinc', label: 'Zinc', icon: '🩶' }, { id: 'light', label: 'Light', icon: '☀️' }, { id: 'slate', label: 'Slate', icon: '🗳️' },
  { id: 'lavender', label: 'Lavender', icon: '🌸' }, { id: 'dark', label: 'Dark', icon: '🌙' }, { id: 'sepia', label: 'Sepia', icon: '📜' },
  { id: 'forest', label: 'Forest', icon: '🌳' }, { id: 'ocean', label: 'Ocean', icon: '🌊' }, { id: 'rose', label: 'Rose', icon: '🌹' },
];
export const ACCENTS = {
  indigo: '#4f46e5', emerald: '#059669', amber: '#d97706', rose: '#e11d48', fuchsia: '#c026d3',
  pink: '#db2777', cyan: '#0891b2', lime: '#65a30d', slate: '#475569',
};

export const UI_BLOCKS = [
  ['bestGrade', 'Best Trade Grade'], ['discipline', 'Discipline Score'], ['bestMindset', 'Best Mindset'], ['worstMindset', 'Worst Mindset'],
  ['mistakeRate', 'Mistake Rate'], ['equity', 'Equity Curve'], ['monthly', 'Monthly Bars'], ['winRateCard', 'Win Rate Card'],
  ['gradeBreakdown', 'Grade Breakdown'], ['sessionBreakdown', 'Session Breakdown'], ['modelBreakdown', 'Model Breakdown'],
];
export const DEFAULT_UI_BLOCKS = { bestGrade: false, discipline: false, bestMindset: false, worstMindset: false, mistakeRate: false, equity: true, monthly: true, winRateCard: true, gradeBreakdown: false, sessionBreakdown: false, modelBreakdown: false };

export const INSTRUMENTS = {
  xau: { label: 'Gold XAUUSD', pipValue: 1, pipSize: 0.1 },       // $1 per 0.1 move per 0.01 lot => $10/pip per lot
  fx: { label: 'Forex Majors (EUR/USD)', pipValue: 10, pipSize: 0.0001 },
  gbp: { label: 'GBP/USD, AUD/USD', pipValue: 10, pipSize: 0.0001 },
  jpy: { label: 'JPY Pairs (USD/JPY)', pipValue: 6.7, pipSize: 0.01 },
  idx: { label: 'US30 / NAS100', pipValue: 1, pipSize: 1 },
  btc: { label: 'Crypto (BTC/USD)', pipValue: 1, pipSize: 1 },
  custom: { label: 'Custom', pipValue: 10, pipSize: 0.0001 },
};
// Gold: 1 lot = 100 oz, a $0.10 move ("pip") = $10 per lot.
INSTRUMENTS.xau.pipValue = 10;

export const TOUR_STEPS = [
  ['Welcome to Tradexy 👋', 'A quick tour of the whole app — takes under a minute. Use ← → arrows or the buttons below.'],
  ['Log a trade', 'Click "Log Trade" (or press N anywhere) to record a trade with price, P&L, setup and psychology.'],
  ['Overview', 'Your dashboard: win rate, net P&L, cumulative equity curve, calendar and best time of day.'],
  ['Analytics', 'Drawdown, profit factor, streaks and a breakdown of what actually makes you money.'],
  ['Edge Finder', 'See which confluences, sessions, models and symbols carry your edge — and which cost you.'],
  ['Calendar', 'A monthly or yearly heat-map of your P&L. Click any day to review its trades.'],
  ['Psychology', 'Find out which mindsets and rule breaks hurt your results.'],
  ['Trade Log', 'Every trade in one table. Sort, filter, edit, delete, and export to CSV, JSON or PDF.'],
  ['Trading Accounts', 'Keep separate journals for demo, MT5 or futures accounts — or view them all together.'],
  ['Import', 'Bring trades in from MT5, Tradovate, ProjectX or a Tradexy CSV/JSON export.'],
  ['Tools', 'Lot-size calculator, theme switcher and Settings live in the top bar.'],
  ['You are all set 🚀', 'The demo data is yours to explore. Delete sample trades any time from the Trade Log.'],
];
