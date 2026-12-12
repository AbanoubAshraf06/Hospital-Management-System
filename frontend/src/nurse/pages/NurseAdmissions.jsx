import { useState } from "react";
import PageHeader from "../../components/PageHeader";
import Modal from "../../components/Modal";

/* 2. ICU Room Admissions (Vitals + Blood Bag Requests) */
export default function NurseAdmissions() {
  const [modalMode, setModalMode] = useState(null);

  return (
    <div className="nurse-page">
      <PageHeader
        prefix="nurse"
        title="ICU Room Admissions"
        subtitle="Record patient vital signs and handle doctor blood bag requests for your assigned room"
      />

      <section className="nurse-card">
        <div className="nurse-card-header">
          <div>
            <h2 className="nurse-card-title">Assigned Room: ICU-101</h2>
            <p className="nurse-card-desc">Building A, 4th Floor</p>
          </div>
          <span className="nurse-badge nurse-badge--blue">2 Active Admissions</span>
        </div>

        <div className="nurse-table-wrap">
          <table className="nurse-table">
            <thead>
              <tr>
                <th>Patient Name</th>
                <th>Severity</th>
                <th>Supervisor Doctor</th>
                <th>Latest Vitals</th>
                <th>Blood Request</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Khaled Ibrahim</td>
                <td><span className="nurse-badge nurse-badge--red">Critical</span></td>
                <td>Dr. Ahmed Hassan</td>
                <td>BP: 90/60 &bull; HR: 108 &bull; SpO2: 91%</td>
                <td><span className="nurse-badge nurse-badge--red">A+ (2 Bags Needed)</span></td>
                <td>
                  <div className="nurse-actions">
                    <button
                      type="button"
                      className="nurse-btn nurse-btn--primary nurse-btn--sm"
                      onClick={() => setModalMode("vitals")}
                    >
                      Add Vitals
                    </button>
                    <button
                      type="button"
                      className="nurse-btn nurse-btn--secondary nurse-btn--sm"
                      onClick={() => setModalMode("blood")}
                    >
                      Withdraw Blood Bag
                    </button>
                  </div>
                </td>
              </tr>
              <tr>
                <td>Nadia Samir</td>
                <td><span className="nurse-badge nurse-badge--amber">Moderate</span></td>
                <td>Dr. Ahmed Hassan</td>
                <td>BP: 120/80 &bull; HR: 78 &bull; SpO2: 97%</td>
                <td><span className="nurse-badge nurse-badge--slate">None</span></td>
                <td>
                  <div className="nurse-actions">
                    <button
                      type="button"
                      className="nurse-btn nurse-btn--primary nurse-btn--sm"
                      onClick={() => setModalMode("vitals")}
                    >
                      Add Vitals
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <Modal prefix="nurse" open={modalMode === "vitals"} title="Record Vital Signs Reading" onClose={() => setModalMode(null)}>
        <form className="nurse-form-grid" onSubmit={(e) => e.preventDefault()}>
          <div className="nurse-field">
            <label className="nurse-label">Blood Pressure (mmHg)</label>
            <input className="nurse-input" type="text" placeholder="e.g. 120/80" />
          </div>
          <div className="nurse-field">
            <label className="nurse-label">Heart Rate (bpm)</label>
            <input className="nurse-input" type="number" placeholder="e.g. 75" />
          </div>
          <div className="nurse-field">
            <label className="nurse-label">Temperature (°C)</label>
            <input className="nurse-input" type="number" step="0.1" placeholder="e.g. 37.0" />
          </div>
          <div className="nurse-field">
            <label className="nurse-label">Oxygen Saturation SpO2 (%)</label>
            <input className="nurse-input" type="number" max="100" placeholder="e.g. 98" />
          </div>
          <div className="nurse-field nurse-field--full">
            <label className="nurse-label">Nursing Notes</label>
            <textarea className="nurse-textarea" placeholder="Observations or patient status notes" />
          </div>
          <div className="nurse-actions">
            <button type="submit" className="nurse-btn nurse-btn--primary">Save Vitals</button>
            <button type="button" className="nurse-btn nurse-btn--secondary" onClick={() => setModalMode(null)}>Cancel</button>
          </div>
        </form>
      </Modal>

      <Modal prefix="nurse" open={modalMode === "blood"} title="Blood Bag Request Details" onClose={() => setModalMode(null)}>
        <div className="nurse-form-stack">
          <div className="nurse-note">
            <strong>Patient:</strong> Khaled Ibrahim
            <br />
            <strong>Requested By:</strong> Dr. Ahmed Hassan
            <br />
            <strong>Blood Type:</strong> A+ &bull; <strong>Quantity:</strong> 2 Bags
            <br />
            <strong>Notes:</strong> Urgent transfusion required.
          </div>
          <div className="nurse-actions">
            <button type="button" className="nurse-btn nurse-btn--primary">
              Confirm Withdrawal from Blood Bank
            </button>
            <button type="button" className="nurse-btn nurse-btn--secondary" onClick={() => setModalMode(null)}>
              Close
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}