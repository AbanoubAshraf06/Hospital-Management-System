import PageHeader from "../../components/PageHeader";

/* 6. My Reserved Medicines */
export default function PatientMedicines() {
  return (
    <div className="patient-page">
      <PageHeader
        prefix="patient"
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