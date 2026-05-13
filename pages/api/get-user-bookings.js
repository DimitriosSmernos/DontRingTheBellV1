//auto einai gia na pairnei tis kratiseis toy kathe user kai na tis emfanizei kato apo to calendar poy klinei rantevoy
// File: pages/api/get-user-bookings.js
import db from '@/lib/db';

export default function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { name } = req.query;

  if (!name) {
    return res.status(400).json({ error: 'Missing name' });
  }

  try {
    const bookings = db.prepare(
      `SELECT date, time_slot FROM bookings WHERE name = ? ORDER BY date DESC`
    ).all(name);

    return res.status(200).json({ bookings });
  } catch (err) {
    console.error('Error fetching user bookings:', err);
    return res.status(500).json({ error: 'Database error' });
  }
}
