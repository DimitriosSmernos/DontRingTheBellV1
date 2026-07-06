import { useEffect, useRef, useState } from "react";
import Navbar from "@/components/Navbar";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";

export default function AdminPage() {
  const [user, setUser] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [users, setUsers] = useState([]);
  const swiperRef = useRef(null);

  const getDateRange = () => {
    const days = [];
    const today = new Date();
    for (let i = -30; i <= 30; i++) {
      const d = new Date(today);
      d.setDate(today.getDate() + i);
      days.push(d);
    }
    return days;
  };
  const days = getDateRange();

  const getTodaySlideIndex = () => 30;

  useEffect(() => {
    const stored = localStorage.getItem("user");
    if (!stored) return (window.location.href = "/login");

    const parsed = JSON.parse(stored);
    if (parsed.role !== "admin")
      return (window.location.href = "/unauthorized");
    setUser(parsed);
  }, []);

  useEffect(() => {
    fetch("/api/get-all-bookings")
      .then((res) => res.json())
      .then((data) => {
        setBookings(data);
        setTimeout(() => {
          if (swiperRef.current) {
            swiperRef.current.slideTo(getTodaySlideIndex());
          }
        }, 100);
      });

    fetch("/api/get-all-users")
      .then((res) => res.json())
      .then((data) => {
        const sortedUsers = data.users.sort((a, b) =>
          a.name.localeCompare(b.name),
        );
        setUsers(sortedUsers);
      });
  }, []);

  const handleDeleteUser = async (email, role) => {
    if (role === "admin") {
      alert("You cannot delete an admin user.");
      return;
    }
    const confirmed = confirm(
      `Are you sure you want to delete user ${email}? This action cannot be undone.`,
    );
    if (!confirmed) return;

    const res = await fetch("/api/delete-user", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });

    if (res.ok) {
      setUsers((prev) => prev.filter((u) => u.email !== email));
    } else {
      alert("Failed to delete user.");
    }
  };

  const formatDate = (dateObj) => dateObj.toISOString().split("T")[0];
  const formatDateLabel = (dateObj) =>
    `${dateObj.toLocaleDateString("en-GB", { weekday: "long" })} - ${dateObj.toLocaleDateString(
      "en-GB",
      {
        day: "2-digit",
        month: "2-digit",
      },
    )}`;

  if (!user) return null;

  return (
    <>
      <Navbar />
      <div className="container">
        <h2>All Reservations</h2>
        <div className="box">
          <div className="swiper-nav">
            <button className="custom-prev">👈Previous</button>
            <button
              className="custom-today"
              onClick={() => {
                if (swiperRef.current) {
                  swiperRef.current.slideTo(getTodaySlideIndex());
                }
              }}
            >
              📅 Go to Today
            </button>
            <button className="custom-next">Next👉</button>
          </div>

          <Swiper
            modules={[Navigation]}
            navigation={{
              prevEl: ".custom-prev",
              nextEl: ".custom-next",
            }}
            spaceBetween={30}
            slidesPerView={1}
            noSwiping={true}
            noSwipingClass="table-scroll"
            onSwiper={(swiper) => (swiperRef.current = swiper)}
          >
            {days.map((dateObj) => {
              const dateStr = formatDate(dateObj);
              const dayBookings = bookings
                .filter((b) => b.date === dateStr)
                .sort((a, b) => a.time_slot.localeCompare(b.time_slot));

              return (
                <SwiperSlide key={dateStr}>
                  <h2>{formatDateLabel(dateObj)}</h2>
                  {dayBookings.length > 0 ? (
                    <div className="table-scroll">
                      <table className="program">
                        <thead>
                          <tr>
                            <th>Time Slot</th>
                            <th>Name</th>
                            <th>Phone</th>
                          </tr>
                        </thead>
                        <tbody>
                          {dayBookings.map((booking) => (
                            <tr
                              key={
                                booking.id ||
                                `${booking.name}-${booking.time_slot}`
                              }
                            >
                              <td>{booking.time_slot}</td>
                              <td>{booking.name}</td>
                              <td>
                                <a
                                  href={`tel:${booking.phone}`}
                                  style={{
                                    color: "blue",
                                    textDecoration: "underline",
                                  }}
                                >
                                  {booking.phone}
                                </a>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <p style={{ textAlign: "center", marginTop: "20px" }}>
                      📭 No bookings for this day.
                    </p>
                  )}
                </SwiperSlide>
              );
            })}
          </Swiper>
        </div>

        {/* All Users Table */}
        <div className="box">
          <h2>All Users</h2>
          <div className="table-scroll">
            <table className="program">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Role</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u, idx) => (
                  <tr key={u.email}>
                    <td>{idx + 1}</td>
                    <td>{u.name}</td>
                    <td>{u.email}</td>
                    <td>{u.phone}</td>
                    <td>{u.role}</td>
                    <td>
                      {u.role !== "admin" && (
                        <button
                          onClick={() => handleDeleteUser(u.email, u.role)}
                          style={{ backgroundColor: "null" }}
                        >
                          🗑️
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
}
