import { useState } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Navbar from "./Navbar";
import "./patient.css";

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
  packages: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
      <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
      <line x1="12" y1="22.08" x2="12" y2="12" />
    </svg>
  ),
  mySessions: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 11l3 3L22 4" />
      <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
    </svg>
  ),
  pharmacy: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z" />
      <path d="m8.5 8.5 7 7" />
    </svg>
  ),
  myMedicines: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
      <path d="M3 6h18" />
      <path d="M16 10a4 4 0 0 1-8 0" />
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

const PATIENT_NAV_SECTIONS = [
  {
    title: "Account",
    items: [
      { label: "Profile & Medical Record", to: "/patient/profile", icon: icons.profile },
    ],
  },
  {
    title: "Appointments & Packages",
    items: [
      { label: "Doctor Sessions", to: "/patient/sessions", icon: icons.sessions },
      { label: "Health Packages", to: "/patient/health-packages", icon: icons.packages },
      { label: "My Sessions", to: "/patient/my-sessions", icon: icons.mySessions },
    ],
  },
  {
    title: "Pharmacy & Care",
    items: [
      { label: "Hospital Pharmacy", to: "/patient/pharmacy", icon: icons.pharmacy },
      { label: "My Medicines", to: "/patient/my-medicines", icon: icons.myMedicines },
      { label: "ICU Details", to: "/patient/icu", icon: icons.icu },
    ],
  },
];

function PageHeader({ title, subtitle, action }) {
  return (
    <header className="patient-page-header">
      <div>
        <h1 className="patient-page-title">{title}</h1>
        {subtitle && <p className="patient-page-subtitle">{subtitle}</p>}
      </div>
      {action && <div className="patient-actions">{action}</div>}
    </header>
  );
}

function Modal({ open, title, onClose, children }) {
  if (!open) return null;
  return (
    <div className="patient-modal-backdrop" onClick={onClose}>
      <div className="patient-modal" onClick={(e) => e.stopPropagation()}>
        <div className="patient-modal-header">
          <h3 className="patient-card-title">{title}</h3>
          <button type="button" className="patient-modal-close" onClick={onClose} aria-label="Close">
            &times;
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

/* 1. Patient Profile, Insurance (Read-Only), Medical Record & Password */
export function PatientProfile() {
  return (
    <div className="patient-page">
      <PageHeader
        title="My Profile"
        subtitle="Manage your personal information, password, insurance coverage, and medical record"
      />

      <div className="patient-grid-3">
        <div className="patient-stat-card">
          <span className="patient-stat-label">Total Fees</span>
          <span className="patient-stat-value">1,450 EGP</span>
          <span className="patient-stat-sub">Updates with purchases; settled by Admin</span>
        </div>
        <div className="patient-stat-card">
          <span className="patient-stat-label">Total Paid</span>
          <span className="patient-stat-value">800 EGP</span>
          <span className="patient-stat-sub">Recorded payments by Admin</span>
        </div>
        <div className="patient-stat-card">
          <span className="patient-stat-label">Insurance Coverage</span>
          <span className="patient-stat-value">20% Discount</span>
          <span className="patient-stat-sub">MedCare Insurance (View Only)</span>
        </div>
      </div>

      <div className="patient-grid-2">
        <section className="patient-card">
          <div className="patient-card-header">
            <div>
              <h2 className="patient-card-title">Personal Information</h2>
              <p className="patient-card-desc">Update your contact and address details</p>
            </div>
          </div>
          <form className="patient-form-grid" onSubmit={(e) => e.preventDefault()}>
            <div className="patient-field">
              <label className="patient-label">First Name</label>
              <input className="patient-input" type="text" defaultValue="Ahmed" />
            </div>
            <div className="patient-field">
              <label className="patient-label">Last Name</label>
              <input className="patient-input" type="text" defaultValue="Mohamed" />
            </div>
            <div className="patient-field">
              <label className="patient-label">Username</label>
              <input className="patient-input" type="text" defaultValue="ahmed.m" />
            </div>
            <div className="patient-field">
              <label className="patient-label">Email</label>
              <input className="patient-input" type="email" defaultValue="ahmed@example.com" />
            </div>
            <div className="patient-field">
              <label className="patient-label">Phone</label>
              <input className="patient-input" type="tel" defaultValue="01012345678" />
            </div>
            <div className="patient-field">
              <label className="patient-label">Emergency Phone</label>
              <input className="patient-input" type="tel" defaultValue="01098765432" />
            </div>
            <div className="patient-field">
              <label className="patient-label">Governorate</label>
              <input className="patient-input" type="text" defaultValue="Cairo" />
            </div>
            <div className="patient-field">
              <label className="patient-label">City</label>
              <input className="patient-input" type="text" defaultValue="Nasr City" />
            </div>
            <div className="patient-field patient-field--full">
              <label className="patient-label">Street</label>
              <input className="patient-input" type="text" defaultValue="12 Abbas El Akkad St" />
            </div>
            <div className="patient-actions">
              <button type="submit" className="patient-btn patient-btn--primary">
                Save Profile
              </button>
            </div>
          </form>
        </section>

        <div className="patient-form-stack">
          <section className="patient-card">
            <div className="patient-card-header">
              <div>
                <h2 className="patient-card-title">Change Password</h2>
                <p className="patient-card-desc">Update your account password</p>
              </div>
            </div>
            <form className="patient-form-stack" onSubmit={(e) => e.preventDefault()}>
              <div className="patient-field">
                <label className="patient-label">Current Password</label>
                <input className="patient-input" type="password" placeholder="Enter current password" />
              </div>
              <div className="patient-field">
                <label className="patient-label">New Password</label>
                <input className="patient-input" type="password" placeholder="Enter new password" />
              </div>
              <div className="patient-field">
                <label className="patient-label">Confirm New Password</label>
                <input className="patient-input" type="password" placeholder="Confirm new password" />
              </div>
              <div className="patient-actions">
                <button type="submit" className="patient-btn patient-btn--primary">
                  Update Password
                </button>
              </div>
            </form>
          </section>

          <section className="patient-card">
            <div className="patient-card-header">
              <div>
                <h2 className="patient-card-title">Insurance Details</h2>
                <p className="patient-card-desc">Assigned by administration (read-only)</p>
              </div>
              <span className="patient-badge patient-badge--green">Active</span>
            </div>
            <div className="patient-form-grid">
              <div className="patient-field">
                <label className="patient-label">Insurance Company</label>
                <input className="patient-input" type="text" value="MedCare Insurance" readOnly />
              </div>
              <div className="patient-field">
                <label className="patient-label">Discount Offered</label>
                <input className="patient-input" type="text" value="20%" readOnly />
              </div>
            </div>
          </section>
        </div>
      </div>

      <section className="patient-card">
        <div className="patient-card-header">
          <div>
            <h2 className="patient-card-title">Medical Record</h2>
            <p className="patient-card-desc">Summary of your blood type, allergies, and medical history</p>
          </div>
          <span className="patient-badge patient-badge--blue">Blood Type: O+</span>
        </div>
        <div className="patient-grid-2">
          <div className="patient-note">
            <strong>Allergies:</strong> Penicillin
          </div>
          <div className="patient-note">
            <strong>Chronic Conditions:</strong> Mild Hypertension
          </div>
          <div className="patient-note">
            <strong>Last Diagnosis:</strong> Routine Cardiac Checkup - Stable
          </div>
          <div className="patient-note">
            <strong>Notes:</strong> Regular follow-up every 6 months
          </div>
        </div>
      </section>
    </div>
  );
}

/* 2. Doctor Sessions Booking */
export function PatientSessions() {
  const [selectedDept, setSelectedDept] = useState("all");

  const sessions = [
    {
      doctor: "Dr. Ahmed Hassan",
      department: "Cardiology",
      clinic: "Heart Care Clinic 1",
      date: "2026-12-10",
      time: "10:00 AM - 10:30 AM",
      price: "350 EGP",
    },
    {
      doctor: "Dr. Mona Youssef",
      department: "Dermatology",
      clinic: "Skin Clinic 2",
      date: "2026-12-10",
      time: "12:00 PM - 12:30 PM",
      price: "300 EGP",
    },
    {
      doctor: "Dr. Karim Adel",
      department: "Orthopedics",
      clinic: "Ortho Clinic 1",
      date: "2026-12-11",
      time: "02:00 PM - 02:30 PM",
      price: "400 EGP",
    },
  ];

  const filtered =
    selectedDept === "all"
      ? sessions
      : sessions.filter((s) => s.department.toLowerCase() === selectedDept);

  return (
    <div className="patient-page">
      <PageHeader
        title="Book Doctor Sessions"
        subtitle="Select a department to view available doctor schedules and book a session"
      />

      <section className="patient-card">
        <form className="patient-toolbar" onSubmit={(e) => e.preventDefault()}>
          <div className="patient-field">
            <label className="patient-label">Department</label>
            <select
              className="patient-select"
              value={selectedDept}
              onChange={(e) => setSelectedDept(e.target.value)}
            >
              <option value="all">All Departments</option>
              <option value="cardiology">Cardiology</option>
              <option value="dermatology">Dermatology</option>
              <option value="orthopedics">Orthopedics</option>
            </select>
          </div>
          <div className="patient-field">
            <label className="patient-label">Day / Date</label>
            <input className="patient-input" type="date" />
          </div>
          <button type="submit" className="patient-btn patient-btn--primary">
            Search Sessions
          </button>
        </form>
      </section>

      <div className="patient-grid-3">
        {filtered.map((s, idx) => (
          <div className="patient-session-box" key={idx}>
            <div className="patient-session-box-top">
              <div>
                <h3 className="patient-session-doctor">{s.doctor}</h3>
                <span className="patient-badge patient-badge--blue">{s.department}</span>
              </div>
              <span className="patient-session-price">{s.price}</span>
            </div>
            <div className="patient-session-meta">
              <span>Date: {s.date}</span>
              <span>Time: {s.time}</span>
              <span>Clinic: {s.clinic}</span>
            </div>
            <button type="button" className="patient-btn patient-btn--primary">
              Book Session
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

/* 3. Health Packages */
export function PatientHealthPackages() {
  const [bookModalOpen, setBookModalOpen] = useState(false);

  return (
    <div className="patient-page">
      <PageHeader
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

/* 4. My Sessions */
export function PatientMySessions() {
  const [modalMode, setModalMode] = useState(null);

  return (
    <div className="patient-page">
      <PageHeader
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

      <Modal open={modalMode === "reschedule"} title="Reschedule Session" onClose={() => setModalMode(null)}>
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

      <Modal open={modalMode === "prescription"} title="Session Prescription" onClose={() => setModalMode(null)}>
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

      <Modal open={modalMode === "feedback"} title="Session Feedback" onClose={() => setModalMode(null)}>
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

/* 5. Hospital Pharmacy */
export function PatientPharmacy() {
  const [query, setQuery] = useState("");

  const medicines = [
    { name: "Paracetamol 500mg", form: "Tablet", price: "45 EGP" },
    { name: "Amoxicillin 500mg", form: "Capsule", price: "95 EGP" },
    { name: "Vitamin D3 1000IU", form: "Softgel", price: "140 EGP" },
  ].filter((m) => m.name.toLowerCase().includes(query.toLowerCase()));

  return (
    <div className="patient-page">
      <PageHeader
        title="Hospital Pharmacy"
        subtitle="Search available medicines and reserve or purchase what you need"
      />

      <section className="patient-card">
        <div className="patient-toolbar">
          <div className="patient-field">
            <label className="patient-label">Search Medicines</label>
            <input
              className="patient-input"
              type="text"
              placeholder="Search by medicine name..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
        </div>
      </section>

      <div className="patient-grid-3">
        {medicines.map((med, idx) => (
          <div className="patient-session-box" key={idx}>
            <div className="patient-session-box-top">
              <div>
                <h3 className="patient-session-doctor">{med.name}</h3>
                <span className="patient-badge patient-badge--slate">{med.form}</span>
              </div>
              <span className="patient-session-price">{med.price}</span>
            </div>
            <div className="patient-field">
              <label className="patient-label">Quantity</label>
              <input className="patient-input" type="number" min="1" defaultValue="1" />
            </div>
            <button type="button" className="patient-btn patient-btn--primary">
              Buy Medicine
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

/* 6. My Reserved Medicines */
export function PatientMyMedicines() {
  return (
    <div className="patient-page">
      <PageHeader
        title="My Medicines"
        subtitle="View your reserved medicines; removing an unpaid item deducts it from your current fees"
      />

      <section className="patient-card">
        <div className="patient-table-wrap">
          <table className="patient-table">
            <thead>
              <tr>
                <th>Medicine</th>
                <th>Quantity</th>
                <th>Price</th>
                <th>Payment Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Paracetamol 500mg</td>
                <td>2</td>
                <td>90 EGP</td>
                <td><span className="patient-badge patient-badge--amber">Unpaid</span></td>
                <td>
                  <button type="button" className="patient-btn patient-btn--danger patient-btn--sm">
                    Remove
                  </button>
                </td>
              </tr>
              <tr>
                <td>Amoxicillin 500mg</td>
                <td>1</td>
                <td>95 EGP</td>
                <td><span className="patient-badge patient-badge--green">Paid</span></td>
                <td>
                  <span className="patient-badge patient-badge--slate">Settled</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

/* 7. ICU Details (View Only) */
export function PatientIcu() {
  return (
    <div className="patient-page">
      <PageHeader
        title="ICU Admission Details"
        subtitle="View your ICU room assignment, room rate, location, and supervising doctor (assigned by doctors only)"
      />

      <section className="patient-card">
        <div className="patient-card-header">
          <div>
            <h2 className="patient-card-title">Current ICU Assignment</h2>
            <p className="patient-card-desc">Patients cannot book ICU rooms directly</p>
          </div>
          <span className="patient-badge patient-badge--amber">Admitted</span>
        </div>
        <div className="patient-grid-3">
          <div className="patient-stat-card">
            <span className="patient-stat-label">Room &amp; Location</span>
            <span className="patient-stat-value">ICU-101</span>
            <span className="patient-stat-sub">Building A, 4th Floor</span>
          </div>
          <div className="patient-stat-card">
            <span className="patient-stat-label">Room Price</span>
            <span className="patient-stat-value">2,500 EGP / Day</span>
            <span className="patient-stat-sub">Automatically billed</span>
          </div>
          <div className="patient-stat-card">
            <span className="patient-stat-label">Supervisor Doctor</span>
            <span className="patient-stat-value">Dr. Ahmed Hassan</span>
            <span className="patient-stat-sub">Cardiology Department</span>
          </div>
        </div>
      </section>
    </div>
  );
}

function Patient() {
  const navigate = useNavigate();
  const { logout } = useAuth();

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <div className="patient-layout">
      <Navbar
        brandTitle="Hospital System"
        brandSubtitle="Patient Portal"
        userInfo={{ name: "Ahmed Mohamed", role: "Patient" }}
        sections={PATIENT_NAV_SECTIONS}
        onLogout={handleLogout}
      />
      <main className="patient-main">
        <Outlet />
      </main>
    </div>
  );
}

export default Patient;
