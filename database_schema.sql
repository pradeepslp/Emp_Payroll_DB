-- SQL Schema for Employee Payroll Management System (MySQL Compatible)
-- This file is for reference. The actual application uses SQLite directly.

CREATE DATABASE IF NOT EXISTS payroll_db;

USE payroll_db;

-- 1. Admin Table
CREATE TABLE IF NOT EXISTS admin (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL
);

-- 2. Department Table
CREATE TABLE IF NOT EXISTS department (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(150) UNIQUE NOT NULL
);

-- 3. Employee Table
CREATE TABLE IF NOT EXISTS employee (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(200) NOT NULL,
    department_id INT,
    designation VARCHAR(150),
    join_date DATE,
    basic_salary DECIMAL(10, 2) NOT NULL,
    FOREIGN KEY (department_id) REFERENCES department (id) ON DELETE SET NULL
);

-- 4. Attendance Table
CREATE TABLE IF NOT EXISTS attendance (
    id INT AUTO_INCREMENT PRIMARY KEY,
    employee_id INT,
    month VARCHAR(7) NOT NULL, -- e.g., '2023-10'
    days_present INT DEFAULT 0,
    leaves_taken INT DEFAULT 0,
    overtime_hours INT DEFAULT 0,
    FOREIGN KEY (employee_id) REFERENCES employee (id) ON DELETE CASCADE,
    UNIQUE (employee_id, month)
);

-- 5. Payroll Table
CREATE TABLE IF NOT EXISTS payroll (
    id INT AUTO_INCREMENT PRIMARY KEY,
    employee_id INT,
    month VARCHAR(7) NOT NULL,
    gross_salary DECIMAL(10, 2) DEFAULT 0.00,
    deductions DECIMAL(10, 2) DEFAULT 0.00,
    net_salary DECIMAL(10, 2) DEFAULT 0.00,
    FOREIGN KEY (employee_id) REFERENCES employee (id) ON DELETE CASCADE,
    UNIQUE (employee_id, month)
);

-- 6. Trigger to Automatically Update Payroll on Attendance Insert
DELIMITER / /

CREATE TRIGGER after_attendance_insert
AFTER INSERT ON attendance
FOR EACH ROW
BEGIN
    DECLARE v_basic_salary DECIMAL(10,2);
    -- Get basic salary from employee
    SELECT basic_salary INTO v_basic_salary FROM employee WHERE id = NEW.employee_id;
    
    INSERT INTO payroll (employee_id, month, basic_salary, gross_salary, deductions, net_salary)
    VALUES (
        NEW.employee_id, 
        NEW.month, 
        v_basic_salary,
        (v_basic_salary + (v_basic_salary * 0.20) + (v_basic_salary * 0.10) + (NEW.overtime_hours * (v_basic_salary / 150))), 
        ((v_basic_salary * 0.12) + ((v_basic_salary * 1.3) * 0.05) + ((v_basic_salary / 30) * NEW.leaves_taken)), 
        0
    )
    ON DUPLICATE KEY UPDATE 
        gross_salary = VALUES(gross_salary),
        deductions = VALUES(deductions);
    
    -- Update net salary
    UPDATE payroll SET net_salary = gross_salary - deductions 
    WHERE employee_id = NEW.employee_id AND month = NEW.month;
END;
//

DELIMITER;

-- Insert Sample Data
INSERT INTO admin (username, password) VALUES ('admin', 'admin123');

INSERT INTO
    department (name)
VALUES ('Engineering'),
    ('Human Resources'),
    ('Sales'),
    ('Finance');

INSERT INTO
    employee (
        name,
        department_id,
        designation,
        join_date,
        basic_salary
    )
VALUES (
        'John Doe',
        1,
        'Software Engineer',
        '2021-01-15',
        85000
    ),
    (
        'Jane Smith',
        2,
        'HR Manager',
        '2020-03-10',
        75000
    ),
    (
        'Mike Johnson',
        3,
        'Sales Executive',
        '2022-06-01',
        60000
    ),
    (
        'Emily Davis',
        4,
        'Financial Analyst',
        '2023-01-20',
        70000
    ),
    (
        'Alice Brown',
        1,
        'Senior Developer',
        '2024-01-10',
        95000
    ),
    (
        'Bob Green',
        3,
        'Marketing Specialst',
        '2024-02-15',
        58000
    ),
    (
        'Charlie White',
        4,
        'Accountant',
        '2024-03-05',
        72000
    ),
    -- Engineering Continued
    ('David Blue', 1, 'DevOps Engineer', '2024-01-15', 88000),
    ('Eva Gray', 1, 'QA Lead', '2024-02-10', 92000),
    ('Frank Red', 1, 'Frontend Dev', '2024-03-01', 80000),
    ('Grace Yellow', 1, 'Backend Dev', '2024-04-01', 85000),
    -- HR Continued
    ('Henry Purple', 2, 'Recruiter', '2023-05-10', 72000),
    ('Ivy Orange', 2, 'HR Coordinator', '2023-08-20', 68000),
    ('Jack Silver', 2, 'Benefit Specialist', '2024-01-05', 75000),
    ('Kelly Gold', 2, 'Training Manager', '2024-02-12', 70000),
    ('Liam Bronze', 2, 'Employee Relations', '2024-03-15', 74000),
    -- Sales Continued
    ('Mia Pink', 3, 'Account Manager', '2023-07-01', 55000),
    ('Noah Teal', 3, 'Sales Rep', '2023-11-15', 62000),
    ('Olivia Maroon', 3, 'Business Dev', '2024-01-20', 59000),
    ('Peter Navy', 3, 'Sales Lead', '2024-02-28', 61000),
    -- Finance Continued
    ('Quinn Violet', 4, 'Internal Auditor', '2023-09-10', 71000),
    ('Ruby Rose', 4, 'Tax Consultant', '2023-12-05', 69000),
    ('Sam Brown', 4, 'Budget Analyst', '2024-01-15', 73000),
    ('Taylor Swift', 4, 'Finance Manager', '2024-02-20', 75000);

-- Trigger will automatically calculate payroll upon inserting attendance
INSERT INTO
    attendance (
        employee_id,
        month,
        days_present,
        leaves_taken,
        overtime_hours
    )
VALUES 
    -- John Doe (Joined 2021-01)
    (1, '2021-01', 10, 0, 0),
    (1, '2021-02', 20, 1, 5),
    (1, '2023-11', 22, 0, 10),
    (1, '2023-12', 21, 1, 5),
    (1, '2024-01', 22, 0, 8),
    (1, '2024-02', 20, 2, 0),
    (1, '2024-03', 21, 0, 10),
    (1, '2024-04', 22, 0, 5),
    -- Jane Smith (Joined 2020-03)
    (2, '2020-03', 15, 0, 0),
    (2, '2023-11', 22, 0, 4),
    (2, '2023-12', 20, 2, 8),
    (2, '2024-01', 21, 1, 5),
    (2, '2024-02', 22, 0, 6),
    (2, '2024-03', 20, 2, 10),
    (2, '2024-04', 21, 1, 2),
    -- Mike Johnson (Joined 2022-06)
    (3, '2022-06', 22, 0, 10),
    (3, '2023-11', 21, 1, 5),
    (3, '2023-12', 22, 0, 0),
    (3, '2024-01', 20, 2, 8),
    (3, '2024-02', 21, 1, 10),
    (3, '2024-03', 22, 0, 5),
    (3, '2024-04', 20, 2, 0),
    -- Emily Davis (Joined 2023-01)
    (4, '2023-01', 10, 0, 5),
    (4, '2023-11', 22, 0, 8),
    (4, '2023-12', 21, 1, 4),
    (4, '2024-01', 22, 0, 10),
    (4, '2024-02', 20, 2, 5),
    (4, '2024-03', 21, 0, 8),
    (4, '2024-04', 22, 0, 0),
    -- Alice Brown (Joined 2024-01)
    (5, '2024-01', 15, 0, 5),
    (5, '2024-02', 20, 1, 10),
    (5, '2024-03', 21, 0, 8),
    (5, '2024-04', 22, 0, 12),
    -- Bob Green (Joined 2024-02)
    (6, '2024-02', 10, 0, 2),
    (6, '2024-03', 18, 2, 5),
    (6, '2024-04', 21, 1, 0),
    -- Charlie White (Joined 2024-03)
    (7, '2024-03', 18, 0, 10),
    (7, '2024-04', 20, 2, 5),
    -- David Blue (2024-01)
    (8, '2024-01', 18, 1, 10),
    (8, '2024-02', 21, 0, 5),
    (8, '2024-03', 22, 0, 8),
    (8, '2024-04', 20, 2, 15),
    -- Eva Gray (2024-02)
    (9, '2024-02', 12, 0, 5),
    (9, '2024-03', 20, 1, 8),
    (9, '2024-04', 22, 0, 10),
    -- Henry Purple (Joined May 2023)
    (12, '2023-05', 18, 0, 0),
    (12, '2024-03', 21, 1, 5),
    (12, '2024-04', 22, 0, 8),
    -- Mia Pink (Joined July 2023)
    (17, '2023-07', 22, 0, 5),
    (17, '2024-03', 20, 2, 10),
    (17, '2024-04', 21, 1, 5),
    -- Quinn Violet (Joined Sep 2023)
    (21, '2023-09', 20, 1, 8),
    (21, '2024-03', 22, 0, 5),
    (21, '2024-04', 20, 2, 10);