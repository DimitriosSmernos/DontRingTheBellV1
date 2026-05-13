//auto einai gia na apothikeuei o admin allages poy thelei na kanei stis prokathorismens ores
// pages/api/save-timeslots.js
import db from '@/lib/db';

export default function handler(req, res) {
  if (req.method === 'POST') {
    const { date, slots } = req.body;

    if (!date || !Array.isArray(slots)) {
      return res.status(400).json({ error: 'Missing or invalid input' });
    }

    try {
      const insertStmt = db.prepare('INSERT INTO availabletimeslots (date, start_time, end_time) VALUES (?, ?, ?)');
      const updateStmt = db.prepare('UPDATE availabletimeslots SET start_time = ?, end_time = ? WHERE id = ?');

      const insertMany = db.transaction(() => {
        for (const slot of slots) {
          if (slot.id && !slot.isNew) {
            updateStmt.run(slot.start_time, slot.end_time, slot.id);
          } else {
            insertStmt.run(date, slot.start_time, slot.end_time);
          }
        }
      });

      insertMany();
      res.status(200).json({ success: true });
    } catch (err) {
      console.error('DB error:', err);
      res.status(500).json({ error: 'Database error' });
    }
  } else {
    res.status(405).json({ error: 'Method not allowed' });
  }
}