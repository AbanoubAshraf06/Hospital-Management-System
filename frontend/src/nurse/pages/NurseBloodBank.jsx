import PageHeader from "../../components/PageHeader";

/* 3. Blood Bank */
export default function NurseBloodBank() {
  return (
    <div className="nurse-page">
      <PageHeader
        prefix="nurse"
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