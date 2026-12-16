import { useState, useEffect, useRef } from "react";
import { useAuth } from "../../context/AuthContext";
import PageHeader from "../../components/PageHeader";
import Modal from "../../components/Modal";
import {
  formatSessionDateTime,
  toDateTimeLocalInput,
  formatDiscountType,
  formatMoney,
  renderRewardDiscountBadge,
  renderInsuranceBadge,
} from "../utils/formatters";
import { getDateTimeLocal } from "../utils/validators";

export default function AdminSessions() {
  const { authFetch } = useAuth();
  const [sessions, setSessions] = useState([]);
  const [loadingSessions, setLoadingSessions] = useState(true);
  const [sessionsError, setSessionsError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [departments, setDepartments] = useState([]);
  const [deptDoctors, setDeptDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(false);
  const [doctorFetchError, setDoctorFetchError] = useState("");
  const [verifyingClinic, setVerifyingClinic] = useState(false);
  const [clinicVerified, setClinicVerified] = useState(false);
  const [clinicError, setClinicError] = useState("");
  const [createData, setCreateData] = useState({
    department_id: "",
    doctor_id: "",
    start_time: getDateTimeLocal(),
    end_time: getDateTimeLocal(1),
  });
  const [createError, setCreateError] = useState("");
  const [creating, setCreating] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [dateFilter, setDateFilter] = useState("");

  const [modalMode, setModalMode] = useState(null);
  const [selectedSession, setSelectedSession] = useState(null);

  const [editData, setEditData] = useState({ start_time: "", end_time: "" });
  const [initialEditData, setInitialEditData] = useState(null);
  const [editError, setEditError] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);

  const [deleteError, setDeleteError] = useState("");
  const [deleting, setDeleting] = useState(false);

  const [loadingPayPreview, setLoadingPayPreview] = useState(false);
  const [payError, setPayError] = useState("");
  const [paying, setPaying] = useState(false);
  const [paymentReceipt, setPaymentReceipt] = useState(null);
  const [expectedPayAmount, setExpectedPayAmount] = useState(null);

  const doctorRequestSeqRef = useRef(0);
  const clinicRequestSeqRef = useRef(0);

  const selectDepartmentAndDoctors = async (deptId, isActive = () => true) => {
    const seq = ++doctorRequestSeqRef.current;
    clinicRequestSeqRef.current++;

    setCreateError("");
    setDoctorFetchError("");
    setClinicError("");
    setClinicVerified(false);
    setVerifyingClinic(false);
    setDeptDoctors([]);
    setCreateData((prev) => ({
      ...prev,
      department_id: deptId ? String(deptId) : "",
      doctor_id: "",
    }));

    if (!deptId) {
      setLoadingDoctors(false);
      return;
    }

    setLoadingDoctors(true);
    try {
      const response = await authFetch(
        `/api/admin/departments/${deptId}/doctors`,
      );
      const result = await response.json();

      if (!isActive() || seq !== doctorRequestSeqRef.current) return;

      if (!response.ok) {
        throw new Error(result.message || "Failed to load department doctors");
      }

      const docs = Array.isArray(result.data) ? result.data : [];
      setDeptDoctors(docs);
      setLoadingDoctors(false);

      if (docs.length > 0) {
        await verifyDoctorClinic(docs[0].user_id, isActive);
      }
    } catch (err) {
      if (!isActive() || seq !== doctorRequestSeqRef.current) return;
      setDoctorFetchError(err.message || "Failed to load department doctors");
      setLoadingDoctors(false);
    }
  };

  const verifyDoctorClinic = async (doctorId, isActive = () => true) => {
    const seq = ++clinicRequestSeqRef.current;

    setCreateError("");
    setClinicError("");
    setClinicVerified(false);
    setCreateData((prev) => ({
      ...prev,
      doctor_id: doctorId ? String(doctorId) : "",
    }));

    if (!doctorId) {
      setVerifyingClinic(false);
      return;
    }

    setVerifyingClinic(true);
    try {
      const response = await authFetch(`/api/admin/doctors/${doctorId}`);
      const result = await response.json();

      if (!isActive() || seq !== clinicRequestSeqRef.current) return;

      if (!response.ok) {
        throw new Error(result.message || "Failed to verify doctor clinic");
      }

      if (!result.data?.clinic) {
        setClinicError("Doctor must be assigned to a clinic");
        setClinicVerified(false);
      } else {
        setClinicError("");
        setClinicVerified(true);
      }
    } catch (err) {
      if (!isActive() || seq !== clinicRequestSeqRef.current) return;
      setClinicError(err.message || "Failed to verify doctor clinic");
      setClinicVerified(false);
    } finally {
      if (isActive() && seq === clinicRequestSeqRef.current) {
        setVerifyingClinic(false);
      }
    }
  };

  const fetchSessions = async () => {
    try {
      setLoadingSessions(true);
      setSessionsError("");
      const response = await authFetch("/api/admin/sessions");
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to load sessions");
      }

      const list = Array.isArray(result.data) ? result.data : [];
      setSessions(list);
      return list;
    } catch (err) {
      setSessionsError(err.message || "Failed to load sessions");
      return null;
    } finally {
      setLoadingSessions(false);
    }
  };

  useEffect(() => {
    let active = true;

    (async () => {
      try {
        const [sessionsRes, deptsRes] = await Promise.all([
          authFetch("/api/admin/sessions"),
          authFetch("/api/admin/departments"),
        ]);

        const sessionsResult = await sessionsRes.json();
        if (!sessionsRes.ok) {
          throw new Error(sessionsResult.message || "Failed to load sessions");
        }

        if (active) {
          const list = Array.isArray(sessionsResult.data)
            ? sessionsResult.data
            : [];
          setSessions(list);
          setSessionsError("");
        }

        if (deptsRes.ok) {
          const deptsResult = await deptsRes.json();
          const deptsList = Array.isArray(deptsResult.data)
            ? deptsResult.data
            : [];
          if (active) {
            setDepartments(deptsList);
            if (deptsList.length > 0) {
              selectDepartmentAndDoctors(
                deptsList[0].department_id,
                () => active,
              );
            }
          }
        }
      } catch (err) {
        if (active) {
          setSessionsError(err.message || "Failed to load sessions");
        }
      } finally {
        if (active) {
          setLoadingSessions(false);
        }
      }
    })();

    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authFetch]);

  const selectedDepartment = departments.find(
    (d) => String(d.department_id) === String(createData.department_id),
  );

  const handleDepartmentChange = (deptId) => {
    selectDepartmentAndDoctors(deptId);
  };

  const handleDoctorChange = (doctorId) => {
    verifyDoctorClinic(doctorId);
  };

  const handleCreateSession = async (event) => {
    event.preventDefault();
    setCreateError("");
    setSuccessMessage("");

    if (!createData.department_id) {
      setCreateError("Please select a department");
      return;
    }
    if (!createData.doctor_id) {
      setCreateError("Please select a doctor");
      return;
    }
    if (!clinicVerified) {
      setCreateError(clinicError || "Doctor must be assigned to a clinic");
      return;
    }
    if (!createData.start_time || !createData.end_time) {
      setCreateError("Start time and end time are required");
      return;
    }

    const startDate = new Date(createData.start_time);
    const endDate = new Date(createData.end_time);
    if (startDate <= new Date()) {
      setCreateError("Start time must be in the future");
      return;
    }
    if (endDate <= startDate) {
      setCreateError("End time must be after start time");
      return;
    }

    try {
      setCreating(true);
      const response = await authFetch("/api/admin/sessions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          doctor_id: Number(createData.doctor_id),
          start_time: createData.start_time,
          end_time: createData.end_time,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to create session");
      }

      setCreateData((prev) => ({
        ...prev,
        start_time: getDateTimeLocal(),
        end_time: getDateTimeLocal(1),
      }));
      setSuccessMessage(result.message || "Session created successfully");
      await fetchSessions();
    } catch (err) {
      setCreateError(err.message || "Failed to create session");
    } finally {
      setCreating(false);
    }
  };

  const closeSessionModal = () => {
    setModalMode(null);
    setSelectedSession(null);
    setEditError("");
    setInitialEditData(null);
    setDeleteError("");
    setPayError("");
    setPaymentReceipt(null);
    setExpectedPayAmount(null);
  };

  const openEditModal = (session) => {
    const initial = {
      start_time: toDateTimeLocalInput(session.start_time),
      end_time: toDateTimeLocalInput(session.end_time),
    };
    setSelectedSession(session);
    setInitialEditData(initial);
    setEditData(initial);
    setEditError("");
    setModalMode("edit");
  };

  const buildSessionPatchPayload = () => {
    if (!initialEditData) return {};
    const payload = {};
    if (editData.start_time !== initialEditData.start_time) {
      payload.start_time = editData.start_time;
    }
    if (editData.end_time !== initialEditData.end_time) {
      payload.end_time = editData.end_time;
    }
    return payload;
  };

  const hasEditChanges = Object.keys(buildSessionPatchPayload()).length > 0;

  const handleUpdateSession = async (event) => {
    event.preventDefault();
    if (!selectedSession || !hasEditChanges) return;

    setEditError("");
    const payload = buildSessionPatchPayload();

    if (!editData.start_time || !editData.end_time) {
      setEditError("Start time and end time are required");
      return;
    }

    const startDate = new Date(editData.start_time);
    const endDate = new Date(editData.end_time);
    if (startDate <= new Date()) {
      setEditError("Start time must be in the future");
      return;
    }
    if (endDate <= startDate) {
      setEditError("End time must be after start time");
      return;
    }

    try {
      setSavingEdit(true);
      const url = `/api/admin/sessions/${selectedSession.doctor_id}/${encodeURIComponent(selectedSession.start_time)}`;
      const response = await authFetch(url, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (!response.ok) {
        if (response.status === 409 || response.status === 404) {
          await fetchSessions();
        }
        throw new Error(result.message || "Failed to update session");
      }

      setSessionsError("");
      setSuccessMessage(result.message || "Session updated successfully");
      closeSessionModal();
      await fetchSessions();
    } catch (err) {
      setEditError(err.message || "Failed to update session");
    } finally {
      setSavingEdit(false);
    }
  };

  const openDeleteModal = (session) => {
    setSelectedSession(session);
    setDeleteError("");
    setModalMode("delete");
  };

  const handleDeleteSession = async () => {
    if (!selectedSession) return;
    setDeleteError("");

    try {
      setDeleting(true);
      const url = `/api/admin/sessions/${selectedSession.doctor_id}/${encodeURIComponent(selectedSession.start_time)}`;
      const response = await authFetch(url, {
        method: "DELETE",
      });

      const result = await response.json();

      if (!response.ok) {
        if (response.status === 409 || response.status === 404) {
          await fetchSessions();
        }
        throw new Error(result.message || "Failed to delete session");
      }

      setSessionsError("");
      setSuccessMessage(result.message || "Session deleted successfully");
      closeSessionModal();
      await fetchSessions();
    } catch (err) {
      setDeleteError(err.message || "Failed to delete session");
    } finally {
      setDeleting(false);
    }
  };

  const openPayModal = async (session) => {
    setSelectedSession(session);
    setPayError("");
    setPaymentReceipt(null);
    setExpectedPayAmount(session.final_price);
    setModalMode("pay");
    setLoadingPayPreview(true);

    try {
      const response = await authFetch("/api/admin/sessions");
      const result = await response.json();
      if (response.ok && Array.isArray(result.data)) {
        setSessions(result.data);
        const fresh = result.data.find(
          (item) =>
            item.doctor_id === session.doctor_id &&
            item.start_time === session.start_time,
        );
        if (fresh) {
          setSelectedSession(fresh);
          setExpectedPayAmount(fresh.final_price);
        } else {
          setPayError(
            "This session is no longer unpaid or has already been processed.",
          );
        }
      }
    } catch {
      // Keep the current session snapshot if preview refresh fails
    } finally {
      setLoadingPayPreview(false);
    }
  };

  const handleRecordPayment = async () => {
    if (!selectedSession) return;
    setPayError("");

    try {
      setPaying(true);
      const url = `/api/admin/sessions/${selectedSession.doctor_id}/${encodeURIComponent(selectedSession.start_time)}/pay`;
      const response = await authFetch(url, {
        method: "PATCH",
      });

      const result = await response.json();

      if (!response.ok) {
        if (response.status === 409 || response.status === 404) {
          await fetchSessions();
        }
        throw new Error(result.message || "Failed to record session payment");
      }

      setPaymentReceipt({
        message: result.message || "Session payment recorded successfully",
        data: result.data,
        amountChanged:
          expectedPayAmount !== null &&
          result.data?.paid_amount !== undefined &&
          result.data.paid_amount !== expectedPayAmount,
      });
      setModalMode("pay-success");
      setSuccessMessage(
        result.message || "Session payment recorded successfully",
      );
      await fetchSessions();
    } catch (err) {
      setPayError(err.message || "Failed to record session payment");
    } finally {
      setPaying(false);
    }
  };

  const filteredSessions = sessions.filter((session) => {
    const query = searchQuery.trim().toLowerCase();
    if (query) {
      const docName = (session.doctor_name || "").toLowerCase();
      const patName = (session.patient_name || "").toLowerCase();
      const deptName = (session.department_name || "").toLowerCase();
      if (
        !docName.includes(query) &&
        !patName.includes(query) &&
        !deptName.includes(query)
      ) {
        return false;
      }
    }

    if (statusFilter === "unbooked" && session.is_booked !== false) {
      return false;
    }
    if (
      statusFilter === "available" &&
      !(session.is_booked === false && session.is_future === true)
    ) {
      return false;
    }
    if (
      statusFilter === "unavailable" &&
      !(session.is_booked === false && session.is_future === false)
    ) {
      return false;
    }
    if (
      statusFilter === "unpaid" &&
      !(session.is_booked === true && session.is_paid === false)
    ) {
      return false;
    }

    if (dateFilter) {
      const sessionDate = String(session.start_time || "").slice(0, 10);
      if (sessionDate !== dateFilter) return false;
    }

    return true;
  });

  const renderSessionStatus = (session) => {
    if (session.is_booked === true) {
      return <span className="admin-badge admin-badge--amber">Unpaid</span>;
    }
    if (session.is_future === true) {
      return <span className="admin-badge admin-badge--green">Available</span>;
    }
    return <span className="admin-badge admin-badge--slate">Unavailable</span>;
  };

  return (
    <div className="admin-page">
      <PageHeader title="Sessions Management" />

      {sessionsError && <p className="error-message">⚠ {sessionsError}</p>}

      {successMessage && (
        <div className="success-message">{successMessage}</div>
      )}

      <section className="admin-card">
        <div className="admin-card-header">
          <h2 className="admin-card-title">Create Session</h2>
        </div>

        {createError && <p className="error-message">⚠ {createError}</p>}
        {doctorFetchError && (
          <p className="error-message">⚠ {doctorFetchError}</p>
        )}
        {clinicError && <p className="error-message">⚠ {clinicError}</p>}

        <form className="admin-form-grid" onSubmit={handleCreateSession}>
          <div className="admin-field">
            <label className="admin-label">Department</label>
            <select
              className="admin-select"
              value={createData.department_id}
              onChange={(e) => handleDepartmentChange(e.target.value)}
              disabled={creating || departments.length === 0}
            >
              {departments.length === 0 ? (
                <option value="">No departments available</option>
              ) : (
                departments.map((dept) => (
                  <option key={dept.department_id} value={dept.department_id}>
                    {dept.name}
                  </option>
                ))
              )}
            </select>
          </div>

          <div className="admin-field">
            <label className="admin-label">Doctor</label>
            <select
              className="admin-select"
              value={createData.doctor_id}
              onChange={(e) => handleDoctorChange(e.target.value)}
              disabled={
                creating ||
                !createData.department_id ||
                loadingDoctors ||
                deptDoctors.length === 0
              }
            >
              {loadingDoctors ? (
                <option value="">Loading doctors...</option>
              ) : deptDoctors.length === 0 ? (
                <option value="">No doctors in this department</option>
              ) : (
                deptDoctors.map((doc) => (
                  <option key={doc.user_id} value={doc.user_id}>
                    {doc.fullname}
                  </option>
                ))
              )}
            </select>
          </div>

          <div className="admin-field">
            <label className="admin-label">Start Time</label>
            <input
              className="admin-input"
              type="datetime-local"
              value={createData.start_time}
              onChange={(e) => {
                setCreateError("");
                setCreateData((prev) => ({
                  ...prev,
                  start_time: e.target.value,
                }));
              }}
              disabled={creating}
            />
          </div>

          <div className="admin-field">
            <label className="admin-label">End Time</label>
            <input
              className="admin-input"
              type="datetime-local"
              value={createData.end_time}
              onChange={(e) => {
                setCreateError("");
                setCreateData((prev) => ({
                  ...prev,
                  end_time: e.target.value,
                }));
              }}
              disabled={creating}
            />
          </div>

          <div className="admin-field admin-field--full">
            <label className="admin-label">Session Price</label>
            <input
              className="admin-input"
              type="text"
              value={
                selectedDepartment ? `${selectedDepartment.price} EGP` : "—"
              }
              readOnly
            />
          </div>

          <div className="admin-actions">
            <button
              type="submit"
              className="admin-btn admin-btn--primary"
              disabled={creating || verifyingClinic || !clinicVerified}
            >
              {creating
                ? "Creating..."
                : verifyingClinic
                  ? "Verifying clinic..."
                  : "Create Session"}
            </button>
          </div>
        </form>
      </section>

      <section className="admin-card">
        <div className="admin-toolbar">
          <div className="admin-field">
            <label className="admin-label">
              Search Doctor, Patient, or Department
            </label>
            <input
              className="admin-input"
              type="text"
              placeholder="Search by doctor, patient, or department"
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
              <option value="">All</option>
              <option value="unbooked">Unbooked</option>
              <option value="available">Available</option>
              <option value="unavailable">Unavailable</option>
              <option value="unpaid">Unpaid</option>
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
      </section>

      <section className="admin-card">
        {loadingSessions ? (
          <div className="admin-note">Loading sessions...</div>
        ) : filteredSessions.length === 0 ? (
          <div className="admin-note">
            {searchQuery.trim() || statusFilter || dateFilter
              ? "No sessions match your filters."
              : "No sessions found."}
          </div>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Doctor</th>
                  <th>Department</th>
                  <th>Patient</th>
                  <th>Start Time</th>
                  <th>End Time</th>
                  <th>Price</th>
                  <th>Discount</th>
                  <th>Insurance</th>
                  <th>Amount Due</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredSessions.map((session) => {
                  const canEdit =
                    session.is_booked === false && session.is_future === true;
                  const canDelete = session.is_booked === false;
                  const showPayButton =
                    session.is_booked === true && session.is_paid === false;
                  const canPay =
                    showPayButton &&
                    session.patient_id !== null &&
                    session.final_price !== null;

                  const priceStr = formatMoney(session.price);
                  const finalPriceStr = formatMoney(session.final_price);
                  const discountAmountStr = formatMoney(
                    session.discount_amount,
                  );

                  return (
                    <tr key={`${session.doctor_id}-${session.start_time}`}>
                      <td>{session.doctor_name}</td>
                      <td>{session.department_name || "Not assigned"}</td>
                      <td>{session.patient_name || "—"}</td>
                      <td>{formatSessionDateTime(session.start_time)}</td>
                      <td>{formatSessionDateTime(session.end_time)}</td>
                      <td>
                        {priceStr !== null ? `${priceStr} EGP` : "Unavailable"}
                      </td>
                      <td>
                        {renderRewardDiscountBadge(
                          session.reward_discount_percent,
                          session.discount_type,
                        )}
                      </td>
                      <td>{renderInsuranceBadge(session.insurance_percent)}</td>
                      <td>
                        {finalPriceStr !== null ? (
                          <div className="admin-discount-cell">
                            <span className="admin-price-final">
                              {finalPriceStr} EGP
                            </span>
                            {session.discount_percent !== null &&
                              session.discount_percent > 0 &&
                              discountAmountStr !== null && (
                                <span className="admin-discount-type">
                                  {session.discount_percent}% (-
                                  {discountAmountStr} EGP)
                                </span>
                              )}
                          </div>
                        ) : (
                          "—"
                        )}
                      </td>
                      <td>{renderSessionStatus(session)}</td>
                      <td>
                        {canDelete ? (
                          <div className="admin-actions">
                            {canEdit && (
                              <button
                                type="button"
                                className="admin-btn admin-btn--primary admin-btn--sm"
                                onClick={() => openEditModal(session)}
                              >
                                Edit
                              </button>
                            )}
                            <button
                              type="button"
                              className="admin-btn admin-btn--danger admin-btn--sm"
                              onClick={() => openDeleteModal(session)}
                            >
                              Delete
                            </button>
                          </div>
                        ) : showPayButton ? (
                          <button
                            type="button"
                            className="admin-btn admin-btn--success admin-btn--sm"
                            disabled={!canPay}
                            title={
                              canPay
                                ? "Record session payment"
                                : "Cannot determine session price or discount"
                            }
                            onClick={() => openPayModal(session)}
                          >
                            Mark as Paid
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
        open={modalMode === "edit"}
        title="Edit Session"
        onClose={closeSessionModal}
      >
        <form className="admin-form-stack" onSubmit={handleUpdateSession}>
          {editError && <p className="error-message">⚠ {editError}</p>}

          <div className="admin-field">
            <label className="admin-label">Doctor</label>
            <input
              className="admin-input"
              type="text"
              value={selectedSession?.doctor_name || ""}
              readOnly
            />
          </div>

          <div className="admin-field">
            <label className="admin-label">Start Time</label>
            <input
              className="admin-input"
              type="datetime-local"
              value={editData.start_time}
              onChange={(e) => {
                setEditError("");
                setEditData((prev) => ({
                  ...prev,
                  start_time: e.target.value,
                }));
              }}
              disabled={savingEdit}
            />
          </div>

          <div className="admin-field">
            <label className="admin-label">End Time</label>
            <input
              className="admin-input"
              type="datetime-local"
              value={editData.end_time}
              onChange={(e) => {
                setEditError("");
                setEditData((prev) => ({
                  ...prev,
                  end_time: e.target.value,
                }));
              }}
              disabled={savingEdit}
            />
          </div>

          <div className="admin-field">
            <label className="admin-label">Price</label>
            <input
              className="admin-input"
              type="text"
              value={
                selectedSession?.price !== null &&
                selectedSession?.price !== undefined
                  ? `${selectedSession.price} EGP`
                  : "Unavailable"
              }
              readOnly
            />
          </div>

          <div className="admin-actions">
            <button
              type="submit"
              className="admin-btn admin-btn--primary"
              disabled={savingEdit || !hasEditChanges}
            >
              {savingEdit ? "Saving..." : "Save"}
            </button>
            <button
              type="button"
              className="admin-btn admin-btn--secondary"
              onClick={closeSessionModal}
              disabled={savingEdit}
            >
              Cancel
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        open={modalMode === "delete"}
        title="Delete Session"
        onClose={closeSessionModal}
      >
        <div className="admin-form-stack">
          {deleteError && <p className="error-message">⚠ {deleteError}</p>}

          <div className="admin-receipt">
            <div className="admin-receipt-row">
              <span>Doctor</span>
              <strong>{selectedSession?.doctor_name}</strong>
            </div>
            <div className="admin-receipt-row">
              <span>Start Time</span>
              <strong>
                {formatSessionDateTime(selectedSession?.start_time)}
              </strong>
            </div>
            <div className="admin-receipt-row">
              <span>End Time</span>
              <strong>
                {formatSessionDateTime(selectedSession?.end_time)}
              </strong>
            </div>
          </div>

          <div className="admin-note">
            Are you sure you want to delete this session? This action cannot be
            undone.
          </div>

          <div className="admin-actions">
            <button
              type="button"
              className="admin-btn admin-btn--danger"
              onClick={handleDeleteSession}
              disabled={deleting}
            >
              {deleting ? "Deleting..." : "Delete"}
            </button>
            <button
              type="button"
              className="admin-btn admin-btn--secondary"
              onClick={closeSessionModal}
              disabled={deleting}
            >
              Cancel
            </button>
          </div>
        </div>
      </Modal>

      <Modal
        open={modalMode === "pay"}
        title="Record Session Payment"
        onClose={closeSessionModal}
      >
        <div className="admin-form-stack">
          {payError && <p className="error-message">⚠ {payError}</p>}

          {loadingPayPreview ? (
            <div className="admin-note">Refreshing payment details...</div>
          ) : (
            <div className="admin-receipt">
              <div className="admin-receipt-row">
                <span>Doctor</span>
                <strong>{selectedSession?.doctor_name}</strong>
              </div>
              <div className="admin-receipt-row">
                <span>Department</span>
                <strong>
                  {selectedSession?.department_name || "Not assigned"}
                </strong>
              </div>
              <div className="admin-receipt-row">
                <span>Patient</span>
                <strong>{selectedSession?.patient_name || "—"}</strong>
              </div>
              <hr className="admin-receipt-divider" />
              <div className="admin-receipt-row">
                <span>Original Price</span>
                <strong>
                  {formatMoney(selectedSession?.price) !== null
                    ? `${formatMoney(selectedSession?.price)} EGP`
                    : "Unavailable"}
                </strong>
              </div>
              <div className="admin-receipt-row">
                <span>
                  Reward Discount
                  {formatDiscountType(selectedSession?.discount_type)
                    ? ` (${formatDiscountType(selectedSession?.discount_type)})`
                    : ""}
                </span>
                <span className="admin-receipt-discount">
                  {selectedSession?.reward_discount_percent !== null &&
                  selectedSession?.reward_discount_percent !== undefined
                    ? `${selectedSession.reward_discount_percent}%`
                    : "Unavailable"}
                </span>
              </div>
              <div className="admin-receipt-row">
                <span>Insurance Coverage</span>
                <strong>
                  {selectedSession?.insurance_percent !== null &&
                  selectedSession?.insurance_percent !== undefined
                    ? `${selectedSession.insurance_percent}%`
                    : "Unavailable"}
                </strong>
              </div>
              <div className="admin-receipt-row">
                <span>Combined Discount</span>
                <span className="admin-receipt-discount">
                  {selectedSession?.discount_percent !== null &&
                  selectedSession?.discount_percent !== undefined
                    ? `${selectedSession.discount_percent}%`
                    : "Unavailable"}
                </span>
              </div>
              <div className="admin-receipt-row">
                <span>Discount Amount</span>
                <span className="admin-receipt-discount">
                  {formatMoney(selectedSession?.discount_amount) !== null
                    ? `-${formatMoney(selectedSession?.discount_amount)} EGP`
                    : "Unavailable"}
                </span>
              </div>
              <hr className="admin-receipt-divider" />
              <div className="admin-receipt-total">
                <span>Amount Due</span>
                <span>
                  {formatMoney(selectedSession?.final_price) !== null
                    ? `${formatMoney(selectedSession?.final_price)} EGP`
                    : "Unavailable"}
                </span>
              </div>
            </div>
          )}

          <div className="admin-note">Confirm that the patient has paid.</div>

          <div className="admin-actions">
            <button
              type="button"
              className="admin-btn admin-btn--success"
              onClick={handleRecordPayment}
              disabled={
                paying ||
                loadingPayPreview ||
                selectedSession?.patient_id === null ||
                selectedSession?.final_price === null
              }
            >
              {paying ? "Recording..." : "Mark as Paid"}
            </button>
            <button
              type="button"
              className="admin-btn admin-btn--secondary"
              onClick={closeSessionModal}
              disabled={paying}
            >
              Cancel
            </button>
          </div>
        </div>
      </Modal>

      <Modal
        open={modalMode === "pay-success"}
        title="Payment Recorded Successfully"
        onClose={closeSessionModal}
      >
        <div className="admin-form-stack">
          {paymentReceipt?.amountChanged && (
            <div className="admin-note">
              Note: The recorded payment amount differs from the earlier preview
              because discount eligibility was recalculated at payment time.
            </div>
          )}

          <div className="admin-receipt">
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
              onClick={closeSessionModal}
            >
              Done
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
