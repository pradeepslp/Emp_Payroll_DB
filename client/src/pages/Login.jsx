import React, { useState } from 'react';
import axios from 'axios';
import { Lock, User } from 'lucide-react';

const Login = ({ onLogin }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const [loginType, setLoginType] = useState('employee');

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post('http://localhost:5000/api/login', { username, password, loginType });
      if (res.data.success) {
        localStorage.setItem('auth', 'true');
        localStorage.setItem('role', res.data.role);
        if (res.data.role === 'employee') {
          localStorage.setItem('employeeId', res.data.employee.id);
          localStorage.setItem('employeeName', res.data.employee.name);
        }
        onLogin();
      }
    } catch (err) {
      if (err.message === 'Network Error') {
        setError('Network Error: Cannot connect to the backend server. Please verify it is running.');
      } else if (err.response && err.response.data && err.response.data.message) {
        setError(err.response.data.message);
      } else {
        setError('Invalid username or password');
      }
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card glass-panel">
        <h2>Welcome Back</h2>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '30px' }}>Sign in to the Payroll System</p>
        
        {error && <div style={{ color: 'var(--danger)', marginBottom: '15px', background: 'rgba(239, 68, 68, 0.1)', padding: '10px', borderRadius: '8px' }}>{error}</div>}
        
        <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
          <button 
            type="button"
            style={{ flex: 1, padding: '10px', borderRadius: '8px', border: 'none', background: loginType === 'employee' ? 'var(--primary-color)' : 'rgba(255,255,255,0.05)', color: loginType === 'employee' ? '#fff' : 'var(--text-secondary)', cursor: 'pointer', transition: 'all 0.2s' }}
            onClick={() => setLoginType('employee')}
          >
            Employee
          </button>
          <button 
            type="button"
            style={{ flex: 1, padding: '10px', borderRadius: '8px', border: 'none', background: loginType === 'admin' ? 'var(--primary-color)' : 'rgba(255,255,255,0.05)', color: loginType === 'admin' ? '#fff' : 'var(--text-secondary)', cursor: 'pointer', transition: 'all 0.2s' }}
            onClick={() => setLoginType('admin')}
          >
            Admin
          </button>
        </div>

        <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div className="form-group" style={{ position: 'relative' }}>
            <User size={20} style={{ position: 'absolute', left: '15px', top: '12px', color: 'var(--text-secondary)' }} />
            <input 
              type="text" 
              placeholder={loginType === 'admin' ? "Admin Username" : "Employee Name or ID"} 
              value={username} 
              onChange={(e) => setUsername(e.target.value)} 
              style={{ paddingLeft: '45px' }}
              required 
            />
          </div>
          <div className="form-group" style={{ position: 'relative' }}>
            <Lock size={20} style={{ position: 'absolute', left: '15px', top: '12px', color: 'var(--text-secondary)' }} />
            <input 
              type="password" 
              placeholder="Password" 
              value={password} 
              onChange={(e) => setPassword(e.target.value)} 
              style={{ paddingLeft: '45px' }}
              required 
            />
          </div>
          <button type="submit" className="btn btn-primary" style={{ marginTop: '10px', height: '48px' }}>Sign In</button>
        </form>
        <p style={{ marginTop: '20px', fontSize: '13px', color: 'var(--text-secondary)' }}>
          {loginType === 'admin' ? "Admin: admin / admin123" : "Employee: Enter Name or ID / emp123"}
        </p>
      </div>
    </div>
  );
};

export default Login;
