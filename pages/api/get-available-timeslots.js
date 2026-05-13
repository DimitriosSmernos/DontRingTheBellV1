//ayto einai gia na pairnei tis diathesimes ores (logika tis prokathorismenes : 17-18,18-19,-19-20,20-21,21-22,22-23 kai tixon kapoies poy exei tropopoiisei o admin)
// pages/api/get-available-timeslots.js
// import db from '@/lib/db';

// const DEFAULT_SLOTS = [
//   { start_time: '17:00', end_time: '18:00' },
//   { start_time: '18:00', end_time: '19:00' },


// pages/api/get-available-timeslots.js
import db from '@/lib/db';

export default function handler(req, res) {
  if (req.method === 'GET') {
    const { date } = req.query;

    if (!date) {
      return res.status(400).json({ error: 'Missing date' });
    }

    try {
      const rows = db.prepare('SELECT id, start_time, end_time FROM availabletimeslots WHERE date = ? ORDER BY start_time ASC').all(date);

      // ❌ Do not reinsert defaults if no rows found
      // ✅ Just return an empty array
      return res.status(200).json({ slots: rows });
    } catch (err) {
      console.error('DB error in get-available-timeslots:', err);
      return res.status(500).json({ error: 'Database error' });
    }
  } else {
    res.status(405).json({ error: 'Method not allowed' });
  }
}
