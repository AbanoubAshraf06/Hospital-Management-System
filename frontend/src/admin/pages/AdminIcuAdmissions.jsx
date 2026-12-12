import { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import PageHeader from "../../components/PageHeader";
import Modal from "../../components/Modal";
import {
  formatSessionDateTime,
  formatDiscountType,
  formatMoney,
} from "../utils/formatters";

/* 5.13 ICU Admissions */
export default function AdminIcuAdmissions() {
  const { authFetch } = useAuth();

  const [admissions, setAdmissions] = useState([]);
  const [loadingAdmissions, setLoadingAdmissions] = useState(true);
  const [admissionsError, setAdmissionsError] = useState("");

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const [detailsOpen, setDetailsOpen] = useState(false);
  const [admissionDetails, setAdmissionDetails] = useState(null);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [detailsError, setDetailsError] = useState("");

  const fetchAdmissions = async () => {
    try {
      setLoadingAdmissions(true);
      setAdmissionsError("");
      const response = await authFetch("/api/admin/icu-admissions");
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message || "Failed to load ICU admissions");
      }
      setAdmissions(Array.isArray(result.data) ? result.data : []);
    } catch (err) {
      setAdmissionsError(err.message || "Failed to load ICU admissions");
    } finally {
      setLoadingAdmissions(false);
    }
  };

  useEffect(() => {
    let active = true;

    (async () => {
      try {
        const response = await authFetch("/api/admin/icu-admissions");
        const result = await response.json();
        if (!response.ok) {
          throw new Error(result.message || "Failed to load ICU admissions");
        }
        if (active) {
          setAdmissions(Array.isArray(result.data) ? result.data : []);
          setAdmissionsError("");
        }
      } catch (err) {
        if (active) {
          setAdmissionsError(err.message || "Failed to load ICU admissions");
        }
      } finally {
        if (active) {
          setLoadingAdmissions(false);
        }
      }
    })();

    return () => {
      active = false;
    };
  }, [authFetch]);

  const openDetailsModal = async (admission) => {
    setDetailsOpen(true);
    setAdmissionDetails(null);
    setDetailsError("");
    setLoadingDetails(true);

    try {
      const response = await authFetch(
        `/api/admin/icu-admissions/${admission.admit_id}`,
      );
      const result = await response.json();
      if (!response.ok) {
        throw new Error(
          result.message || "Failed to load ICU admission details",
        );
      }
      setAdmissionDetails(result.data || null);
    } catch (err) {
      setDetailsError(err.message || "Failed to load ICU admission details");
    } finally {
      setLoadingDetails(false);
    }
  };

  const closeDetailsModal = () => {
    setDetailsOpen(false);
    setAdmissionDetails(null);
    setDetailsError("");
  };

  const filteredAdmissions = admissions.filter((admission) => {
    const query = searchQuery.trim().toLowerCase();
    if (query) {
      const patientMatch = (admission.patient_name || "")
        .toLowerCase()
        .includes(query);
      const roomMatch =
        admission.room_num !== null &&
        admission.room_num !== undefined &&
        String(admission.room_num).includes(query);
      const floorMatch =
        admission.floor !== null &&
        admission.floor !== undefined &&
        String(admission.floor).includes(query);
      if (!patientMatch && !roomMatch && !floorMatch) {
        return false;
      }
    }

    if (statusFilter === "active" && admission.is_active !== true) {
      return false;
    }
    if (statusFilter === "discharged" && admission.is_active !== false) {
      return false;
    }

    return true;
  });

  const formatNullablePrice = (val) =>
    val === null || val === undefined ? "N/A" : `${formatMoney(val)} EGP`;

  return (
    <div className="admin-page">
      <PageHeader
        title="ICU Admissions"
        subtitle="View all ICU admissions and inspect administrative admission details"
      />

      <section className="admin-card">
        {admissionsError && (
          <div style={{ marginBottom: 12 }}>
            <p className="error-message">⚠ {admissionsError}</p>
            <button
              type="button"
              className="admin-btn admin-btn--secondary admin-btn--sm"
              onClick={fetchAdmissions}
            >
              Retry
            </button>
          </div>
        )}

        <div className="admin-toolbar" style={{ marginBottom: 16 }}>
          <div className="admin-field">
            <label className="admin-label">Search Admissions</label>
            <input
              className="admin-input"
              type="text"
              placeholder="Search by patient name, room number, or floor"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="admin-field">
            <label className="admin-label">Status</label>
            <select
              className="admin-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="">All Admissions</option>
              <option value="active">Active</option>
              <option value="discharged">Discharged</option>
            </select>
          </div>
        </div>

        {loadingAdmissions ? (
          <div className="admin-note">Loading ICU admissions...</div>
        ) : filteredAdmissions.length === 0 ? (
          <div className="admin-note">
            {searchQuery.trim() || statusFilter
              ? "No ICU admissions match your filters."
              : "No ICU admissions found."}
          </div>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Patient</th>
                  <th>Room Number</th>
                  <th>Floor</th>
                  <th>Admit Date</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredAdmissions.map((admission) => (
                  <tr key={admission.admit_id}>
                    <td>
                      {admission.patient_name || "Patient no longer available"}
                    </td>
                    <td>
                      {admission.room_id !== null
                        ? admission.room_num
                        : "Room no longer available"}
                    </td>
                    <td>
                      {admission.room_id !== null ? admission.floor : "—"}
                    </td>
                    <td>{formatSessionDateTime(admission.admit_time)}</td>
                    <td>
                      {admission.is_active ? (
                        <span className="admin-badge admin-badge--green">
                          Active
                        </span>
                      ) : (
                        <span className="admin-badge admin-badge--slate">
                          Discharged
                        </span>
                      )}
                    </td>
                    <td>
                      <button
                        type="button"
                        className="admin-btn admin-btn--secondary admin-btn--sm"
                        onClick={() => openDetailsModal(admission)}
                      >
                        View Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <Modal
        open={detailsOpen}
        title="ICU Admission Details"
        onClose={closeDetailsModal}
      >
        <div className="admin-form-stack">
          {detailsError && <p className="error-message">⚠ {detailsError}</p>}

          {loadingDetails ? (
            <div className="admin-note">Loading admission details...</div>
          ) : (
            admissionDetails && (
              <>
                <div className="admin-receipt">
                  <div className="admin-receipt-row">
                    <span>Status</span>
                    {admissionDetails.is_active ? (
                      <span className="admin-badge admin-badge--green">
                        Active
                      </span>
                    ) : (
                      <span className="admin-badge admin-badge--slate">
                        Discharged
                      </span>
                    )}
                  </div>
                  <div className="admin-receipt-row">
                    <span>Patient</span>
                    <strong>
                      {admissionDetails.patient_name ||
                        "Patient no longer available"}
                    </strong>
                  </div>
                  <div className="admin-receipt-row">
                    <span>Patient Phone</span>
                    <strong>{admissionDetails.patient_phone || "—"}</strong>
                  </div>
                  <div className="admin-receipt-row">
                    <span>Emergency Phone</span>
                    <strong>
                      {admissionDetails.emergency_phone || "Not provided"}
                    </strong>
                  </div>
                  <hr className="admin-receipt-divider" />
                  <div className="admin-receipt-row">
                    <span>Supervising Doctor</span>
                    <strong>
                      {admissionDetails.doctor_name ||
                        "Doctor no longer available"}
                    </strong>
                  </div>
                  <div className="admin-receipt-row">
                    <span>Department</span>
                    <strong>
                      {admissionDetails.department_name ||
                        "Department not assigned"}
                    </strong>
                  </div>
                  <hr className="admin-receipt-divider" />
                  <div className="admin-receipt-row">
                    <span>ICU Room</span>
                    <strong>
                      {admissionDetails.room_id !== null
                        ? `Room ${admissionDetails.room_num} — Floor ${admissionDetails.floor}`
                        : "Room no longer available"}
                    </strong>
                  </div>
                  <div className="admin-receipt-row">
                    <span>Admission Time</span>
                    <strong>
                      {formatSessionDateTime(admissionDetails.admit_time)}
                    </strong>
                  </div>
                  <div className="admin-receipt-row">
                    <span>Discharge Time</span>
                    <strong>
                      {admissionDetails.discharge_time
                        ? formatSessionDateTime(admissionDetails.discharge_time)
                        : "Not discharged"}
                    </strong>
                  </div>
                  <div className="admin-receipt-row">
                    <span>Severity Level</span>
                    <strong>{admissionDetails.severity_level}</strong>
                  </div>
                  <div className="admin-receipt-row">
                    <span>Billable Days</span>
                    <strong>{admissionDetails.billable_days}</strong>
                  </div>
                  <hr className="admin-receipt-divider" />
                  <div className="admin-receipt-row">
                    <span>Current Insurance</span>
                    <strong>
                      {admissionDetails.current_insurance
                        ? `${admissionDetails.current_insurance.company_name} (${admissionDetails.current_insurance.coverage_percent}%)`
                        : "No Insurance"}
                    </strong>
                  </div>
                </div>

                {admissionDetails.is_active ? (
                  <>
                    <div className="admin-receipt">
                      <div className="admin-receipt-row">
                        <span>Daily Price</span>
                        <strong>
                          {formatNullablePrice(
                            admissionDetails.current_price_per_day,
                          )}
                        </strong>
                      </div>
                      <div className="admin-receipt-row">
                        <span>Billable Days</span>
                        <strong>{admissionDetails.billable_days}</strong>
                      </div>
                      <div className="admin-receipt-row">
                        <span>Estimated Cost</span>
                        <strong>
                          {formatNullablePrice(admissionDetails.estimated_cost)}
                        </strong>
                      </div>
                      <div className="admin-receipt-row">
                        <span>
                          Reward Discount
                          {formatDiscountType(admissionDetails.discount_type)
                            ? ` (${formatDiscountType(admissionDetails.discount_type)})`
                            : ""}
                        </span>
                        <span className="admin-receipt-discount">
                          {admissionDetails.reward_discount_percent !== null &&
                          admissionDetails.reward_discount_percent !== undefined
                            ? `${admissionDetails.reward_discount_percent}%`
                            : "N/A"}
                        </span>
                      </div>
                      <div className="admin-receipt-row">
                        <span>Insurance Coverage</span>
                        <strong>
                          {admissionDetails.insurance_percent !== null &&
                          admissionDetails.insurance_percent !== undefined
                            ? `${admissionDetails.insurance_percent}%`
                            : "N/A"}
                        </strong>
                      </div>
                      <div className="admin-receipt-row">
                        <span>Combined Discount</span>
                        <span className="admin-receipt-discount">
                          {admissionDetails.discount_percent !== null &&
                          admissionDetails.discount_percent !== undefined
                            ? `${admissionDetails.discount_percent}%`
                            : "N/A"}
                        </span>
                      </div>
                      <div className="admin-receipt-row">
                        <span>Discount Amount</span>
                        <span className="admin-receipt-discount">
                          {admissionDetails.discount_amount !== null &&
                          admissionDetails.discount_amount !== undefined
                            ? `-${formatMoney(admissionDetails.discount_amount)} EGP`
                            : "N/A"}
                        </span>
                      </div>
                      <hr className="admin-receipt-divider" />
                      <div className="admin-receipt-total">
                        <span>Estimated Final Price</span>
                        <span>
                          {formatNullablePrice(admissionDetails.final_price)}
                        </span>
                      </div>
                    </div>

                    <div className="admin-note">
                      Estimated Final Price — Final charges will be calculated
                      at discharge.
                    </div>
                  </>
                ) : (
                  <div className="admin-note">
                    Admission completed. Historical payment breakdown is
                    unavailable.
                  </div>
                )}
              </>
            )
          )}

          <div className="admin-actions">
            <button
              type="button"
              className="admin-btn admin-btn--secondary"
              onClick={closeDetailsModal}
            >
              Close
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
