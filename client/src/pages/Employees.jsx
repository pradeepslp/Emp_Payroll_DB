import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus, Edit, Trash2, Search } from 'lucide-react';

const Employees = () => {
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [formData, setFormData] = useState({
    id: null,
    name: '',
    department_id: '',
    designation: '',
    join_date: '',
    basic_salary: ''
  });

  useEffect(() => {
    fetchEmployees();
    fetchDepartments();
  }, []);

  const fetchEmployees = async () => {
    const res = await axios.get('http://localhost:5000/api/employees');
    setEmployees(res.data);
  };

  const fetchDepartments = async () => {
    const res = await axios.get('http://localhost:5000/api/departments');
    setDepartments(res.data);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.id) {
      await axios.put(`http://localhost:5000/api/employees/${formData.id}`, formData);
    } else {
      await axios.post('http://localhost:5000/api/employees', formData);
    }
    setIsModalOpen(false);
    fetchEmployees();
    resetForm();
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this employee?')) {
      await axios.delete(`http://localhost:5000/api/employees/${id}`);
      fetchEmployees();
    }
  };

  const resetForm = () => {
    setFormData({ id: null, name: '', department_id: '', designation: '', join_date: '', basic_salary: '' });
  };

  const filteredEmployees = employees.filter(emp => 
    emp.name.toLowerCase().includes(search.toLowerCase()) || 
    (emp.department_name && emp.department_name.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Employee Management</h1>
        <button className="btn btn-primary" onClick={() => { resetForm(); setIsModalOpen(true); }}>
          <Plus size={18} /> Add Employee
        </button>
      </div>

      <div className="card glass-panel" style={{ padding: '15px 24px', display: 'flex', alignItems: 'center', gap: '15px' }}>
        <Search size={20} style={{ color: 'var(--text-secondary)' }} />
        <input 
          type="text" 
          placeholder="Search employees by name or department..." 
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ width: '100%', background: 'none', border: 'none', padding: 0, boxShadow: 'none' }}
        />
      </div>

      <div className="card glass-panel" style={{ padding: 0 }}>
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Department</th>
                <th>Designation</th>
                <th>Join Date</th>
                <th>Basic Salary</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredEmployees.map(emp => (
                <tr key={emp.id}>
                  <td style={{ fontWeight: 500 }}>{emp.name}</td>
                  <td>{emp.department_name}</td>
                  <td>{emp.designation}</td>
                  <td>{emp.join_date}</td>
                  <td>₹{emp.basic_salary?.toLocaleString()}</td>
                  <td>
                    <div className="action-btns">
                      <button className="btn-icon edit" onClick={() => { setFormData(emp); setIsModalOpen(true); }}>
                        <Edit size={16} />
                      </button>
                      <button className="btn-icon delete" onClick={() => handleDelete(emp.id)}>
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredEmployees.length === 0 && (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center', padding: '30px', color: 'var(--text-secondary)' }}>No employees found.</td>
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
              <h2>{formData.id ? 'Edit Employee' : 'Add Employee'}</h2>
              <button className="btn-icon" onClick={() => setIsModalOpen(false)}>×</button>
            </div>
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
              <div className="form-group">
                <label>Full Name</label>
                <input type="text" required value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} />
              </div>
              <div className="form-group">
                <label>Department</label>
                <select required value={formData.department_id} onChange={(e) => setFormData({...formData, department_id: e.target.value})}>
                  <option value="">Select Department</option>
                  {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Designation</label>
                <input type="text" required value={formData.designation} onChange={(e) => setFormData({...formData, designation: e.target.value})} />
              </div>
              <div className="form-group">
                <label>Join Date</label>
                <input type="date" required value={formData.join_date} onChange={(e) => setFormData({...formData, join_date: e.target.value})} />
              </div>
              <div className="form-group">
                <label>Basic Salary (₹)</label>
                <input type="number" required value={formData.basic_salary} onChange={(e) => setFormData({...formData, basic_salary: e.target.value})} />
              </div>
              <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>Save</button>
                <button type="button" className="btn" style={{ background: 'rgba(255,255,255,0.1)', flex: 1 }} onClick={() => setIsModalOpen(false)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Employees;
