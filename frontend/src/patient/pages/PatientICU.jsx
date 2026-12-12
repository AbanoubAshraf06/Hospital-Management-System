import { useState, useEffect, useCallback } from "react";
import { useAuth } from "../../context/AuthContext";
import PageHeader from "../../components/PageHeader";
import {
  formatDateTime,
  formatMoney,
  renderRewardDiscountBadge,
  renderInsuranceBadge,
} from "../utils/formatters";

function getSeverityBadgeClass(level) {
  const normalized = String(level || "").toUpperCase();
  if (normalized === "CRITICAL" || normalized === "HIGH") {
    return "patient-badge patient-badge--red";
  }
  if (normalized === "MODERATE") {
    return "patient-badge patient-badge--amber";
  }
  return "patient-badge patient-badge--slate";
}

export default function PatientICU() {
  const { authFetch, isCheckingAuth } = useAuth();

  const [admissions, setAdmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchAdmissions = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const response = await authFetch("/api/patient/icu-admissions");
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message || "Failed to retrieve ICU admissions");
      }
      setAdmissions(Array.isArray(result.data) ? result.data : []);
    } catch (err) {
      setError(err.message || "Failed to retrieve ICU admissions");
    } finally {
      setLoading(false);
    }
  }, [authFetch]);

  useEffect(() => {
    if (isCheckingAuth) return;
    let active = true;
    authFetch("/api/patient/icu-admissions")
      .then(async (res) => {
        const result = await res.json();
        if (!res.ok) {
          throw new Error(
            result.message || "Failed to retrieve ICU admissions"
          );
        }
        if (active) {
          setAdmissions(Array.isArray(result.data) ? result.data : []);
          setError("");
        }
      })
      .catch((err) => {
        if (active) {
          setError(err.message || "Failed to retrieve ICU admissions");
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
        title="ICU Admissions"
      />

      {error && (
        <section className="patient-card">
          <p className="error-message">⚠ {error}</p>
          <button
            type="button"
            className="patient-btn patient-btn--secondary patient-btn--sm"
            onClick={fetchAdmissions}
          >
            Retry
          </button>
        </section>
      )}

      {loading ? (
        <section className="patient-card">
          <div className="patient-note">Loading ICU admissions...</div>
        </section>
      ) : admissions.length === 0 ? (
        <section className="patient-card">
          <div className="patient-note">No ICU admissions recorded.</div>
        </section>
      ) : (
        <div className="patient-grid-2">
          {admissions.map((adm) => {
            const roomLabel =
              adm.room_num !== null && adm.floor !== null
                ? `Room ${adm.room_num}, Floor ${adm.floor}`
                : "Room no longer available";
            const dailyPriceStr = formatMoney(adm.current_price_per_day);
            const estCostStr = formatMoney(adm.estimated_cost);
            const discountAmtStr = formatMoney(adm.discount_amount);
            const finalPriceStr = formatMoney(adm.final_price);

            return (
              <section className="patient-session-box" key={adm.admit_id}>
                <div className="patient-session-box-top">
                  <div>
                    <h3 className="patient-session-doctor">{roomLabel}</h3>
                    <div className="patient-card-desc">
                      {adm.doctor_name
                        ? `Supervisor: Dr. ${adm.doctor_name}`
                        : "Doctor no longer available"}
                    </div>
                  </div>
                  <div className="patient-actions">
                    <span className={getSeverityBadgeClass(adm.severity_level)}>
                      Severity Level: {adm.severity_level}
                    </span>
                    {adm.is_active ? (
                      <span className="patient-badge patient-badge--green">
                        Active
                      </span>
                    ) : (
                      <span className="patient-badge patient-badge--slate">
                        Discharged
                      </span>
                    )}
                  </div>
                </div>

                <div className="patient-session-meta">
                  <div>
                    <strong>Admit Time:</strong>{" "}
                    {formatDateTime(adm.admit_time)}
                  </div>
                  <div>
                    <strong>Discharge Time:</strong>{" "}
                    {adm.discharge_time
                      ? formatDateTime(adm.discharge_time)
                      : "Currently Admitted"}
                  </div>
                  <div>
                    <strong>Billable Days:</strong> {adm.billable_days}
                  </div>
                </div>

                {adm.is_active ? (
                  <div className="patient-receipt">
                    <div className="patient-receipt-row">
                      <span>Daily Room Rate</span>
                      <strong>
                        {dailyPriceStr !== null
                          ? `${dailyPriceStr} EGP / Day`
                          : "—"}
                      </strong>
                    </div>
                    <div className="patient-receipt-row">
                      <span>Estimated Cost ({adm.billable_days} days)</span>
                      <strong>
                        {estCostStr !== null ? `${estCostStr} EGP` : "—"}
                      </strong>
                    </div>
                    <div className="patient-receipt-row">
                      <span>Reward Discount</span>
                      <span>
                        {renderRewardDiscountBadge(
                          adm.reward_discount_percent,
                          adm.discount_type
                        )}
                      </span>
                    </div>
                    <div className="patient-receipt-row">
                      <span>Insurance Coverage</span>
                      <span>{renderInsuranceBadge(adm.insurance_percent)}</span>
                    </div>
                    {adm.discount_percent !== null &&
                      adm.discount_percent > 0 &&
                      discountAmtStr !== null && (
                        <div className="patient-receipt-row">
                          <span>
                            Combined Discount ({adm.discount_percent}%)
                          </span>
                          <span className="patient-receipt-discount">
                            -{discountAmtStr} EGP
                          </span>
                        </div>
                      )}
                    <hr className="patient-receipt-divider" />
                    <div className="patient-receipt-total">
                      <span>Estimated Final Price</span>
                      <span className="patient-session-price">
                        {finalPriceStr !== null ? `${finalPriceStr} EGP` : "—"}
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="patient-note">
                    Admission completed. Final charges were recorded upon
                    discharge.
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
