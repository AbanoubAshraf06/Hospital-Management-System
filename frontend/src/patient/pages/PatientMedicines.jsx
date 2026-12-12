import { useState, useEffect, useCallback } from "react";
import { useAuth } from "../../context/AuthContext";
import PageHeader from "../../components/PageHeader";
import Modal from "../../components/Modal";
import {
  formatDateTime,
  formatMoney,
  renderRewardDiscountBadge,
  renderInsuranceBadge,
} from "../utils/formatters";

export default function PatientMedicines() {
  const { authFetch, isCheckingAuth } = useAuth();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [statusFilter, setStatusFilter] = useState("");

  const [selectedOrder, setSelectedOrder] = useState(null);
  const [canceling, setCanceling] = useState(false);
  const [cancelError, setCancelError] = useState("");

  const fetchOrders = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const response = await authFetch("/api/patient/medicine-orders");
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message || "Failed to load medicine orders");
      }
      setOrders(Array.isArray(result.data) ? result.data : []);
    } catch (err) {
      setError(err.message || "Failed to load medicine orders");
    } finally {
      setLoading(false);
    }
  }, [authFetch]);

  useEffect(() => {
    if (isCheckingAuth) return;
    let active = true;
    authFetch("/api/patient/medicine-orders")
      .then(async (res) => {
        const result = await res.json();
        if (!res.ok) {
          throw new Error(result.message || "Failed to load medicine orders");
        }
        if (active) {
          setOrders(Array.isArray(result.data) ? result.data : []);
          setError("");
        }
      })
      .catch((err) => {
        if (active) {
          setError(err.message || "Failed to load medicine orders");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [authFetch, isCheckingAuth]);

  const filteredOrders = orders.filter((order) => {
    if (statusFilter === "paid" && !order.is_paid) return false;
    if (statusFilter === "unpaid" && order.is_paid) return false;
    return true;
  });

  const handleConfirmCancel = async () => {
    if (!selectedOrder || canceling) return;
    setCancelError("");
    setSuccessMessage("");

    try {
      setCanceling(true);
      const url = `/api/patient/medicine-orders/${selectedOrder.medicine_id}/${encodeURIComponent(selectedOrder.order_time)}`;
      const response = await authFetch(url, {
        method: "DELETE",
        credentials: "include",
      });

      const result = await response.json();
      if (!response.ok) {
        if (response.status === 404 || response.status === 409) {
          await fetchOrders();
        }
        throw new Error(result.message || "Failed to cancel medicine order");
      }

      setSuccessMessage(
        result.message || "Medicine order canceled successfully"
      );
      setSelectedOrder(null);
      await fetchOrders();
    } catch (err) {
      setCancelError(err.message || "Failed to cancel medicine order");
    } finally {
      setCanceling(false);
    }
  };

  return (
    <div className="patient-page">
      <PageHeader
        title="My Medicines"
        subtitle="View your medicine orders and cancel unpaid orders"
      />

      {successMessage && (
        <div className="success-message">{successMessage}</div>
      )}

      <section className="patient-card">
        {error && (
          <div style={{ marginBottom: 12 }}>
            <p className="error-message">⚠ {error}</p>
            <button
              type="button"
              className="patient-btn patient-btn--secondary patient-btn--sm"
              onClick={fetchOrders}
            >
              Retry
            </button>
          </div>
        )}

        <div className="patient-toolbar" style={{ marginBottom: 16 }}>
          <div className="patient-field">
            <label className="patient-label">Filter Orders</label>
            <select
              className="patient-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="">All Orders</option>
              <option value="unpaid">Unpaid</option>
              <option value="paid">Paid</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="patient-note">Loading your medicine orders...</div>
        ) : filteredOrders.length === 0 ? (
          <div className="patient-note">
            {statusFilter
              ? "No medicine orders match your filter."
              : "You have no medicine orders yet."}
          </div>
        ) : (
          <div className="patient-table-wrap">
            <table className="patient-table">
              <thead>
                <tr>
                  <th>Medicine</th>
                  <th>Category</th>
                  <th>Order Time</th>
                  <th>Qty</th>
                  <th>Unit Price</th>
                  <th>Total</th>
                  <th>Discount</th>
                  <th>Insurance</th>
                  <th>Final Price</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.map((order) => {
                  const finalStr = formatMoney(order.final_price);
                  const discountAmtStr = formatMoney(order.discount_amount);

                  return (
                    <tr key={`${order.medicine_id}-${order.order_time}`}>
                      <td>{order.medicine_name}</td>
                      <td>{order.category}</td>
                      <td>{formatDateTime(order.order_time)}</td>
                      <td>{order.quantity}</td>
                      <td>{formatMoney(order.unit_price)} EGP</td>
                      <td>{formatMoney(order.total_price)} EGP</td>
                      <td>
                        {order.is_paid
                          ? "—"
                          : renderRewardDiscountBadge(
                              order.reward_discount_percent,
                              order.discount_type
                            )}
                      </td>
                      <td>
                        {order.is_paid
                          ? "—"
                          : renderInsuranceBadge(order.insurance_percent)}
                      </td>
                      <td>
                        {order.is_paid ? (
                          "—"
                        ) : finalStr !== null ? (
                          <div className="patient-discount-cell">
                            <span className="patient-price-final">
                              {finalStr} EGP
                            </span>
                            {order.discount_percent !== null &&
                              order.discount_percent > 0 &&
                              discountAmtStr !== null && (
                                <span className="patient-discount-type">
                                  {order.discount_percent}% (-{discountAmtStr}{" "}
                                  EGP)
                                </span>
                              )}
                          </div>
                        ) : (
                          "—"
                        )}
                      </td>
                      <td>
                        {order.is_paid ? (
                          <span className="patient-badge patient-badge--green">
                            Paid
                          </span>
                        ) : (
                          <span className="patient-badge patient-badge--amber">
                            Unpaid
                          </span>
                        )}
                      </td>
                      <td>
                        {!order.is_paid ? (
                          <button
                            type="button"
                            className="patient-btn patient-btn--danger patient-btn--sm"
                            onClick={() => {
                              setCancelError("");
                              setSelectedOrder(order);
                            }}
                          >
                            Cancel
                          </button>
                        ) : (
                          "—"
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <Modal
        open={Boolean(selectedOrder)}
        title="Cancel Medicine Order"
        onClose={() => {
          if (!canceling) {
            setSelectedOrder(null);
            setCancelError("");
          }
        }}
      >
        <div className="patient-form-stack">
          {cancelError && <p className="error-message">⚠ {cancelError}</p>}

          <div className="patient-receipt">
            <div className="patient-receipt-row">
              <span>Medicine</span>
              <strong>{selectedOrder?.medicine_name}</strong>
            </div>
            <div className="patient-receipt-row">
              <span>Order Time</span>
              <strong>{formatDateTime(selectedOrder?.order_time)}</strong>
            </div>
            <div className="patient-receipt-row">
              <span>Quantity</span>
              <strong>{selectedOrder?.quantity}</strong>
            </div>
            <div className="patient-receipt-row">
              <span>Estimated Final Price</span>
              <strong>
                {formatMoney(selectedOrder?.final_price) ??
                  formatMoney(selectedOrder?.total_price) ??
                  "0.00"}{" "}
                EGP
              </strong>
            </div>
          </div>

          <div className="patient-note">
            Are you sure you want to cancel this unpaid medicine order?
          </div>

          <div className="patient-actions">
            <button
              type="button"
              className="patient-btn patient-btn--danger"
              onClick={handleConfirmCancel}
              disabled={canceling}
            >
              {canceling ? "Canceling..." : "Confirm Cancel"}
            </button>
            <button
              type="button"
              className="patient-btn patient-btn--secondary"
              onClick={() => {
                setSelectedOrder(null);
                setCancelError("");
              }}
              disabled={canceling}
            >
              Close
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
