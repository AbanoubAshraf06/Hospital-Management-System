import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import PageHeader from "../../components/PageHeader";

function formatDateTime(value) {
  if (!value) return "—";
  const match = String(value).match(/^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})/);
  return match ? `${match[1]} ${match[2]}` : String(value);
}

export default function DoctorSessions() {
  const { authFetch, isCheckingAuth } = useAuth();
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [bookingFilter, setBookingFilter] = useState("");
  const [timeFilter, setTimeFilter] = useState("");
  const [dateFilter, setDateFilter] = useState("");

  useEffect(() => {
    if (isCheckingAuth) return;

    let active = true;

    (async () => {
      try {
        setLoading(true);
        setError("");
        const response = await authFetch("/api/doctor/sessions");
        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || "Failed to load sessions");
        }

        if (active) {
          setSessions(Array.isArray(result.data) ? result.data : []);
        }
      } catch (err) {
        if (active) {
          setError(err.message || "Failed to load sessions");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    })();

    return () => {
      active = false;
    };
  }, [authFetch, isCheckingAuth]);

  const filteredSessions = sessions.filter((s) => {
    if (bookingFilter === "booked" && !s.is_booked) return false;
    if (bookingFilter === "available" && s.is_booked) return false;

    if (timeFilter === "ongoing" && !s.is_ongoing) return false;
    if (timeFilter === "upcoming" && !s.is_future) return false;
    if (timeFilter === "past" && !s.is_past) return false;

    if (dateFilter && String(s.start_time || "").slice(0, 10) !== dateFilter) {
      return false;
    }

    return true;
  });

  return (
    <div className="doctor-page">
      <PageHeader
        title="My Sessions"
        subtitle="All sessions scheduled for you by administration"
      />

      {error && <p className="error-message">⚠ {error}</p>}

      <section className="doctor-card">
        <div className="doctor-toolbar">
          <div className="doctor-field">
            <label className="doctor-label">Booking Status</label>
            <select
              className="doctor-select"
              value={bookingFilter}
              onChange={(e) => setBookingFilter(e.target.value)}
            >
              <option value="">All</option>
              <option value="booked">Booked</option>
              <option value="available">Available</option>
            </select>
          </div>
          <div className="doctor-field">
            <label className="doctor-label">Time Status</label>
            <select
              className="doctor-select"
              value={timeFilter}
              onChange={(e) => setTimeFilter(e.target.value)}
            >
              <option value="">All</option>
              <option value="ongoing">Ongoing</option>
              <option value="upcoming">Upcoming</option>
              <option value="past">Past</option>
            </select>
          </div>
          <div className="doctor-field">
            <label className="doctor-label">Date</label>
            <input
              className="doctor-input"
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
            />
          </div>
        </div>
      </section>

      <section className="doctor-card">
        {loading ? (
          <div className="doctor-note">Loading sessions...</div>
        ) : filteredSessions.length === 0 ? (
          <div className="doctor-note">
            {bookingFilter || timeFilter || dateFilter
              ? "No sessions match your filters."
              : "No sessions found."}
          </div>
        ) : (
          <div className="doctor-table-wrap">
            <table className="doctor-table">
              <thead>
                <tr>
                  <th>Start Time</th>
                  <th>End Time</th>
                  <th>Department</th>
                  <th>Clinic</th>
                  <th>Patient</th>
                  <th>Booking</th>
                  <th>Time Status</th>
                  <th>Payment</th>
                </tr>
              </thead>
              <tbody>
                {filteredSessions.map((s) => (
                  <tr
                    key={s.start_time}
                    className={s.is_ongoing ? "doctor-row--current" : ""}
                  >
                    <td>{formatDateTime(s.start_time)}</td>
                    <td>{formatDateTime(s.end_time)}</td>
                    <td>{s.department_name || "Not Assigned"}</td>
                    <td>
                      {s.room_num
                        ? `Room ${s.room_num}, Floor ${s.floor}`
                        : "Not Assigned"}
                    </td>
                    <td>{s.patient_name || "—"}</td>
                    <td>
                      {s.is_booked ? (
                        <span className="doctor-badge doctor-badge--blue">
                          Booked
                        </span>
                      ) : (
                        <span className="doctor-badge doctor-badge--green">
                          Available
                        </span>
                      )}
                    </td>
                    <td>
                      {s.is_ongoing ? (
                        <span className="doctor-badge doctor-badge--purple">
                          Ongoing Now
                        </span>
                      ) : s.is_future ? (
                        <span className="doctor-badge doctor-badge--amber">
                          Upcoming
                        </span>
                      ) : (
                        <span className="doctor-badge doctor-badge--slate">
                          Past
                        </span>
                      )}
                    </td>
                    <td>
                      {!s.is_booked ? (
                        "—"
                      ) : s.is_paid ? (
                        <span className="doctor-badge doctor-badge--green">
                          Paid
                        </span>
                      ) : (
                        <span className="doctor-badge doctor-badge--amber">
                          Unpaid
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
