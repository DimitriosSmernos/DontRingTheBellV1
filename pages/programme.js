import { useEffect, useState } from 'react';
import Navbar from '@/components/Navbar';

export default function ProgrammePage() {
  const [user, setUser] = useState(null);
  const [phone, setPhone] = useState('');
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [message, setMessage] = useState('');
  const [bookedSlots, setBookedSlots] = useState([]);
  const [availableSlots, setAvailableSlots] = useState([]);
  const [dates, setDates] = useState([]);

  useEffect(() => {
    const today = new Date();
    const days = [];
    for (let i = 0; i <= 30; i++) {
      const d = new Date();
      d.setDate(today.getDate() + i);
      const isToday = d.toDateString() === today.toDateString();
      const isWeekend = d.getDay() === 0 || d.getDay() === 6;
      days.push({
        value: d.toISOString().split('T')[0],
        label: d.toLocaleDateString('en-GB', {
          weekday: 'long',
          day: '2-digit',
          month: '2-digit'
        }),
        isToday,
        isWeekend
      });
    }
    setDates(days);
  }, []);

  useEffect(() => {
    if (!selectedDate) return;

    const fetchBookedSlots = async () => {
      try {
        const res = await fetch(`/api/get-booked-slots?date=${selectedDate}`);
        const data = await res.json();
        if (res.ok) {
          setBookedSlots(data.bookedSlots);
        } else {
          console.error('Failed to fetch booked slots');
        }
      } catch (err) {
        console.error('Error fetching slots:', err);
      }
    };

    const fetchAvailableSlots = async () => {
      try {
        const res = await fetch(`/api/get-available-timeslots?date=${selectedDate}`);
        const data = await res.json();
        if (res.ok) {
          setAvailableSlots(data.slots);
        } else {
          console.error('Failed to fetch available slots');
        }
      } catch (err) {
        console.error('Error fetching available slots:', err);
      }
    };

    fetchBookedSlots();
    fetchAvailableSlots();
  }, [selectedDate]);

  useEffect(() => {
    const stored = localStorage.getItem('user');
    if (stored) {
      const parsed = JSON.parse(stored);
      if (parsed.role === 'admin' || parsed.role === 'full') {
        setUser(parsed);
        setPhone(parsed.phone || '');
      } else {
        window.location.href = '/login';
      }
    } else {
      window.location.href = '/login';
    }
  }, []);

  const [userBookings, setUserBookings] = useState([]);
  useEffect(() => {
    if (!user?.name) return;
    const fetchBookings = async () => {
      try {
        const res = await fetch(`/api/get-user-bookings?name=${encodeURIComponent(user.name)}`);
        const data = await res.json();
        if (res.ok) {
          setUserBookings(data.bookings);
        } else {
          console.error('Failed to fetch bookings');
        }
      } catch (err) {
        console.error('Error:', err);
      }
    };
    fetchBookings();
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedDate || !selectedTime) {
      setMessage('❗ Please select both a date and time slot.');
      return;
    }
    const res = await fetch('/api/book-lesson', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: user.name,
        phone: phone,
        date: selectedDate,
        time_slot: selectedTime
      })
    });

    const data = await res.json();
    if (res.ok) {
      setMessage('✅ Booking successful!');
    } else {
      setMessage(`❌ ${data.error}`);
    }
  };

  if (!user) return null;

  return (
    <>
      <Navbar />
      <div className="container">
        <h2>Book a Lesson {user.name}</h2>
        <form onSubmit={handleSubmit} className="booking-form">
          <label>
            Select Date:
            <select value={selectedDate} onChange={(e) => setSelectedDate(e.target.value)}>
              <option value="">-- Choose a day --</option>
              {dates.map((day) => (
                <option
                  key={day.value}
                  value={day.value}
                  style={{
                    color: day.isToday ? 'green' : day.isWeekend ? 'gray' : 'black'
                  }}
                >
                  {day.label} {day.isToday ? '(Today)' : ''}
                </option>
              ))}
            </select>
          </label>

          <label>
            Select Time Slot:
            <select value={selectedTime} onChange={(e) => setSelectedTime(e.target.value)}>
              <option value="">-- Choose a slot --</option>
              {availableSlots.length === 0 && selectedDate && (
                <option disabled>Not available lessons today! Lets chill 💤</option>
              )}
              {availableSlots.map((slot) => {
                const timeLabel = `${slot.start_time}-${slot.end_time}`;
                const isBooked = bookedSlots.includes(timeLabel);
                return (
                  <option
                    key={timeLabel}
                    value={timeLabel}
                    disabled={isBooked}
                    style={{ color: isBooked ? 'red' : 'green' }}
                  >
                    {timeLabel} {isBooked ? '(Booked)' : ''}
                  </option>
                );
              })}
            </select>
          </label>

          <button type="submit">Book</button>
        </form>
        {message && <p className="booking-message">{message}</p>}

        {userBookings.length > 0 && (
          <div className="user-bookings">
            <h2>{user.name}'s Reservations</h2>
            <div className="table-scroll">
<table className="program">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Date</th>
                  <th>Time Slot</th>
                </tr>
              </thead>
              <tbody>
                {userBookings.map((b, idx) => {
                  const isPast = new Date(b.date) < new Date(new Date().toDateString());
                  return (
                    <tr key={`${b.date}-${b.time_slot}`} className={'upcoming-booking'}>
                      <td>{idx + 1}</td>
                      <td>{b.date}</td>
                      <td>{b.time_slot}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
</div>
          </div>
        )}
      </div>
    </>
  );
}
