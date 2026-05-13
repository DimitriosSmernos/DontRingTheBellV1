//auto einai gia na diagrapsei ean thelei o admin kapoia time slots
// pages/api/delete-timeslot.js
import db from '@/lib/db';

export default function handler(req, res) {
  if (req.method === 'POST') {
    const { id } = req.body;

    if (!id) return res.status(400).json({ error: 'Missing slot id' });

    try {
      const stmt = db.prepare('DELETE FROM availabletimeslots WHERE id = ?');
      stmt.run(id);
      res.status(200).json({ success: true });
    } catch (err) {
      console.error('DB error:', err);
      res.status(500).json({ error: 'Database error' });
    }
  } else {
    res.status(405).json({ error: 'Method not allowed' });
  }
}
