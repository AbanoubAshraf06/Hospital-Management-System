import { useState } from "react";
import PageHeader from "../../components/PageHeader";
import Modal from "../../components/Modal";

/* 3. Health Packages */
export default function PatientHealthPackages() {
  const [bookModalOpen, setBookModalOpen] = useState(false);

  return (
    <div className="patient-page">
      <PageHeader 
        prefix="patient"
        title="Health Packages"
        subtitle="Browse available health packages, purchase a package, and book its included department sessions"
      />

      <div className="patient-grid-2">
        <section className="patient-card">
          <div className="patient-card-header">
            <div>
              <h2 className="patient-card-title">Comprehensive Annual Checkup</h2>
              <p className="patient-card-desc">Includes Cardiology + Internal Medicine + Lab Screening</p>
            </div>
            <span className="patient-session-price">1,200 EGP</span>
          </div>
          <div className="patient-note" style={{ marginBottom: 14 }}>
            Includes 3 specialist consultations across Cardiology, Internal Medicine, and Ophthalmology.
          </div>
          <div className="patient-actions">
            <button type="button" className="patient-btn patient-btn--primary">
              Buy Package
            </button>
          </div>
        </section>

        <section className="patient-card">
          <div className="patient-card-header">
            <div>
              <h2 className="patient-card-title">Cardiac Care Package</h2>
              <p className="patient-card-desc">2 Cardiology sessions + ECG follow-up</p>
            </div>
            <span className="patient-session-price">850 EGP</span>
          </div>
          <div className="patient-note" style={{ marginBottom: 14 }}>
            Purchased! You can now book the unlocked Cardiology sessions below.
          </div>
          <div className="patient-actions">
            <span className="patient-badge patient-badge--green">Purchased</span>
            <button
              type="button"
              className="patient-btn patient-btn--primary"
              onClick={() => setBookModalOpen(true)}
            >
              Book Package Sessions
            </button>
          </div>
        </section>
      </div>

      <Modal 
        prefix="patient"
        open={bookModalOpen}
        title="Book Unlocked Package Sessions"
        onClose={() => setBookModalOpen(false)}
      >
        <form className="patient-form-stack" onSubmit={(e) => e.preventDefault()}>
          <div className="patient-field">
            <label className="patient-label">Department (Included in Package)</label>
            <select className="patient-select">
              <option value="cardiology">Cardiology</option>
            </select>
          </div>
          <div className="patient-field">
            <label className="patient-label">Available Doctor &amp; Time Slot</label>
            <select className="patient-select">
              <option>Dr. Ahmed Hassan — 2026-12-10 10:00 AM</option>
              <option>Dr. Tarek Nabil — 2026-12-12 01:00 PM</option>
            </select>
          </div>
          <div className="patient-actions">
            <button type="submit" className="patient-btn patient-btn--primary">
              Confirm Booking
            </button>
            <button
              type="button"
              className="patient-btn patient-btn--secondary"
              onClick={() => setBookModalOpen(false)}
            >
              Cancel
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}