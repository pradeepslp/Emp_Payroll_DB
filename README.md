# Smart Employee Payroll Management System

A full-stack, automated payroll management system built with React (Vite), Node.js (Express), and SQLite.

## Features Included
1. **Employee Management:** Add, edit, delete, and search employees.
2. **Department Management:** Sample departments configured by default.
3. **Attendance Management:** Record month-wise attendance data for employees.
4. **Salary Calculation Module:** Automatically calculates Gross Salary, Deductions, and Net Salary based on business logic. 
   *(Implemented using SQLite Database Triggers to simulate advanced Stored Procedures logic!)*
5. **Payroll Management:** Auto-generates payroll records when attendance is updated.
6. **Payslip Generation:** A clean, printable payslip UI directly available to download/print.
7. **Authentication:** Secure admin login system.

## Setup Instructions

### 1. Backend Setup
1. Open a terminal and navigate to the `server` directory:
   \`\`\`bash
   cd server
   \`\`\`
2. Install dependencies:
   \`\`\`bash
   npm install
   \`\`\`
3. Start the backend server:
   \`\`\`bash
   npm start
   \`\`\`
   *(The server will run on port 5000 and automatically initialize the SQLite database `payroll.db`.)*

### 2. Frontend Setup
1. Open a new terminal and navigate to the `client` directory:
   \`\`\`bash
   cd client
   \`\`\`
2. Install dependencies:
   \`\`\`bash
   npm install
   \`\`\`
3. Start the development server:
   \`\`\`bash
   npm run dev
   \`\`\`

## Usage Details

- **Admin Login:** 
  - **Username:** `admin`
  - **Password:** `admin123`
- **Dashboard:** Provides an overview of employees, departments, and total payroll expense!
- **Employee Workflow:** Add departments (backend default) and employees. Record attendance for the ongoing month. The system triggers an automatic generation of the payroll!

## Additional Deliverables Provided
- **SQL Schema (`database_schema.sql`):** Provides the MySQL equivalent schema with the requested real Stored Procedure/Triggers logic.
- **ER Diagram (`ER_Diagram.md`):** Mermaid markdown defining the Entity Relationships.
