import PageHeader from "../../components/PageHeader";

/* 1. Doctor Profile */
export default function DoctorProfile() {
  return (
    <div className="doctor-page">
      <PageHeader
        prefix="doctor"
        title="Doctor Profile"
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