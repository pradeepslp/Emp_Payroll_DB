import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Users, DollarSign, Building } from 'lucide-react';

const Dashboard = () => {
  const [stats, setStats] = useState({ employees: 0, departments: 0, totalPayroll: 0 });
  const [departmentSalaries, setDepartmentSalaries] = useState([]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const empRes = await axios.get('http://localhost:5000/api/employees');
      const deptRes = await axios.get('http://localhost:5000/api/departments');
      const payRes = await axios.get('http://localhost:5000/api/reports/summary');
      const latestPayroll = await axios.get('http://localhost:5000/api/payroll');
      
      const totalPayroll = latestPayroll.data.reduce((sum, item) => sum + item.net_salary, 0);

      setStats({
        employees: empRes.data.length,
        departments: deptRes.data.length,
        totalPayroll
      });
      setDepartmentSalaries(payRes.data.department_salaries || []);
    } catch (error) {
      console.error("Error fetching dashboard data", error);
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Dashboard Overview</h1>
      </div>

      <div className="dashboard-grid">
        <div className="card glass-panel stat-card">
          <div className="stat-icon"><Users size={24} /></div>
          <div className="stat-content">
            <h3>Total Employees</h3>
            <p>{stats.employees}</p>
          </div>
        </div>
        <div className="card glass-panel stat-card">
          <div className="stat-icon" style={{ color: 'var(--success)', background: 'rgba(16, 184, 39, 0.1)' }}><Building size={24} /></div>
          <div className="stat-content">
            <h3>Departments</h3>
            <p>{stats.departments}</p>
          </div>
        </div>
        <div className="card glass-panel stat-card">
          <div className="stat-icon" style={{ color: '#eab308', background: 'rgba(234, 179, 8, 0.1)' }}><DollarSign size={24} /></div>
          <div className="stat-content">
            <h3>Total Payroll Value</h3>
            <p>₹{stats.totalPayroll.toLocaleString()}</p>
          </div>
        </div>
      </div>

      <div className="card glass-panel">
        <h2 style={{ marginBottom: '20px', fontSize: '18px' }}>Department-wise Salary Expense</h2>
        {departmentSalaries.length > 0 ? (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Department</th>
                  <th>Total Expense</th>
                </tr>
              </thead>
              <tbody>
                {departmentSalaries.map((dept, index) => (
                  <tr key={index}>
                    <td>{dept.department}</td>
                    <td style={{ fontWeight: 600 }}>₹{dept.total_salary?.toLocaleString() || 0}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p style={{ color: 'var(--text-secondary)' }}>No payroll data available yet. Add attendance for employees to generate payroll.</p>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
