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
  const [typeFilter, setTypeFilter] = useState("");
  const [dateFilter, setDateFilter] = useState("");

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
    if (query) {
      const nameMatch = (payment.patient_name || "")
        .toLowerCase()
        .includes(query);
      const usernameMatch = (payment.patient_username || "")
        .toLowerCase()
        .includes(query);
      if (!nameMatch && !usernameMatch) {
        return false;
      }
    }

    if (typeFilter && payment.type !== typeFilter) {
      return false;
    }

    if (dateFilter && payment.date !== dateFilter) {
      return false;
    }

    return true;
  });

  return (
    <div className="admin-page">
      <PageHeader
        title="Payments Management"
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
            <label className="admin-label">Search Patient</label>
            <input
              className="admin-input"
              type="text"
              placeholder="Search by patient name or username"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="admin-field">
            <label className="admin-label">Payment Type</label>
            <select
              className="admin-select"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
            >
              <option value="">All Types</option>
              {Object.entries(PAYMENT_TYPE_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          <div className="admin-field">
            <label className="admin-label">Date</label>
            <input
              className="admin-input"
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
            />
          </div>
        </div>

        {loadingPayments ? (
          <div className="admin-note">Loading payments...</div>
        ) : filteredPayments.length === 0 ? (
          <div className="admin-note">
            {searchQuery.trim() || typeFilter || dateFilter
              ? "No payments match your filters."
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
