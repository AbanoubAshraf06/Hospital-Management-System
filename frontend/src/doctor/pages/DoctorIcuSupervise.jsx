import { useState } from "react";
import PageHeader from "../../components/PageHeader";
import Modal from "../../components/Modal";

/* 4. ICU Supervise (Sorted by Severity + Blood Bag Request) */
export default function DoctorIcuSupervise() {
  const [modalMode, setModalMode] = useState(null);

  return (
    <div className="doctor-page">
      <PageHeader
        prefix="doctor"
        title="ICU Supervision"
      />

      <section className="doctor-card">
        <div className="doctor-table-wrap">
          <table className="doctor-table">
            <thead>
              <tr>
                <th>Severity</th>
                <th>Patient Name</th>
                <th>ICU Room</th>
                <th>Admit Date</th>
                <th>Latest Vitals</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><span className="doctor-badge doctor-badge--red">Critical</span></td>
                <td>Khaled Ibrahim</td>
                <td>ICU-101 (Floor 4)</td>
                <td>2026-12-06</td>
                <td>BP: 90/60 &bull; SpO2: 91%</td>
                <td>
                  <div className="doctor-actions">
                    <button type="button" className="doctor-btn doctor-btn--secondary doctor-btn--sm" onClick={() => setModalMode("details")}>
                      Admission &amp; Patient Details
                    </button>
                    <button type="button" className="doctor-btn doctor-btn--primary doctor-btn--sm" onClick={() => setModalMode("blood")}>
                      Request Blood Bag
                    </button>
                  </div>
                </td>
              </tr>
              <tr>
                <td><span className="doctor-badge doctor-badge--amber">Moderate</span></td>
                <td>Nadia Samir</td>
                <td>ICU-102 (Floor 4)</td>
                <td>2026-12-07</td>
                <td>BP: 120/80 &bull; SpO2: 97%</td>
                <td>
                  <div className="doctor-actions">
                    <button type="button" className="doctor-btn doctor-btn--secondary doctor-btn--sm" onClick={() => setModalMode("details")}>
                      Admission &amp; Patient Details
                    </button>
                    <button type="button" className="doctor-btn doctor-btn--primary doctor-btn--sm" onClick={() => setModalMode("blood")}>
                      Request Blood Bag
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <Modal  prefix="doctor" open={modalMode === "details"} title="ICU Admission & Patient Details" onClose={() => setModalMode(null)}>
        <div className="doctor-note">
          <strong>Patient:</strong> Khaled Ibrahim &bull; <strong>Blood Type:</strong> A+
          <br />
          <strong>Room:</strong> ICU-101 (Building A, Floor 4)
          <br />
          <strong>Severity:</strong> Critical &bull; <strong>Admitted:</strong> 2026-12-06
          <br />
          <strong>Latest Nurse Vitals:</strong> HR 108 bpm, BP 90/60, Temp 37.8°C, SpO2 91%
        </div>
      </Modal>

      <Modal  prefix="doctor" open={modalMode === "blood"} title="Request Blood Bag" onClose={() => setModalMode(null)}>
        <form className="doctor-form-stack" onSubmit={(e) => e.preventDefault()}>
          <div className="doctor-field">
            <label className="doctor-label">Blood Type Needed</label>
            <select className="doctor-select" defaultValue="A+">
              {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map((bt) => (
                <option key={bt} value={bt}>{bt}</option>
              ))}
            </select>
          </div>
          <div className="doctor-field">
            <label className="doctor-label">Quantity (Bags / Units)</label>
            <input className="doctor-input" type="number" min="1" defaultValue="1" />
          </div>
          <div className="doctor-field">
            <label className="doctor-label">Urgency / Notes</label>
            <textarea className="doctor-textarea" placeholder="Specify urgency or clinical notes for nursing staff" />
          </div>
          <div className="doctor-actions">
            <button type="submit" className="doctor-btn doctor-btn--primary">Submit Blood Request</button>
            <button type="button" className="doctor-btn doctor-btn--secondary" onClick={() => setModalMode(null)}>Cancel</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}