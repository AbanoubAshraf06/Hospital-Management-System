import { useState } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Navbar from "./Navbar";
import "./nurse.css";

const icons = {
  profile: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  ),
  admissions: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 4v16" />
      <path d="M2 8h18a2 2 0 0 1 2 2v10" />
      <path d="M2 17h20" />
      <path d="M6 8v9" />
    </svg>
  ),
  bloodBank: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" />
    </svg>
  ),
};

const NURSE_NAV_SECTIONS = [
  {
    title: "Account",
    items: [{ label: "Profile", to: "/nurse/profile", icon: icons.profile }],
  },
  {
    title: "ICU & Blood Bank",
    items: [
      { label: "Room Admissions", to: "/nurse/admissions", icon: icons.admissions },
      { label: "Blood Bank", to: "/nurse/blood-bank", icon: icons.bloodBank },
    ],
  },
];

function PageHeader({ title, subtitle }) {
  return (
    <header className="nurse-page-header">
      <div>
        <h1 className="nurse-page-title">{title}</h1>
        {subtitle && <p className="nurse-page-subtitle">{subtitle}</p>}
      </div>
    </header>
  );
}

function Modal({ open, title, onClose, children }) {
  if (!open) return null;
  return (
    <div className="nurse-modal-backdrop" onClick={onClose}>
      <div className="nurse-modal" onClick={(e) => e.stopPropagation()}>
        <div className="nurse-modal-header">
          <h3 className="nurse-card-title">{title}</h3>
          <button type="button" className="nurse-modal-close" onClick={onClose} aria-label="Close">
            &times;
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

/* 1. Nurse Profile */
export function NurseProfile() {
  return (
    <div className="nurse-page">
      <PageHeader
        title="Nurse Profile"
        subtitle="Manage your personal information, password, assigned ICU room, and compensation details"
      />

      <div className="nurse-grid-3">
        <div className="nurse-stat-card">
          <span className="nurse-stat-label">Assigned ICU Room</span>
          <span className="nurse-stat-value">ICU-101</span>
          <span className="nurse-stat-sub">Building A, 4th Floor</span>
        </div>
        <div className="nurse-stat-card">
          <span className="nurse-stat-label">Base Salary</span>
          <span className="nurse-stat-value">12,000 EGP</span>
          <span className="nurse-stat-sub">Monthly salary</span>
        </div>
        <div className="nurse-stat-card">
          <span className="nurse-stat-label">Incentives / Deductions</span>
          <span className="nurse-stat-value">+1,000 / 0</span>
          <span className="nurse-stat-sub">Bonuses / Deductions (EGP)</span>
        </div>
      </div>

      <div className="nurse-grid-2">
        <section className="nurse-card">
          <div className="nurse-card-header">
            <div>
              <h2 className="nurse-card-title">Personal Information</h2>
              <p className="nurse-card-desc">Update your profile details</p>
            </div>
          </div>
          <form className="nurse-form-grid" onSubmit={(e) => e.preventDefault()}>
            <div className="nurse-field">
              <label className="nurse-label">First Name</label>
              <input className="nurse-input" type="text" defaultValue="Sara" />
            </div>
            <div className="nurse-field">
              <label className="nurse-label">Last Name</label>
              <input className="nurse-input" type="text" defaultValue="Ali" />
            </div>
            <div className="nurse-field">
              <label className="nurse-label">Username</label>
              <input className="nurse-input" type="text" defaultValue="nurse.sara" />
            </div>
            <div className="nurse-field">
              <label className="nurse-label">Email</label>
              <input className="nurse-input" type="email" defaultValue="sara.ali@hospital.com" />
            </div>
            <div className="nurse-field nurse-field--full">
              <label className="nurse-label">Phone</label>
              <input className="nurse-input" type="tel" defaultValue="01055556666" />
            </div>
            <div className="nurse-actions">
              <button type="submit" className="nurse-btn nurse-btn--primary">
                Save Changes
              </button>
            </div>
          </form>
        </section>

        <section className="nurse-card">
          <div className="nurse-card-header">
            <div>
              <h2 className="nurse-card-title">Change Password</h2>
              <p className="nurse-card-desc">Update your account password</p>
            </div>
          </div>
          <form className="nurse-form-stack" onSubmit={(e) => e.preventDefault()}>
            <div className="nurse-field">
              <label className="nurse-label">Current Password</label>
              <input className="nurse-input" type="password" placeholder="Enter current password" />
            </div>
            <div className="nurse-field">
              <label className="nurse-label">New Password</label>
              <input className="nurse-input" type="password" placeholder="Enter new password" />
            </div>
            <div className="nurse-field">
              <label className="nurse-label">Confirm New Password</label>
              <input className="nurse-input" type="password" placeholder="Confirm new password" />
            </div>
            <div className="nurse-actions">
              <button type="submit" className="nurse-btn nurse-btn--primary">
                Update Password
              </button>
            </div>
          </form>
        </section>
      </div>
    </div>
  );
}

/* 2. ICU Room Admissions (Vitals + Blood Bag Requests) */
export function NurseAdmissions() {
  const [modalMode, setModalMode] = useState(null);

  return (
    <div className="nurse-page">
      <PageHeader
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

      <Modal open={modalMode === "vitals"} title="Record Vital Signs Reading" onClose={() => setModalMode(null)}>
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

      <Modal open={modalMode === "blood"} title="Blood Bag Request Details" onClose={() => setModalMode(null)}>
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

/* 3. Blood Bank */
export function NurseBloodBank() {
  return (
    <div className="nurse-page">
      <PageHeader
        title="Blood Bank"
        subtitle="Add new blood bags with full donor & expiry details and monitor available stock"
      />

      <section className="nurse-card">
        <div className="nurse-card-header">
          <div>
            <h2 className="nurse-card-title">Add Blood Bag</h2>
            <p className="nurse-card-desc">Register a newly donated blood bag into inventory</p>
          </div>
        </div>
        <form className="nurse-form-grid" onSubmit={(e) => e.preventDefault()}>
          <div className="nurse-field">
            <label className="nurse-label">Blood Type</label>
            <select className="nurse-select" defaultValue="O+">
              {["O+", "O-", "A+", "A-", "B+", "B-", "AB+", "AB-"].map((bt) => (
                <option key={bt} value={bt}>{bt}</option>
              ))}
            </select>
          </div>
          <div className="nurse-field">
            <label className="nurse-label">Volume (mL)</label>
            <input className="nurse-input" type="number" defaultValue="450" />
          </div>
          <div className="nurse-field">
            <label className="nurse-label">Donation Date</label>
            <input className="nurse-input" type="date" />
          </div>
          <div className="nurse-field">
            <label className="nurse-label">Expiry Date</label>
            <input className="nurse-input" type="date" />
          </div>
          <div className="nurse-field">
            <label className="nurse-label">Donor Name</label>
            <input className="nurse-input" type="text" placeholder="Full name" />
          </div>
          <div className="nurse-field">
            <label className="nurse-label">Storage Unit / Fridge</label>
            <input className="nurse-input" type="text" placeholder="e.g. Unit B-2" />
          </div>
          <div className="nurse-actions">
            <button type="submit" className="nurse-btn nurse-btn--primary">
              Add Blood Bag
            </button>
          </div>
        </form>
      </section>

      <section className="nurse-card">
        <div className="nurse-card-header">
          <h2 className="nurse-card-title">Blood Bank Inventory</h2>
        </div>
        <div className="nurse-table-wrap">
          <table className="nurse-table">
            <thead>
              <tr>
                <th>Blood Type</th>
                <th>Volume</th>
                <th>Donation Date</th>
                <th>Expiry Date</th>
                <th>Storage</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>A+</strong></td>
                <td>450 mL</td>
                <td>2026-12-01</td>
                <td>2027-01-12</td>
                <td>Unit A-1</td>
                <td><span className="nurse-badge nurse-badge--green">Available</span></td>
              </tr>
              <tr>
                <td><strong>O-</strong></td>
                <td>450 mL</td>
                <td>2026-11-28</td>
                <td>2027-01-09</td>
                <td>Unit B-2</td>
                <td><span className="nurse-badge nurse-badge--amber">Allocated</span></td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

function Nurse() {
  const navigate = useNavigate();
  const { logout } = useAuth();

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <div className="nurse-layout">
      <Navbar
        brandTitle="Hospital System"
        brandSubtitle="Nurse Portal"
        userInfo={{ name: "Nurse Sara Ali", role: "Nurse" }}
        sections={NURSE_NAV_SECTIONS}
        onLogout={handleLogout}
      />
      <main className="nurse-main">
        <Outlet />
      </main>
    </div>
  );
}

export default Nurse;
