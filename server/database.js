const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, 'payroll.db');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error opening database', err.message);
  } else {
    console.log('Connected to the SQLite database.');
    
    // Enable foreign keys
    db.run('PRAGMA foreign_keys = ON');

    // Create tables
    db.serialize(() => {
      // 1. Admin Table
      db.run(`CREATE TABLE IF NOT EXISTS admin (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL
      )`);

      // 2. Department Table
      db.run(`CREATE TABLE IF NOT EXISTS department (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT UNIQUE NOT NULL
      )`);

      // 3. Employee Table
      db.run(`CREATE TABLE IF NOT EXISTS employee (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        department_id INTEGER,
        designation TEXT,
        join_date TEXT,
        basic_salary REAL NOT NULL,
        password TEXT DEFAULT 'emp123',
        FOREIGN KEY (department_id) REFERENCES department(id)
      )`);

      // Try to add password column for existing installations
      db.run(`ALTER TABLE employee ADD COLUMN password TEXT DEFAULT 'emp123'`, (err) => {
        // Ignored if column already exists
      });

      // 4. Attendance Table
      db.run(`CREATE TABLE IF NOT EXISTS attendance (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        employee_id INTEGER,
        month TEXT NOT NULL,
        days_present INTEGER DEFAULT 0,
        leaves_taken INTEGER DEFAULT 0,
        overtime_hours INTEGER DEFAULT 0,
        FOREIGN KEY (employee_id) REFERENCES employee(id),
        UNIQUE(employee_id, month)
      )`);

      // 5. Payroll Table
      db.run(`CREATE TABLE IF NOT EXISTS payroll (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        employee_id INTEGER,
        month TEXT NOT NULL,
        gross_salary REAL DEFAULT 0,
        deductions REAL DEFAULT 0,
        net_salary REAL DEFAULT 0,
        FOREIGN KEY (employee_id) REFERENCES employee(id),
        UNIQUE(employee_id, month)
      )`);

      // 6. Triggers for Automatic Salary Calculation (Simulating Stored Procedures)
      // SQLite Trigger on Attendance Insert
      const createTrigger = `
      CREATE TRIGGER IF NOT EXISTS after_attendance_insert
      AFTER INSERT ON attendance
      FOR EACH ROW
      BEGIN
        INSERT INTO payroll (employee_id, month, gross_salary, deductions, net_salary)
        SELECT 
          NEW.employee_id,
          NEW.month,
          (basic_salary + (basic_salary * 0.20) + (basic_salary * 0.10) + (NEW.overtime_hours * (basic_salary / 150))) AS gross_salary,
          ((basic_salary * 0.12) + ((basic_salary * 1.3) * 0.05) + ((basic_salary / 30) * NEW.leaves_taken)) AS deductions,
          0 AS net_salary
        FROM employee WHERE id = NEW.employee_id
        ON CONFLICT(employee_id, month) DO UPDATE SET
          gross_salary = excluded.gross_salary,
          deductions = excluded.deductions;
          
        UPDATE payroll SET net_salary = gross_salary - deductions 
        WHERE employee_id = NEW.employee_id AND month = NEW.month;
      END;
      `;
      db.run(createTrigger);
      
      // SQLite Trigger on Attendance Update
      const createUpdateTrigger = `
      CREATE TRIGGER IF NOT EXISTS after_attendance_update
      AFTER UPDATE ON attendance
      FOR EACH ROW
      BEGIN
        UPDATE payroll SET 
          gross_salary = (SELECT (basic_salary + (basic_salary * 0.20) + (basic_salary * 0.10) + (NEW.overtime_hours * (basic_salary / 150))) FROM employee WHERE id = NEW.employee_id),
          deductions = (SELECT ((basic_salary * 0.12) + ((basic_salary * 1.3) * 0.05) + ((basic_salary / 30) * NEW.leaves_taken)) FROM employee WHERE id = NEW.employee_id)
        WHERE employee_id = NEW.employee_id AND month = NEW.month;
        
        UPDATE payroll SET net_salary = gross_salary - deductions 
        WHERE employee_id = NEW.employee_id AND month = NEW.month;
      END;
      `;
      db.run(createUpdateTrigger);

      // Insert default admin if not exists
      db.get('SELECT id FROM admin WHERE username = ?', ['admin'], (err, row) => {
        if (!row) {
          db.run("INSERT INTO admin (username, password) VALUES ('admin', 'admin123')");
        }
      });
      
      // Insert sample departments
      db.run("INSERT OR IGNORE INTO department (id, name) VALUES (1, 'Engineering'), (2, 'HR'), (3, 'Sales'), (4, 'Finance')");

      // Insert sample employees if none exist
      db.get('SELECT COUNT(*) as count FROM employee', [], (err, row) => {
        if (!err && row.count === 0) {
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
          
          // And attendance
          const attStmt = db.prepare("INSERT INTO attendance (employee_id, month, days_present, leaves_taken, overtime_hours) VALUES (?, ?, ?, ?, ?)");
          // John Doe (Joined 2021-01)
          attStmt.run(1, '2021-01', 10, 0, 0);
          attStmt.run(1, '2021-02', 20, 1, 5);
          attStmt.run(1, '2023-11', 22, 0, 10);
          attStmt.run(1, '2023-12', 21, 1, 5);
          attStmt.run(1, '2024-01', 22, 0, 8);
          attStmt.run(1, '2024-02', 20, 2, 0);
          attStmt.run(1, '2024-03', 21, 0, 10);
          attStmt.run(1, '2024-04', 22, 0, 5);
          // Jane Smith (Joined 2020-03)
          attStmt.run(2, '2020-03', 15, 0, 0);
          attStmt.run(2, '2023-11', 22, 0, 4);
          attStmt.run(2, '2023-12', 20, 2, 8);
          attStmt.run(2, '2024-01', 21, 1, 5);
          attStmt.run(2, '2024-02', 22, 0, 6);
          attStmt.run(2, '2024-03', 20, 2, 10);
          attStmt.run(2, '2024-04', 21, 1, 2);
          // Mike Johnson (Joined 2022-06)
          attStmt.run(3, '2022-06', 22, 0, 10);
          attStmt.run(3, '2023-11', 21, 1, 5);
          attStmt.run(3, '2023-12', 22, 0, 0);
          attStmt.run(3, '2024-01', 20, 2, 8);
          attStmt.run(3, '2024-02', 21, 1, 10);
          attStmt.run(3, '2024-03', 22, 0, 5);
          attStmt.run(3, '2024-04', 20, 2, 0);
          // Emily Davis (Joined 2023-01)
          attStmt.run(4, '2023-01', 10, 0, 5);
          attStmt.run(4, '2023-11', 22, 0, 8);
          attStmt.run(4, '2023-12', 21, 1, 4);
          attStmt.run(4, '2024-01', 22, 0, 10);
          attStmt.run(4, '2024-02', 20, 2, 5);
          attStmt.run(4, '2024-03', 21, 0, 8);
          attStmt.run(4, '2024-04', 22, 0, 0);
          // Alice Brown (Joined 2024-01)
          attStmt.run(5, '2024-01', 15, 0, 5);
          attStmt.run(5, '2024-02', 20, 1, 10);
          attStmt.run(5, '2024-03', 21, 0, 8);
          attStmt.run(5, '2024-04', 22, 0, 12);
          // Bob Green (Joined 2024-02)
          attStmt.run(6, '2024-02', 10, 0, 2);
          attStmt.run(6, '2024-03', 18, 2, 5);
          attStmt.run(6, '2024-04', 21, 1, 0);
          // Charlie White (Joined 2024-03)
          attStmt.run(7, '2024-03', 18, 0, 10);
          attStmt.run(7, '2024-04', 20, 2, 5);
          // David Blue (2024-01)
          attStmt.run(8, '2024-01', 18, 1, 10);
          attStmt.run(8, '2024-02', 21, 0, 5);
          attStmt.run(8, '2024-03', 22, 0, 8);
          attStmt.run(8, '2024-04', 20, 2, 15);
          // Eva Gray (2024-02)
          attStmt.run(9, '2024-02', 12, 0, 5);
          attStmt.run(9, '2024-03', 20, 1, 8);
          attStmt.run(9, '2024-04', 22, 0, 10);
          // Henry Purple (Joined May 2023)
          attStmt.run(12, '2023-05', 18, 0, 0);
          attStmt.run(12, '2024-03', 21, 1, 5);
          attStmt.run(12, '2024-04', 22, 0, 8);
          // Mia Pink (Joined July 2023)
          attStmt.run(17, '2023-07', 22, 0, 5);
          attStmt.run(17, '2024-03', 20, 2, 10);
          attStmt.run(17, '2024-04', 21, 1, 5);
          // Quinn Violet (Joined Sep 2023)
          attStmt.run(21, '2023-09', 20, 1, 8);
          attStmt.run(21, '2024-03', 22, 0, 5);
          attStmt.run(21, '2024-04', 20, 2, 10);
          attStmt.finalize();
        }
      });
    });
  }
});

module.exports = db;
