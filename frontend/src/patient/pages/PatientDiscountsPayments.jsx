import { useState, useEffect, useCallback } from "react";
import { useAuth } from "../../context/AuthContext";
import PageHeader from "../../components/PageHeader";
import { formatMoney } from "../utils/formatters";

const DISCOUNT_LABELS = {
  FIRST_PAYMENT: "First Payment Discount",
  LOYALTY: "Loyalty Discount",
};

const DISCOUNT_DESCRIPTIONS = {
  FIRST_PAYMENT: "Applied automatically to your first recorded payment.",
  LOYALTY: "A reward earned for every 10,000 EGP accumulated in recorded payments.",
};

const PAYMENT_TYPE_LABELS = {
  SESSION: "Session",
  ICU_ADMISSION: "ICU Admission",
  ICU: "ICU Admission",
  HEALTH_PACKAGE: "Health Package",
  PACKAGE: "Health Package",
  MEDICINE: "Medicine",
};

export default function PatientDiscountsPayments() {
  const { authFetch, isCheckingAuth } = useAuth();

  const [discounts, setDiscounts] = useState([]);
  const [summary, setSummary] = useState(null);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchAll = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [discRes, sumRes, payRes] = await Promise.all([
        authFetch("/api/patient/discounts/settings"),
        authFetch("/api/patient/payments/summary"),
        authFetch("/api/patient/payments"),
      ]);

      const discResult = await discRes.json();
      const sumResult = await sumRes.json();
      const payResult = await payRes.json();

      if (!discRes.ok) {
        throw new Error(discResult.message || "Failed to load discounts");
      }
      if (!sumRes.ok) {
        throw new Error(sumResult.message || "Failed to load payment summary");
      }
      if (!payRes.ok) {
        throw new Error(payResult.message || "Failed to load payment history");
      }

      setDiscounts(Array.isArray(discResult.data) ? discResult.data : []);
      setSummary(sumResult.data || null);
      setPayments(Array.isArray(payResult.data) ? payResult.data : []);
    } catch (err) {
      setError(err.message || "Failed to load discounts and payments");
    } finally {
      setLoading(false);
    }
  }, [authFetch]);

  useEffect(() => {
    if (isCheckingAuth) return;
    let active = true;

    Promise.all([
      authFetch("/api/patient/discounts/settings"),
      authFetch("/api/patient/payments/summary"),
      authFetch("/api/patient/payments"),
    ])
      .then(async ([discRes, sumRes, payRes]) => {
        const [discResult, sumResult, payResult] = await Promise.all([
          discRes.json(),
          sumRes.json(),
          payRes.json(),
        ]);

        if (!discRes.ok) {
          throw new Error(discResult.message || "Failed to load discounts");
        }
        if (!sumRes.ok) {
          throw new Error(sumResult.message || "Failed to load payment summary");
        }
        if (!payRes.ok) {
          throw new Error(payResult.message || "Failed to load payment history");
        }

        if (active) {
          setDiscounts(Array.isArray(discResult.data) ? discResult.data : []);
          setSummary(sumResult.data || null);
          setPayments(Array.isArray(payResult.data) ? payResult.data : []);
          setError("");
        }
      })
      .catch((err) => {
        if (active) {
          setError(err.message || "Failed to load discounts and payments");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [authFetch, isCheckingAuth]);

  return (
    <div className="patient-page">
      <PageHeader
        title="Discounts & Payments"
      />

      {error && (
        <section className="patient-card">
          <p className="error-message">⚠ {error}</p>
          <button
            type="button"
            className="patient-btn patient-btn--secondary patient-btn--sm"
            onClick={fetchAll}
          >
            Retry
          </button>
        </section>
      )}

      {/* 1. Hospital Discounts (2 Boxes Side by Side) */}
      {loading ? (
        <section className="patient-card">
          <div className="patient-note">Loading hospital discounts...</div>
        </section>
      ) : (
        <div className="patient-grid-2">
          {discounts.map((discount) => {
            const isEnabled = discount.percent > 0;
            return (
              <section className="patient-card" key={discount.type}>
                <div className="patient-card-header">
                  <div>
                    <h2 className="patient-card-title">
                      {DISCOUNT_LABELS[discount.type] || discount.type}
                    </h2>
                    <p className="patient-card-desc">
                      {DISCOUNT_DESCRIPTIONS[discount.type] || ""}
                    </p>
                  </div>
                  {isEnabled ? (
                    <span className="patient-badge patient-badge--green">
                      Enabled
                    </span>
                  ) : (
                    <span className="patient-badge patient-badge--slate">
                      Disabled
                    </span>
                  )}
                </div>

                <div className="patient-receipt">
                  <div className="patient-receipt-row">
                    <span>Discount Percentage</span>
                    <strong className="patient-session-price">
                      {discount.percent}%
                    </strong>
                  </div>
                  {discount.type === "LOYALTY" && (
                    <div className="patient-receipt-row">
                      <span>Loyalty Threshold</span>
                      <strong>10,000 EGP</strong>
                    </div>
                  )}
                </div>
              </section>
            );
          })}
        </div>
      )}

      {/* 2. Payment Summary */}
      <section className="patient-card">
        <div className="patient-card-header">
          <h2 className="patient-card-title">Payment Summary</h2>
        </div>

        {loading ? (
          <div className="patient-note">Loading payment summary...</div>
        ) : !summary ? (
          <div className="patient-note">Payment summary unavailable.</div>
        ) : (
          <div className="patient-form-stack">
            <div className="patient-grid-3">
              <div className="patient-stat-card">
                <span className="patient-stat-label">Total Fees</span>
                <span className="patient-stat-value">
                  {formatMoney(summary.total_fees) ?? "0.00"} EGP
                </span>
                <span className="patient-stat-sub">
                  Total billed across all services
                </span>
              </div>

              <div className="patient-stat-card">
                <span className="patient-stat-label">Total Paid</span>
                <span className="patient-stat-value">
                  {formatMoney(summary.total_paid) ?? "0.00"} EGP
                </span>
                <span className="patient-stat-sub">
                  {summary.payment_count ?? 0} completed payments
                </span>
              </div>

              <div className="patient-stat-card">
                <span className="patient-stat-label">Unpaid Fees</span>
                <span className="patient-stat-value">
                  {formatMoney(summary.unpaid_fees) ?? "0.00"} EGP
                </span>
                <span className="patient-stat-sub">
                  Pending before checkout discounts
                </span>
              </div>
            </div>

            {summary.unpaid_breakdown && (
              <div className="patient-receipt">
                <div className="patient-receipt-row">
                  <span>Unpaid Sessions</span>
                  <strong>
                    {summary.unpaid_breakdown.sessions?.count ?? 0} items —{" "}
                    {formatMoney(summary.unpaid_breakdown.sessions?.amount) ??
                      "0.00"}{" "}
                    EGP
                  </strong>
                </div>
                <div className="patient-receipt-row">
                  <span>Unpaid Medicine Orders</span>
                  <strong>
                    {summary.unpaid_breakdown.medicine_orders?.count ?? 0} items
                    —{" "}
                    {formatMoney(
                      summary.unpaid_breakdown.medicine_orders?.amount
                    ) ?? "0.00"}{" "}
                    EGP
                  </strong>
                </div>
                <div className="patient-receipt-row">
                  <span>Unpaid Health Packages</span>
                  <strong>
                    {summary.unpaid_breakdown.package_orders?.count ?? 0} items
                    —{" "}
                    {formatMoney(
                      summary.unpaid_breakdown.package_orders?.amount
                    ) ?? "0.00"}{" "}
                    EGP
                  </strong>
                </div>
                <div className="patient-receipt-row">
                  <span>Active ICU Admissions</span>
                  <strong>
                    {summary.unpaid_breakdown.icu_admissions?.count ?? 0} items
                    —{" "}
                    {formatMoney(
                      summary.unpaid_breakdown.icu_admissions?.amount
                    ) ?? "0.00"}{" "}
                    EGP
                  </strong>
                </div>
              </div>
            )}
          </div>
        )}
      </section>

      {/* 3. Payment History Table */}
      <section className="patient-card">
        <div className="patient-card-header">
          <h2 className="patient-card-title">Payment History</h2>
        </div>

        {loading ? (
          <div className="patient-note">Loading payment history...</div>
        ) : payments.length === 0 ? (
          <div className="patient-note">No payments recorded yet.</div>
        ) : (
          <div className="patient-table-wrap">
            <table className="patient-table">
              <thead>
                <tr>
                  <th>Type</th>
                  <th>Paid Amount</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {payments.map((payment) => (
                  <tr key={payment.payment_id}>
                    <td>
                      <span className="patient-badge patient-badge--blue">
                        {PAYMENT_TYPE_LABELS[payment.type] || payment.type}
                      </span>
                    </td>
                    <td>
                      <span className="patient-price-final">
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
