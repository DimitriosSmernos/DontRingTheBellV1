//gia na paro tis apantiseis toy admim sta report ton xriston kai na ta emfanisei kato apo ta report ton xriston
// /pages/api/get-response.js
import db from '@/lib/db';

export default function handler(req, res) {
  const { email, date } = req.query;

  if (!email || !date) {
    return res.status(400).json({ error: 'Missing email or date' });
  }

  try {
    // Get report first to find submitted_at
    const report = db.prepare(`
      SELECT submitted_at FROM reports
      WHERE user_email = ? AND date = ?
    `).get(email, date);

    if (!report) {
      return res.status(404).json({ error: 'Report not found' });
    }

    const response = db.prepare(`
      SELECT response, responded_at FROM responses
      WHERE user_email = ? AND report_date = ? AND submitted_at = ?
    `).get(email, date, report.submitted_at);

    if (!response) {
      return res.status(404).json({ message: 'No response yet' });
    }

    res.status(200).json(response);
  } catch (err) {
    console.error('Error fetching response:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}
