// pages/api/assign-programme-to-users.js
import db from '@/lib/db';

export default function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { users, programme } = req.body;

  if (!Array.isArray(users) || users.length === 0 || !Array.isArray(programme) || programme.length === 0) {
    return res.status(400).json({ error: 'Invalid input data' });
  }

  try {
    const insert = db.prepare(
      `INSERT INTO training_programme (user_email, date, exercise, set_number, reps, load)
       VALUES (?, ?, ?, ?, ?, ?)
       ON CONFLICT(user_email, date, exercise, set_number)
       DO UPDATE SET reps = excluded.reps, load = excluded.load`
    );

    const deleteExistingForDate = db.prepare(
      `DELETE FROM training_programme WHERE user_email = ? AND date = ?`
    );

    const groupedByDate = {};
    for (const row of programme) {
      if (!groupedByDate[row.date]) {
        groupedByDate[row.date] = [];
      }
      groupedByDate[row.date].push(row);
    }

    const transaction = db.transaction(() => {
      for (const userEmail of users) {
        for (const date in groupedByDate) {
          deleteExistingForDate.run(userEmail, date);

          for (const row of groupedByDate[date]) {
            insert.run(
              userEmail,
              row.date,
              row.exercise,
              row.set_number ?? null,
              row.reps ?? null,
              row.load ?? null
            );
          }
        }
      }
    });

    transaction();
    return res.status(200).json({ success: true });
  } catch (err) {
    console.error('Error assigning programme to users:', err);
    return res.status(500).json({ error: 'Database error' });
  }
}
