import { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import PageHeader from "../../components/PageHeader";
import Modal from "../../components/Modal";

/* 5.15 Discounts Management */
const DISCOUNT_LABELS = {
  FIRST_PAYMENT: "First Payment Discount",
  LOYALTY: "Loyalty Discount",
};

const DISCOUNT_DESCRIPTIONS = {
  FIRST_PAYMENT: "Applied to the patient's first recorded payment.",
  LOYALTY: "A reward for every 10,000 EGP accumulated in recorded payments.",
};

export default function AdminDiscounts() {
  const { authFetch } = useAuth();

  const [discounts, setDiscounts] = useState([]);
  const [loadingDiscounts, setLoadingDiscounts] = useState(true);
  const [discountsError, setDiscountsError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [modalMode, setModalMode] = useState(null);
  const [selectedDiscount, setSelectedDiscount] = useState(null);

  const [editPercent, setEditPercent] = useState("");
  const [editError, setEditError] = useState("");
  const [confirmingEdit, setConfirmingEdit] = useState(false);
  const [savingEdit, setSavingEdit] = useState(false);

  const [discountDetails, setDiscountDetails] = useState(null);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [detailsError, setDetailsError] = useState("");
  const [historySearch, setHistorySearch] = useState("");

  const fetchDiscounts = async () => {
    try {
      setLoadingDiscounts(true);
      setDiscountsError("");
      const response = await authFetch("/api/admin/discounts");
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message || "Failed to load discount settings");
      }
      setDiscounts(Array.isArray(result.data) ? result.data : []);
    } catch (err) {
      setDiscountsError(err.message || "Failed to load discount settings");
    } finally {
      setLoadingDiscounts(false);
    }
  };

  useEffect(() => {
    let active = true;

    (async () => {
      try {
        const response = await authFetch("/api/admin/discounts");
        const result = await response.json();
        if (!response.ok) {
          throw new Error(result.message || "Failed to load discount settings");
        }
        if (active) {
          setDiscounts(Array.isArray(result.data) ? result.data : []);
          setDiscountsError("");
        }
      } catch (err) {
        if (active) {
          setDiscountsError(err.message || "Failed to load discount settings");
        }
      } finally {
        if (active) {
          setLoadingDiscounts(false);
        }
      }
    })();

    return () => {
      active = false;
    };
  }, [authFetch]);

  const closeDiscountModal = () => {
    setModalMode(null);
    setSelectedDiscount(null);
    setEditPercent("");
    setEditError("");
    setConfirmingEdit(false);
    setDiscountDetails(null);
    setDetailsError("");
    setHistorySearch("");
  };

  const openEditModal = (discount) => {
    setSelectedDiscount(discount);
    setEditPercent(String(discount.percent));
    setEditError("");
    setConfirmingEdit(false);
    setModalMode("edit");
  };

  const openDetailsModal = async (discount) => {
    setSelectedDiscount(discount);
    setDiscountDetails(null);
    setDetailsError("");
    setHistorySearch("");
    setModalMode("details");
    setLoadingDetails(true);

    try {
      const response = await authFetch(`/api/admin/discounts/${discount.type}`);
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message || "Failed to load discount details");
      }
      setDiscountDetails(result.data || null);
    } catch (err) {
      setDetailsError(err.message || "Failed to load discount details");
    } finally {
      setLoadingDetails(false);
    }
  };

  const isEditUnchanged =
    selectedDiscount !== null &&
    String(editPercent ?? "").trim() !== "" &&
    Number(String(editPercent).trim()) === Number(selectedDiscount.percent);

  const handleUpdateDiscount = async (event) => {
    event.preventDefault();
    if (!selectedDiscount || savingEdit || isEditUnchanged) return;

    setEditError("");
    setSuccessMessage("");

    const str = String(editPercent ?? "").trim();
    if (str === "") {
      setEditError("Discount percentage is required");
      return;
    }
    const num = Number(str);
    if (Number.isNaN(num)) {
      setEditError("Discount percentage must be a number");
      return;
    }
    if (num < 0) {
      setEditError("Discount percentage cannot be less than 0");
      return;
    }
    if (num > 100) {
      setEditError("Discount percentage cannot exceed 100");
      return;
    }
    if (!/^\d+(\.\d{1,2})?$/.test(str)) {
      setEditError("Discount percentage must have at most two decimal places");
      return;
    }

    if ((num === 0 || num === 100) && !confirmingEdit) {
      setConfirmingEdit(true);
      return;
    }

    try {
      setSavingEdit(true);
      const response = await authFetch(
        `/api/admin/discounts/${selectedDiscount.type}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ percent: num }),
        },
      );

      const result = await response.json();

      if (!response.ok) {
        if (response.status === 404) {
          await fetchDiscounts();
        }
        throw new Error(
          result.message || "Failed to update discount percentage",
        );
      }

      setSuccessMessage(
        result.message || "Discount percentage updated successfully",
      );
      closeDiscountModal();
      await fetchDiscounts();
    } catch (err) {
      setEditError(err.message || "Failed to update discount percentage");
    } finally {
      setSavingEdit(false);
    }
  };

  const filteredUsageHistory = (discountDetails?.usage_history || []).filter(
    (usage) => {
      const query = historySearch.trim().toLowerCase();
      if (!query) return true;

      const nameMatch = (usage.patient_name || "")
        .toLowerCase()
        .includes(query);
      const usernameMatch = (usage.patient_username || "")
        .toLowerCase()
        .includes(query);
      const dateMatch = (usage.date || "").toLowerCase().includes(query);

      return nameMatch || usernameMatch || dateMatch;
    },
  );

  return (
    <div className="admin-page">
      <PageHeader
        title="Discounts Management"
        subtitle="View and update reward discount percentages and inspect usage history"
      />

      {successMessage && (
        <div className="success-message">{successMessage}</div>
      )}

      {discountsError && (
        <section className="admin-card">
          <p className="error-message">⚠ {discountsError}</p>
          <button
            type="button"
            className="admin-btn admin-btn--secondary admin-btn--sm"
            onClick={fetchDiscounts}
          >
            Retry
          </button>
        </section>
      )}

      {loadingDiscounts ? (
        <section className="admin-card">
          <div className="admin-note">Loading discount settings...</div>
        </section>
      ) : discounts.length === 0 ? (
        <section className="admin-card">
          <div className="admin-note">
            Discount settings are unavailable or incomplete.
          </div>
        </section>
      ) : (
        <div className="admin-grid-2">
          {discounts.map((discount) => {
            const isEnabled = discount.percent > 0;
            return (
              <section className="admin-card" key={discount.type}>
                <div className="admin-card-header">
                  <div>
                    <h2 className="admin-card-title">
                      {DISCOUNT_LABELS[discount.type] || discount.type}
                    </h2>
                    <p className="admin-card-desc">
                      {DISCOUNT_DESCRIPTIONS[discount.type] || ""}
                    </p>
                  </div>
                  {isEnabled ? (
                    <span className="admin-badge admin-badge--green">
                      Enabled
                    </span>
                  ) : (
                    <span className="admin-badge admin-badge--slate">
                      Disabled
                    </span>
                  )}
                </div>

                <div className="admin-receipt" style={{ marginBottom: 16 }}>
                  <div className="admin-receipt-row">
                    <span>Current Percentage</span>
                    <strong>{discount.percent}%</strong>
                  </div>
                  {discount.type === "LOYALTY" && (
                    <div className="admin-receipt-row">
                      <span>Loyalty Threshold</span>
                      <strong>10,000 EGP</strong>
                    </div>
                  )}
                </div>

                <div className="admin-actions">
                  <button
                    type="button"
                    className="admin-btn admin-btn--primary admin-btn--sm"
                    onClick={() => openEditModal(discount)}
                  >
                    Update Info
                  </button>
                  <button
                    type="button"
                    className="admin-btn admin-btn--secondary admin-btn--sm"
                    onClick={() => openDetailsModal(discount)}
                  >
                    View Details
                  </button>
                </div>
              </section>
            );
          })}
        </div>
      )}

      {/* Update Discount Percentage Modal */}
      <Modal
        open={modalMode === "edit"}
        title={`Update ${DISCOUNT_LABELS[selectedDiscount?.type] || "Discount"}`}
        onClose={closeDiscountModal}
      >
        <form className="admin-form-stack" onSubmit={handleUpdateDiscount}>
          {editError && <p className="error-message">⚠ {editError}</p>}

          <div className="admin-receipt">
            <div className="admin-receipt-row">
              <span>Discount Type</span>
              <strong>
                {DISCOUNT_LABELS[selectedDiscount?.type] ||
                  selectedDiscount?.type}
              </strong>
            </div>
            <div className="admin-receipt-row">
              <span>Current Percentage</span>
              <strong>{selectedDiscount?.percent}%</strong>
            </div>
          </div>

          <div className="admin-field">
            <label className="admin-label">New Percentage (%)</label>
            <input
              className="admin-input"
              type="number"
              min={0}
              max={100}
              step={0.01}
              value={editPercent}
              onChange={(e) => {
                setEditError("");
                setConfirmingEdit(false);
                setEditPercent(e.target.value);
              }}
              disabled={savingEdit}
            />
          </div>

          {confirmingEdit && (
            <div className="admin-note">
              {Number(editPercent) === 0
                ? "Setting this discount to 0% will disable its monetary benefit for future payments. Previously recorded payments and used reward records will remain unchanged."
                : "Setting this discount to 100% will make eligible future payments free of charge. Are you sure you want to continue?"}
            </div>
          )}

          <div className="admin-note">
            Changes apply to future payments only and do not modify previous
            transactions.
          </div>

          <div className="admin-actions">
            <button
              type="submit"
              className="admin-btn admin-btn--primary"
              disabled={savingEdit || isEditUnchanged}
            >
              {savingEdit
                ? "Saving..."
                : confirmingEdit
                  ? "Confirm Update"
                  : "Save Changes"}
            </button>
            <button
              type="button"
              className="admin-btn admin-btn--secondary"
              onClick={closeDiscountModal}
              disabled={savingEdit}
            >
              Cancel
            </button>
          </div>
        </form>
      </Modal>

      {/* View Discount Details Modal */}
      <Modal
        open={modalMode === "details"}
        title={`${DISCOUNT_LABELS[selectedDiscount?.type] || "Discount"} Details`}
        onClose={closeDiscountModal}
      >
        <div className="admin-form-stack">
          {detailsError && <p className="error-message">⚠ {detailsError}</p>}

          {loadingDetails ? (
            <div className="admin-note">Loading discount details...</div>
          ) : (
            discountDetails && (
              <>
                <div className="admin-receipt">
                  <div className="admin-receipt-row">
                    <span>Current Percentage</span>
                    <strong>{discountDetails.percent}%</strong>
                  </div>
                  <div className="admin-receipt-row">
                    <span>Status</span>
                    {discountDetails.percent > 0 ? (
                      <span className="admin-badge admin-badge--green">
                        Enabled
                      </span>
                    ) : (
                      <span className="admin-badge admin-badge--slate">
                        Disabled
                      </span>
                    )}
                  </div>
                  <div className="admin-receipt-row">
                    <span>Total Usage</span>
                    <strong>{discountDetails.total_usage}</strong>
                  </div>
                  <div className="admin-receipt-row">
                    <span>Unique Patients</span>
                    <strong>{discountDetails.unique_patients}</strong>
                  </div>
                  {discountDetails.type === "LOYALTY" && (
                    <div className="admin-receipt-row">
                      <span>Loyalty Threshold</span>
                      <strong>10,000 EGP</strong>
                    </div>
                  )}
                </div>

                <div className="admin-field">
                  <label className="admin-label">Search Usage History</label>
                  <input
                    className="admin-input"
                    type="text"
                    placeholder="Search by patient name, username, or date (YYYY-MM-DD)"
                    value={historySearch}
                    onChange={(e) => setHistorySearch(e.target.value)}
                  />
                </div>

                {filteredUsageHistory.length === 0 ? (
                  <div className="admin-note">
                    {historySearch.trim()
                      ? "No usage records match your search."
                      : "This discount has not been used yet."}
                  </div>
                ) : (
                  <div className="admin-table-wrap">
                    <table className="admin-table">
                      <thead>
                        <tr>
                          <th>Patient</th>
                          <th>Username</th>
                          <th>Date</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredUsageHistory.map((usage) => (
                          <tr key={usage.discount_id}>
                            <td>
                              {usage.patient_name ||
                                "Patient no longer available"}
                            </td>
                            <td>{usage.patient_username || "—"}</td>
                            <td>{usage.date}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </>
            )
          )}

          <div className="admin-actions">
            <button
              type="button"
              className="admin-btn admin-btn--secondary"
              onClick={closeDiscountModal}
            >
              Close
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
