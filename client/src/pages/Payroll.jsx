import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Download, FileText, Printer } from 'lucide-react';

const Payroll = ({ role }) => {
  const [payroll, setPayroll] = useState([]);
  const [selectedPayslip, setSelectedPayslip] = useState(null);
  const [monthFilter, setMonthFilter] = useState('');

  useEffect(() => {
    fetchPayroll();
  }, []);

  const fetchPayroll = async () => {
    const res = await axios.get('http://localhost:5000/api/payroll');
    setPayroll(res.data);
  };

  const filteredPayroll = monthFilter 
    ? payroll.filter(p => p.month === monthFilter)
    : payroll;

  // RBAC Filtering logic
  const employeeId = localStorage.getItem('employeeId');
  const displayPayroll = role === 'employee'
    ? filteredPayroll.filter(p => p.employee_id === parseInt(employeeId))
    : filteredPayroll;

  // Extract unique months for filter
  const months = [...new Set(displayPayroll.map(p => p.month))];

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Payroll Management</h1>
        <div style={{ display: 'flex', gap: '15px' }}>
          <select 
            value={monthFilter} 
            onChange={(e) => setMonthFilter(e.target.value)}
            style={{ width: '200px' }}
          >
            <option value="">All Months</option>
            {months.map(m => <option key={m} value={m}>{m}</option>)}
          </select>
        </div>
      </div>

      <div className="card glass-panel" style={{ padding: 0 }}>
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Employee</th>
                <th>Month</th>
                <th>Gross Salary</th>
                <th>Basic Salary</th>
                <th>Deductions</th>
                <th>Net Salary</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {displayPayroll.map(record => (
                <tr key={record.id}>
                  <td style={{ fontWeight: 500 }}>
                    {record.employee_name}
                    <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{record.department_name}</div>
                  </td>
                  <td>{record.month}</td>
                  <td>₹{record.gross_salary?.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</td>
                  <td>₹{record.basic_salary?.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</td>
                  <td style={{ color: 'var(--danger)' }}>-₹{record.deductions?.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</td>
                  <td style={{ color: 'var(--success)', fontWeight: 700 }}>₹{record.net_salary?.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</td>
                  <td>
                    <button className="btn btn-primary" style={{ padding: '6px 12px', fontSize: '13px' }} onClick={() => setSelectedPayslip(record)}>
                      <FileText size={14} /> Payslip
                    </button>
                  </td>
                </tr>
              ))}
              {displayPayroll.length === 0 && (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center', padding: '30px', color: 'var(--text-secondary)' }}>No payroll records found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selectedPayslip && (
        <div className="modal-overlay">
          <div className="modal-content card" style={{ background: '#fff', color: '#333', maxWidth: '600px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px', borderBottom: '2px solid #f0f0f0', paddingBottom: '15px' }}>
              <div>
                <h2 style={{ color: 'var(--primary-color)', margin: 0 }}>SyncHR</h2>
                <p style={{ color: '#666', fontSize: '13px', margin: 0 }}>Employee Payslip</p>
              </div>
              <div style={{ textAlign: 'right' }}>
                <h3 style={{ margin: 0 }}>{selectedPayslip.month}</h3>
                <p style={{ color: '#666', fontSize: '13px', margin: 0 }}>Date: {new Date().toLocaleDateString()}</p>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
              <div>
                <p style={{ margin: '0 0 5px', fontSize: '14px', color: '#666' }}>Employee Name</p>
                <div style={{ fontWeight: 600, fontSize: '16px' }}>{selectedPayslip.employee_name}</div>
              </div>
              <div>
                <p style={{ margin: '0 0 5px', fontSize: '14px', color: '#666' }}>Designation / Department</p>
                <div style={{ fontWeight: 600, fontSize: '16px' }}>{selectedPayslip.designation} <br/><span style={{fontSize: '13px', fontWeight: 400}}>{selectedPayslip.department_name}</span></div>
              </div>
              <div>
                <p style={{ margin: '0 0 5px', fontSize: '14px', color: '#666' }}>Days Present</p>
                <div style={{ fontWeight: 600, fontSize: '16px' }}>{selectedPayslip.days_present || 0}</div>
              </div>
              <div>
                <p style={{ margin: '0 0 5px', fontSize: '14px', color: '#666' }}>Leaves Taken</p>
                <div style={{ fontWeight: 600, fontSize: '16px' }}>{selectedPayslip.leaves_taken || 0}</div>
              </div>
            </div>

            <div style={{ background: '#f8fafc', borderRadius: '8px', padding: '15px', marginBottom: '20px' }}>
              <table style={{ width: '100%', color: '#333' }}>
                <tbody>
                  <tr>
                    <td style={{ padding: '8px 0', borderBottom: '1px solid #e2e8f0' }}>Basic Salary</td>
                    <td style={{ padding: '8px 0', borderBottom: '1px solid #e2e8f0', textAlign: 'right', fontWeight: 600 }}>₹{selectedPayslip.basic_salary?.toFixed(2)}</td>
                  </tr>
                  <tr>
                    <td style={{ padding: '8px 0', borderBottom: '1px solid #e2e8f0' }}>Gross Earnings</td>
                    <td style={{ padding: '8px 0', borderBottom: '1px solid #e2e8f0', textAlign: 'right', fontWeight: 600 }}>₹{selectedPayslip.gross_salary?.toFixed(2)}</td>
                  </tr>
                  <tr>
                    <td style={{ padding: '8px 0', borderBottom: '1px solid #e2e8f0' }}>Total Deductions (PF, Tax, Leaves)</td>
                    <td style={{ padding: '8px 0', borderBottom: '1px solid #e2e8f0', textAlign: 'right', fontWeight: 600, color: '#ef4444' }}>-₹{selectedPayslip.deductions?.toFixed(2)}</td>
                  </tr>
                  <tr>
                    <td style={{ padding: '15px 0 5px', fontSize: '18px', fontWeight: 700 }}>Net Salary</td>
                    <td style={{ padding: '15px 0 5px', fontSize: '18px', fontWeight: 700, textAlign: 'right', color: '#10b827' }}>₹{selectedPayslip.net_salary?.toFixed(2)}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', borderTop: '1px solid #eee', paddingTop: '20px' }}>
              <button className="btn" style={{ background: '#f1f5f9', color: '#333' }} onClick={() => setSelectedPayslip(null)}>Close</button>
              <button className="btn btn-primary" onClick={() => window.print()}>
                <Printer size={16} /> Print
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Payroll;
