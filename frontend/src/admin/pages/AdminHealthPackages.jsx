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

/* 5.11 Health Packages Management */
function sessionsOverlap(first, second) {
  return (
    first.start_time < second.end_time && first.end_time > second.start_time
  );
}

function validatePackagePrice(priceValue) {
  const priceStr = String(priceValue ?? "").trim();
  if (priceStr === "") return "Price is required";
  const numPrice = Number(priceStr);
  if (Number.isNaN(numPrice)) return "Price must be a number";
  if (numPrice < 0) return "Price cannot be negative";
  if (numPrice > 99999999.99) return "Price is too large";
  if (!/^\d+(\.\d{1,2})?$/.test(priceStr)) {
    return "Price must have at most 2 decimal places";
  }
  return "";
}

export default function AdminHealthPackages() {
  const { authFetch } = useAuth();

  const [packages, setPackages] = useState([]);
  const [loadingPackages, setLoadingPackages] = useState(true);
  const [packagesError, setPackagesError] = useState("");

  const [packageOrders, setPackageOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [ordersError, setOrdersError] = useState("");

  const [departments, setDepartments] = useState([]);
  const [sessions, setSessions] = useState([]);

  const [successMessage, setSuccessMessage] = useState("");

  // Create package state
  const [createPrice, setCreatePrice] = useState("");
  const [createDepts, setCreateDepts] = useState([
    { department_id: "", quantity: "1" },
  ]);
  const [createError, setCreateError] = useState("");
  const [creating, setCreating] = useState(false);

  // Order search
  const [orderSearch, setOrderSearch] = useState("");

  // Modals
  const [modalMode, setModalMode] = useState(null);
  const [selectedPackage, setSelectedPackage] = useState(null);
  const [editPrice, setEditPrice] = useState("");
  const [editError, setEditError] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);

  const [deleteError, setDeleteError] = useState("");
  const [deleting, setDeleting] = useState(false);

  // Book & Pay modal state
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [selectedSlots, setSelectedSlots] = useState({});
  const [loadingBookModal, setLoadingBookModal] = useState(false);
  const [payError, setPayError] = useState("");
  const [payingOrder, setPayingOrder] = useState(false);
  const [paymentReceipt, setPaymentReceipt] = useState(null);
  const [expectedPayAmount, setExpectedPayAmount] = useState(null);

  const fetchPackages = async () => {
    try {
      setLoadingPackages(true);
      setPackagesError("");
      const response = await authFetch("/api/admin/health-packages");
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message || "Failed to load health packages");
      }
      setPackages(Array.isArray(result.data) ? result.data : []);
    } catch (err) {
      setPackagesError(err.message || "Failed to load health packages");
    } finally {
      setLoadingPackages(false);
    }
  };

  const fetchPackageOrders = async () => {
    try {
      setLoadingOrders(true);
      setOrdersError("");
      const response = await authFetch("/api/admin/package-orders/unpaid");
      const result = await response.json();
      if (!response.ok) {
        throw new Error(
          result.message || "Failed to load unpaid package orders",
        );
      }
      const list = Array.isArray(result.data) ? result.data : [];
      setPackageOrders(list);
      return list;
    } catch (err) {
      setOrdersError(err.message || "Failed to load unpaid package orders");
      return null;
    } finally {
      setLoadingOrders(false);
    }
  };

  const fetchSessionsForPackages = async () => {
    try {
      const response = await authFetch("/api/admin/sessions");
      const result = await response.json();
      if (response.ok && Array.isArray(result.data)) {
        setSessions(result.data);
        return result.data;
      }
      return null;
    } catch {
      return null;
    }
  };

  useEffect(() => {
    let active = true;

    (async () => {
      try {
        const [pkgsRes, ordersRes, deptsRes] = await Promise.all([
          authFetch("/api/admin/health-packages"),
          authFetch("/api/admin/package-orders/unpaid"),
          authFetch("/api/admin/departments"),
        ]);

        const pkgsResult = await pkgsRes.json();
        if (active) {
          if (!pkgsRes.ok) {
            setPackagesError(
              pkgsResult.message || "Failed to load health packages",
            );
          } else {
            setPackages(Array.isArray(pkgsResult.data) ? pkgsResult.data : []);
            setPackagesError("");
          }
          setLoadingPackages(false);
        }

        const ordersResult = await ordersRes.json();
        if (active) {
          if (!ordersRes.ok) {
            setOrdersError(
              ordersResult.message || "Failed to load unpaid package orders",
            );
          } else {
            setPackageOrders(
              Array.isArray(ordersResult.data) ? ordersResult.data : [],
            );
            setOrdersError("");
          }
          setLoadingOrders(false);
        }

        if (deptsRes.ok) {
          const deptsResult = await deptsRes.json();
          const deptsList = Array.isArray(deptsResult.data)
            ? deptsResult.data
            : [];
          if (active) {
            setDepartments(deptsList);
            if (deptsList.length > 0) {
              setCreateDepts([
                {
                  department_id: String(deptsList[0].department_id),
                  quantity: "1",
                },
              ]);
            }
          }
        }
      } catch (err) {
        if (active) {
          setPackagesError(
            (prev) => prev || err.message || "Failed to load health packages",
          );
          setOrdersError(
            (prev) =>
              prev || err.message || "Failed to load unpaid package orders",
          );
          setLoadingPackages(false);
          setLoadingOrders(false);
        }
      }
    })();

    return () => {
      active = false;
    };
  }, [authFetch]);

  const handleAddDeptRow = () => {
    setCreateError("");
    const usedIds = new Set(createDepts.map((d) => String(d.department_id)));
    const nextDept = departments.find(
      (d) => !usedIds.has(String(d.department_id)),
    );
    setCreateDepts((prev) => [
      ...prev,
      {
        department_id: nextDept ? String(nextDept.department_id) : "",
        quantity: "1",
      },
    ]);
  };

  const handleRemoveDeptRow = (index) => {
    setCreateError("");
    setCreateDepts((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleDeptRowChange = (index, field, value) => {
    setCreateError("");
    setCreateDepts((prev) =>
      prev.map((row, idx) =>
        idx === index ? { ...row, [field]: value } : row,
      ),
    );
  };

  const totalCreateSessions = createDepts.reduce((sum, row) => {
    const qty = Number(row.quantity);
    return sum + (Number.isInteger(qty) && qty > 0 ? qty : 0);
  }, 0);

  const handleCreatePackage = async (event) => {
    event.preventDefault();
    if (creating) return;

    setCreateError("");
    setSuccessMessage("");

    const priceErr = validatePackagePrice(createPrice);
    if (priceErr) {
      setCreateError(priceErr);
      return;
    }

    if (createDepts.length === 0) {
      setCreateError("At least one department is required");
      return;
    }

    const seenDepts = new Set();
    const formattedDepts = [];
    for (const row of createDepts) {
      const deptId = Number(row.department_id);
      const qty = Number(row.quantity);
      if (!row.department_id || !Number.isInteger(deptId) || deptId <= 0) {
        setCreateError("Please select a department for each row");
        return;
      }
      if (seenDepts.has(deptId)) {
        setCreateError("Duplicate departments are not allowed");
        return;
      }
      if (!Number.isInteger(qty) || qty < 1) {
        setCreateError("Session quantity must be a positive integer");
        return;
      }
      seenDepts.add(deptId);
      formattedDepts.push({ department_id: deptId, quantity: qty });
    }

    try {
      setCreating(true);
      const response = await authFetch("/api/admin/health-packages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          price: Number(String(createPrice).trim()),
          departments: formattedDepts,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to create health package");
      }

      setCreatePrice("");
      setCreateDepts([
        {
          department_id:
            departments.length > 0 ? String(departments[0].department_id) : "",
          quantity: "1",
        },
      ]);
      setSuccessMessage(
        result.message || "Health package created successfully",
      );
      await fetchPackages();
    } catch (err) {
      setCreateError(err.message || "Failed to create health package");
    } finally {
      setCreating(false);
    }
  };

  const closePackageModal = () => {
    setModalMode(null);
    setSelectedPackage(null);
    setEditPrice("");
    setEditError("");
    setDeleteError("");
    setSelectedOrder(null);
    setSelectedSlots({});
    setPayError("");
    setPaymentReceipt(null);
    setExpectedPayAmount(null);
  };

  const openEditModal = (pkg) => {
    setSelectedPackage(pkg);
    setEditPrice(
      pkg.price !== null && pkg.price !== undefined ? String(pkg.price) : "",
    );
    setEditError("");
    setModalMode("edit");
  };

  const isEditPriceUnchanged =
    selectedPackage !== null &&
    String(editPrice ?? "").trim() !== "" &&
    Number(String(editPrice).trim()) === Number(selectedPackage.price);

  const handleUpdatePackagePrice = async (event) => {
    event.preventDefault();
    if (!selectedPackage || savingEdit || isEditPriceUnchanged) return;

    setEditError("");
    setSuccessMessage("");

    const priceErr = validatePackagePrice(editPrice);
    if (priceErr) {
      setEditError(priceErr);
      return;
    }

    try {
      setSavingEdit(true);
      const response = await authFetch(
        `/api/admin/health-packages/${selectedPackage.package_id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            price: Number(String(editPrice).trim()),
          }),
        },
      );

      const result = await response.json();

      if (!response.ok) {
        if (response.status === 404) {
          await fetchPackages();
        }
        throw new Error(
          result.message || "Failed to update health package price",
        );
      }

      setSuccessMessage(
        result.message || "Health package price updated successfully",
      );
      closePackageModal();
      await Promise.all([fetchPackages(), fetchPackageOrders()]);
    } catch (err) {
      setEditError(err.message || "Failed to update health package price");
    } finally {
      setSavingEdit(false);
    }
  };

  const openDeleteModal = (pkg) => {
    setSelectedPackage(pkg);
    setDeleteError("");
    setModalMode("delete");
  };

  const handleDeletePackage = async () => {
    if (!selectedPackage || deleting) return;
    setDeleteError("");
    setSuccessMessage("");

    try {
      setDeleting(true);
      const response = await authFetch(
        `/api/admin/health-packages/${selectedPackage.package_id}`,
        {
          method: "DELETE",
        },
      );

      const result = await response.json();

      if (!response.ok) {
        if (response.status === 404) {
          await fetchPackages();
        }
        throw new Error(result.message || "Failed to delete health package");
      }

      setSuccessMessage(
        result.message || "Health package deleted successfully",
      );
      closePackageModal();
      await Promise.all([fetchPackages(), fetchPackageOrders()]);
    } catch (err) {
      setDeleteError(err.message || "Failed to delete health package");
    } finally {
      setDeleting(false);
    }
  };

  const openBookPayModal = async (order) => {
    setSelectedOrder(order);
    setSelectedSlots({});
    setPayError("");
    setPaymentReceipt(null);
    setExpectedPayAmount(order.final_price);
    setModalMode("book-pay");
    setLoadingBookModal(true);

    try {
      const [freshOrders, freshSessions] = await Promise.all([
        fetchPackageOrders(),
        fetchSessionsForPackages(),
      ]);

      if (Array.isArray(freshOrders)) {
        const freshOrder = freshOrders.find(
          (item) =>
            item.patient_id === order.patient_id &&
            item.package_id === order.package_id &&
            item.order_time === order.order_time,
        );
        if (freshOrder) {
          setSelectedOrder(freshOrder);
          setExpectedPayAmount(freshOrder.final_price);
        } else {
          setPayError(
            "This package order is no longer unpaid or has already been processed.",
          );
        }
      }

      if (!Array.isArray(freshSessions)) {
        setPayError((prev) => prev || "Failed to load available sessions");
      }
    } finally {
      setLoadingBookModal(false);
    }
  };

  const getSessionKey = (s) => `${s.doctor_id}-${s.start_time}`;

  const selectedSessionObjects = Object.values(selectedSlots)
    .map((key) => sessions.find((s) => getSessionKey(s) === key))
    .filter(Boolean);

  const handleSlotChange = (slotId, sessionKey) => {
    setPayError("");
    setSelectedSlots((prev) => ({
      ...prev,
      [slotId]: sessionKey,
    }));
  };

  const appointmentGroups = (selectedOrder?.departments || []).map((dept) => {
    const availableSessions = sessions.filter(
      (s) =>
        s.is_booked === false &&
        s.is_future === true &&
        s.department_id === dept.department_id,
    );

    const slots = Array.from({ length: dept.quantity }, (_, index) => {
      const slotId = `${dept.department_id}-${index}`;
      return {
        slotId,
        index,
        selectedKey: selectedSlots[slotId] || "",
      };
    });

    const selectedCount = slots.filter((sl) => Boolean(sl.selectedKey)).length;

    return {
      department_id: dept.department_id,
      department_name: dept.name,
      required: dept.quantity,
      availableSessions,
      slots,
      selectedCount,
    };
  });

  const allSlotsSelected =
    selectedOrder !== null &&
    selectedOrder.total_sessions > 0 &&
    appointmentGroups.every((g) => g.selectedCount === g.required) &&
    selectedSessionObjects.length === selectedOrder.total_sessions;

  const hasDuplicateOrOverlap = (() => {
    const keys = new Set();
    for (let i = 0; i < selectedSessionObjects.length; i++) {
      const a = selectedSessionObjects[i];
      const key = getSessionKey(a);
      if (keys.has(key)) return true;
      keys.add(key);
      for (let j = i + 1; j < selectedSessionObjects.length; j++) {
        if (sessionsOverlap(a, selectedSessionObjects[j])) {
          return true;
        }
      }
    }
    return false;
  })();

  const allSelectedValid =
    allSlotsSelected &&
    !hasDuplicateOrOverlap &&
    selectedSessionObjects.every(
      (s) => s.is_booked === false && s.is_future === true,
    );

  const handleConfirmBookAndPay = async () => {
    if (
      !selectedOrder ||
      payingOrder ||
      loadingBookModal ||
      selectedOrder.can_pay !== true ||
      selectedOrder.final_price === null ||
      !allSelectedValid
    ) {
      return;
    }

    setPayError("");
    setSuccessMessage("");

    try {
      setPayingOrder(true);
      const url = `/api/admin/package-orders/${selectedOrder.patient_id}/${selectedOrder.package_id}/${encodeURIComponent(selectedOrder.order_time)}/pay`;
      const response = await authFetch(url, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          sessions: selectedSessionObjects.map((s) => ({
            doctor_id: s.doctor_id,
            start_time: s.start_time,
          })),
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        if (response.status === 409 || response.status === 404) {
          const [, freshSessions] = await Promise.all([
            fetchPackageOrders(),
            fetchSessionsForPackages(),
          ]);
          if (Array.isArray(freshSessions)) {
            setSelectedSlots((prev) => {
              const next = {};
              for (const [slotId, key] of Object.entries(prev)) {
                const stillValid = freshSessions.find(
                  (s) =>
                    getSessionKey(s) === key &&
                    s.is_booked === false &&
                    s.is_future === true,
                );
                if (stillValid) next[slotId] = key;
              }
              return next;
            });
          }
        }
        throw new Error(
          result.message || "Failed to book and pay health package",
        );
      }

      const bookedWithNames = (result.data?.sessions || []).map((bs) => {
        const match = selectedSessionObjects.find(
          (s) => s.doctor_id === bs.doctor_id && s.start_time === bs.start_time,
        );
        const deptMatch = (selectedOrder.departments || []).find(
          (d) => d.department_id === bs.department_id,
        );
        return {
          ...bs,
          doctor_name: match?.doctor_name || "Doctor",
          department_name: deptMatch?.name || match?.department_name || "",
        };
      });

      setPaymentReceipt({
        message:
          result.message || "Package order payment recorded successfully",
        data: result.data,
        patient_name: selectedOrder.patient_name,
        bookedSessions: bookedWithNames,
        amountChanged:
          expectedPayAmount !== null &&
          result.data?.paid_amount !== undefined &&
          result.data.paid_amount !== expectedPayAmount,
      });
      setModalMode("book-pay-success");
      setSuccessMessage(
        result.message || "Package order payment recorded successfully",
      );
      await Promise.all([fetchPackageOrders(), fetchSessionsForPackages()]);
    } catch (err) {
      setPayError(err.message || "Failed to book and pay health package");
    } finally {
      setPayingOrder(false);
    }
  };

  const filteredOrders = packageOrders.filter((order) => {
    const query = orderSearch.trim().toLowerCase();
    if (!query) return true;
    const patMatch = (order.patient_name || "").toLowerCase().includes(query);
    const deptMatch = (order.departments || []).some((d) =>
      (d.name || "").toLowerCase().includes(query),
    );
    return patMatch || deptMatch;
  });

  const renderDepartmentSummary = (depts) => {
    if (!Array.isArray(depts) || depts.length === 0) return "—";
    return (
      <div className="admin-actions">
        {depts.map((dept) => (
          <span
            key={dept.department_id}
            className="admin-badge admin-badge--slate"
          >
            {dept.name} ×{dept.quantity}
          </span>
        ))}
      </div>
    );
  };

  return (
    <div className="admin-page">
      <PageHeader title="Health Packages Management" />

      {successMessage && (
        <div className="success-message">{successMessage}</div>
      )}

      {/* 1. Create Health Package */}
      <section className="admin-card">
        <div className="admin-card-header">
          <h2 className="admin-card-title">Create Health Package</h2>
        </div>

        {createError && <p className="error-message">⚠ {createError}</p>}

        <form className="admin-form-stack" onSubmit={handleCreatePackage}>
          <div className="admin-field">
            <label className="admin-label">Package Price (EGP)</label>
            <input
              className="admin-input"
              type="number"
              min={0}
              max={99999999.99}
              step={0.01}
              value={createPrice}
              onChange={(e) => {
                setCreateError("");
                setCreatePrice(e.target.value);
              }}
              disabled={creating}
            />
          </div>

          <div className="admin-field">
            <label className="admin-label">Included Departments</label>
            <div className="admin-form-stack">
              {createDepts.map((row, index) => {
                const usedInOtherRows = new Set(
                  createDepts
                    .filter((_, idx) => idx !== index)
                    .map((r) => String(r.department_id)),
                );

                return (
                  <div
                    key={index}
                    style={{
                      display: "flex",
                      gap: 10,
                      alignItems: "center",
                      flexWrap: "wrap",
                    }}
                  >
                    <select
                      className="admin-select"
                      style={{ flex: 2, minWidth: 180 }}
                      value={row.department_id}
                      onChange={(e) =>
                        handleDeptRowChange(
                          index,
                          "department_id",
                          e.target.value,
                        )
                      }
                      disabled={creating || departments.length === 0}
                    >
                      {departments.length === 0 ? (
                        <option value="">No departments available</option>
                      ) : (
                        departments
                          .filter(
                            (d) =>
                              String(d.department_id) ===
                                String(row.department_id) ||
                              !usedInOtherRows.has(String(d.department_id)),
                          )
                          .map((d) => (
                            <option
                              key={d.department_id}
                              value={d.department_id}
                            >
                              {d.name}
                            </option>
                          ))
                      )}
                    </select>

                    <input
                      className="admin-input"
                      style={{ width: 110 }}
                      type="number"
                      min={1}
                      step={1}
                      placeholder="Qty"
                      value={row.quantity}
                      onChange={(e) =>
                        handleDeptRowChange(index, "quantity", e.target.value)
                      }
                      disabled={creating}
                    />

                    <button
                      type="button"
                      className="admin-btn admin-btn--danger admin-btn--sm"
                      onClick={() => handleRemoveDeptRow(index)}
                      disabled={creating || createDepts.length <= 1}
                    >
                      Remove
                    </button>
                  </div>
                );
              })}

              <div>
                <button
                  type="button"
                  className="admin-btn admin-btn--secondary admin-btn--sm"
                  onClick={handleAddDeptRow}
                  disabled={
                    creating ||
                    departments.length === 0 ||
                    createDepts.length >= departments.length
                  }
                >
                  + Add Department
                </button>
              </div>
            </div>
          </div>

          <div className="admin-note">
            Total Required Sessions: <strong>{totalCreateSessions}</strong>
          </div>

          <div className="admin-actions">
            <button
              type="submit"
              className="admin-btn admin-btn--primary"
              disabled={creating || departments.length === 0}
            >
              {creating ? "Creating..." : "Create Package"}
            </button>
          </div>
        </form>
      </section>

      {/* 2. All Health Packages */}
      <section className="admin-card">
        <div className="admin-card-header">
          <h2 className="admin-card-title">All Health Packages</h2>
        </div>

        {packagesError && (
          <div style={{ marginBottom: 12 }}>
            <p className="error-message">⚠ {packagesError}</p>
            <button
              type="button"
              className="admin-btn admin-btn--secondary admin-btn--sm"
              onClick={fetchPackages}
            >
              Retry
            </button>
          </div>
        )}

        {loadingPackages ? (
          <div className="admin-note">Loading health packages...</div>
        ) : packages.length === 0 ? (
          <div className="admin-note">No health packages found.</div>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Included Departments</th>
                  <th>Total Sessions</th>
                  <th>Price</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {packages.map((pkg) => (
                  <tr key={pkg.package_id}>
                    <td>{renderDepartmentSummary(pkg.departments)}</td>
                    <td>{pkg.total_sessions}</td>
                    <td>
                      {formatMoney(pkg.price) !== null
                        ? `${formatMoney(pkg.price)} EGP`
                        : "—"}
                    </td>
                    <td>
                      <div className="admin-actions">
                        <button
                          type="button"
                          className="admin-btn admin-btn--primary admin-btn--sm"
                          onClick={() => openEditModal(pkg)}
                        >
                          Edit Price
                        </button>
                        <button
                          type="button"
                          className="admin-btn admin-btn--danger admin-btn--sm"
                          onClick={() => openDeleteModal(pkg)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* 3. Unpaid Package Orders */}
      <section className="admin-card">
        <div className="admin-card-header">
          <h2 className="admin-card-title">Unpaid Health Package Orders</h2>
        </div>

        {ordersError && (
          <div style={{ marginBottom: 12 }}>
            <p className="error-message">⚠ {ordersError}</p>
            <button
              type="button"
              className="admin-btn admin-btn--secondary admin-btn--sm"
              onClick={fetchPackageOrders}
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
              placeholder="Search by patient or department name"
              value={orderSearch}
              onChange={(e) => setOrderSearch(e.target.value)}
            />
          </div>
        </div>

        {loadingOrders ? (
          <div className="admin-note">Loading unpaid package orders...</div>
        ) : filteredOrders.length === 0 ? (
          <div className="admin-note">
            {orderSearch.trim()
              ? "No unpaid package orders match your search."
              : "No unpaid package orders found."}
          </div>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Patient</th>
                  <th>Order Time</th>
                  <th>Departments</th>
                  <th>Sessions</th>
                  <th>Price</th>
                  <th>Discount</th>
                  <th>Insurance</th>
                  <th>Final Price</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.map((order) => {
                  const canPay = order.can_pay === true;
                  const priceStr = formatMoney(order.price);
                  const discountAmtStr = formatMoney(order.discount_amount);
                  const finalPriceStr = formatMoney(order.final_price);

                  return (
                    <tr
                      key={`${order.patient_id}-${order.package_id}-${order.order_time}`}
                    >
                      <td>{order.patient_name}</td>
                      <td>{formatSessionDateTime(order.order_time)}</td>
                      <td>{renderDepartmentSummary(order.departments)}</td>
                      <td>{order.total_sessions}</td>
                      <td>{priceStr !== null ? `${priceStr} EGP` : "—"}</td>
                      <td>
                        {renderRewardDiscountBadge(
                          order.reward_discount_percent,
                          order.discount_type,
                        )}
                      </td>
                      <td>{renderInsuranceBadge(order.insurance_percent)}</td>
                      <td>
                        {finalPriceStr !== null ? (
                          <div className="admin-discount-cell">
                            <span className="admin-price-final">
                              {finalPriceStr} EGP
                            </span>
                            {order.discount_percent !== null &&
                              order.discount_percent > 0 &&
                              discountAmtStr !== null && (
                                <span className="admin-discount-type">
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
                        <button
                          type="button"
                          className="admin-btn admin-btn--success admin-btn--sm"
                          disabled={!canPay}
                          title={
                            canPay
                              ? "Book appointments and record payment"
                              : "Cannot determine payment discount or no sessions"
                          }
                          onClick={() => openBookPayModal(order)}
                        >
                          Book &amp; Pay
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

      {/* Edit Package Price Modal */}
      <Modal
        open={modalMode === "edit"}
        title="Edit Health Package Price"
        onClose={closePackageModal}
      >
        <form className="admin-form-stack" onSubmit={handleUpdatePackagePrice}>
          {editError && <p className="error-message">⚠ {editError}</p>}

          <div className="admin-receipt">
            <div className="admin-receipt-row">
              <span>Total Sessions</span>
              <strong>{selectedPackage?.total_sessions ?? 0}</strong>
            </div>
            <div className="admin-receipt-row">
              <span>Current Price</span>
              <strong>
                {formatMoney(selectedPackage?.price) !== null
                  ? `${formatMoney(selectedPackage?.price)} EGP`
                  : "—"}
              </strong>
            </div>
            <div>
              {renderDepartmentSummary(selectedPackage?.departments || [])}
            </div>
          </div>

          <div className="admin-field">
            <label className="admin-label">New Price (EGP)</label>
            <input
              className="admin-input"
              type="number"
              min={0}
              max={99999999.99}
              step={0.01}
              value={editPrice}
              onChange={(e) => {
                setEditError("");
                setEditPrice(e.target.value);
              }}
              disabled={savingEdit}
            />
          </div>

          <div className="admin-actions">
            <button
              type="submit"
              className="admin-btn admin-btn--primary"
              disabled={savingEdit || isEditPriceUnchanged}
            >
              {savingEdit ? "Saving..." : "Save Changes"}
            </button>
            <button
              type="button"
              className="admin-btn admin-btn--secondary"
              onClick={closePackageModal}
              disabled={savingEdit}
            >
              Cancel
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Package Confirmation Modal */}
      <Modal
        open={modalMode === "delete"}
        title="Delete Health Package"
        onClose={closePackageModal}
      >
        <div className="admin-form-stack">
          {deleteError && <p className="error-message">⚠ {deleteError}</p>}

          <div className="admin-receipt">
            <div className="admin-receipt-row">
              <span>Package Price</span>
              <strong>
                {formatMoney(selectedPackage?.price) !== null
                  ? `${formatMoney(selectedPackage?.price)} EGP`
                  : "—"}
              </strong>
            </div>
            <div className="admin-receipt-row">
              <span>Total Sessions</span>
              <strong>{selectedPackage?.total_sessions ?? 0}</strong>
            </div>
            <div>
              {renderDepartmentSummary(selectedPackage?.departments || [])}
            </div>
          </div>

          <div className="admin-note">
            Are you sure you want to delete this package? This action is
            permanent. Paid order records will be removed, while existing
            appointments and recorded payments will remain unchanged.
          </div>

          <div className="admin-actions">
            <button
              type="button"
              className="admin-btn admin-btn--danger"
              onClick={handleDeletePackage}
              disabled={deleting}
            >
              {deleting ? "Deleting..." : "Delete Package"}
            </button>
            <button
              type="button"
              className="admin-btn admin-btn--secondary"
              onClick={closePackageModal}
              disabled={deleting}
            >
              Cancel
            </button>
          </div>
        </div>
      </Modal>

      {/* Book & Pay Package Modal */}
      <Modal
        open={modalMode === "book-pay"}
        title="Book & Pay Health Package"
        onClose={closePackageModal}
      >
        <div className="admin-form-stack">
          {payError && <p className="error-message">⚠ {payError}</p>}

          <div className="admin-receipt">
            <div className="admin-receipt-row">
              <span>Patient</span>
              <strong>{selectedOrder?.patient_name || "—"}</strong>
            </div>
            <div className="admin-receipt-row">
              <span>Total Selected</span>
              <strong>
                {selectedSessionObjects.length} /{" "}
                {selectedOrder?.total_sessions ?? 0}
              </strong>
            </div>
          </div>

          {loadingBookModal ? (
            <div className="admin-note">
              Loading available appointments and payment preview...
            </div>
          ) : (
            <>
              {appointmentGroups.map((group) => (
                <div key={group.department_id} className="admin-form-stack">
                  <div className="admin-label">
                    {group.department_name} ({group.selectedCount}/
                    {group.required} Selected)
                  </div>

                  {group.availableSessions.length < group.required && (
                    <p className="error-message">
                      Not enough available appointments for{" "}
                      {group.department_name}. Required: {group.required},
                      Available: {group.availableSessions.length}
                    </p>
                  )}

                  {group.slots.map((slot) => {
                    const otherSelected = Object.entries(selectedSlots)
                      .filter(([id, val]) => id !== slot.slotId && val)
                      .map(([, val]) =>
                        sessions.find((s) => getSessionKey(s) === val),
                      )
                      .filter(Boolean);

                    const selectableOptions = group.availableSessions.filter(
                      (candidate) => {
                        const candidateKey = getSessionKey(candidate);
                        if (candidateKey === slot.selectedKey) return true;
                        for (const other of otherSelected) {
                          if (getSessionKey(other) === candidateKey) {
                            return false;
                          }
                          if (sessionsOverlap(candidate, other)) {
                            return false;
                          }
                        }
                        return true;
                      },
                    );

                    return (
                      <div key={slot.slotId} className="admin-field">
                        <select
                          className="admin-select"
                          value={slot.selectedKey}
                          onChange={(e) =>
                            handleSlotChange(slot.slotId, e.target.value)
                          }
                          disabled={
                            payingOrder || group.availableSessions.length === 0
                          }
                        >
                          <option value="">
                            Select Appointment {slot.index + 1}
                          </option>
                          {selectableOptions.map((s) => {
                            const key = getSessionKey(s);
                            return (
                              <option key={key} value={key}>
                                {s.doctor_name} |{" "}
                                {formatSessionDateTime(s.start_time)} -{" "}
                                {String(s.end_time).slice(11, 16)}
                              </option>
                            );
                          })}
                        </select>
                      </div>
                    );
                  })}
                </div>
              ))}

              <div className="admin-receipt">
                <div className="admin-receipt-row">
                  <span>Package Price</span>
                  <strong>
                    {formatMoney(selectedOrder?.price) !== null
                      ? `${formatMoney(selectedOrder?.price)} EGP`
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
                  <span>Amount Due</span>
                  <span>
                    {formatMoney(selectedOrder?.final_price) !== null
                      ? `${formatMoney(selectedOrder?.final_price)} EGP`
                      : "Unavailable"}
                  </span>
                </div>
              </div>
            </>
          )}

          <div className="admin-actions">
            <button
              type="button"
              className="admin-btn admin-btn--success"
              onClick={handleConfirmBookAndPay}
              disabled={
                payingOrder ||
                loadingBookModal ||
                selectedOrder?.can_pay !== true ||
                selectedOrder?.final_price === null ||
                !allSelectedValid
              }
            >
              {payingOrder ? "Processing..." : "Confirm Book & Pay"}
            </button>
            <button
              type="button"
              className="admin-btn admin-btn--secondary"
              onClick={closePackageModal}
              disabled={payingOrder}
            >
              Cancel
            </button>
          </div>
        </div>
      </Modal>

      {/* Book & Pay Success Modal */}
      <Modal
        open={modalMode === "book-pay-success"}
        title="Booking & Payment Successful"
        onClose={closePackageModal}
      >
        <div className="admin-form-stack">
          {paymentReceipt?.amountChanged && (
            <div className="admin-note">
              Note: The recorded payment amount differs from the earlier preview
              because package price, insurance, or reward eligibility changed.
            </div>
          )}

          <div className="admin-receipt">
            <div className="admin-receipt-row">
              <span>Patient</span>
              <strong>{paymentReceipt?.patient_name || "—"}</strong>
            </div>
            <div className="admin-receipt-row">
              <span>Booked Appointments</span>
              <strong>
                {paymentReceipt?.bookedSessions?.length ?? 0} /{" "}
                {paymentReceipt?.data?.total_sessions ?? 0}
              </strong>
            </div>
            {(paymentReceipt?.bookedSessions || []).map((bs) => (
              <div
                key={`${bs.doctor_id}-${bs.start_time}`}
                className="admin-receipt-row"
              >
                <span>
                  {bs.department_name ? `${bs.department_name} — ` : ""}
                  {bs.doctor_name}
                </span>
                <strong>{formatSessionDateTime(bs.start_time)}</strong>
              </div>
            ))}
            <hr className="admin-receipt-divider" />
            <div className="admin-receipt-row">
              <span>Original Price</span>
              <strong>
                {formatMoney(paymentReceipt?.data?.original_price) !== null
                  ? `${formatMoney(paymentReceipt?.data?.original_price)} EGP`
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
              onClick={closePackageModal}
            >
              Done
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
