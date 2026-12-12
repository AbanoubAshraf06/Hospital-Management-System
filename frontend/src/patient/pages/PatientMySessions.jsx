import { useState, useEffect, useCallback } from "react";
import { useAuth } from "../../context/AuthContext";
import PageHeader from "../../components/PageHeader";
import Modal from "../../components/Modal";
import {
  formatDateTime,
  formatMoney,
  renderRewardDiscountBadge,
  renderInsuranceBadge,
} from "../utils/formatters";

export default function PatientMySessions() {
  const { authFetch, isCheckingAuth } = useAuth();

  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [statusFilter, setStatusFilter] = useState("");

  const [modalMode, setModalMode] = useState(null);
  const [selectedSession, setSelectedSession] = useState(null);

  // Cancel state
  const [canceling, setCanceling] = useState(false);
  const [cancelError, setCancelError] = useState("");

  // Reschedule state
  const [rescheduleOptions, setRescheduleOptions] = useState([]);
  const [loadingReschedule, setLoadingReschedule] = useState(false);
  const [selectedNewSlot, setSelectedNewSlot] = useState("");
  const [rescheduling, setRescheduling] = useState(false);
  const [rescheduleError, setRescheduleError] = useState("");

  // Feedback state
  const [loadingFeedback, setLoadingFeedback] = useState(false);
  const [feedbackError, setFeedbackError] = useState("");
  const [hasExistingFeedback, setHasExistingFeedback] = useState(false);
  const [feedbackRate, setFeedbackRate] = useState("5");
  const [feedbackComment, setFeedbackComment] = useState("");
  const [initialFeedback, setInitialFeedback] = useState(null);
  const [savingFeedback, setSavingFeedback] = useState(false);
  const [deletingFeedback, setDeletingFeedback] = useState(false);

  // Prescription state
  const [loadingPrescription, setLoadingPrescription] = useState(false);
  const [prescriptionError, setPrescriptionError] = useState("");
  const [prescriptionData, setPrescriptionData] = useState(null);

  const fetchBookedSessions = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const response = await authFetch("/api/patient/sessions");
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message || "Failed to load booked sessions");
      }
      setSessions(Array.isArray(result.data) ? result.data : []);
    } catch (err) {
      setError(err.message || "Failed to load booked sessions");
    } finally {
      setLoading(false);
    }
  }, [authFetch]);

  useEffect(() => {
    if (isCheckingAuth) return;
    let active = true;
    authFetch("/api/patient/sessions")
      .then(async (res) => {
        const result = await res.json();
        if (!res.ok) {
          throw new Error(result.message || "Failed to load booked sessions");
        }
        if (active) {
          setSessions(Array.isArray(result.data) ? result.data : []);
          setError("");
        }
      })
      .catch((err) => {
        if (active) {
          setError(err.message || "Failed to load booked sessions");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [authFetch, isCheckingAuth]);

  const closeModal = () => {
    setModalMode(null);
    setSelectedSession(null);
    setCancelError("");
    setRescheduleOptions([]);
    setSelectedNewSlot("");
    setRescheduleError("");
    setFeedbackError("");
    setHasExistingFeedback(false);
    setFeedbackRate("5");
    setFeedbackComment("");
    setInitialFeedback(null);
    setPrescriptionError("");
    setPrescriptionData(null);
  };

  // 1. Cancel Booking
  const openCancelModal = (session) => {
    setSelectedSession(session);
    setCancelError("");
    setModalMode("cancel");
  };

  const handleConfirmCancel = async () => {
    if (!selectedSession || canceling) return;
    setCancelError("");
    setSuccessMessage("");

    try {
      setCanceling(true);
      const url = `/api/patient/sessions/${selectedSession.doctor_id}/${encodeURIComponent(selectedSession.start_time)}`;
      const response = await authFetch(url, {
        method: "DELETE",
        credentials: "include",
      });

      const result = await response.json();
      if (!response.ok) {
        if (response.status === 404 || response.status === 409) {
          await fetchBookedSessions();
        }
        throw new Error(result.message || "Failed to cancel session booking");
      }

      setSuccessMessage(
        result.message || "Session booking canceled successfully"
      );
      closeModal();
      await fetchBookedSessions();
    } catch (err) {
      setCancelError(err.message || "Failed to cancel session booking");
    } finally {
      setCanceling(false);
    }
  };

  // 2. Reschedule Booking (2-step: Cancel current -> Book new slot for same doctor)
  const openRescheduleModal = async (session) => {
    setSelectedSession(session);
    setRescheduleOptions([]);
    setSelectedNewSlot("");
    setRescheduleError("");
    setModalMode("reschedule");
    setLoadingReschedule(true);

    try {
      const response = await authFetch("/api/patient/sessions/available");
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message || "Failed to load available sessions");
      }

      const list = Array.isArray(result.data) ? result.data : [];
      const sameDoctorSlots = list.filter(
        (s) =>
          s.doctor_id === session.doctor_id &&
          s.start_time !== session.start_time
      );
      setRescheduleOptions(sameDoctorSlots);
      if (sameDoctorSlots.length > 0) {
        setSelectedNewSlot(sameDoctorSlots[0].start_time);
      }
    } catch (err) {
      setRescheduleError(err.message || "Failed to load available sessions");
    } finally {
      setLoadingReschedule(false);
    }
  };

  const handleConfirmReschedule = async () => {
    if (!selectedSession || !selectedNewSlot || rescheduling) return;
    setRescheduleError("");
    setSuccessMessage("");

    try {
      setRescheduling(true);

      // Step 1: Cancel current booking
      const cancelUrl = `/api/patient/sessions/${selectedSession.doctor_id}/${encodeURIComponent(selectedSession.start_time)}`;
      const cancelRes = await authFetch(cancelUrl, {
        method: "DELETE",
        credentials: "include",
      });
      const cancelResult = await cancelRes.json();
      if (!cancelRes.ok) {
        await fetchBookedSessions();
        throw new Error(
          cancelResult.message ||
            "Could not cancel the current session to reschedule"
        );
      }

      // Step 2: Book the selected new session for the same doctor
      const bookUrl = `/api/patient/sessions/${selectedSession.doctor_id}/${encodeURIComponent(selectedNewSlot)}/book`;
      const bookRes = await authFetch(bookUrl, {
        method: "POST",
        credentials: "include",
      });
      const bookResult = await bookRes.json();
      if (!bookRes.ok) {
        await fetchBookedSessions();
        throw new Error(
          `Your previous session was canceled, but booking the new appointment failed: ${bookResult.message || "Please book another session from Doctor Sessions."}`
        );
      }

      setSuccessMessage("Session rescheduled successfully");
      closeModal();
      await fetchBookedSessions();
    } catch (err) {
      setRescheduleError(err.message || "Failed to reschedule session");
    } finally {
      setRescheduling(false);
    }
  };

  // 3. Feedback (View / Add / Update / Delete)
  const openFeedbackModal = async (session) => {
    setSelectedSession(session);
    setFeedbackError("");
    setHasExistingFeedback(false);
    setFeedbackRate("5");
    setFeedbackComment("");
    setInitialFeedback(null);
    setModalMode("feedback");
    setLoadingFeedback(true);

    try {
      const url = `/api/patient/sessions/${session.doctor_id}/${encodeURIComponent(session.start_time)}/feedback`;
      const response = await authFetch(url);
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message || "Failed to load session feedback");
      }

      const data = result.data;
      if (data && data.rate !== null && data.rate !== undefined) {
        setHasExistingFeedback(true);
        setFeedbackRate(String(data.rate));
        setFeedbackComment(data.comment ?? "");
        setInitialFeedback({
          rate: String(data.rate),
          comment: data.comment ?? "",
        });
      }
    } catch (err) {
      setFeedbackError(err.message || "Failed to load session feedback");
    } finally {
      setLoadingFeedback(false);
    }
  };

  const handleSaveFeedback = async (event) => {
    event.preventDefault();
    if (!selectedSession || savingFeedback) return;

    setFeedbackError("");
    setSuccessMessage("");

    const numRate = Number(feedbackRate);
    if (!Number.isInteger(numRate) || numRate < 1 || numRate > 5) {
      setFeedbackError("Rating must be an integer between 1 and 5");
      return;
    }

    const trimmedComment = feedbackComment.trim();
    if (trimmedComment.length > 1000) {
      setFeedbackError("Comment must not exceed 1000 characters");
      return;
    }

    try {
      setSavingFeedback(true);
      const url = `/api/patient/sessions/${selectedSession.doctor_id}/${encodeURIComponent(selectedSession.start_time)}/feedback`;

      if (!hasExistingFeedback) {
        const response = await authFetch(url, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({
            rate: numRate,
            comment: trimmedComment ? trimmedComment : null,
          }),
        });
        const result = await response.json();
        if (!response.ok) {
          throw new Error(result.message || "Failed to submit feedback");
        }
        setSuccessMessage(
          result.message || "Session feedback added successfully"
        );
      } else {
        const payload = {};
        if (String(numRate) !== initialFeedback?.rate) {
          payload.rate = numRate;
        }
        if (trimmedComment !== (initialFeedback?.comment ?? "").trim()) {
          payload.comment = trimmedComment ? trimmedComment : null;
        }
        if (Object.keys(payload).length === 0) {
          setFeedbackError("No changes made to feedback");
          setSavingFeedback(false);
          return;
        }

        const response = await authFetch(url, {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify(payload),
        });
        const result = await response.json();
        if (!response.ok) {
          throw new Error(result.message || "Failed to update feedback");
        }
        setSuccessMessage(
          result.message || "Session feedback updated successfully"
        );
      }

      closeModal();
      await fetchBookedSessions();
    } catch (err) {
      setFeedbackError(err.message || "Failed to save feedback");
    } finally {
      setSavingFeedback(false);
    }
  };

  const handleDeleteFeedback = async () => {
    if (!selectedSession || deletingFeedback) return;
    setFeedbackError("");
    setSuccessMessage("");

    try {
      setDeletingFeedback(true);
      const url = `/api/patient/sessions/${selectedSession.doctor_id}/${encodeURIComponent(selectedSession.start_time)}/feedback`;
      const response = await authFetch(url, {
        method: "DELETE",
        credentials: "include",
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message || "Failed to delete feedback");
      }

      setSuccessMessage(
        result.message || "Session feedback deleted successfully"
      );
      closeModal();
      await fetchBookedSessions();
    } catch (err) {
      setFeedbackError(err.message || "Failed to delete feedback");
    } finally {
      setDeletingFeedback(false);
    }
  };

  // 4. View Prescription
  const openPrescriptionModal = async (session) => {
    setSelectedSession(session);
    setPrescriptionData(null);
    setPrescriptionError("");
    setModalMode("prescription");
    setLoadingPrescription(true);

    try {
      const url = `/api/patient/sessions/${session.doctor_id}/${encodeURIComponent(session.start_time)}/prescription`;
      const response = await authFetch(url);
      const result = await response.json();
      if (!response.ok) {
        throw new Error(
          result.message || "Failed to retrieve session prescription"
        );
      }
      setPrescriptionData(result.data || null);
    } catch (err) {
      setPrescriptionError(
        err.message || "Failed to retrieve session prescription"
      );
    } finally {
      setLoadingPrescription(false);
    }
  };

  const filteredSessions = sessions.filter((session) => {
    if (statusFilter === "upcoming" && !session.is_future) return false;
    if (statusFilter === "past" && session.is_future) return false;
    if (statusFilter === "paid" && !session.is_paid) return false;
    if (statusFilter === "unpaid" && session.is_paid) return false;
    return true;
  });

  return (
    <div className="patient-page">
      <PageHeader
        title="My Sessions"
        subtitle="Manage your booked sessions, reschedule, submit feedback, and view prescriptions"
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
              onClick={fetchBookedSessions}
            >
              Retry
            </button>
          </div>
        )}

        <div className="patient-toolbar">
          <div className="patient-field">
            <label className="patient-label">Filter Sessions</label>
            <select
              className="patient-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="">All Sessions</option>
              <option value="upcoming">Upcoming</option>
              <option value="past">Past</option>
              <option value="unpaid">Unpaid</option>
              <option value="paid">Paid</option>
            </select>
          </div>
        </div>
      </section>

      {loading ? (
        <section className="patient-card">
          <div className="patient-note">Loading your sessions...</div>
        </section>
      ) : filteredSessions.length === 0 ? (
        <section className="patient-card">
          <div className="patient-note">
            {statusFilter
              ? "No sessions match your filter."
              : "You have no booked sessions yet."}
          </div>
        </section>
      ) : (
        <div className="patient-grid-2">
          {filteredSessions.map((session) => {
            const canCancelOrReschedule =
              session.is_future === true &&
              session.is_paid === false &&
              session.prescription_id === null;
            const hasEnded =
              session.is_future === false &&
              new Date(session.end_time) <= new Date();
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
                  <div className="patient-actions">
                    {session.is_future ? (
                      <span className="patient-badge patient-badge--blue">
                        Upcoming
                      </span>
                    ) : (
                      <span className="patient-badge patient-badge--slate">
                        Completed
                      </span>
                    )}
                    {session.is_paid ? (
                      <span className="patient-badge patient-badge--green">
                        Paid
                      </span>
                    ) : (
                      <span className="patient-badge patient-badge--amber">
                        Unpaid
                      </span>
                    )}
                  </div>
                </div>

                <div className="patient-session-meta">
                  <div>
                    <strong>Department:</strong>{" "}
                    {session.department_name || "—"}
                  </div>
                  <div>
                    <strong>Start:</strong> {formatDateTime(session.start_time)}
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

                {!session.is_paid && (
                  <div className="patient-receipt">
                    <div className="patient-receipt-row">
                      <span>Base Price</span>
                      <strong>
                        {priceStr !== null ? `${priceStr} EGP` : "—"}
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
                      <span>
                        {renderInsuranceBadge(session.insurance_percent)}
                      </span>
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
                      <span>Estimated Final Price</span>
                      <span className="patient-session-price">
                        {finalPriceStr !== null ? `${finalPriceStr} EGP` : "—"}
                      </span>
                    </div>
                  </div>
                )}

                {session.rate !== null && (
                  <div className="patient-note">
                    <strong>Your Rating:</strong> {session.rate}/5
                    {session.comment ? ` — "${session.comment}"` : ""}
                  </div>
                )}

                <div className="patient-actions">
                  {canCancelOrReschedule && (
                    <>
                      <button
                        type="button"
                        className="patient-btn patient-btn--primary patient-btn--sm"
                        onClick={() => openRescheduleModal(session)}
                      >
                        Reschedule
                      </button>
                      <button
                        type="button"
                        className="patient-btn patient-btn--danger patient-btn--sm"
                        onClick={() => openCancelModal(session)}
                      >
                        Cancel
                      </button>
                    </>
                  )}

                  {hasEnded && (
                    <button
                      type="button"
                      className="patient-btn patient-btn--secondary patient-btn--sm"
                      onClick={() => openFeedbackModal(session)}
                    >
                      {session.rate !== null
                        ? "View / Edit Feedback"
                        : "Add Feedback"}
                    </button>
                  )}

                  {session.prescription_id !== null && (
                    <button
                      type="button"
                      className="patient-btn patient-btn--secondary patient-btn--sm"
                      onClick={() => openPrescriptionModal(session)}
                    >
                      View Prescription
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Cancel Modal */}
      <Modal
        open={modalMode === "cancel"}
        title="Cancel Session Booking"
        onClose={closeModal}
      >
        <div className="patient-form-stack">
          {cancelError && <p className="error-message">⚠ {cancelError}</p>}

          <div className="patient-receipt">
            <div className="patient-receipt-row">
              <span>Doctor</span>
              <strong>Dr. {selectedSession?.doctor_name}</strong>
            </div>
            <div className="patient-receipt-row">
              <span>Start Time</span>
              <strong>{formatDateTime(selectedSession?.start_time)}</strong>
            </div>
            <div className="patient-receipt-row">
              <span>End Time</span>
              <strong>{formatDateTime(selectedSession?.end_time)}</strong>
            </div>
          </div>

          <div className="patient-note">
            Are you sure you want to cancel this session booking?
          </div>

          <div className="patient-actions">
            <button
              type="button"
              className="patient-btn patient-btn--danger"
              onClick={handleConfirmCancel}
              disabled={canceling}
            >
              {canceling ? "Canceling..." : "Confirm Cancel"}
            </button>
            <button
              type="button"
              className="patient-btn patient-btn--secondary"
              onClick={closeModal}
              disabled={canceling}
            >
              Close
            </button>
          </div>
        </div>
      </Modal>

      {/* Reschedule Modal */}
      <Modal
        open={modalMode === "reschedule"}
        title="Reschedule Session"
        onClose={closeModal}
      >
        <div className="patient-form-stack">
          {rescheduleError && (
            <p className="error-message">⚠ {rescheduleError}</p>
          )}

          <div className="patient-receipt">
            <div className="patient-receipt-row">
              <span>Doctor</span>
              <strong>Dr. {selectedSession?.doctor_name}</strong>
            </div>
            <div className="patient-receipt-row">
              <span>Current Time</span>
              <strong>{formatDateTime(selectedSession?.start_time)}</strong>
            </div>
          </div>

          {loadingReschedule ? (
            <div className="patient-note">
              Looking for other available sessions with Dr.{" "}
              {selectedSession?.doctor_name}...
            </div>
          ) : rescheduleOptions.length === 0 ? (
            <div className="patient-note">
              No other available sessions found for Dr.{" "}
              {selectedSession?.doctor_name}. Your current booking has not been
              modified.
            </div>
          ) : (
            <div className="patient-field">
              <label className="patient-label">Select New Session Time</label>
              <select
                className="patient-select"
                value={selectedNewSlot}
                onChange={(e) => {
                  setRescheduleError("");
                  setSelectedNewSlot(e.target.value);
                }}
                disabled={rescheduling}
              >
                {rescheduleOptions.map((opt) => (
                  <option key={opt.start_time} value={opt.start_time}>
                    {formatDateTime(opt.start_time)} —{" "}
                    {String(opt.end_time).slice(11, 16)}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="patient-actions">
            <button
              type="button"
              className="patient-btn patient-btn--primary"
              onClick={handleConfirmReschedule}
              disabled={
                rescheduling ||
                loadingReschedule ||
                rescheduleOptions.length === 0 ||
                !selectedNewSlot
              }
            >
              {rescheduling ? "Rescheduling..." : "Confirm Reschedule"}
            </button>
            <button
              type="button"
              className="patient-btn patient-btn--secondary"
              onClick={closeModal}
              disabled={rescheduling}
            >
              Cancel
            </button>
          </div>
        </div>
      </Modal>

      {/* Feedback Modal */}
      <Modal
        open={modalMode === "feedback"}
        title={`Session Feedback — Dr. ${selectedSession?.doctor_name || ""}`}
        onClose={closeModal}
      >
        <form className="patient-form-stack" onSubmit={handleSaveFeedback}>
          {feedbackError && (
            <p className="error-message">⚠ {feedbackError}</p>
          )}

          {loadingFeedback ? (
            <div className="patient-note">Loading feedback...</div>
          ) : (
            <>
              <div className="patient-field">
                <label className="patient-label">Rating (1 to 5)</label>
                <select
                  className="patient-select"
                  value={feedbackRate}
                  onChange={(e) => {
                    setFeedbackError("");
                    setFeedbackRate(e.target.value);
                  }}
                  disabled={savingFeedback || deletingFeedback}
                >
                  {[5, 4, 3, 2, 1].map((r) => (
                    <option key={r} value={String(r)}>
                      {r} / 5
                    </option>
                  ))}
                </select>
              </div>

              <div className="patient-field">
                <label className="patient-label">Comment (Optional)</label>
                <textarea
                  className="patient-textarea"
                  maxLength={1000}
                  placeholder="Share your experience..."
                  value={feedbackComment}
                  onChange={(e) => {
                    setFeedbackError("");
                    setFeedbackComment(e.target.value);
                  }}
                  disabled={savingFeedback || deletingFeedback}
                />
              </div>

              <div className="patient-actions">
                <button
                  type="submit"
                  className="patient-btn patient-btn--primary"
                  disabled={savingFeedback || deletingFeedback}
                >
                  {savingFeedback
                    ? "Saving..."
                    : hasExistingFeedback
                      ? "Update Feedback"
                      : "Submit Feedback"}
                </button>
                {hasExistingFeedback && (
                  <button
                    type="button"
                    className="patient-btn patient-btn--danger"
                    onClick={handleDeleteFeedback}
                    disabled={savingFeedback || deletingFeedback}
                  >
                    {deletingFeedback ? "Deleting..." : "Delete Feedback"}
                  </button>
                )}
                <button
                  type="button"
                  className="patient-btn patient-btn--secondary"
                  onClick={closeModal}
                  disabled={savingFeedback || deletingFeedback}
                >
                  Close
                </button>
              </div>
            </>
          )}
        </form>
      </Modal>

      {/* Prescription Modal */}
      <Modal
        open={modalMode === "prescription"}
        title="Session Prescription"
        onClose={closeModal}
      >
        <div className="patient-form-stack">
          {prescriptionError && (
            <p className="error-message">⚠ {prescriptionError}</p>
          )}

          {loadingPrescription ? (
            <div className="patient-note">Loading prescription...</div>
          ) : (
            prescriptionData && (
              <>
                <div className="patient-receipt">
                  <div className="patient-receipt-row">
                    <span>Doctor</span>
                    <strong>Dr. {prescriptionData.doctor_name}</strong>
                  </div>
                  {prescriptionData.doctor_qualification && (
                    <div className="patient-receipt-row">
                      <span>Qualification</span>
                      <strong>{prescriptionData.doctor_qualification}</strong>
                    </div>
                  )}
                  <div className="patient-receipt-row">
                    <span>Department</span>
                    <strong>{prescriptionData.department_name || "—"}</strong>
                  </div>
                  <div className="patient-receipt-row">
                    <span>Session Time</span>
                    <strong>
                      {formatDateTime(prescriptionData.start_time)}
                    </strong>
                  </div>
                </div>

                <div className="patient-receipt">
                  <div className="patient-field">
                    <span className="patient-label">Diagnosis</span>
                    <strong>{prescriptionData.diagnosis}</strong>
                  </div>
                  <div className="patient-field">
                    <span className="patient-label">Doctor Notes</span>
                    <span>{prescriptionData.doctor_notes || "None"}</span>
                  </div>
                </div>

                <div className="patient-field">
                  <span className="patient-label">Prescribed Medicines</span>
                  {!prescriptionData.medicines ||
                  prescriptionData.medicines.length === 0 ? (
                    <div className="patient-note">
                      No medicines prescribed.
                    </div>
                  ) : (
                    <div className="patient-table-wrap">
                      <table className="patient-table">
                        <thead>
                          <tr>
                            <th>Medicine</th>
                            <th>Category</th>
                            <th>Price</th>
                            <th>Availability</th>
                          </tr>
                        </thead>
                        <tbody>
                          {prescriptionData.medicines.map((med) => (
                            <tr key={med.medicine_id}>
                              <td>{med.name}</td>
                              <td>{med.category}</td>
                              <td>{formatMoney(med.price)} EGP</td>
                              <td>
                                {med.is_available ? (
                                  <span className="patient-badge patient-badge--green">
                                    Available
                                  </span>
                                ) : (
                                  <span className="patient-badge patient-badge--red">
                                    Unavailable
                                  </span>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </>
            )
          )}

          <div className="patient-actions">
            <button
              type="button"
              className="patient-btn patient-btn--secondary"
              onClick={closeModal}
            >
              Close
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
