// create the API route to save admin responses
import db from '@/lib/db';

export default function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { responses } = req.body;

  if (!Array.isArray(responses) || responses.length === 0) {
    return res.status(400).json({ error: 'No responses provided' });
  }

  try {
    const insert = db.prepare(`
      INSERT INTO responses (user_email, report_date, submitted_at, response, responded_at)
      VALUES (?, ?, ?, ?, ?)
      ON CONFLICT(user_email, report_date, submitted_at) DO UPDATE SET
        response = excluded.response,
        responded_at = excluded.responded_at
    `);

    const now = new Date().toISOString().split('T')[0]; // e.g., "2025-07-15"

    for (const r of responses) {
      const { user_email, report_date, submitted_at, response } = r;

      if (!user_email || !report_date || !submitted_at || !response) {
        console.warn('Skipping invalid response payload:', r);
        continue;
      }

      console.log('Inserting response for:', user_email, report_date, submitted_at);
      insert.run(user_email, report_date, submitted_at, response, now);
    }

    res.status(200).json({ success: true });
  } catch (err) {
    console.error('Error saving responses:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

