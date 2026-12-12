import PageHeader from "../../components/PageHeader";

/* 7. ICU Details (View Only) */
export default function PatientICU() {
  return (
    <div className="patient-page">
      <PageHeader
        prefix="patient"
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