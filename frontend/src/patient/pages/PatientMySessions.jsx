import { useState } from "react";
import PageHeader from "../../components/PageHeader";
import Modal from "../../components/Modal";

/* 4. My Sessions */
export default function PatientMySessions() {
  const [modalMode, setModalMode] = useState(null);

  return (
    <div className="patient-page">
      <PageHeader
        prefix="patient"
        title="My Sessions"
        subtitle="View all your booked sessions, reschedule or cancel upcoming visits, and review prescriptions & feedback"
      />

      <section className="patient-card">
        <div className="patient-table-wrap">
          <table className="patient-table">
            <thead>
              <tr>
                <th>Doctor</th>
                <th>Clinic &amp; Location</th>
                <th>Date &amp; Time</th>
                <th>Source</th>
                <th>Price</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Dr. Ahmed Hassan</td>
                <td>Heart Care Clinic 1 (Floor 2)</td>
                <td>2026-12-10 10:00 AM</td>
                <td><span className="patient-badge patient-badge--blue">Dr. Session</span></td>
                <td>350 EGP</td>
                <td><span className="patient-badge patient-badge--amber">Upcoming</span></td>
                <td>
                  <div className="patient-actions">
                    <button
                      type="button"
                      className="patient-btn patient-btn--secondary patient-btn--sm"
                      onClick={() => setModalMode("reschedule")}
                    >
                      Reschedule
                    </button>
                    <button type="button" className="patient-btn patient-btn--danger patient-btn--sm">
                      Cancel
                    </button>
                  </div>
                </td>
              </tr>
              <tr>
                <td>Dr. Mona Youssef</td>
                <td>Skin Clinic 2 (Floor 1)</td>
                <td>2026-12-01 12:00 PM</td>
                <td><span className="patient-badge patient-badge--slate">Health Package</span></td>
                <td>Package</td>
                <td><span className="patient-badge patient-badge--green">Completed</span></td>
                <td>
                  <div className="patient-actions">
                    <button
                      type="button"
                      className="patient-btn patient-btn--secondary patient-btn--sm"
                      onClick={() => setModalMode("prescription")}
                    >
                      Prescription
                    </button>
                    <button
                      type="button"
                      className="patient-btn patient-btn--primary patient-btn--sm"
                      onClick={() => setModalMode("feedback")}
                    >
                      Feedback
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <Modal prefix="patient" open={modalMode === "reschedule"} title="Reschedule Session" onClose={() => setModalMode(null)}>
        <form className="patient-form-stack" onSubmit={(e) => e.preventDefault()}>
          <div className="patient-field">
            <label className="patient-label">Select New Available Time Slot</label>
            <select className="patient-select">
              <option>2026-12-12 11:00 AM — Dr. Ahmed Hassan</option>
              <option>2026-12-14 03:00 PM — Dr. Ahmed Hassan</option>
            </select>
          </div>
          <div className="patient-actions">
            <button type="submit" className="patient-btn patient-btn--primary">Confirm Reschedule</button>
            <button type="button" className="patient-btn patient-btn--secondary" onClick={() => setModalMode(null)}>Close</button>
          </div>
        </form>
      </Modal>

      <Modal prefix="patient" open={modalMode === "prescription"} title="Session Prescription" onClose={() => setModalMode(null)}>
        <div className="patient-form-stack">
          <div className="patient-note">
            <strong>Doctor:</strong> Dr. Mona Youssef
            <br />
            <strong>Medications:</strong> Hydrocortisone Cream 1% (Twice daily for 7 days)
            <br />
            <strong>Notes:</strong> Avoid direct sun exposure.
          </div>
        </div>
      </Modal>

      <Modal prefix="patient" open={modalMode === "feedback"} title="Session Feedback" onClose={() => setModalMode(null)}>
        <form className="patient-form-stack" onSubmit={(e) => e.preventDefault()}>
          <div className="patient-field">
            <label className="patient-label">Rating (1 to 5)</label>
            <select className="patient-select" defaultValue="5">
              <option value="5">5 - Excellent</option>
              <option value="4">4 - Very Good</option>
              <option value="3">3 - Good</option>
              <option value="2">2 - Fair</option>
              <option value="1">1 - Poor</option>
            </select>
          </div>
          <div className="patient-field">
            <label className="patient-label">Comment</label>
            <textarea className="patient-textarea" placeholder="Share your experience with the doctor" />
          </div>
          <div className="patient-actions">
            <button type="submit" className="patient-btn patient-btn--primary">Save Feedback</button>
            <button type="button" className="patient-btn patient-btn--danger">Delete Feedback</button>
            <button type="button" className="patient-btn patient-btn--secondary" onClick={() => setModalMode(null)}>Close</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}