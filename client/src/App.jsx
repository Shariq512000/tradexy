import { Navigate, Route, Routes } from 'react-router-dom';
import { useApp } from './context/AppContext.jsx';
import Layout from './components/Layout.jsx';
import AuthPage from './pages/AuthPage.jsx';
import Overview from './pages/Overview.jsx';
import Analytics from './pages/Analytics.jsx';
import CalendarPage from './pages/CalendarPage.jsx';
import Psychology from './pages/Psychology.jsx';
import TradeLog from './pages/TradeLog.jsx';

export default function App() {
  const { user, booting } = useApp();
  if (booting) return <div className="auth-wrap muted">Loading…</div>;
  if (!user) return <AuthPage />;
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Overview />} />
        <Route path="/analytics" element={<Analytics />} />
        <Route path="/calendar" element={<CalendarPage />} />
        <Route path="/psychology" element={<Psychology />} />
        <Route path="/trades" element={<TradeLog />} />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Layout>
  );
}
