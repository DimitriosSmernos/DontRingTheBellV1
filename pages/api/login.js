// pages/api/login.js
import db from '../../lib/db';
import bcrypt from 'bcryptjs';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();

  const { email, password } = req.body;

  const stmt = db.prepare(`SELECT name, email, password, phone, role FROM users WHERE email = ?`);
  const user = stmt.get(email);

  if (!user) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  const match = await bcrypt.compare(password, user.password);
  if (!match) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  // Remove password before sending
  delete user.password;
  res.status(200).json(user);
}
