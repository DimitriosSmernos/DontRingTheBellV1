//ayto einai gia na pairnei o admin alles tis kratiseis kai na tis vlepei
// pages/api/get-all-bookings.js
import db from '@/lib/db';

export default function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const bookings = db.prepare('SELECT * FROM bookings').all();
    res.status(200).json(bookings); // <-- No { bookings: [...] }, just the array directly
  } catch (err) {
    console.error('Error fetching all bookings:', err);
    res.status(500).json({ error: 'Database error' });
  }
}
