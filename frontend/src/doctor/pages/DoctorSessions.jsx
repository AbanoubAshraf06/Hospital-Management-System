import PageHeader from "../../components/PageHeader";

/* 2. All Doctor Sessions (Created by Admin) */
export default function DoctorSessions() {
  return (
    <div className="doctor-page">
      <PageHeader
        prefix="doctor"
        title="My Sessions"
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