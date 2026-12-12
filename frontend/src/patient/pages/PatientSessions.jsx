import { useState, useEffect, useCallback } from "react";
import { useAuth } from "../../context/AuthContext";
import PageHeader from "../../components/PageHeader";
import Modal from "../../components/Modal";
import {
  formatDateTime,
  formatMoney,
  formatDiscountType,
  renderRewardDiscountBadge,
  renderInsuranceBadge,
} from "../utils/formatters";

export default function PatientSessions() {
  const { authFetch, isCheckingAuth } = useAuth();

  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [doctorSearch, setDoctorSearch] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("");
  const [dateFilter, setDateFilter] = useState("");

  const [selectedSession, setSelectedSession] = useState(null);
  const [booking, setBooking] = useState(false);
  const [bookError, setBookError] = useState("");

  const fetchAvailableSessions = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const response = await authFetch("/api/patient/sessions/available");
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message || "Failed to load available sessions");
      }
      setSessions(Array.isArray(result.data) ? result.data : []);
    } catch (err) {
      setError(err.message || "Failed to load available sessions");
    } finally {
      setLoading(false);
    }
  }, [authFetch]);

  useEffect(() => {
    if (isCheckingAuth) return;
    let active = true;
    authFetch("/api/patient/sessions/available")
      .then(async (res) => {
        const result = await res.json();
        if (!res.ok) {
          throw new Error(result.message || "Failed to load available sessions");
        }
        if (active) {
          setSessions(Array.isArray(result.data) ? result.data : []);
          setError("");
        }
      })
      .catch((err) => {
        if (active) {
          setError(err.message || "Failed to load available sessions");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [authFetch, isCheckingAuth]);

  const departments = [
    ...new Set(sessions.map((s) => s.department_name).filter(Boolean)),
  ].sort();

  const filteredSessions = sessions.filter((session) => {
    const query = doctorSearch.trim().toLowerCase();
    if (query) {
      const docName = (session.doctor_name || "").toLowerCase();
      const qual = (session.doctor_qualification || "").toLowerCase();
      if (!docName.includes(query) && !qual.includes(query)) {
        return false;
      }
    }

    if (departmentFilter && session.department_name !== departmentFilter) {
      return false;
    }

    if (dateFilter) {
      const sessionDate = String(session.start_time || "").slice(0, 10);
      if (sessionDate !== dateFilter) return false;
    }

    return true;
  });

  const handleBookSession = async () => {
    if (!selectedSession || booking) return;
    setBookError("");
    setSuccessMessage("");

    try {
      setBooking(true);
      const url = `/api/patient/sessions/${selectedSession.doctor_id}/${encodeURIComponent(selectedSession.start_time)}/book`;
      const response = await authFetch(url, {
        method: "POST",
        credentials: "include",
      });

      const result = await response.json();
      if (!response.ok) {
        if (response.status === 409 || response.status === 404) {
          await fetchAvailableSessions();
        }
        throw new Error(result.message || "Failed to book session");
      }

      setSuccessMessage(result.message || "Session booked successfully");
      setSelectedSession(null);
      await fetchAvailableSessions();
    } catch (err) {
      setBookError(err.message || "Failed to book session");
    } finally {
      setBooking(false);
    }
  };

  return (
    <div className="patient-page">
      <PageHeader
        title="Doctor Sessions"
        subtitle="Browse available doctor appointments and book a session"
      />

      {successMessage && (
        <div className="success-message">{successMessage}</div>
      )}

      <section className="patient-card">
        {error && (
          <div style={{ marginBottom: 12 }}>
            <p className="error-message">⚠ {error}</p>
            <button
              type="button"
              className="patient-btn patient-btn--secondary patient-btn--sm"
              onClick={fetchAvailableSessions}
            >
              Retry
            </button>
          </div>
        )}

        <div className="patient-toolbar">
          <div className="patient-field">
            <label className="patient-label">Search Doctor</label>
            <input
              className="patient-input"
              type="text"
              placeholder="Search by doctor name or qualification"
              value={doctorSearch}
              onChange={(e) => setDoctorSearch(e.target.value)}
            />
          </div>

          <div className="patient-field">
            <label className="patient-label">Department</label>
            <select
              className="patient-select"
              value={departmentFilter}
              onChange={(e) => setDepartmentFilter(e.target.value)}
            >
              <option value="">All Departments</option>
              {departments.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>
          </div>

          <div className="patient-field">
            <label className="patient-label">Date</label>
            <input
              className="patient-input"
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
            />
          </div>
        </div>
      </section>

      {loading ? (
        <section className="patient-card">
          <div className="patient-note">Loading available sessions...</div>
        </section>
      ) : filteredSessions.length === 0 ? (
        <section className="patient-card">
          <div className="patient-note">
            {doctorSearch.trim() || departmentFilter || dateFilter
              ? "No available sessions match your filters."
              : "No available sessions at the moment."}
          </div>
        </section>
      ) : (
        <div className="patient-grid-2">
          {filteredSessions.map((session) => {
            const priceStr = formatMoney(session.price);
            const finalPriceStr = formatMoney(session.final_price);
            const discountAmtStr = formatMoney(session.discount_amount);

            return (
              <div
                className="patient-session-box"
                key={`${session.doctor_id}-${session.start_time}`}
              >
                <div className="patient-session-box-top">
                  <div>
                    <h3 className="patient-session-doctor">
                      Dr. {session.doctor_name}
                    </h3>
                    <div className="patient-card-desc">
                      {session.doctor_qualification || "Specialist"} •{" "}
                      {session.doctor_gender === "F" ? "Female" : "Male"}
                    </div>
                  </div>
                  {session.department_name && (
                    <span className="patient-badge patient-badge--blue">
                      {session.department_name}
                    </span>
                  )}
                </div>

                <div className="patient-session-meta">
                  <div>
                    <strong>Start:</strong>{" "}
                    {formatDateTime(session.start_time)}
                  </div>
                  <div>
                    <strong>End:</strong> {formatDateTime(session.end_time)}
                  </div>
                  <div>
                    <strong>Clinic:</strong>{" "}
                    {session.room_num !== null && session.floor !== null
                      ? `Room ${session.room_num}, Floor ${session.floor}`
                      : "Not assigned"}
                  </div>
                </div>

                <div className="patient-receipt">
                  <div className="patient-receipt-row">
                    <span>Base Price</span>
                    <strong>
                      {priceStr !== null ? `${priceStr} EGP` : "Unavailable"}
                    </strong>
                  </div>
                  <div className="patient-receipt-row">
                    <span>Reward Discount</span>
                    <span>
                      {renderRewardDiscountBadge(
                        session.reward_discount_percent,
                        session.discount_type
                      )}
                    </span>
                  </div>
                  <div className="patient-receipt-row">
                    <span>Insurance Coverage</span>
                    <span>{renderInsuranceBadge(session.insurance_percent)}</span>
                  </div>
                  {session.discount_percent !== null &&
                    session.discount_percent > 0 &&
                    discountAmtStr !== null && (
                      <div className="patient-receipt-row">
                        <span>
                          Combined Discount ({session.discount_percent}%)
                        </span>
                        <span className="patient-receipt-discount">
                          -{discountAmtStr} EGP
                        </span>
                      </div>
                    )}
                  <hr className="patient-receipt-divider" />
                  <div className="patient-receipt-total">
                    <span>Final Price</span>
                    <span className="patient-session-price">
                      {finalPriceStr !== null ? `${finalPriceStr} EGP` : "—"}
                    </span>
                  </div>
                </div>

                <div className="patient-actions">
                  <button
                    type="button"
                    className="patient-btn patient-btn--primary"
                    onClick={() => {
                      setBookError("");
                      setSelectedSession(session);
                    }}
                  >
                    Book Session
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal
        open={Boolean(selectedSession)}
        title="Confirm Session Booking"
        onClose={() => {
          if (!booking) {
            setSelectedSession(null);
            setBookError("");
          }
        }}
      >
        <div className="patient-form-stack">
          {bookError && <p className="error-message">⚠ {bookError}</p>}

          <div className="patient-receipt">
            <div className="patient-receipt-row">
              <span>Doctor</span>
              <strong>Dr. {selectedSession?.doctor_name}</strong>
            </div>
            <div className="patient-receipt-row">
              <span>Department</span>
              <strong>{selectedSession?.department_name || "—"}</strong>
            </div>
            <div className="patient-receipt-row">
              <span>Start Time</span>
              <strong>{formatDateTime(selectedSession?.start_time)}</strong>
            </div>
            <div className="patient-receipt-row">
              <span>End Time</span>
              <strong>{formatDateTime(selectedSession?.end_time)}</strong>
            </div>
            <hr className="patient-receipt-divider" />
            <div className="patient-receipt-row">
              <span>Base Price</span>
              <strong>
                {formatMoney(selectedSession?.price) !== null
                  ? `${formatMoney(selectedSession?.price)} EGP`
                  : "—"}
              </strong>
            </div>
            <div className="patient-receipt-row">
              <span>
                Reward Discount
                {formatDiscountType(selectedSession?.discount_type)
                  ? ` (${formatDiscountType(selectedSession?.discount_type)})`
                  : ""}
              </span>
              <span className="patient-receipt-discount">
                {selectedSession?.reward_discount_percent ?? 0}%
              </span>
            </div>
            <div className="patient-receipt-row">
              <span>Insurance Coverage</span>
              <strong>{selectedSession?.insurance_percent ?? 0}%</strong>
            </div>
            <div className="patient-receipt-total">
              <span>Estimated Final Price</span>
              <span>
                {formatMoney(selectedSession?.final_price) !== null
                  ? `${formatMoney(selectedSession?.final_price)} EGP`
                  : "—"}
              </span>
            </div>
          </div>

          <div className="patient-note">
            Payment will be collected later by the hospital administration.
          </div>

          <div className="patient-actions">
            <button
              type="button"
              className="patient-btn patient-btn--primary"
              onClick={handleBookSession}
              disabled={booking}
            >
              {booking ? "Booking..." : "Confirm Booking"}
            </button>
            <button
              type="button"
              className="patient-btn patient-btn--secondary"
              onClick={() => {
                setSelectedSession(null);
                setBookError("");
              }}
              disabled={booking}
            >
              Cancel
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
