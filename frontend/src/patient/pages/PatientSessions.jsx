import { useState } from "react";
import PageHeader from "../../components/PageHeader";

/* 2. Doctor Sessions Booking */
export default function PatientSessions() {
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
        prefix="patient"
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