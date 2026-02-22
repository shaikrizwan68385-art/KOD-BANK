const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cookieParser = require('cookie-parser');
const cors = require('cors');
const path = require('path');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'your_super_secret_key';

// Middleware
app.use(cors({ origin: 'http://localhost:5173', credentials: true }));
app.use(express.json());
app.use(cookieParser());

// Database Setup
const db = new sqlite3.Database('./bank.db', (err) => {
  if (err) console.error('Database connection error:', err.message);
  else console.log('Connected to the SQLite database.');
});

// Initialize Tables
db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    full_name TEXT NOT NULL,
    balance REAL DEFAULT 1000.0
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS tokens (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    token TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(user_id) REFERENCES users(id)
  )`);
});

// Authentication Middleware
const authenticateToken = (req, res, next) => {
  const token = req.cookies.token;
  if (!token) return res.status(401).json({ message: 'Access Denied: No Token Provided' });

  // Check if token exists in database
  db.get('SELECT * FROM tokens WHERE token = ?', [token], (err, row) => {
    if (err || !row) return res.status(401).json({ message: 'Invalid or Expired Token' });

    jwt.verify(token, JWT_SECRET, (err, user) => {
      if (err) return res.status(403).json({ message: 'Token Verification Failed' });
      req.user = user;
      next();
    });
  });
};

// Routes

// Register
app.post('/api/register', async (req, res) => {
  const { username, password, fullName } = req.body;
  if (!username || !password || !fullName) return res.status(400).json({ message: 'Missing fields' });

  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    db.run(
      'INSERT INTO users (username, password, full_name) VALUES (?, ?, ?)',
      [username, hashedPassword, fullName],
      function (err) {
        if (err) {
          if (err.message.includes('UNIQUE constraint failed')) {
            return res.status(400).json({ message: 'Username already exists' });
          }
          return res.status(500).json({ message: 'Database error' });
        }
        res.status(201).json({ message: 'User registered successfully', userId: this.lastID });
      }
    );
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Login
app.post('/api/login', (req, res) => {
  const { username, password } = req.body;
  db.get('SELECT * FROM users WHERE username = ?', [username], async (err, user) => {
    if (err || !user) return res.status(400).json({ message: 'User not found' });

    const validPass = await bcrypt.compare(password, user.password);
    if (!validPass) return res.status(400).json({ message: 'Invalid password' });

    const token = jwt.sign({ id: user.id, username: user.username }, JWT_SECRET, { expiresIn: '1h' });

    // Store token in database
    db.run('INSERT INTO tokens (user_id, token) VALUES (?, ?)', [user.id, token], (err) => {
      if (err) return res.status(500).json({ message: 'Error storing token' });

      res.cookie('token', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        maxAge: 3600000, // 1 hour
      });

      res.json({ message: 'Logged in successfully', user: { id: user.id, username: user.username, fullName: user.full_name } });
    });
  });
});

// Get Balance
app.get('/api/balance', authenticateToken, (req, res) => {
  db.get('SELECT balance, full_name FROM users WHERE id = ?', [req.user.id], (err, row) => {
    if (err || !row) return res.status(404).json({ message: 'User not found' });
    res.json({ balance: row.balance, fullName: row.full_name });
  });
});

// Transfer Money
app.post('/api/transfer', authenticateToken, (req, res) => {
  const { recipientUsername, amount } = req.body;
  const transferAmount = parseFloat(amount);

  if (isNaN(transferAmount) || transferAmount <= 0) {
    return res.status(400).json({ message: 'Invalid amount' });
  }

  db.get('SELECT balance FROM users WHERE id = ?', [req.user.id], (err, sender) => {
    if (err || !sender) return res.status(500).json({ message: 'Database error' });

    if (sender.balance < transferAmount) {
      return res.status(400).json({ message: 'Insufficient balance' });
    }

    db.get('SELECT id FROM users WHERE username = ?', [recipientUsername], (err, recipient) => {
      if (err || !recipient) return res.status(404).json({ message: 'Recipient not found' });

      if (recipient.id === req.user.id) {
        return res.status(400).json({ message: 'Cannot transfer to yourself' });
      }

      // Perform transaction
      db.serialize(() => {
        db.run('BEGIN TRANSACTION');
        db.run('UPDATE users SET balance = balance - ? WHERE id = ?', [transferAmount, req.user.id]);
        db.run('UPDATE users SET balance = balance + ? WHERE id = ?', [transferAmount, recipient.id]);
        db.run('COMMIT', (err) => {
          if (err) return res.status(500).json({ message: 'Transaction failed' });
          res.json({ message: 'Transfer successful', newBalance: sender.balance - transferAmount });
        });
      });
    });
  });
});

// Logout
app.post('/api/logout', (req, res) => {
  const token = req.cookies.token;
  db.run('DELETE FROM tokens WHERE token = ?', [token], () => {
    res.clearCookie('token');
    res.json({ message: 'Logged out successfully' });
  });
});

app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
