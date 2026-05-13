// lib/db.js
import Database from 'better-sqlite3';

const db = new Database('database2.sqlite');

// Create tables if not exists.This create:
// A users table (for auth)
// A reports table (for daily training feedback)
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    phone TEXT  NOT NULL,
    role TEXT NOT NULL CHECK(role IN ('admin', 'full', 'simple'))
    
  );

  CREATE TABLE IF NOT EXISTS reports (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_email TEXT NOT NULL,
    date TEXT NOT NULL,
    text TEXT NOT NULL,
    submitted_at TEXT NOT NULL,
    UNIQUE(user_email, date)
  );
  
  CREATE TABLE IF NOT EXISTS bookings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    phone TEXT,
    date TEXT NOT NULL,
    time_slot TEXT NOT NULL,
    UNIQUE(name, date) -- Prevent multiple bookings per day
  );
  CREATE TABLE IF NOT EXISTS availabletimeslots (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date TEXT NOT NULL,
    start_time TEXT NOT NULL,
    end_time TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS training_programme (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_email TEXT NOT NULL,
    date TEXT NOT NULL,
    exercise TEXT NOT NULL,
    set_number INTEGER NOT NULL,
    reps INTEGER,
    load INTEGER,
    UNIQUE(user_email, date, exercise, set_number)
  );
  CREATE TABLE IF NOT EXISTS responses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_email TEXT NOT NULL,
    report_date TEXT NOT NULL,     -- the original report's training date
    submitted_at TEXT NOT NULL,    -- when the report was submitted
    response TEXT NOT NULL,
    responded_at TEXT NOT NULL,
    UNIQUE(user_email, report_date, submitted_at)
  );
`);

export default db;
