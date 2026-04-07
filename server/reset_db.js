const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

const dbPath = path.resolve(__dirname, 'payroll.db');

// Delete existing db file if it somehow still had old data?
// No, let's just connect and wipe if needed.
const db = new sqlite3.Database(dbPath);

console.log('Resetting database...');

db.serialize(() => {
  // Clear tables
  db.run('DELETE FROM payroll');
  db.run('DELETE FROM attendance');
  db.run('DELETE FROM employee');
  // db.run('DELETE FROM department'); // Keep departments for simplicity if IDs match

  console.log('Inserting employees...');
  const stmt = db.prepare("INSERT INTO employee (id, name, department_id, designation, join_date, basic_salary) VALUES (?, ?, ?, ?, ?, ?)");
  stmt.run(1, 'John Doe', 1, 'Software Engineer', '2021-01-15', 85000);
  stmt.run(2, 'Jane Smith', 2, 'HR Manager', '2020-03-10', 75000);
  stmt.run(3, 'Mike Johnson', 3, 'Sales Executive', '2022-06-01', 60000);
  stmt.run(4, 'Emily Davis', 4, 'Financial Analyst', '2023-01-20', 70000);
  stmt.run(5, 'Alice Brown', 1, 'Senior Developer', '2024-01-10', 95000);
  stmt.run(6, 'Bob Green', 3, 'Marketing Specialist', '2024-02-15', 58000);
  stmt.run(7, 'Charlie White', 4, 'Accountant', '2024-03-05', 72000);
  stmt.run(8, 'David Blue', 1, 'DevOps Engineer', '2024-01-15', 88000);
  stmt.run(9, 'Eva Gray', 1, 'QA Lead', '2024-02-10', 92000);
  stmt.run(10, 'Frank Red', 1, 'Frontend Dev', '2024-03-01', 80000);
  stmt.run(11, 'Grace Yellow', 1, 'Backend Dev', '2024-04-01', 85000);
  stmt.run(12, 'Henry Purple', 2, 'Recruiter', '2023-05-10', 72000);
  stmt.run(13, 'Ivy Orange', 2, 'HR Coordinator', '2023-08-20', 68000);
  stmt.run(14, 'Jack Silver', 2, 'Benefit Specialist', '2024-01-05', 75000);
  stmt.run(15, 'Kelly Gold', 2, 'Training Manager', '2024-02-12', 70000);
  stmt.run(16, 'Liam Bronze', 2, 'Employee Relations', '2024-03-15', 74000);
  stmt.run(17, 'Mia Pink', 3, 'Account Manager', '2023-07-01', 55000);
  stmt.run(18, 'Noah Teal', 3, 'Sales Rep', '2023-11-15', 62000);
  stmt.run(19, 'Olivia Maroon', 3, 'Business Dev', '2024-01-20', 59000);
  stmt.run(20, 'Peter Navy', 3, 'Sales Lead', '2024-02-28', 61000);
  stmt.run(21, 'Quinn Violet', 4, 'Internal Auditor', '2023-09-10', 71000);
  stmt.run(22, 'Ruby Rose', 4, 'Tax Consultant', '2023-12-05', 69000);
  stmt.run(23, 'Sam Brown', 4, 'Budget Analyst', '2024-01-15', 73000);
  stmt.run(24, 'Taylor Swift', 4, 'Finance Manager', '2024-02-20', 75000);
  stmt.finalize();

  console.log('Inserting attendance...');
  const attStmt = db.prepare("INSERT INTO attendance (employee_id, month, days_present, leaves_taken, overtime_hours) VALUES (?, ?, ?, ?, ?)");

  // Repopulate attendance for all 24 employees (shorter list for now, but covering more)
  const attendanceData = [
    [1, '2021-01', 10, 0, 0], [1, '2021-02', 20, 1, 5], [1, '2024-01', 22, 0, 8], [1, '2024-02', 20, 2, 0], [1, '2024-03', 21, 0, 10], [1, '2024-04', 22, 0, 5],
    [2, '2020-03', 15, 0, 0], [2, '2024-01', 21, 1, 5], [2, '2024-02', 22, 0, 6], [2, '2024-03', 20, 2, 10], [2, '2024-04', 21, 1, 2],
    [3, '2022-06', 22, 0, 10], [3, '2024-01', 20, 2, 8], [3, '2024-02', 21, 1, 10], [3, '2024-03', 22, 0, 5], [3, '2024-04', 20, 2, 0],
    [4, '2023-01', 10, 0, 5], [4, '2024-01', 22, 0, 10], [4, '2024-02', 20, 2, 5], [4, '2024-03', 21, 0, 8], [4, '2024-04', 22, 0, 0],
    [5, '2024-01', 15, 0, 5], [5, '2024-02', 20, 1, 10], [5, '2024-03', 21, 0, 8], [5, '2024-04', 22, 0, 12],
    [6, '2024-02', 10, 0, 2], [6, '2024-03', 18, 2, 5], [6, '2024-04', 21, 1, 0],
    [7, '2024-03', 18, 0, 10], [7, '2024-04', 20, 2, 5],
    [8, '2024-01', 18, 1, 10], [8, '2024-02', 21, 0, 5], [8, '2024-03', 22, 0, 8], [8, '2024-04', 20, 2, 15],
    [9, '2024-02', 12, 0, 5], [9, '2024-03', 20, 1, 8], [9, '2024-04', 22, 0, 10],
    [10, '2024-03', 15, 0, 5], [10, '2024-04', 21, 1, 8],
    [11, '2024-04', 22, 0, 10],
    [12, '2023-05', 18, 0, 0], [12, '2024-03', 21, 1, 5], [12, '2024-04', 22, 0, 8],
    [13, '2023-08', 20, 1, 5], [13, '2024-04', 21, 0, 10],
    [14, '2024-01', 22, 0, 5], [14, '2024-04', 20, 1, 8],
    [15, '2024-02', 21, 0, 10], [15, '2024-04', 22, 0, 5],
    [16, '2024-03', 18, 2, 4], [16, '2024-04', 20, 0, 6],
    [17, '2023-07', 22, 0, 5], [17, '2024-03', 20, 2, 10], [17, '2024-04', 21, 1, 5],
    [18, '2023-11', 20, 1, 8], [18, '2024-04', 22, 0, 12],
    [19, '2024-01', 21, 1, 5], [19, '2024-04', 20, 2, 10],
    [20, '2024-02', 22, 0, 6], [20, '2024-04', 21, 1, 5],
    [21, '2023-09', 20, 1, 8], [21, '2024-03', 22, 0, 5], [21, '2024-04', 20, 2, 10],
    [22, '2023-12', 21, 0, 5], [22, '2024-04', 22, 1, 8],
    [23, '2024-01', 20, 2, 10], [23, '2024-04', 21, 0, 5],
    [24, '2024-02', 22, 0, 8], [24, '2024-04', 20, 2, 5]
  ];

  attendanceData.forEach(row => {
    attStmt.run(...row);
  });
  attStmt.finalize();

  console.log('Database reset and seeded successfully.');
  db.close();
});
