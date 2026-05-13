import { useEffect, useState } from 'react';
import Navbar from '@/components/Navbar';
import { Swiper, SwiperSlide } from 'swiper/react';
import 'swiper/css';
import { Navigation } from 'swiper/modules';

export default function AllReportsPage() {
  const [user, setUser] = useState(null);
  const [reportsByDate, setReportsByDate] = useState({});
  const [selected, setSelected] = useState([]);
  const [responseText, setResponseText] = useState('');

  useEffect(() => {
    const stored = localStorage.getItem('user');
    if (stored) {
      const parsed = JSON.parse(stored);
      if (parsed.role === 'admin') {
        setUser(parsed);
      } else {
        window.location.href = '/dashboard';
      }
    } else {
      window.location.href = '/login';
    }
  }, []);

  const fetchReports = () => {
    fetch('/api/get-all-reports')
      .then((res) => res.json())
      .then((data) => setReportsByDate(data.reports || {}))
      .catch((err) => {
        console.error('Failed to fetch reports:', err);
        setReportsByDate({});
      });
  };

  useEffect(() => {
    if (user) {
      fetchReports();
    }
  }, [user]);

  const toggleSelect = (email, date) => {
    const key = `${email}__${date}`;
    setSelected((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };
  const hasResponded = (email, trainingDate) => {
    return Object.values(reportsByDate).some(reports =>
      reports.some(r =>
        r.email === email &&
        r.training_date === trainingDate &&
        r.response_text
      )
    );
  };

  const handleSendResponse = async () => {
    if (!responseText.trim()) {
      alert('Please write a response first.');
      return;
    }

    const overwriting = selected.filter(key => {
      const [email, trainingDate] = key.split('__');
      return hasResponded(email, trainingDate);
    });

    if (overwriting.length > 0) {
      const confirm = window.confirm(
        'You are about to overwrite an existing response. Continue?'
      );
      if (!confirm) return;
    }

    const payload = [];
    Object.entries(reportsByDate).forEach(([submittedAt, reports]) => {
      reports.forEach((r) => {
        const key = `${r.email}__${r.training_date}`;
        if (selected.includes(key)) {
          payload.push({
            user_email: r.email,
            report_date: r.training_date,
            submitted_at: submittedAt,
            response: responseText,
          });
        }
      });
    });

    if (payload.length === 0) {
      alert('Please select at least one report to respond to.');
      return;
    }

    const res = await fetch('/api/respond-to-reports', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ responses: payload }),
    });

    const data = await res.json();
    if (res.ok) {
      alert('Responses saved.');
      setSelected([]);
      setResponseText('');
      fetchReports(); // refresh after saving
    } else {
      alert(data.error || 'Error saving responses');
    }
  };

  if (!user) return null;

  return (
    <>
      <Navbar />
      <div className="container">
        <h2>📝 All Submitted Reports</h2>

        <div className="swiper-nav">
          <button className="custom-prev">👈Previous</button>
          <button className="custom-next">Next👉</button>
        </div>

        <Swiper
          modules={[Navigation]}
          navigation={{
            prevEl: '.custom-prev',
            nextEl: '.custom-next',
          }}
          spaceBetween={30}
          slidesPerView={1}
            noSwiping={true}
            noSwipingClass="table-scroll"
        >
          {Object.entries(reportsByDate).map(([submittedAt, reports]) => (
            <SwiperSlide key={submittedAt}>
              <div>
                <h2>📅 Reports Submitted on: {submittedAt}</h2>
                <div className="table-scroll">
<table className="program">
                  <thead>
                    <tr>
                      <th>Select</th>
                      <th>User</th>
                      <th>Training Date</th>
                      <th>Report</th>
                      <th>Response</th>
                    </tr>
                  </thead>
                  <tbody>
                    {reports.map((r, i) => {
                      const key = `${r.email}__${r.training_date}`;
                      return (
                        <tr key={i}>
                          <td>
                            <input
                              type="checkbox"
                              checked={selected.includes(key)}
                              onChange={() => toggleSelect(r.email, r.training_date)}
                              // disabled={!!r.response_text}
                            />
                          </td>
                          <td>{r.name} ({r.email})</td>
                          <td>
                            <a
                              href={`/view-programme?email=${encodeURIComponent(r.email)}&date=${encodeURIComponent(r.training_date)}`}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              {r.training_date}
                            </a>
                          </td>
                          <td>{r.text}</td>
                          <td>
                            {r.response_text ? (
                              <div>
                                <strong>🟢 Responded:</strong><br />
                                {r.response_text}<br />
                                <small>{r.response_date}</small>
                              </div>
                            ) : (
                              <span style={{ color: 'gray' }}>No response</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
</div>
              </div>
            </SwiperSlide>
          ))}
        </Swiper>

        <div style={{ marginTop: '20px' }}>
          <textarea
            value={responseText}
            onChange={(e) => setResponseText(e.target.value)}
            rows={4}
            placeholder="Write your response here..."
            style={{ width: '100%', marginBottom: '10px' }}
          />
          <button onClick={handleSendResponse} className="custom-today">💬 Send Response</button>
        </div>
      </div>
    </>
  );
}
