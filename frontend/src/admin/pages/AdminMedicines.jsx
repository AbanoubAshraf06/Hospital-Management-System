import { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import PageHeader from "../../components/PageHeader";
import Modal from "../../components/Modal";
import {
  formatSessionDateTime,
  formatDiscountType,
  formatMoney,
  renderRewardDiscountBadge,
  renderInsuranceBadge,
} from "../utils/formatters";

/* 5.9 Medicines Management */
function validateMedicineInput({
  name,
  price,
  category,
  checkName = true,
  checkPrice = true,
  checkCategory = true,
}) {
  if (checkName) {
    const trimmedName = String(name ?? "").trim();
    if (!trimmedName) return "Medicine name is required";
    if (trimmedName.length > 100) {
      return "Medicine name must not exceed 100 characters";
    }
  }

  if (checkPrice) {
    const priceStr = String(price ?? "").trim();
    if (priceStr === "") return "Price is required";
    const numPrice = Number(priceStr);
    if (Number.isNaN(numPrice)) return "Price must be a number";
    if (numPrice < 0) return "Price cannot be negative";
    if (numPrice > 99999999.99) return "Price is too large";
    if (!/^\d+(\.\d{1,2})?$/.test(priceStr)) {
      return "Price must have at most 2 decimal places";
    }
  }

  if (checkCategory) {
    const trimmedCategory = String(category ?? "").trim();
    if (!trimmedCategory) return "Category is required";
    if (trimmedCategory.length > 50) {
      return "Category must not exceed 50 characters";
    }
  }

  return "";
}

export default function AdminMedicines() {
  const { authFetch } = useAuth();

  const [medicines, setMedicines] = useState([]);
  const [loadingMedicines, setLoadingMedicines] = useState(true);
  const [medicinesError, setMedicinesError] = useState("");

  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [ordersError, setOrdersError] = useState("");

  const [successMessage, setSuccessMessage] = useState("");

  // Create Medicine form
  const [createData, setCreateData] = useState({
    name: "",
    price: "",
    category: "",
    is_available: true,
  });
  const [createError, setCreateError] = useState("");
  const [creating, setCreating] = useState(false);

  // Medicines search & filters
  const [medSearch, setMedSearch] = useState("");
  const [availabilityFilter, setAvailabilityFilter] = useState("");

  // Orders search
  const [orderSearch, setOrderSearch] = useState("");

  // Modals
  const [modalMode, setModalMode] = useState(null);
  const [selectedMedicine, setSelectedMedicine] = useState(null);
  const [editData, setEditData] = useState({
    name: "",
    price: "",
    category: "",
    is_available: true,
  });
  const [initialEditData, setInitialEditData] = useState(null);
  const [editError, setEditError] = useState("");
  const [confirmingEdit, setConfirmingEdit] = useState(false);
  const [savingEdit, setSavingEdit] = useState(false);

  const [selectedOrder, setSelectedOrder] = useState(null);
  const [loadingPayPreview, setLoadingPayPreview] = useState(false);
  const [payError, setPayError] = useState("");
  const [payingOrder, setPayingOrder] = useState(false);
  const [paymentReceipt, setPaymentReceipt] = useState(null);
  const [expectedPayAmount, setExpectedPayAmount] = useState(null);

  const fetchMedicines = async () => {
    try {
      setLoadingMedicines(true);
      setMedicinesError("");
      const response = await authFetch("/api/admin/medicines");
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to load medicines");
      }

      setMedicines(Array.isArray(result.data) ? result.data : []);
    } catch (err) {
      setMedicinesError(err.message || "Failed to load medicines");
    } finally {
      setLoadingMedicines(false);
    }
  };

  const fetchUnpaidOrders = async () => {
    try {
      setLoadingOrders(true);
      setOrdersError("");
      const response = await authFetch("/api/admin/medicine-orders/unpaid");
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to load unpaid orders");
      }

      const list = Array.isArray(result.data) ? result.data : [];
      setOrders(list);
      return list;
    } catch (err) {
      setOrdersError(err.message || "Failed to load unpaid orders");
      return null;
    } finally {
      setLoadingOrders(false);
    }
  };

  useEffect(() => {
    let active = true;

    (async () => {
      try {
        const [medsRes, ordersRes] = await Promise.all([
          authFetch("/api/admin/medicines"),
          authFetch("/api/admin/medicine-orders/unpaid"),
        ]);

        const medsResult = await medsRes.json();
        if (active) {
          if (!medsRes.ok) {
            setMedicinesError(medsResult.message || "Failed to load medicines");
          } else {
            setMedicines(Array.isArray(medsResult.data) ? medsResult.data : []);
            setMedicinesError("");
          }
          setLoadingMedicines(false);
        }

        const ordersResult = await ordersRes.json();
        if (active) {
          if (!ordersRes.ok) {
            setOrdersError(
              ordersResult.message || "Failed to load unpaid orders",
            );
          } else {
            setOrders(
              Array.isArray(ordersResult.data) ? ordersResult.data : [],
            );
            setOrdersError("");
          }
          setLoadingOrders(false);
        }
      } catch (err) {
        if (active) {
          setMedicinesError(
            (prev) => prev || err.message || "Failed to load medicines",
          );
          setOrdersError(
            (prev) => prev || err.message || "Failed to load unpaid orders",
          );
          setLoadingMedicines(false);
          setLoadingOrders(false);
        }
      }
    })();

    return () => {
      active = false;
    };
  }, [authFetch]);

  const categories = [
    ...new Set(medicines.map((med) => med.category).filter(Boolean)),
  ];

  const handleCreateMedicine = async (event) => {
    event.preventDefault();
    if (creating) return;

    setCreateError("");
    setSuccessMessage("");

    const validationError = validateMedicineInput(createData);
    if (validationError) {
      setCreateError(validationError);
      return;
    }

    const payload = {
      name: createData.name.trim(),
      price: Number(String(createData.price).trim()),
      category: createData.category.trim(),
      is_available: Boolean(createData.is_available),
    };

    try {
      setCreating(true);
      const response = await authFetch("/api/admin/medicines", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to create medicine");
      }

      setCreateData({
        name: "",
        price: "",
        category: "",
        is_available: true,
      });
      setSuccessMessage(result.message || "Medicine created successfully");
      await fetchMedicines();
    } catch (err) {
      setCreateError(err.message || "Failed to create medicine");
    } finally {
      setCreating(false);
    }
  };

  const closeMedicineModal = () => {
    setModalMode(null);
    setSelectedMedicine(null);
    setInitialEditData(null);
    setEditError("");
    setConfirmingEdit(false);
    setSelectedOrder(null);
    setPayError("");
    setPaymentReceipt(null);
    setExpectedPayAmount(null);
  };

  const openEditMedicineModal = (medicine) => {
    const initial = {
      name: medicine.name ?? "",
      price:
        medicine.price !== undefined && medicine.price !== null
          ? String(medicine.price)
          : "",
      category: medicine.category ?? "",
      is_available: Boolean(medicine.is_available),
    };
    setSelectedMedicine(medicine);
    setInitialEditData(initial);
    setEditData(initial);
    setEditError("");
    setConfirmingEdit(false);
    setModalMode("edit");
  };

  const buildMedicinePatchPayload = () => {
    if (!initialEditData) return {};
    const payload = {};

    const trimmedName = editData.name.trim();
    if (trimmedName !== initialEditData.name) {
      payload.name = trimmedName;
    }

    const priceStr = String(editData.price ?? "").trim();
    if (priceStr !== "" && Number(priceStr) !== Number(initialEditData.price)) {
      payload.price = Number(priceStr);
    } else if (priceStr === "" && initialEditData.price !== "") {
      payload.price = "";
    }

    const trimmedCategory = editData.category.trim();
    if (trimmedCategory !== initialEditData.category) {
      payload.category = trimmedCategory;
    }

    if (
      Boolean(editData.is_available) !== Boolean(initialEditData.is_available)
    ) {
      payload.is_available = Boolean(editData.is_available);
    }

    return payload;
  };

  const editPayload = buildMedicinePatchPayload();
  const hasEditChanges = Object.keys(editPayload).length > 0;
  const isPriceChanging =
    initialEditData !== null &&
    String(editData.price ?? "").trim() !== "" &&
    Number(String(editData.price).trim()) !== Number(initialEditData.price);
  const isMarkingUnavailable =
    initialEditData !== null &&
    initialEditData.is_available === true &&
    editData.is_available === false;

  const handleUpdateMedicine = async (event) => {
    event.preventDefault();
    if (!selectedMedicine || !hasEditChanges || savingEdit) return;

    setEditError("");
    setSuccessMessage("");

    const validationError = validateMedicineInput({
      name: editData.name,
      price: editData.price,
      category: editData.category,
      checkName: "name" in editPayload,
      checkPrice: "price" in editPayload,
      checkCategory: "category" in editPayload,
    });
    if (validationError) {
      setEditError(validationError);
      return;
    }

    if ((isPriceChanging || isMarkingUnavailable) && !confirmingEdit) {
      setConfirmingEdit(true);
      return;
    }

    try {
      setSavingEdit(true);
      const response = await authFetch(
        `/api/admin/medicines/${selectedMedicine.medicine_id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(editPayload),
        },
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to update medicine");
      }

      setSuccessMessage(result.message || "Medicine updated successfully");
      closeMedicineModal();
      await Promise.all([fetchMedicines(), fetchUnpaidOrders()]);
    } catch (err) {
      setEditError(err.message || "Failed to update medicine");
    } finally {
      setSavingEdit(false);
    }
  };

  const openPayOrderModal = async (order) => {
    setSelectedOrder(order);
    setPayError("");
    setPaymentReceipt(null);
    setExpectedPayAmount(order.final_price);
    setModalMode("pay-order");
    setLoadingPayPreview(true);

    try {
      const response = await authFetch("/api/admin/medicine-orders/unpaid");
      const result = await response.json();
      if (response.ok && Array.isArray(result.data)) {
        setOrders(result.data);
        const fresh = result.data.find(
          (item) =>
            item.patient_id === order.patient_id &&
            item.medicine_id === order.medicine_id &&
            item.order_time === order.order_time,
        );
        if (fresh) {
          setSelectedOrder(fresh);
          setExpectedPayAmount(fresh.final_price);
        } else {
          setPayError(
            "This medicine order has already been paid or is no longer available.",
          );
        }
      }
    } catch {
      // Keep current snapshot if preview refresh fails
    } finally {
      setLoadingPayPreview(false);
    }
  };

  const handleRecordOrderPayment = async () => {
    if (!selectedOrder || payingOrder) return;
    setPayError("");

    try {
      setPayingOrder(true);
      const url = `/api/admin/medicine-orders/${selectedOrder.patient_id}/${selectedOrder.medicine_id}/${encodeURIComponent(selectedOrder.order_time)}/pay`;
      const response = await authFetch(url, {
        method: "PATCH",
      });

      const result = await response.json();

      if (!response.ok) {
        if (response.status === 409 || response.status === 404) {
          await fetchUnpaidOrders();
        }
        throw new Error(
          result.message || "Failed to record medicine order payment",
        );
      }

      setPaymentReceipt({
        message:
          result.message || "Medicine order payment recorded successfully",
        data: result.data,
        amountChanged:
          expectedPayAmount !== null &&
          result.data?.paid_amount !== undefined &&
          result.data.paid_amount !== expectedPayAmount,
      });
      setModalMode("pay-order-success");
      setSuccessMessage(
        result.message || "Medicine order payment recorded successfully",
      );
      await fetchUnpaidOrders();
    } catch (err) {
      setPayError(err.message || "Failed to record medicine order payment");
    } finally {
      setPayingOrder(false);
    }
  };

  const filteredMedicines = medicines.filter((medicine) => {
    const query = medSearch.trim().toLowerCase();
    if (query) {
      const nameMatch = (medicine.name || "").toLowerCase().includes(query);
      const catMatch = (medicine.category || "").toLowerCase().includes(query);
      if (!nameMatch && !catMatch) return false;
    }

    if (availabilityFilter === "true" && medicine.is_available !== true) {
      return false;
    }
    if (availabilityFilter === "false" && medicine.is_available !== false) {
      return false;
    }

    return true;
  });

  const filteredOrders = orders.filter((order) => {
    const query = orderSearch.trim().toLowerCase();
    if (!query) return true;
    const medMatch = (order.medicine_name || "").toLowerCase().includes(query);
    const patMatch = (order.patient_name || "").toLowerCase().includes(query);
    return medMatch || patMatch;
  });

  return (
    <div className="admin-page">
      <PageHeader title="Medicines Management" />

      {successMessage && (
        <div className="success-message">{successMessage}</div>
      )}

      {/* 1. Create Medicine */}
      <section className="admin-card">
        <div className="admin-card-header">
          <h2 className="admin-card-title">Create Medicine</h2>
        </div>

        {createError && <p className="error-message">⚠ {createError}</p>}

        <form className="admin-form-grid" onSubmit={handleCreateMedicine}>
          <div className="admin-field">
            <label className="admin-label">Medicine Name</label>
            <input
              className="admin-input"
              type="text"
              maxLength={100}
              value={createData.name}
              onChange={(e) => {
                setCreateError("");
                setCreateData((prev) => ({ ...prev, name: e.target.value }));
              }}
              disabled={creating}
            />
          </div>

          <div className="admin-field">
            <label className="admin-label">Medicine Price (EGP)</label>
            <input
              className="admin-input"
              type="number"
              min="0"
              max="99999999.99"
              step="0.01"
              value={createData.price}
              onChange={(e) => {
                setCreateError("");
                setCreateData((prev) => ({ ...prev, price: e.target.value }));
              }}
              disabled={creating}
            />
          </div>

          <div className="admin-field">
            <label className="admin-label">Category</label>
            <input
              className="admin-input"
              type="text"
              list="medicine-category-suggestions"
              maxLength={50}
              value={createData.category}
              onChange={(e) => {
                setCreateError("");
                setCreateData((prev) => ({
                  ...prev,
                  category: e.target.value,
                }));
              }}
              disabled={creating}
            />
            <datalist id="medicine-category-suggestions">
              {categories.map((cat) => (
                <option key={cat} value={cat} />
              ))}
            </datalist>
          </div>

          <div className="admin-field">
            <label className="admin-label">Availability</label>
            <label className="admin-checkbox-field">
              <input
                type="checkbox"
                checked={createData.is_available}
                onChange={(e) => {
                  setCreateError("");
                  setCreateData((prev) => ({
                    ...prev,
                    is_available: e.target.checked,
                  }));
                }}
                disabled={creating}
              />
              <span>Available for ordering</span>
            </label>
          </div>

          <div className="admin-actions">
            <button
              type="submit"
              className="admin-btn admin-btn--primary"
              disabled={creating}
            >
              {creating ? "Adding..." : "Add Medicine"}
            </button>
          </div>
        </form>
      </section>

      {/* 2. All Medicines */}
      <section className="admin-card">
        <div className="admin-card-header">
          <h2 className="admin-card-title">All Medicines</h2>
        </div>

        {medicinesError && (
          <div style={{ marginBottom: 12 }}>
            <p className="error-message">⚠ {medicinesError}</p>
            <button
              type="button"
              className="admin-btn admin-btn--secondary admin-btn--sm"
              onClick={fetchMedicines}
            >
              Retry
            </button>
          </div>
        )}

        <div className="admin-toolbar" style={{ marginBottom: 16 }}>
          <div className="admin-field">
            <label className="admin-label">Search Medicines</label>
            <input
              className="admin-input"
              type="text"
              placeholder="Search by name or category"
              value={medSearch}
              onChange={(e) => setMedSearch(e.target.value)}
            />
          </div>

          <div className="admin-field">
            <label className="admin-label">Availability</label>
            <select
              className="admin-select"
              value={availabilityFilter}
              onChange={(e) => setAvailabilityFilter(e.target.value)}
            >
              <option value="">All</option>
              <option value="true">Available</option>
              <option value="false">Unavailable</option>
            </select>
          </div>
        </div>

        {loadingMedicines ? (
          <div className="admin-note">Loading medicines...</div>
        ) : filteredMedicines.length === 0 ? (
          <div className="admin-note">
            {medSearch.trim() || availabilityFilter
              ? "No medicines match your search or filters."
              : "No medicines found."}
          </div>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Medicine Name</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Availability</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredMedicines.map((medicine) => (
                  <tr key={medicine.medicine_id}>
                    <td>{medicine.name}</td>
                    <td>{medicine.category}</td>
                    <td>{formatMoney(medicine.price)} EGP</td>
                    <td>
                      {medicine.is_available ? (
                        <span className="admin-badge admin-badge--green">
                          Available
                        </span>
                      ) : (
                        <span className="admin-badge admin-badge--red">
                          Unavailable
                        </span>
                      )}
                    </td>
                    <td>
                      <button
                        type="button"
                        className="admin-btn admin-btn--primary admin-btn--sm"
                        onClick={() => openEditMedicineModal(medicine)}
                      >
                        Update Info
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* 3. Unpaid Medicine Orders */}
      <section className="admin-card">
        <div className="admin-card-header">
          <h2 className="admin-card-title">Unpaid Medicine Orders</h2>
        </div>

        {ordersError && (
          <div style={{ marginBottom: 12 }}>
            <p className="error-message">⚠ {ordersError}</p>
            <button
              type="button"
              className="admin-btn admin-btn--secondary admin-btn--sm"
              onClick={fetchUnpaidOrders}
            >
              Retry
            </button>
          </div>
        )}

        <div className="admin-toolbar" style={{ marginBottom: 16 }}>
          <div className="admin-field">
            <label className="admin-label">Search Orders</label>
            <input
              className="admin-input"
              type="text"
              placeholder="Search by medicine or patient name"
              value={orderSearch}
              onChange={(e) => setOrderSearch(e.target.value)}
            />
          </div>
        </div>

        {loadingOrders ? (
          <div className="admin-note">Loading unpaid medicine orders...</div>
        ) : filteredOrders.length === 0 ? (
          <div className="admin-note">
            {orderSearch.trim()
              ? "No unpaid medicine orders match your search."
              : "No unpaid medicine orders found."}
          </div>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Medicine</th>
                  <th>Patient</th>
                  <th>Order Time</th>
                  <th>Qty</th>
                  <th>Unit Price</th>
                  <th>Total</th>
                  <th>Discount</th>
                  <th>Insurance</th>
                  <th>Discount Amount</th>
                  <th>Final Price</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.map((order) => {
                  const canPay = order.can_pay === true;
                  const unitPriceStr = formatMoney(order.unit_price);
                  const totalPriceStr = formatMoney(order.total_price);
                  const discountAmtStr = formatMoney(order.discount_amount);
                  const finalPriceStr = formatMoney(order.final_price);

                  return (
                    <tr
                      key={`${order.patient_id}-${order.medicine_id}-${order.order_time}`}
                    >
                      <td>
                        <div>{order.medicine_name}</div>
                      </td>
                      <td>{order.patient_name}</td>
                      <td>{formatSessionDateTime(order.order_time)}</td>
                      <td>{order.quantity}</td>
                      <td>
                        {unitPriceStr !== null ? `${unitPriceStr} EGP` : "—"}
                      </td>
                      <td>
                        {totalPriceStr !== null ? `${totalPriceStr} EGP` : "—"}
                      </td>
                      <td>
                        {renderRewardDiscountBadge(
                          order.reward_discount_percent,
                          order.discount_type,
                        )}
                      </td>
                      <td>{renderInsuranceBadge(order.insurance_percent)}</td>
                      <td>
                        {discountAmtStr !== null
                          ? `${discountAmtStr} EGP`
                          : "—"}
                      </td>
                      <td>
                        {finalPriceStr !== null ? (
                          <div className="admin-discount-cell">
                            <span className="admin-price-final">
                              {finalPriceStr} EGP
                            </span>
                            {order.discount_percent !== null &&
                              order.discount_percent > 0 && (
                                <span className="admin-discount-type">
                                  Combined {order.discount_percent}%
                                </span>
                              )}
                          </div>
                        ) : (
                          "—"
                        )}
                      </td>
                      <td>
                        <button
                          type="button"
                          className="admin-btn admin-btn--success admin-btn--sm"
                          disabled={!canPay}
                          title={
                            canPay
                              ? "Record medicine order payment"
                              : "Cannot determine payment discount"
                          }
                          onClick={() => openPayOrderModal(order)}
                        >
                          Mark as Paid
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Edit Medicine Modal */}
      <Modal
        open={modalMode === "edit"}
        title="Update Medicine Info"
        onClose={closeMedicineModal}
      >
        <form className="admin-form-stack" onSubmit={handleUpdateMedicine}>
          {editError && <p className="error-message">⚠ {editError}</p>}

          <div className="admin-field">
            <label className="admin-label">Medicine Name</label>
            <input
              className="admin-input"
              type="text"
              maxLength={100}
              value={editData.name}
              onChange={(e) => {
                setEditError("");
                setConfirmingEdit(false);
                setEditData((prev) => ({ ...prev, name: e.target.value }));
              }}
              disabled={savingEdit}
            />
          </div>

          <div className="admin-field">
            <label className="admin-label">Price (EGP)</label>
            <input
              className="admin-input"
              type="number"
              min="0"
              max="99999999.99"
              step="0.01"
              value={editData.price}
              onChange={(e) => {
                setEditError("");
                setConfirmingEdit(false);
                setEditData((prev) => ({ ...prev, price: e.target.value }));
              }}
              disabled={savingEdit}
            />
          </div>

          <div className="admin-field">
            <label className="admin-label">Category</label>
            <input
              className="admin-input"
              type="text"
              list="medicine-category-suggestions"
              maxLength={50}
              value={editData.category}
              onChange={(e) => {
                setEditError("");
                setConfirmingEdit(false);
                setEditData((prev) => ({ ...prev, category: e.target.value }));
              }}
              disabled={savingEdit}
            />
          </div>

          <div className="admin-field">
            <label className="admin-label">Availability</label>
            <label className="admin-checkbox-field">
              <input
                type="checkbox"
                checked={editData.is_available}
                onChange={(e) => {
                  setEditError("");
                  setConfirmingEdit(false);
                  setEditData((prev) => ({
                    ...prev,
                    is_available: e.target.checked,
                  }));
                }}
                disabled={savingEdit}
              />
              <span>Available</span>
            </label>
          </div>

          {confirmingEdit && (
            <div className="admin-note">
              {isPriceChanging && (
                <div>
                  Updating this medicine&apos;s price will also affect existing
                  unpaid orders. Previously recorded payments will not change.
                </div>
              )}
              {isMarkingUnavailable && (
                <div style={{ marginTop: isPriceChanging ? 6 : 0 }}>
                  Patients will not be able to place new orders for this
                  medicine. Existing orders will not be deleted.
                </div>
              )}
            </div>
          )}

          <div className="admin-actions">
            <button
              type="submit"
              className="admin-btn admin-btn--primary"
              disabled={savingEdit || !hasEditChanges}
            >
              {savingEdit
                ? "Saving..."
                : confirmingEdit
                  ? "Confirm Update"
                  : "Save"}
            </button>
            <button
              type="button"
              className="admin-btn admin-btn--secondary"
              onClick={closeMedicineModal}
              disabled={savingEdit}
            >
              Cancel
            </button>
          </div>
        </form>
      </Modal>

      {/* Confirm Medicine Payment Modal */}
      <Modal
        open={modalMode === "pay-order"}
        title="Confirm Medicine Payment"
        onClose={closeMedicineModal}
      >
        <div className="admin-form-stack">
          {payError && <p className="error-message">⚠ {payError}</p>}

          {loadingPayPreview ? (
            <div className="admin-note">Refreshing payment preview...</div>
          ) : (
            <div className="admin-receipt">
              <div className="admin-receipt-row">
                <span>Patient</span>
                <strong>{selectedOrder?.patient_name || "—"}</strong>
              </div>
              <div className="admin-receipt-row">
                <span>Medicine</span>
                <strong>{selectedOrder?.medicine_name || "—"}</strong>
              </div>
              <div className="admin-receipt-row">
                <span>Quantity</span>
                <strong>{selectedOrder?.quantity ?? "—"}</strong>
              </div>
              <div className="admin-receipt-row">
                <span>Unit Price</span>
                <strong>
                  {formatMoney(selectedOrder?.unit_price) !== null
                    ? `${formatMoney(selectedOrder?.unit_price)} EGP`
                    : "—"}
                </strong>
              </div>
              <hr className="admin-receipt-divider" />
              <div className="admin-receipt-row">
                <span>Total Price</span>
                <strong>
                  {formatMoney(selectedOrder?.total_price) !== null
                    ? `${formatMoney(selectedOrder?.total_price)} EGP`
                    : "—"}
                </strong>
              </div>
              <div className="admin-receipt-row">
                <span>
                  Reward Discount
                  {formatDiscountType(selectedOrder?.discount_type)
                    ? ` (${formatDiscountType(selectedOrder?.discount_type)})`
                    : ""}
                </span>
                <span className="admin-receipt-discount">
                  {selectedOrder?.reward_discount_percent !== null &&
                  selectedOrder?.reward_discount_percent !== undefined
                    ? `${selectedOrder.reward_discount_percent}%`
                    : "Unavailable"}
                </span>
              </div>
              <div className="admin-receipt-row">
                <span>Insurance Coverage</span>
                <strong>
                  {selectedOrder?.insurance_percent !== null &&
                  selectedOrder?.insurance_percent !== undefined
                    ? `${selectedOrder.insurance_percent}%`
                    : "Unavailable"}
                </strong>
              </div>
              <div className="admin-receipt-row">
                <span>Combined Discount</span>
                <span className="admin-receipt-discount">
                  {selectedOrder?.discount_percent !== null &&
                  selectedOrder?.discount_percent !== undefined
                    ? `${selectedOrder.discount_percent}%`
                    : "Unavailable"}
                </span>
              </div>
              <div className="admin-receipt-row">
                <span>Discount Amount</span>
                <span className="admin-receipt-discount">
                  {formatMoney(selectedOrder?.discount_amount) !== null
                    ? `-${formatMoney(selectedOrder?.discount_amount)} EGP`
                    : "Unavailable"}
                </span>
              </div>
              <hr className="admin-receipt-divider" />
              <div className="admin-receipt-total">
                <span>Amount to Pay</span>
                <span>
                  {formatMoney(selectedOrder?.final_price) !== null
                    ? `${formatMoney(selectedOrder?.final_price)} EGP`
                    : "Unavailable"}
                </span>
              </div>
            </div>
          )}

          <div className="admin-note">
            Confirm that the patient has paid before recording this payment.
          </div>

          <div className="admin-actions">
            <button
              type="button"
              className="admin-btn admin-btn--success"
              onClick={handleRecordOrderPayment}
              disabled={
                payingOrder ||
                loadingPayPreview ||
                selectedOrder?.can_pay !== true ||
                selectedOrder?.final_price === null
              }
            >
              {payingOrder ? "Recording..." : "Confirm Payment"}
            </button>
            <button
              type="button"
              className="admin-btn admin-btn--secondary"
              onClick={closeMedicineModal}
              disabled={payingOrder}
            >
              Cancel
            </button>
          </div>
        </div>
      </Modal>

      {/* Medicine Payment Receipt Modal */}
      <Modal
        open={modalMode === "pay-order-success"}
        title="Medicine Payment Recorded"
        onClose={closeMedicineModal}
      >
        <div className="admin-form-stack">
          {paymentReceipt?.amountChanged && (
            <div className="admin-note">
              Note: The recorded payment amount differs from the earlier preview
              because price or discount eligibility changed.
            </div>
          )}

          <div className="admin-receipt">
            <div className="admin-receipt-row">
              <span>Medicine</span>
              <strong>{paymentReceipt?.data?.medicine_name || "—"}</strong>
            </div>
            <div className="admin-receipt-row">
              <span>Total Price</span>
              <strong>
                {formatMoney(paymentReceipt?.data?.total_price) !== null
                  ? `${formatMoney(paymentReceipt?.data?.total_price)} EGP`
                  : "—"}
              </strong>
            </div>
            <div className="admin-receipt-row">
              <span>
                Reward Discount
                {formatDiscountType(paymentReceipt?.data?.discount_type)
                  ? ` (${formatDiscountType(paymentReceipt?.data?.discount_type)})`
                  : ""}
              </span>
              <span className="admin-receipt-discount">
                {paymentReceipt?.data?.reward_discount_percent ?? 0}%
              </span>
            </div>
            <div className="admin-receipt-row">
              <span>Insurance Coverage</span>
              <strong>{paymentReceipt?.data?.insurance_percent ?? 0}%</strong>
            </div>
            <div className="admin-receipt-row">
              <span>Combined Discount</span>
              <span className="admin-receipt-discount">
                {paymentReceipt?.data?.discount_percent ?? 0}%
              </span>
            </div>
            <div className="admin-receipt-row">
              <span>Discount Applied</span>
              <span className="admin-receipt-discount">
                -{formatMoney(paymentReceipt?.data?.discount_amount) ?? "0.00"}{" "}
                EGP
              </span>
            </div>
            <hr className="admin-receipt-divider" />
            <div className="admin-receipt-total admin-receipt-total--paid">
              <span>Amount Paid</span>
              <span>
                {formatMoney(paymentReceipt?.data?.paid_amount) ?? "0.00"} EGP
              </span>
            </div>
            <div className="admin-receipt-row">
              <span>Status</span>
              <span className="admin-badge admin-badge--green">Paid</span>
            </div>
          </div>

          <div className="admin-actions">
            <button
              type="button"
              className="admin-btn admin-btn--primary"
              onClick={closeMedicineModal}
            >
              Done
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
