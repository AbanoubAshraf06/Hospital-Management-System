import { useState } from "react";
import PageHeader from "../../components/PageHeader";
import Modal from "../../components/Modal";

/* 3. Booked Patients (Sorted by Date & Time, Current Highlighted) */
export default function DoctorBookedPatients() {
  const [modalMode, setModalMode] = useState(null);

  return (
    <div className="doctor-page">
      <PageHeader
        prefix="doctor"
        title="Booked Patients"
      />

      <section className="doctor-card">
        <div className="doctor-table-wrap">
          <table className="doctor-table">
            <thead>
              <tr>
                <th>Date &amp; Time</th>
                <th>Patient Name</th>
                <th>Booking Type</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr className="doctor-row--current">
                <td>
                  <strong>2026-12-08 09:30 PM</strong>
                  <div><span className="doctor-badge doctor-badge--blue">Current Session</span></div>
                </td>
                <td>Ahmed Mohamed</td>
                <td>Dr. Session</td>
                <td><span className="doctor-badge doctor-badge--amber">In Progress</span></td>
                <td>
                  <div className="doctor-actions">
                    <button type="button" className="doctor-btn doctor-btn--secondary doctor-btn--sm" onClick={() => setModalMode("patient")}>
                      Medical Info
                    </button>
                    <button type="button" className="doctor-btn doctor-btn--primary doctor-btn--sm" onClick={() => setModalMode("prescription")}>
                      Prescription
                    </button>
                    <button type="button" className="doctor-btn doctor-btn--danger doctor-btn--sm" onClick={() => setModalMode("icu")}>
                      Admit to ICU
                    </button>
                  </div>
                </td>
              </tr>
              <tr>
                <td>2026-12-07 02:00 PM</td>
                <td>Sara Mahmoud</td>
                <td>Health Package</td>
                <td><span className="doctor-badge doctor-badge--green">Completed</span></td>
                <td>
                  <div className="doctor-actions">
                    <button type="button" className="doctor-btn doctor-btn--secondary doctor-btn--sm" onClick={() => setModalMode("patient")}>
                      Medical Info
                    </button>
                    <button type="button" className="doctor-btn doctor-btn--secondary doctor-btn--sm" onClick={() => setModalMode("prescription")}>
                      Prescription
                    </button>
                    <button type="button" className="doctor-btn doctor-btn--secondary doctor-btn--sm" onClick={() => setModalMode("feedback")}>
                      View Feedback
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <Modal  prefix="doctor" open={modalMode === "patient"} title="Patient Medical Information" onClose={() => setModalMode(null)}>
        <div className="doctor-form-stack">
          <div className="doctor-note">
            <strong>Patient:</strong> Ahmed Mohamed (Male, 34 yrs)
            <br />
            <strong>Blood Type:</strong> O+
            <br />
            <strong>Allergies:</strong> Penicillin
            <br />
            <strong>Chronic Conditions:</strong> Mild Hypertension
          </div>
          <div className="doctor-note">Personal contact details are hidden for privacy.</div>
        </div>
      </Modal>

      <Modal  prefix="doctor" open={modalMode === "prescription"} title="Add / Update Prescription" onClose={() => setModalMode(null)}>
        <form className="doctor-form-stack" onSubmit={(e) => e.preventDefault()}>
          <div className="doctor-field">
            <label className="doctor-label">Diagnosis</label>
            <input className="doctor-input" type="text" placeholder="Enter diagnosis" />
          </div>
          <div className="doctor-field">
            <label className="doctor-label">Prescribed Medicines &amp; Dosage</label>
            <textarea className="doctor-textarea" placeholder="Medicine name, dosage, duration..." />
          </div>
          <div className="doctor-field">
            <label className="doctor-label">Doctor Notes</label>
            <textarea className="doctor-textarea" placeholder="Additional instructions for patient" />
          </div>
          <div className="doctor-actions">
            <button type="submit" className="doctor-btn doctor-btn--primary">Save Prescription</button>
            <button type="button" className="doctor-btn doctor-btn--secondary" onClick={() => setModalMode(null)}>Cancel</button>
          </div>
        </form>
      </Modal>

      <Modal  prefix="doctor" open={modalMode === "icu"} title="Admit Patient to ICU" onClose={() => setModalMode(null)}>
        <form className="doctor-form-stack" onSubmit={(e) => e.preventDefault()}>
          <div className="doctor-field">
            <label className="doctor-label">ICU Room</label>
            <select className="doctor-select">
              <option>ICU-101 (Building A, Floor 4)</option>
              <option>ICU-102 (Building A, Floor 4)</option>
            </select>
          </div>
          <div className="doctor-field">
            <label className="doctor-label">Severity Level</label>
            <select className="doctor-select" defaultValue="high">
              <option value="critical">Critical</option>
              <option value="high">High</option>
              <option value="moderate">Moderate</option>
              <option value="low">Low</option>
            </select>
          </div>
          <div className="doctor-field">
            <label className="doctor-label">Supervisor Doctor</label>
            <select className="doctor-select">
              <option>Dr. Ahmed Hassan</option>
              <option>Dr. Tarek Nabil</option>
            </select>
          </div>
          <div className="doctor-field">
            <label className="doctor-label">Admission Notes</label>
            <textarea className="doctor-textarea" placeholder="Reason for ICU admission" />
          </div>
          <div className="doctor-actions">
            <button type="submit" className="doctor-btn doctor-btn--primary">Confirm ICU Admission</button>
            <button type="button" className="doctor-btn doctor-btn--secondary" onClick={() => setModalMode(null)}>Cancel</button>
          </div>
        </form>
      </Modal>

      <Modal  prefix="doctor" open={modalMode === "feedback"} title="Patient Session Feedback" onClose={() => setModalMode(null)}>
        <div className="doctor-note">
          <strong>Rating:</strong> 5 / 5
          <br />
          <strong>Comment:</strong> Very attentive and clear explanation of the treatment plan.
        </div>
      </Modal>
    </div>
  );
}