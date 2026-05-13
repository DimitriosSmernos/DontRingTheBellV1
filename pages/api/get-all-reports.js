// /api/get-all-reports.js
import db from '@/lib/db';

export default function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const today = new Date();
    const start = new Date(today);
    start.setMonth(start.getMonth() - 1);
    const end = new Date(today);
    end.setMonth(end.getMonth() + 1);

    const startDate = start.toISOString().split('T')[0];
    const endDate = end.toISOString().split('T')[0];

    const rows = db.prepare(
      `SELECT r.submitted_at, r.user_email, r.date AS training_date, r.text AS report_text, u.name,
              resp.response AS response_text, resp.responded_at AS response_date
       FROM reports r
       JOIN users u ON r.user_email = u.email
       LEFT JOIN responses resp ON r.user_email = resp.user_email
                                AND r.date = resp.report_date
                                AND r.submitted_at = resp.submitted_at
       WHERE r.submitted_at BETWEEN ? AND ?
       ORDER BY r.submitted_at DESC, u.name ASC`
    ).all(startDate, endDate);

    const grouped = {};
    for (const row of rows) {
      if (!grouped[row.submitted_at]) {
        grouped[row.submitted_at] = [];
      }
      grouped[row.submitted_at].push({
        name: row.name,
        email: row.user_email,
        training_date: row.training_date,
        text: row.report_text,
        response_text: row.response_text,
        response_date: row.response_date,
      });
    }

    res.status(200).json({ reports: grouped });
  } catch (err) {
    console.error('Error fetching reports:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}
