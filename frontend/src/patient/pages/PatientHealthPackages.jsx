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

export default function PatientHealthPackages() {
  const { authFetch, isCheckingAuth } = useAuth();

  const [packages, setPackages] = useState([]);
  const [loadingPackages, setLoadingPackages] = useState(true);
  const [packagesError, setPackagesError] = useState("");

  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [ordersError, setOrdersError] = useState("");

  const [successMessage, setSuccessMessage] = useState("");

  const [selectedPackage, setSelectedPackage] = useState(null);
  const [purchasing, setPurchasing] = useState(false);
  const [purchaseError, setPurchaseError] = useState("");

  const [selectedOrder, setSelectedOrder] = useState(null);
  const [canceling, setCanceling] = useState(false);
  const [cancelError, setCancelError] = useState("");

  const fetchData = useCallback(async () => {
    try {
      setLoadingPackages(true);
      setLoadingOrders(true);
      setPackagesError("");
      setOrdersError("");

      const [pkgsRes, ordersRes] = await Promise.all([
        authFetch("/api/patient/health-packages"),
        authFetch("/api/patient/package-orders"),
      ]);

      const pkgsResult = await pkgsRes.json();
      if (!pkgsRes.ok) {
        setPackagesError(pkgsResult.message || "Failed to load health packages");
      } else {
        setPackages(Array.isArray(pkgsResult.data) ? pkgsResult.data : []);
      }

      const ordersResult = await ordersRes.json();
      if (!ordersRes.ok) {
        setOrdersError(ordersResult.message || "Failed to load package orders");
      } else {
        setOrders(Array.isArray(ordersResult.data) ? ordersResult.data : []);
      }
    } catch (err) {
      setPackagesError((prev) => prev || err.message || "Failed to load data");
      setOrdersError((prev) => prev || err.message || "Failed to load data");
    } finally {
      setLoadingPackages(false);
      setLoadingOrders(false);
    }
  }, [authFetch]);

  useEffect(() => {
    if (!isCheckingAuth) {
      fetchData();
    }
  }, [isCheckingAuth, fetchData]);

  const handleConfirmPurchase = async () => {
    if (!selectedPackage || purchasing) return;
    setPurchaseError("");
    setSuccessMessage("");

    try {
      setPurchasing(true);
      const response = await authFetch(
        `/api/patient/health-packages/${selectedPackage.package_id}/purchase`,
        {
          method: "POST",
          credentials: "include",
        }
      );

      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message || "Failed to order health package");
      }

      const finalStr = formatMoney(result.data?.final_price);
      setSuccessMessage(
        finalStr !== null
          ? `${result.message || "Health package ordered successfully"} (Estimated Final Price: ${finalStr} EGP)`
          : result.message || "Health package ordered successfully"
      );
      setSelectedPackage(null);
      await fetchData();
    } catch (err) {
      setPurchaseError(err.message || "Failed to order health package");
    } finally {
      setPurchasing(false);
    }
  };

  const handleConfirmCancelOrder = async () => {
    if (!selectedOrder || canceling) return;
    setCancelError("");
    setSuccessMessage("");

    try {
      setCanceling(true);
      const url = `/api/patient/package-orders/${selectedOrder.package_id}/${encodeURIComponent(selectedOrder.order_time)}`;
      const response = await authFetch(url, {
        method: "DELETE",
        credentials: "include",
      });

      const result = await response.json();
      if (!response.ok) {
        if (response.status === 404 || response.status === 409) {
          await fetchData();
        }
        throw new Error(result.message || "Failed to cancel package order");
      }

      setSuccessMessage(
        result.message || "Package order canceled successfully"
      );
      setSelectedOrder(null);
      await fetchData();
    } catch (err) {
      setCancelError(err.message || "Failed to cancel package order");
    } finally {
      setCanceling(false);
    }
  };

  const renderDepartments = (depts) => {
    if (!Array.isArray(depts) || depts.length === 0) return "—";
    return (
      <div className="patient-actions">
        {depts.map((dept) => (
          <span
            key={dept.department_id}
            className="patient-badge patient-badge--slate"
          >
            {dept.name} ×{dept.quantity}
          </span>
        ))}
      </div>
    );
  };

  return (
    <div className="patient-page">
      <PageHeader
        title="Health Packages"
        subtitle="Browse hospital health packages and manage your package orders"
      />

      {successMessage && (
        <div className="success-message">{successMessage}</div>
      )}

      {/* 1. Available Health Packages */}
      <section className="patient-card">
        <div className="patient-card-header">
          <h2 className="patient-card-title">Available Health Packages</h2>
        </div>

        {packagesError && (
          <div style={{ marginBottom: 12 }}>
            <p className="error-message">⚠ {packagesError}</p>
            <button
              type="button"
              className="patient-btn patient-btn--secondary patient-btn--sm"
              onClick={fetchData}
            >
              Retry
            </button>
          </div>
        )}

        {loadingPackages ? (
          <div className="patient-note">Loading health packages...</div>
        ) : packages.length === 0 ? (
          <div className="patient-note">
            No health packages available at the moment.
          </div>
        ) : (
          <div className="patient-grid-2">
            {packages.map((pkg) => (
              <div className="patient-session-box" key={pkg.package_id}>
                <div className="patient-session-box-top">
                  <div>
                    <h3 className="patient-session-doctor">Health Package</h3>
                    <div className="patient-card-desc">
                      {pkg.total_sessions} Total Sessions
                    </div>
                  </div>
                  <span className="patient-session-price">
                    {formatMoney(pkg.price)} EGP
                  </span>
                </div>

                <div>{renderDepartments(pkg.departments)}</div>

                <div className="patient-note">
                  Appointment times will be scheduled by the hospital
                  administration after ordering.
                </div>

                <div className="patient-actions">
                  <button
                    type="button"
                    className="patient-btn patient-btn--primary"
                    onClick={() => {
                      setPurchaseError("");
                      setSelectedPackage(pkg);
                    }}
                  >
                    Order Package
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 2. My Package Orders */}
      <section className="patient-card">
        <div className="patient-card-header">
          <h2 className="patient-card-title">My Health Package Orders</h2>
        </div>

        {ordersError && (
          <div style={{ marginBottom: 12 }}>
            <p className="error-message">⚠ {ordersError}</p>
          </div>
        )}

        {loadingOrders ? (
          <div className="patient-note">Loading your package orders...</div>
        ) : orders.length === 0 ? (
          <div className="patient-note">
            You have not ordered any health packages yet.
          </div>
        ) : (
          <div className="patient-table-wrap">
            <table className="patient-table">
              <thead>
                <tr>
                  <th>Order Time</th>
                  <th>Departments</th>
                  <th>Sessions</th>
                  <th>Base Price</th>
                  <th>Discount</th>
                  <th>Insurance</th>
                  <th>Final Price</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => {
                  const finalStr = formatMoney(order.final_price);
                  const discountAmtStr = formatMoney(order.discount_amount);

                  return (
                    <tr key={`${order.package_id}-${order.order_time}`}>
                      <td>{formatDateTime(order.order_time)}</td>
                      <td>{renderDepartments(order.departments)}</td>
                      <td>{order.total_sessions}</td>
                      <td>{formatMoney(order.price)} EGP</td>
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

      {/* Confirm Package Order Modal */}
      <Modal
        open={Boolean(selectedPackage)}
        title="Confirm Health Package Order"
        onClose={() => {
          if (!purchasing) {
            setSelectedPackage(null);
            setPurchaseError("");
          }
        }}
      >
        <div className="patient-form-stack">
          {purchaseError && <p className="error-message">⚠ {purchaseError}</p>}

          <div className="patient-receipt">
            <div className="patient-receipt-row">
              <span>Total Sessions</span>
              <strong>{selectedPackage?.total_sessions ?? 0}</strong>
            </div>
            <div className="patient-receipt-row">
              <span>Base Price</span>
              <strong>
                {formatMoney(selectedPackage?.price) ?? "0.00"} EGP
              </strong>
            </div>
            <div>{renderDepartments(selectedPackage?.departments || [])}</div>
          </div>

          <div className="patient-note">
            An admin will later select the specific appointment times and record
            your payment with any applicable insurance and reward discounts.
          </div>

          <div className="patient-actions">
            <button
              type="button"
              className="patient-btn patient-btn--primary"
              onClick={handleConfirmPurchase}
              disabled={purchasing}
            >
              {purchasing ? "Ordering..." : "Confirm Order"}
            </button>
            <button
              type="button"
              className="patient-btn patient-btn--secondary"
              onClick={() => {
                setSelectedPackage(null);
                setPurchaseError("");
              }}
              disabled={purchasing}
            >
              Cancel
            </button>
          </div>
        </div>
      </Modal>

      {/* Cancel Package Order Modal */}
      <Modal
        open={Boolean(selectedOrder)}
        title="Cancel Package Order"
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
              <span>Order Time</span>
              <strong>{formatDateTime(selectedOrder?.order_time)}</strong>
            </div>
            <div className="patient-receipt-row">
              <span>Total Sessions</span>
              <strong>{selectedOrder?.total_sessions ?? 0}</strong>
            </div>
            <div className="patient-receipt-row">
              <span>Estimated Price</span>
              <strong>
                {formatMoney(selectedOrder?.final_price) ??
                  formatMoney(selectedOrder?.price) ??
                  "0.00"}{" "}
                EGP
              </strong>
            </div>
          </div>

          <div className="patient-note">
            Are you sure you want to cancel this unpaid health package order?
          </div>

          <div className="patient-actions">
            <button
              type="button"
              className="patient-btn patient-btn--danger"
              onClick={handleConfirmCancelOrder}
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
