import db from '@/lib/db';

export default function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { email } = req.body;
  if (!email) {
    return res.status(400).json({ error: 'Missing email' });
  }

  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  if (user.role === 'admin') {
    return res.status(403).json({ error: 'Cannot delete admin users' });
  }

  try {
    const deleteUser = db.prepare('DELETE FROM users WHERE email = ?');
    const deleteReports = db.prepare('DELETE FROM reports WHERE user_email = ?');
    const deleteBookings = db.prepare('DELETE FROM bookings WHERE name = ?');
    const deleteResponses = db.prepare('DELETE FROM responses WHERE user_email = ?');
    const deleteTrainingProgramme = db.prepare('DELETE FROM training_programme WHERE user_email = ?');

    const transaction = db.transaction(() => {
      deleteUser.run(email);
      deleteReports.run(email);
      deleteBookings.run(user.name);
      deleteResponses.run(email);
      deleteTrainingProgramme.run(email);
    });

    transaction();

    return res.status(200).json({ success: true });
  } catch (err) {
    console.error('Error deleting user:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
