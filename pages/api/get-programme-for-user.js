// /api/get-programme-for-user.js
import db from '@/lib/db';

export default function handler(req, res) {
  if (req.method === 'GET') {
    const { email } = req.query;

    if (!email) {
      return res.status(400).json({ error: 'Missing user email' });
    }

    try {
      const rows = db
        .prepare(
          `SELECT date, exercise, set_number, reps, load
           FROM training_programme
           WHERE user_email = ?
           ORDER BY date ASC, exercise ASC, set_number ASC`
        )
        .all(email);

      const groupedByDate = {};

      for (const row of rows) {
        if (!groupedByDate[row.date]) {
          groupedByDate[row.date] = [];
        }

        groupedByDate[row.date].push({
          exercise: row.exercise,
          set_number: row.set_number,
          reps: row.reps,
          load: row.load,
        });
      }

      return res.status(200).json({ programme: groupedByDate });
    } catch (err) {
      console.error('Database error in get-programme-for-user:', err);
      return res.status(500).json({ error: 'Internal server error' });
    }
  } else {
    return res.status(405).json({ error: 'Method not allowed' });
  }
}
