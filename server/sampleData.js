// 16 demo trades seeded into a new user's "Demo Account" (+$908, 11W / 5L).
const T = (symbol, date, time, direction, session, strategy, grade, entry, exit, pnl, targetRR, mindsetBefore, mindsetAfter, confluences, mistakes = [], keyLevels = []) => ({
  symbol, date, time, direction, session, strategy, grade, entry, exit, pnl, targetRR,
  actualRR: pnl > 0 ? targetRR : '', mindsetBefore, mindsetAfter, confluences, mistakes, keyLevels,
  risk: 50, notes: '', isSample: true, source: 'sample',
});

export const sampleTrades = [
  T('XAUUSD', '2026-04-01', '03:15:00', 'Long', 'Asia', 'SMC (Smart Money)', 'A', 3060, 3078, 142, '1:3', 'Calm & Focused', 'Satisfied', ['Fair Value Gap', 'Order Block'], [], ['Demand Zone']),
  T('GBPUSD', '2026-03-31', '09:45:00', 'Long', 'London Open', 'Price Action', 'C', 1.291, 1.2885, -45, '1:2', 'Hesitant', 'Frustrated', ['Trendline Bounce'], ['Late Entry']),
  T('XAUUSD', '2026-03-27', '07:10:00', 'Short', 'London Open', 'SMC (Smart Money)', 'B', 3048, 3039, 62, '1:2', 'Calm & Focused', 'Satisfied', ['Liquidity Sweep', 'Change of Character']),
  T('XAUUSD', '2026-03-26', '15:30:00', 'Long', 'New York', 'ICT Concepts', 'A+', 3025, 3045, 165, '1:4', 'Sharp & Alert', 'Proud', ['Break of Structure', 'Fair Value Gap', 'Premium/Discount'], [], ['Demand Zone']),
  T('EURUSD', '2026-03-25', '03:30:00', 'Long', 'Asia', 'SMC (Smart Money)', 'B', 1.0795, 1.084, 75, '1:2', 'Motivated', 'Energized', ['Order Block', 'Inducement']),
  T('XAUUSD', '2026-03-24', '09:00:00', 'Short', 'London Open', 'Price Action', 'D', 3010, 3024, -92, '1:2', 'Stressed', 'Burned Out', ['Supply/Demand Zone'], ['Position Too Large']),
  T('GBPUSD', '2026-03-21', '14:15:00', 'Short', 'New York', 'ICT Concepts', 'B', 1.2985, 1.294, 68, '1:2', 'Patient', 'Calm', ['Market Structure Shift', 'VWAP']),
  T('XAUUSD', '2026-03-20', '07:45:00', 'Long', 'London Open', 'SMC (Smart Money)', 'A', 2968, 2984, 135, '1:3', 'Calm & Focused', 'Satisfied', ['Fair Value Gap', 'Break of Structure'], [], ['Demand Zone']),
  T('EURUSD', '2026-03-18', '09:30:00', 'Long', 'London Open', 'Price Action', 'D', 1.085, 1.083, -44, '1:2', 'Overconfident', 'Disappointed', ['Trendline Bounce'], ['Moved Stop Loss']),
  T('XAUUSD', '2026-03-17', '15:00:00', 'Short', 'New York', 'ICT Concepts', 'B', 2955, 2945, 85, '1:2', 'Confident', 'Satisfied', ['Liquidity Sweep']),
  T('XAUUSD', '2026-03-14', '03:40:00', 'Long', 'Asia', 'SMC (Smart Money)', 'A', 2930, 2941, 105, '1:3', 'Calm & Focused', 'Satisfied', ['Order Block', 'Fair Value Gap'], [], ['Demand Zone']),
  T('XAUUSD', '2026-03-13', '07:20:00', 'Long', 'London Open', 'SMC (Smart Money)', 'A+', 2912, 2930, 155, '1:3', 'Calm & Focused', 'Proud', ['Break of Structure', 'Order Block', 'Premium/Discount', 'Fair Value Gap'], [], ['Demand Zone']),
  T('XAUUSD', '2026-03-12', '14:30:00', 'Short', 'New York', 'ICT Concepts', 'B', 2925, 2917, 72, '1:2', 'Confident', 'Satisfied', ['Change of Character', 'Liquidity Sweep', 'Market Structure Shift', 'VWAP']),
  T('XAUUSD', '2026-03-11', '09:15:00', 'Long', 'London Open', 'SMC (Smart Money)', 'A', 2890, 2903, 125, '1:3', 'Sharp & Alert', 'Satisfied', ['Order Block', 'Liquidity Sweep']),
  T('EURUSD', '2026-03-10', '08:10:00', 'Short', 'London Open', 'Price Action', 'D', 1.0870, 1.0901, -62, '1:2', 'FOMO', 'Neutral', ['Trendline Bounce'], ['FOMO Entry']),
  T('GBPUSD', '2026-03-09', '10:05:00', 'Long', 'London Mid', 'Price Action', 'C', 1.2930, 1.2911, -38, '1:2', 'Neutral', 'Confused', ['Supply/Demand Zone'], ['Wrong Timeframe']),
];
