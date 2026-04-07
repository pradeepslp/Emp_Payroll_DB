import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Users, CalendarDays, FileText, Settings, LogOut } from 'lucide-react';

import Dashboard from './pages/Dashboard';
import Employees from './pages/Employees';
import Attendance from './pages/Attendance';
import Payroll from './pages/Payroll';
import Login from './pages/Login';

const Sidebar = ({ onLogout, role }) => {
  return (
    <div className="sidebar glass-panel">
      <div className="sidebar-header">
        <LayoutDashboard size={28} />
        <span>SyncHR</span>
      </div>
      <nav style={{ display: 'flex', flexDirection: 'column', gap: '8px', flex: 1 }}>
        {role === 'admin' ? (
          <>
            <NavLink to="/" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} end>
              <LayoutDashboard size={20} /> Dashboard
            </NavLink>
            <NavLink to="/employees" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <Users size={20} /> Employees
            </NavLink>
            <NavLink to="/attendance" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <CalendarDays size={20} /> Attendance
            </NavLink>
            <NavLink to="/payroll" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <FileText size={20} /> Payroll
            </NavLink>
          </>
        ) : (
          <>
            <NavLink to="/payroll" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <FileText size={20} /> My Payslips
            </NavLink>
          </>
        )}
      </nav>
      <div style={{ marginTop: 'auto' }}>
        <button className="nav-link" style={{ width: '100%', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left' }} onClick={onLogout}>
          <LogOut size={20} /> Logout
        </button>
      </div>
    </div>
  );
};

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(!!localStorage.getItem('auth'));
  const [role, setRole] = useState(localStorage.getItem('role') || 'admin');

  const handleLogin = () => {
    setIsAuthenticated(true);
    setRole(localStorage.getItem('role') || 'admin');
  };

  const handleLogout = () => {
    localStorage.removeItem('auth');
    localStorage.removeItem('role');
    localStorage.removeItem('employeeId');
    localStorage.removeItem('employeeName');
    setIsAuthenticated(false);
  };

  if (!isAuthenticated) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <Router>
      <div className="app-container">
        <Sidebar onLogout={handleLogout} role={role} />
        <div className="main-content">
          <Routes>
            {role === 'admin' ? (
              <>
                <Route path="/" element={<Dashboard />} />
                <Route path="/employees" element={<Employees />} />
                <Route path="/attendance" element={<Attendance />} />
                <Route path="/payroll" element={<Payroll role={role} />} />
                <Route path="*" element={<Navigate to="/" />} />
              </>
            ) : (
              <>
                <Route path="/payroll" element={<Payroll role={role} />} />
                <Route path="*" element={<Navigate to="/payroll" />} />
              </>
            )}
          </Routes>
        </div>
      </div>
    </Router>
  );
}

export default App;
