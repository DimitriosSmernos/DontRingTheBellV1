//gia na mporei o admin na vlepei to programma enos sigkekrimenoy xristi gia na katalavei to report poy ekane.
// /api/get-programme-for-date.js
import db from '@/lib/db';

export default function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { email, date } = req.query;

  if (!email || !date) {
    return res.status(400).json({ error: 'Missing email or date' });
  }

  try {
    const rows = db.prepare(
      `SELECT exercise, set_number, reps, load
       FROM training_programme
       WHERE user_email = ? AND date = ?
       ORDER BY exercise ASC, set_number ASC`
    ).all(email, date);

    res.status(200).json({ programme: rows });
  } catch (err) {
    console.error('Error fetching programme:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

