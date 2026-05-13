// /pages/api/get-all-users.js
import db from '@/lib/db';

export default function handler(req, res) {
  if (req.method === 'GET') {
    try {
      const users = db
        .prepare('SELECT name, email, phone, role FROM users ORDER BY name ASC')
        .all();

      res.status(200).json({ users });
    } catch (err) {
      console.error('DB error in get-all-users:', err);
      res.status(500).json({ error: 'Database error' });
    }
  } else {
    res.status(405).json({ error: 'Method not allowed' });
  }
}
