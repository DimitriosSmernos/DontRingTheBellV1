//auto einai gia na pairnei oles tis anafores toy kathe xristi kai na tis emfanizei kato apo to programma gimnastikis toy
import db from '../../lib/db';

export default function handler(req, res) {
  if (req.method === 'GET') {
    const { email, date } = req.query;

    if (!email || !date) {
      return res.status(400).json({ error: 'Missing email or date' });
    }

    try {
      const stmt = db.prepare('SELECT text FROM reports WHERE user_email = ? AND date = ?');
      const row = stmt.get(email, date);

      if (row) {
        res.status(200).json({ text: row.text });
      } else {
        res.status(404).json({ text: '' }); // No report found
      }
    } catch (err) {
      console.error('DB error:', err);
      res.status(500).json({ error: 'Database error' });
    }
  } else {
    res.status(405).json({ error: 'Method not allowed' });
  }
}
