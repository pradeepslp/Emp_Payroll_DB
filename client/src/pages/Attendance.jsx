import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus, CheckCircle } from 'lucide-react';

const Attendance = () => {
  const [attendance, setAttendance] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    employee_id: '',
    month: new Date().toISOString().slice(0, 7), // YYYY-MM
    days_present: '',
    leaves_taken: '',
    overtime_hours: ''
  });

  useEffect(() => {
    fetchAttendance();
    fetchEmployees();
  }, []);

  const fetchAttendance = async () => {
    const res = await axios.get('http://localhost:5000/api/attendance');
    setAttendance(res.data);
  };

  const fetchEmployees = async () => {
    const res = await axios.get('http://localhost:5000/api/employees');
    setEmployees(res.data);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:5000/api/attendance', formData);
      setIsModalOpen(false);
      fetchAttendance();
      // Generate notification or visual cue
    } catch (err) {
      alert("Error adding attendance. Make sure it doesn't already exist for this month.");
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Attendance Tracking</h1>
        <button className="btn btn-primary" onClick={() => setIsModalOpen(true)}>
          <Plus size={18} /> Record Attendance
        </button>
      </div>

      <div className="card glass-panel" style={{ padding: 0 }}>
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Employee</th>
                <th>Month</th>
                <th>Days Present</th>
                <th>Leaves</th>
                <th>Overtime (hrs)</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {attendance.map(record => (
                <tr key={record.id}>
                  <td style={{ fontWeight: 500 }}>{record.employee_name}</td>
                  <td>{record.month}</td>
                  <td>{record.days_present}</td>
                  <td>{record.leaves_taken}</td>
                  <td>{record.overtime_hours}</td>
                  <td>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', color: 'var(--success)', background: 'rgba(16,184,39,0.1)', padding: '4px 10px', borderRadius: '20px', fontSize: '12px', fontWeight: 600 }}>
                      <CheckCircle size={14} /> Recorded
                    </span>
                  </td>
                </tr>
              ))}
              {attendance.length === 0 && (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center', padding: '30px', color: 'var(--text-secondary)' }}>No attendance records found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content card glass-panel">
            <div className="modal-header">
              <h2>Record Attendance</h2>
              <button className="btn-icon" onClick={() => setIsModalOpen(false)}>×</button>
            </div>
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
              <div className="form-group">
                <label>Employee</label>
                <select required value={formData.employee_id} onChange={(e) => setFormData({...formData, employee_id: e.target.value})}>
                  <option value="">Select Employee</option>
                  {employees.map(e => <option key={e.id} value={e.id}>{e.name} - {e.department_name}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Month (YYYY-MM)</label>
                <input type="month" required value={formData.month} onChange={(e) => setFormData({...formData, month: e.target.value})} />
              </div>
              <div className="form-group">
                <label>Days Present</label>
                <input type="number" required value={formData.days_present} onChange={(e) => setFormData({...formData, days_present: e.target.value})} />
              </div>
              <div className="form-group">
                <label>Leaves Taken</label>
                <input type="number" required value={formData.leaves_taken} onChange={(e) => setFormData({...formData, leaves_taken: e.target.value})} />
              </div>
              <div className="form-group">
                <label>Overtime Hours</label>
                <input type="number" required value={formData.overtime_hours} onChange={(e) => setFormData({...formData, overtime_hours: e.target.value})} />
              </div>
              <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>Submit</button>
                <button type="button" className="btn" style={{ background: 'rgba(255,255,255,0.1)', flex: 1 }} onClick={() => setIsModalOpen(false)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Attendance;
