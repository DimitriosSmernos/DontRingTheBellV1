// pages/view-programme.js
import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Navbar from '@/components/Navbar';

export default function ViewProgrammePage() {
  const router = useRouter();
  const { email, date } = router.query;
  const [programme, setProgramme] = useState([]);
  const [user, setUser] = useState(null);
  const [error, setError] = useState('');

  // Convert yyyy-mm-dd → dd/mm/yyyy for DB lookup
  const getFormattedDate = (isoDate) => {
    if (!isoDate || !isoDate.includes('-')) return '';
    const [year, month, day] = isoDate.split('-');
    return `${day}/${month}/${year}`;
  };

  const formattedDate = getFormattedDate(date);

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

  useEffect(() => {
    if (user && email && formattedDate) {
      fetch(`/api/get-programme-for-date?email=${encodeURIComponent(email)}&date=${encodeURIComponent(formattedDate)}`)
        .then((res) => res.json())
        .then((data) => {
          if (data.programme?.length) {
            setProgramme(data.programme);
          } else {
            setError('No programme found.');
          }
        })
        .catch((err) => {
          console.error(err);
          setError('Error fetching programme.');
        });
    }
  }, [user, email, formattedDate]);

  if (!user) return null;

  return (
    <>
      <Navbar />
      <div className="container">
        <h2>🗓️ Training Programme for {email} on {formattedDate}</h2>
        {error ? (
          <p>{error}</p>
        ) : (
          <div className="table-scroll">
<table className="program">
            <thead>
              <tr>
                <th>Exercise</th>
                <th>Set</th>
                <th>Reps</th>
                <th>Load (kg)</th>
              </tr>
            </thead>
            <tbody>
              {programme.map((row, i) => (
                <tr key={i}>
                  <td>{row.exercise}</td>
                  <td>{row.set_number}</td>
                  <td>{row.reps}</td>
                  <td>{row.load}</td>
                </tr>
              ))}
            </tbody>
          </table>
</div>
        )}
      </div>
    </>
  );
}
