// pages/settime.js
import { useEffect, useState, useRef } from 'react';
import Navbar from '@/components/Navbar';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';

export default function SetTimePage() {
  const [user, setUser] = useState(null);
  const [slotsByDate, setSlotsByDate] = useState({});
  const [copiedSlots, setCopiedSlots] = useState(null);
  const swiperRef = useRef(null);

  useEffect(() => {
    const stored = localStorage.getItem('user');
    if (!stored) return (window.location.href = '/login');

    const parsed = JSON.parse(stored);
    if (parsed.role !== 'admin') return (window.location.href = '/unauthorized');
    setUser(parsed);
  }, []);

    const getDateRange = () => {
      const days = [];
      const today = new Date();
      for (let i = 0; i <= 60; i++) {
        const d = new Date(today);
        d.setDate(today.getDate() + i);
        days.push(d);
      }
      return days;
    };

  const fetchSlots = async (dateStr) => {
    try {
      const res = await fetch(`/api/get-available-timeslots?date=${dateStr}`);
      const data = await res.json();
      setSlotsByDate((prev) => ({
        ...prev,
        [dateStr]: data.slots || [],
      }));
    } catch (err) {
      console.error('Error fetching slots for', dateStr, err);
    }
  };

  const handleAddSlot = (dateStr) => {
    setSlotsByDate((prev) => ({
      ...prev,
      [dateStr]: [...(prev[dateStr] || []), { start_time: '', end_time: '', isNew: true }],
    }));
  };

  const handleDeleteSlot = async (dateStr, index) => {
    const slot = slotsByDate[dateStr][index];
    if (!slot.isNew && slot.id) {
      await fetch('/api/delete-timeslot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: slot.id }),
      });
    }
    const updated = [...slotsByDate[dateStr]];
    updated.splice(index, 1);
    setSlotsByDate((prev) => ({
      ...prev,
      [dateStr]: updated,
    }));
  };

  const handleSave = async (dateStr) => {
    const slots = slotsByDate[dateStr];
    await fetch('/api/save-timeslots', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ date: dateStr, slots }),
    });
    fetchSlots(dateStr);
    alert('Saved!');
  };

  const handleCopy = (dateStr) => {
    setCopiedSlots(slotsByDate[dateStr] || []);
  };

  const handlePaste = (dateStr) => {
    if (!copiedSlots) return;
    const newSlots = copiedSlots.map(s => ({
      start_time: s.start_time,
      end_time: s.end_time,
      isNew: true // mark them as new
    }));
    setSlotsByDate(prev => ({ ...prev, [dateStr]: newSlots }));
  };



  const formatDate = (dateObj) => dateObj.toISOString().split('T')[0];

  const formatLabel = (dateObj) =>
    `${dateObj.toLocaleDateString('en-GB', {
      weekday: 'long',
    })} - ${dateObj.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: '2-digit',
    })}`;

  const days = getDateRange();

  // ✅ Corrected: Load all slots once user is known
  useEffect(() => {
    if (user) {
      days.forEach((dateObj) => {
        const dateStr = formatDate(dateObj);
        fetchSlots(dateStr);
      });
    }
  }, [user]);

  if (!user) return null;

  return (
    <>
      <Navbar />
      <div className="container">
        <h2>Set Available Time Slots</h2>
        <div className="swiper-nav">
          <button className="custom-prev">👈 Previous</button>
          <button
          className="custom-today"
            onClick={() => {
              if (swiperRef.current) swiperRef.current.slideTo(0);
            }}
          >
            📅 Go to Today
          </button>
          <button className="custom-next">Next 👉</button>
        </div>
        <Swiper
          modules={[Navigation]}
          navigation={{ prevEl: '.custom-prev', nextEl: '.custom-next' }}
          spaceBetween={30}
          slidesPerView={1}
            noSwiping={true}
            noSwipingClass="table-scroll"
          onSwiper={(swiper) => {
            swiperRef.current = swiper;
            swiper.slideTo(0); // Start from today (index 0)
          }}
        >
          {days.map((dateObj) => {
            const dateStr = formatDate(dateObj);
            const slots = slotsByDate[dateStr] || [];

            return (
              <SwiperSlide key={dateStr}>
                <h2>{formatLabel(dateObj)}</h2>
                <div className="table-scroll">
<table className="program">
                  <thead>
                    <tr>
                      <th>Start</th>
                      <th>End</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {slots.map((slot, idx) => (
                      <tr key={idx}>
                        <td>
                          <input
                            type="text"
                            value={slot.start_time}
                            onChange={(e) => {
                              const updated = [...slots];
                              updated[idx].start_time = e.target.value;
                              setSlotsByDate((prev) => ({
                                ...prev,
                                [dateStr]: updated,
                              }));
                            }}
                          />
                        </td>
                        <td>
                          <input
                            type="text"
                            value={slot.end_time}
                            onChange={(e) => {
                              const updated = [...slots];
                              updated[idx].end_time = e.target.value;
                              setSlotsByDate((prev) => ({
                                ...prev,
                                [dateStr]: updated,
                              }));
                            }}
                          />
                        </td>
                        <td>
                          <button onClick={() => handleDeleteSlot(dateStr, idx)}>🗑️</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
</div>
                <button onClick={() => handleAddSlot(dateStr)}>➕ Add Slot</button>
                <button onClick={() => handleSave(dateStr)}>💾 Save</button>
                <button onClick={() => handleCopy(dateStr)}>📋 Copy</button>
                <button onClick={() => handlePaste(dateStr)}>📥 Paste</button>
              </SwiperSlide>
            );
          })}
        </Swiper>
      </div>
    </>
  );
}
