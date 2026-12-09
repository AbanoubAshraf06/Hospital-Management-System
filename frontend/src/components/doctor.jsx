import { useState } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Navbar from "./Navbar";
import "./doctor.css";

const icons = {
  profile: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  ),
  sessions: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  ),
  booked: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  ),
  icu: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 4v16" />
      <path d="M2 8h18a2 2 0 0 1 2 2v10" />
      <path d="M2 17h20" />
      <path d="M6 8v9" />
    </svg>
  ),
};

const DOCTOR_NAV_SECTIONS = [
  {
    title: "Account",
    items: [{ label: "Profile", to: "/doctor/profile", icon: icons.profile }],
  },
  {
    title: "Schedule & Patients",
    items: [
      { label: "My Sessions", to: "/doctor/sessions", icon: icons.sessions },
      { label: "Booked Patients", to: "/doctor/booked-patients", icon: icons.booked },
    ],
  },
  {
    title: "Intensive Care",
    items: [{ label: "ICU Supervise", to: "/doctor/icu-supervise", icon: icons.icu }],
  },
];

function PageHeader({ title, subtitle }) {
  return (
    <header className="doctor-page-header">
      <div>
        <h1 className="doctor-page-title">{title}</h1>
        {subtitle && <p className="doctor-page-subtitle">{subtitle}</p>}
      </div>
    </header>
  );
}

function Modal({ open, title, onClose, children }) {
  if (!open) return null;
  return (
    <div className="doctor-modal-backdrop" onClick={onClose}>
      <div className="doctor-modal" onClick={(e) => e.stopPropagation()}>
        <div className="doctor-modal-header">
          <h3 className="doctor-card-title">{title}</h3>
          <button type="button" className="doctor-modal-close" onClick={onClose} aria-label="Close">
            &times;
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

/* 1. Doctor Profile */
export function DoctorProfile() {
  return (
    <div className="doctor-page">
      <PageHeader
        title="Doctor Profile"
        subtitle="Manage your personal information, password, department, clinic, and compensation details"
      />

      <div className="doctor-grid-4">
        <div className="doctor-stat-card">
          <span className="doctor-stat-label">Department</span>
          <span className="doctor-stat-value">Cardiology</span>
          <span className="doctor-stat-sub">Assigned department</span>
        </div>
        <div className="doctor-stat-card">
          <span className="doctor-stat-label">Assigned Clinic</span>
          <span className="doctor-stat-value">Heart Care Clinic 1</span>
          <span className="doctor-stat-sub">Building A, Floor 2</span>
        </div>
        <div className="doctor-stat-card">
          <span className="doctor-stat-label">Base Salary</span>
          <span className="doctor-stat-value">25,000 EGP</span>
          <span className="doctor-stat-sub">Monthly salary</span>
        </div>
        <div className="doctor-stat-card">
          <span className="doctor-stat-label">Incentives / Deductions</span>
          <span className="doctor-stat-value">+2,000 / -500</span>
          <span className="doctor-stat-sub">Bonuses / Deductions (EGP)</span>
        </div>
      </div>

      <div className="doctor-grid-2">
        <section className="doctor-card">
          <div className="doctor-card-header">
            <div>
              <h2 className="doctor-card-title">Personal Information</h2>
              <p className="doctor-card-desc">Update your profile details</p>
            </div>
          </div>
          <form className="doctor-form-grid" onSubmit={(e) => e.preventDefault()}>
            <div className="doctor-field">
              <label className="doctor-label">First Name</label>
              <input className="doctor-input" type="text" defaultValue="Ahmed" />
            </div>
            <div className="doctor-field">
              <label className="doctor-label">Last Name</label>
              <input className="doctor-input" type="text" defaultValue="Hassan" />
            </div>
            <div className="doctor-field">
              <label className="doctor-label">Username</label>
              <input className="doctor-input" type="text" defaultValue="dr.ahmed" />
            </div>
            <div className="doctor-field">
              <label className="doctor-label">Email</label>
              <input className="doctor-input" type="email" defaultValue="dr.ahmed@hospital.com" />
            </div>
            <div className="doctor-field doctor-field--full">
              <label className="doctor-label">Phone</label>
              <input className="doctor-input" type="tel" defaultValue="01012345678" />
            </div>
            <div className="doctor-actions">
              <button type="submit" className="doctor-btn doctor-btn--primary">
                Save Changes
              </button>
            </div>
          </form>
        </section>

        <section className="doctor-card">
          <div className="doctor-card-header">
            <div>
              <h2 className="doctor-card-title">Change Password</h2>
              <p className="doctor-card-desc">Update your account password</p>
            </div>
          </div>
          <form className="doctor-form-stack" onSubmit={(e) => e.preventDefault()}>
            <div className="doctor-field">
              <label className="doctor-label">Current Password</label>
              <input className="doctor-input" type="password" placeholder="Enter current password" />
            </div>
            <div className="doctor-field">
              <label className="doctor-label">New Password</label>
              <input className="doctor-input" type="password" placeholder="Enter new password" />
            </div>
            <div className="doctor-field">
              <label className="doctor-label">Confirm New Password</label>
              <input className="doctor-input" type="password" placeholder="Confirm new password" />
            </div>
            <div className="doctor-actions">
              <button type="submit" className="doctor-btn doctor-btn--primary">
                Update Password
              </button>
            </div>
          </form>
        </section>
      </div>
    </div>
  );
}

/* 2. All Doctor Sessions (Created by Admin) */
export function DoctorSessions() {
  return (
    <div className="doctor-page">
      <PageHeader
        title="My Sessions"
        subtitle="All sessions scheduled for you by administration"
      />

      <section className="doctor-card">
        <div className="doctor-table-wrap">
          <table className="doctor-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Time</th>
                <th>Clinic</th>
                <th>Price</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>2026-12-08</td>
                <td>09:30 PM - 10:00 PM</td>
                <td>Heart Care Clinic 1</td>
                <td>350 EGP</td>
                <td><span className="doctor-badge doctor-badge--blue">Booked</span></td>
              </tr>
              <tr>
                <td>2026-12-09</td>
                <td>11:00 AM - 11:30 AM</td>
                <td>Heart Care Clinic 1</td>
                <td>350 EGP</td>
                <td><span className="doctor-badge doctor-badge--green">Available</span></td>
              </tr>
              <tr>
                <td>2026-12-10</td>
                <td>01:00 PM - 01:30 PM</td>
                <td>Heart Care Clinic 1</td>
                <td>350 EGP</td>
                <td><span className="doctor-badge doctor-badge--blue">Booked</span></td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

/* 3. Booked Patients (Sorted by Date & Time, Current Highlighted) */
export function DoctorBookedPatients() {
  const [modalMode, setModalMode] = useState(null);

  return (
    <div className="doctor-page">
      <PageHeader
        title="Booked Patients"
        subtitle="Booked sessions ordered by date and time; the current active session is highlighted"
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

      <Modal open={modalMode === "patient"} title="Patient Medical Information" onClose={() => setModalMode(null)}>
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

      <Modal open={modalMode === "prescription"} title="Add / Update Prescription" onClose={() => setModalMode(null)}>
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

      <Modal open={modalMode === "icu"} title="Admit Patient to ICU" onClose={() => setModalMode(null)}>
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

      <Modal open={modalMode === "feedback"} title="Patient Session Feedback" onClose={() => setModalMode(null)}>
        <div className="doctor-note">
          <strong>Rating:</strong> 5 / 5
          <br />
          <strong>Comment:</strong> Very attentive and clear explanation of the treatment plan.
        </div>
      </Modal>
    </div>
  );
}

/* 4. ICU Supervise (Sorted by Severity + Blood Bag Request) */
export function DoctorIcuSupervise() {
  const [modalMode, setModalMode] = useState(null);

  return (
    <div className="doctor-page">
      <PageHeader
        title="ICU Supervision"
        subtitle="ICU admissions under your supervision, ordered by severity"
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

      <Modal open={modalMode === "details"} title="ICU Admission & Patient Details" onClose={() => setModalMode(null)}>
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

      <Modal open={modalMode === "blood"} title="Request Blood Bag" onClose={() => setModalMode(null)}>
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

function Doctor() {
  const navigate = useNavigate();
  const { logout } = useAuth();

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <div className="doctor-layout">
      <Navbar
        brandTitle="Hospital System"
        brandSubtitle="Doctor Portal"
        userInfo={{ name: "Dr. Ahmed Hassan", role: "Doctor" }}
        sections={DOCTOR_NAV_SECTIONS}
        onLogout={handleLogout}
      />
      <main className="doctor-main">
        <Outlet />
      </main>
    </div>
  );
}

export default Doctor;
