//ayto einai gia na ipovalei anafora sxetika me tin proponisi 
// pages/api/submit-report.js
import db from '../../lib/db';

export default function handler(req, res) {
  if (req.method === 'POST') {
    const { userEmail, text, date, submitted_at } = req.body;

    try {
      const stmt = db.prepare(`
        INSERT OR REPLACE INTO reports (user_email, date, text, submitted_at)
        VALUES (?, ?, ?, ?)
      `);
      stmt.run(userEmail, date, text, submitted_at);

      res.status(200).json({ success: true });
    } catch (err) {
      console.error('DB error:', err);
      res.status(500).json({ error: 'Database error' });
    }
  } else {
    res.status(405).json({ error: 'Method not allowed' });
  }
}
