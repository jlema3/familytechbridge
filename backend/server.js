const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const sqlite3 = require('sqlite3').verbose();
const { v4: uuidv4 } = require('uuid');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, '../public')));

// Database setup
const db = new sqlite3.Database('./family_tech_bridge.db');

// Initialize database tables
db.serialize(() => {
  // Appointments table
  db.run(`CREATE TABLE IF NOT EXISTS appointments (
    id TEXT PRIMARY KEY,
    customer_name TEXT NOT NULL,
    customer_email TEXT NOT NULL,
    customer_phone TEXT NOT NULL,
    customer_age INTEGER,
    tech_issue TEXT NOT NULL,
    preferred_date TEXT NOT NULL,
    preferred_time TEXT NOT NULL,
    session_type TEXT NOT NULL,
    family_member_name TEXT,
    family_member_email TEXT,
    status TEXT DEFAULT 'pending',
    zoom_link TEXT,
    support_specialist TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  // Available time slots table
  db.run(`CREATE TABLE IF NOT EXISTS time_slots (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date TEXT NOT NULL,
    time TEXT NOT NULL,
    available BOOLEAN DEFAULT 1,
    specialist_name TEXT
  )`);
});

// Routes

// Get available time slots for booking
app.get('/api/available-slots', (req, res) => {
  const { date } = req.query;
  
  if (!date) {
    return res.status(400).json({ error: 'Date parameter required' });
  }

  db.all(
    'SELECT time FROM time_slots WHERE date = ? AND available = 1 ORDER BY time',
    [date],
    (err, rows) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }
      
      // If no slots exist for the date, create default slots
      if (rows.length === 0) {
        const defaultSlots = [
          '09:00', '10:00', '11:00', '14:00', '15:00', '16:00', '17:00'
        ];
        
        const stmt = db.prepare('INSERT INTO time_slots (date, time, specialist_name) VALUES (?, ?, ?)');
        defaultSlots.forEach(time => {
          stmt.run(date, time, 'Available');
        });
        stmt.finalize();
        
        return res.json({ slots: defaultSlots });
      }
      
      res.json({ slots: rows.map(row => row.time) });
    }
  );
});

// Create new appointment
app.post('/api/appointments', (req, res) => {
  const {
    customerName,
    customerEmail,
    customerPhone,
    customerAge,
    techIssue,
    preferredDate,
    preferredTime,
    sessionType,
    familyMemberName,
    familyMemberEmail
  } = req.body;

  // Validate required fields
  if (!customerName || !customerEmail || !customerPhone || !techIssue || !preferredDate || !preferredTime || !sessionType) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  const appointmentId = uuidv4();
  const zoomLink = `https://zoom.us/j/${Math.floor(Math.random() * 1000000000)}`; // Mock Zoom link

  db.run(
    `INSERT INTO appointments (
      id, customer_name, customer_email, customer_phone, customer_age,
      tech_issue, preferred_date, preferred_time, session_type,
      family_member_name, family_member_email, zoom_link, support_specialist
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      appointmentId, customerName, customerEmail, customerPhone, customerAge,
      techIssue, preferredDate, preferredTime, sessionType,
      familyMemberName, familyMemberEmail, zoomLink, 'Tech Specialist'
    ],
    function(err) {
      if (err) {
        return res.status(500).json({ error: 'Failed to create appointment' });
      }

      // Mark time slot as unavailable
      db.run(
        'UPDATE time_slots SET available = 0 WHERE date = ? AND time = ?',
        [preferredDate, preferredTime]
      );

      res.json({
        success: true,
        appointmentId,
        message: 'Appointment booked successfully!',
        zoomLink,
        appointmentDetails: {
          date: preferredDate,
          time: preferredTime,
          specialist: 'Tech Specialist'
        }
      });
    }
  );
});

// Get appointment details
app.get('/api/appointments/:id', (req, res) => {
  const { id } = req.params;
  
  db.get(
    'SELECT * FROM appointments WHERE id = ?',
    [id],
    (err, row) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }
      
      if (!row) {
        return res.status(404).json({ error: 'Appointment not found' });
      }
      
      res.json(row);
    }
  );
});

// Get all appointments (for admin)
app.get('/api/appointments', (req, res) => {
  db.all(
    'SELECT * FROM appointments ORDER BY preferred_date, preferred_time',
    (err, rows) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }
      res.json(rows);
    }
  );
});

// Serve the main page
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/index.html'));
});

// Start server
app.listen(PORT, () => {
  console.log(`Family Tech Bridge server running on port ${PORT}`);
  console.log(`Visit http://localhost:${PORT} to view the application`);
});

// Graceful shutdown
process.on('SIGINT', () => {
  db.close((err) => {
    if (err) {
      console.error(err.message);
    }
    console.log('Database connection closed.');
    process.exit(0);
  });
});
