import PageHeader from "../../components/PageHeader";

/* 1. Nurse Profile */
export default function NurseProfile() {
  return (
    <div className="nurse-page">
      <PageHeader
        prefix="nurse"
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