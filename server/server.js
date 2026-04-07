const express = require('express');
const cors = require('cors');
const db = require('./database');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// --- Authentication ---
app.post('/api/login', (req, res) => {
  const { username, password, loginType } = req.body;
  
  if (loginType === 'admin') {
    db.get('SELECT * FROM admin WHERE username = ? AND password = ?', [username, password], (err, adminRow) => {
      if (err) return res.status(500).json({ error: err.message });
      if (adminRow) {
        return res.json({ success: true, role: 'admin', message: 'Admin login successful' });
      }
      return res.status(401).json({ success: false, message: 'Invalid admin credentials' });
    });
  } else {
    db.get('SELECT * FROM employee WHERE (name = ? OR id = ?) AND password = ?', [username, username, password], (err, empRow) => {
      if (err) return res.status(500).json({ error: err.message });
      if (empRow) {
        return res.json({ success: true, role: 'employee', employee: empRow, message: 'Employee login successful' });
      }
      return res.status(401).json({ success: false, message: 'Invalid employee credentials' });
    });
  }
});

// --- Departments ---
app.get('/api/departments', (req, res) => {
  db.all('SELECT * FROM department', [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.post('/api/departments', (req, res) => {
  const { name } = req.body;
  db.run('INSERT INTO department (name) VALUES (?)', [name], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ id: this.lastID, name });
  });
});

// --- Employees ---
app.get('/api/employees', (req, res) => {
  const query = `
    SELECT e.*, d.name as department_name 
    FROM employee e 
    LEFT JOIN department d ON e.department_id = d.id
  `;
  db.all(query, [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.post('/api/employees', (req, res) => {
  const { name, department_id, designation, join_date, basic_salary } = req.body;
  const sql = `INSERT INTO employee (name, department_id, designation, join_date, basic_salary) VALUES (?, ?, ?, ?, ?)`;
  db.run(sql, [name, department_id, designation, join_date, basic_salary], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ id: this.lastID, message: 'Employee added successfully' });
  });
});

app.put('/api/employees/:id', (req, res) => {
  const { name, department_id, designation, join_date, basic_salary } = req.body;
  const sql = `UPDATE employee SET name=?, department_id=?, designation=?, join_date=?, basic_salary=? WHERE id=?`;
  db.run(sql, [name, department_id, designation, join_date, basic_salary, req.params.id], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: 'Employee updated successfully' });
  });
});

app.delete('/api/employees/:id', (req, res) => {
  db.run(`DELETE FROM employee WHERE id=?`, [req.params.id], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: 'Employee deleted successfully' });
  });
});

// --- Attendance ---
app.get('/api/attendance', (req, res) => {
  const query = `
    SELECT a.*, e.name as employee_name 
    FROM attendance a 
    JOIN employee e ON a.employee_id = e.id
    ORDER BY a.month DESC
  `;
  db.all(query, [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.post('/api/attendance', (req, res) => {
  const { employee_id, month, days_present, leaves_taken, overtime_hours } = req.body;
  const sql = `INSERT INTO attendance (employee_id, month, days_present, leaves_taken, overtime_hours) VALUES (?, ?, ?, ?, ?)`;
  db.run(sql, [employee_id, month, days_present, leaves_taken, overtime_hours], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ id: this.lastID, message: 'Attendance recorded successfully' });
  });
});

app.put('/api/attendance/:id', (req, res) => {
  const { days_present, leaves_taken, overtime_hours } = req.body;
  const sql = `UPDATE attendance SET days_present=?, leaves_taken=?, overtime_hours=? WHERE id=?`;
  db.run(sql, [days_present, leaves_taken, overtime_hours, req.params.id], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: 'Attendance updated successfully' });
  });
});

// --- Payroll ---
app.get('/api/payroll', (req, res) => {
  const query = `
    SELECT p.*, e.name as employee_name, e.designation, e.basic_salary, d.name as department_name, a.days_present, a.leaves_taken 
    FROM payroll p
    JOIN employee e ON p.employee_id = e.id
    LEFT JOIN department d ON e.department_id = d.id
    LEFT JOIN attendance a ON a.employee_id = p.employee_id AND a.month = p.month
    ORDER BY p.month DESC
  `;
  db.all(query, [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// Reports: totals
app.get('/api/reports/summary', (req, res) => {
  const deptQuery = `
    SELECT d.name as department, SUM(p.net_salary) as total_salary
    FROM payroll p
    JOIN employee e ON p.employee_id = e.id
    JOIN department d ON e.department_id = d.id
    GROUP BY d.name
  `;
  db.all(deptQuery, [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ department_salaries: rows });
  });
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
