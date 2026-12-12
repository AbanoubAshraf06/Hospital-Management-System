import { useState } from "react";
import PageHeader from "../../components/PageHeader";

/* 5. Hospital Pharmacy */
export default function PatientPharmacy() {
  const [query, setQuery] = useState("");

  const medicines = [
    { name: "Paracetamol 500mg", form: "Tablet", price: "45 EGP" },
    { name: "Amoxicillin 500mg", form: "Capsule", price: "95 EGP" },
    { name: "Vitamin D3 1000IU", form: "Softgel", price: "140 EGP" },
  ].filter((m) => m.name.toLowerCase().includes(query.toLowerCase()));

  return (
    <div className="patient-page">
      <PageHeader
        prefix="patient"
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