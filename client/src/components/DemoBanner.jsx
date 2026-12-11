import { useApp } from '../context/AppContext.jsx';

export default function DemoBanner() {
  const { trades, settings, saveSettings } = useApp();
  if (settings.demoBannerDismissed || !trades.some((t) => t.isSample)) return null;
  return (
    <div className="banner">
      🧪 <span className="small">This is demo data — explore freely. Delete sample trades anytime from Trade Log.</span>
      <span className="spacer" />
      <button className="btn sm" onClick={() => saveSettings({ demoBannerDismissed: true })}>Dismiss</button>
    </div>
  );
}
