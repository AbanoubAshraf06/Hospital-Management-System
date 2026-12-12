import PageHeader from "../../components/PageHeader";

/* 1. Patient Profile, Insurance (Read-Only), Medical Record & Password */
export default function PatientProfile() {
  return (
    <div className="patient-page">
      <PageHeader 
        prefix="patient"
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