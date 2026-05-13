//ayto einai gia na kanei o xristis kratisi se mathima sigkekrimenis oras
import db from '@/lib/db';

export default function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { name, phone, date, time_slot } = req.body;

  if (!name || !phone || !date || !time_slot) {
    return res.status(400).json({ error: 'Missing fields' });
  }

  try {
    // Check if time slot is already taken
    const slotTaken = db.prepare(`SELECT * FROM bookings WHERE date = ? AND time_slot = ?`).get(date, time_slot);
    if (slotTaken) {
    return res.status(409).json({ error: 'This time slot is already booked.' });
    }

    // Check if user already booked on this date
    const userBooked = db.prepare(`SELECT * FROM bookings WHERE date = ? AND name = ?`).get(date, name);
    if (userBooked) {
    return res.status(409).json({ error: 'You have already booked a lesson on this day.' });
    }   

    // if (existing) {
    //   return res.status(409).json({ error: 'This time slot is already booked.' });
    // }

    // Insert booking
    const stmt = db.prepare(`
      INSERT INTO bookings (name, phone, date, time_slot)
      VALUES (?, ?, ?, ?)
    `);
    stmt.run(name, phone, date, time_slot);



    return res.status(200).json({ success: true, message: 'Booking confirmed.' });
  } catch (err) {
    console.error('Booking error:', err);
    return res.status(500).json({ error: 'Database error' });
  }
}
