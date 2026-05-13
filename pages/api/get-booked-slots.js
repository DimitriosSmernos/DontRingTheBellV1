//ayto einai gia na pairnei tis kratiseis kai na emfanizei os booked tis ores poy einai kratimenes
// pages/api/get-booked-slots.js
import db from '@/lib/db';

export default function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { date } = req.query;
  if (!date) {
    return res.status(400).json({ error: 'Missing date' });
  }

  try {
    const results = db.prepare('SELECT time_slot FROM bookings WHERE date = ?').all(date);
    const bookedSlots = results.map(row => row.time_slot);
    return res.status(200).json({ bookedSlots });
  } catch (err) {
    console.error('DB error:', err);
    return res.status(500).json({ error: 'Database error' });
  }
}
