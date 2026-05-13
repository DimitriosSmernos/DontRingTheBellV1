// pages/dashboard.js
import { useEffect, useState, useMemo } from 'react';
import Navbar from '@/components/Navbar';
import DailyReportForm from '@/components/DailyReportForm';
import { Swiper, SwiperSlide } from 'swiper/react';
import 'swiper/css';
import { Navigation } from 'swiper/modules';

function startOfCurrentWeekMonday(d = new Date()) {
  const day = d.getDay(); // Sun=0..Sat=6
  const diff = (day === 0 ? -6 : 1 - day); // move back to Monday
  const monday = new Date(d);
  monday.setHours(0, 0, 0, 0);
  monday.setDate(d.getDate() + diff);
  return monday;
}

function addDays(dateObj, n) {
  const d = new Date(dateObj);
  d.setDate(d.getDate() + n);
  return d;
}

// Build YYYY-MM-DD in *local* time (no UTC conversion)
function toLocalISO(dateObj) {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, '0');
  const d = String(dateObj.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function ddmmyyyyToISO(ddmmyyyy) {
  const parts = ddmmyyyy.split('/');
  if (parts.length !== 3) return null;
  const [dd, mm, yyyy] = parts;
  if (!dd || !mm || !yyyy) return null;
  return `${yyyy}-${mm.padStart(2, '0')}-${dd.padStart(2, '0')}`;
}

export default function Dashboard() {
  const [user, setUser] = useState(null);
  const [programmeRaw, setProgrammeRaw] = useState({}); // dd/mm/yyyy -> rows

  useEffect(() => {
    const stored = localStorage.getItem('user');
    if (stored) {
      const parsed = JSON.parse(stored);
      if (['admin', 'full', 'simple'].includes(parsed.role)) {
        setUser(parsed);
      } else {
        window.location.href = '/login';
      }
    } else {
      window.location.href = '/login';
    }
  }, []);

  useEffect(() => {
    if (!user) return;
    fetch(`/api/get-programme-for-user?email=${encodeURIComponent(user.email)}`)
      .then((res) => res.json())
      .then((data) => setProgrammeRaw(data.programme || {}))
      .catch((err) => console.error('Failed to fetch programme:', err));
  }, [user]);

  // Map ISO (YYYY-MM-DD) -> exercises[]
  const programmeByISO = useMemo(() => {
    const map = {};
    Object.entries(programmeRaw).forEach(([dateStr, exercises]) => {
      const iso = ddmmyyyyToISO(dateStr) || dateStr; // if already ISO, keep it
      if (!iso) return;
      map[iso] = exercises || [];
    });
    return map;
  }, [programmeRaw]);

  // 14 days: current week Mon..Sun + next week Mon..Sun
  const fourteenDays = useMemo(() => {
    const startMon = startOfCurrentWeekMonday(new Date());
    const days = [];
    for (let i = 0; i < 14; i++) {
      days.push(addDays(startMon, i));
    }
    return days;
  }, []);

  if (!user) return null;

  return (
    <>
      <Navbar />
      <div className="container">
        <h2>Welcome {user.name},</h2>
        <h3>Your Weekly Training Program</h3>

        <div className="box">
          <div className="swiper-nav">
            <button className="custom-prev">👈Previous</button>
            <button className="custom-next">Next👉</button>
          </div>

          <Swiper
            modules={[Navigation]}
            navigation={{ prevEl: '.custom-prev', nextEl: '.custom-next' }}
            spaceBetween={30}
            slidesPerView={1}
            noSwiping={true}
            noSwipingClass="table-scroll"
          >
            {fourteenDays.map((dateObj) => {
              const iso = toLocalISO(dateObj);        // <-- fixed here (local ISO)
              const pretty = dateObj.toLocaleDateString('en-GB');
              const weekday = dateObj.toLocaleDateString('en-GB', { weekday: 'long' });
              const exercises = programmeByISO[iso] || [];

              return (
                <SwiperSlide key={iso}>
                  <div>
                    <h4>{weekday} - {pretty}</h4>

                    {exercises.length === 0 ? (
                      <p style={{ margin: '12px 0', fontStyle: 'italic' }}>No exercises today</p>
                    ) : (
                      exercises.map((ex, i) => (
                        <div key={`${ex.exercise}-${ex.set_number}-${i}`} style={{ marginBottom: '20px' }}>
                          <h5>{ex.exercise}</h5>
                          <div className="table-scroll">
                            <table className="program">
                              <thead>
                                <tr>
                                  <th>Set</th>
                                  <th>Reps</th>
                                  <th>Load (kg)</th>
                                </tr>
                              </thead>
                              <tbody>
                                <tr>
                                  <td>{ex.set_number}</td>
                                  <td>{ex.reps}</td>
                                  <td>{ex.load}</td>
                                </tr>
                              </tbody>
                            </table>
                          </div>
                        </div>
                      ))
                    )}

                    <DailyReportForm day={weekday} date={iso} userEmail={user.email} />
                  </div>
                </SwiperSlide>
              );
            })}
          </Swiper>
        </div>

        {user.role === 'simple' && (
          <div className="box">
            <h3>Your Personal Workout Sessions</h3>
            <p>[Book a time slot]</p>
            <h3>Please Change Subscription</h3>
          </div>
        )}
      </div>
    </>
  );
}
