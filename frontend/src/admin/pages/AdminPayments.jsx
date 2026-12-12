import { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import PageHeader from "../../components/PageHeader";
import { formatMoney } from "../utils/formatters";

/* 5.14 Payments Management */
const PAYMENT_TYPE_LABELS = {
  SESSION: "Session",
  ICU_ADMISSION: "ICU Admission",
  HEALTH_PACKAGE: "Health Package",
  MEDICINE: "Medicine",
};

export default function AdminPayments() {
  const { authFetch } = useAuth();

  const [payments, setPayments] = useState([]);
  const [loadingPayments, setLoadingPayments] = useState(true);
  const [paymentsError, setPaymentsError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  const fetchPayments = async () => {
    try {
      setLoadingPayments(true);
      setPaymentsError("");
      const response = await authFetch("/api/admin/payments");
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message || "Failed to load payments");
      }
      setPayments(Array.isArray(result.data) ? result.data : []);
    } catch (err) {
      setPaymentsError(err.message || "Failed to load payments");
    } finally {
      setLoadingPayments(false);
    }
  };

  useEffect(() => {
    let active = true;

    (async () => {
      try {
        const response = await authFetch("/api/admin/payments");
        const result = await response.json();
        if (!response.ok) {
          throw new Error(result.message || "Failed to load payments");
        }
        if (active) {
          setPayments(Array.isArray(result.data) ? result.data : []);
          setPaymentsError("");
        }
      } catch (err) {
        if (active) {
          setPaymentsError(err.message || "Failed to load payments");
        }
      } finally {
        if (active) {
          setLoadingPayments(false);
        }
      }
    })();

    return () => {
      active = false;
    };
  }, [authFetch]);

  const filteredPayments = payments.filter((payment) => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return true;

    const nameMatch = (payment.patient_name || "")
      .toLowerCase()
      .includes(query);
    const usernameMatch = (payment.patient_username || "")
      .toLowerCase()
      .includes(query);
    const typeLabel = (PAYMENT_TYPE_LABELS[payment.type] || "").toLowerCase();
    const typeRaw = (payment.type || "").toLowerCase();
    const dateMatch = (payment.date || "").toLowerCase().includes(query);

    return (
      nameMatch ||
      usernameMatch ||
      typeLabel.includes(query) ||
      typeRaw.includes(query) ||
      dateMatch
    );
  });

  return (
    <div className="admin-page">
      <PageHeader
        title="Payments Management"
        subtitle="View all recorded hospital payments"
      />

      <section className="admin-card">
        {paymentsError && (
          <div style={{ marginBottom: 12 }}>
            <p className="error-message">⚠ {paymentsError}</p>
            <button
              type="button"
              className="admin-btn admin-btn--secondary admin-btn--sm"
              onClick={fetchPayments}
            >
              Retry
            </button>
          </div>
        )}

        <div className="admin-toolbar" style={{ marginBottom: 16 }}>
          <div className="admin-field">
            <label className="admin-label">Search Payments</label>
            <input
              className="admin-input"
              type="text"
              placeholder="Search by patient name, username, type, or date (YYYY-MM-DD)"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        {loadingPayments ? (
          <div className="admin-note">Loading payments...</div>
        ) : filteredPayments.length === 0 ? (
          <div className="admin-note">
            {searchQuery.trim()
              ? "No payments match your search."
              : "No payments recorded yet."}
          </div>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Patient Name</th>
                  <th>Username</th>
                  <th>Type</th>
                  <th>Paid Amount</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {filteredPayments.map((payment) => (
                  <tr key={payment.payment_id}>
                    <td>
                      {payment.patient_name || "Patient no longer available"}
                    </td>
                    <td>{payment.patient_username || "—"}</td>
                    <td>
                      <span className="admin-badge admin-badge--blue">
                        {PAYMENT_TYPE_LABELS[payment.type] || payment.type}
                      </span>
                    </td>
                    <td>
                      <span className="admin-price-final">
                        {formatMoney(payment.paid_amount) ?? "0.00"} EGP
                      </span>
                    </td>
                    <td>{payment.date}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
