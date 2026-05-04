import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import UploadPage from './pages/UploadPage';
import DashboardPage from './pages/DashboardPage';
import ClaimDetailsPage from './pages/ClaimDetailsPage';
import { FileUp, LayoutDashboard } from 'lucide-react';

function Navigation() {
  const location = useLocation();
  return (
    <header>
      <h1>HealthSecure TPA</h1>
      <nav className="nav-links">
        <Link to="/" className={location.pathname === '/' ? 'active' : ''}>
          <FileUp size={18} style={{ display: 'inline', marginRight: '4px', verticalAlign: 'middle' }} />
          Upload Claim
        </Link>
        <Link to="/dashboard" className={location.pathname === '/dashboard' ? 'active' : ''}>
          <LayoutDashboard size={18} style={{ display: 'inline', marginRight: '4px', verticalAlign: 'middle' }} />
          Dashboard
        </Link>
      </nav>
    </header>
  );
}

function App() {
  return (
    <Router>
      <div className="app-container">
        <Navigation />
        <Routes>
          <Route path="/" element={<UploadPage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/claim/:id" element={<ClaimDetailsPage />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
