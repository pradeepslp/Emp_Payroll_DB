const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const dbPath = path.resolve(__dirname, 'payroll.db');
const db = new sqlite3.Database(dbPath);

db.serialize(() => {
  db.get('SELECT COUNT(*) as count FROM employee', (err, row) => {
    if (err) {
      console.error(err.message);
    } else {
      console.log(`Employee count: ${row.count}`);
    }
    db.all('SELECT id, name FROM employee', (err, rows) => {
      if (err) {
        console.error(err.message);
      } else {
        console.log('Employees:', JSON.stringify(rows));
      }
      db.close();
    });
  });
});
