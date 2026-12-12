import { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import PageHeader from "../../components/PageHeader";
import Modal from "../../components/Modal";

/* 5.7 Clinics Management */
export default function AdminClinics() {
  const { authFetch } = useAuth();
  const [clinics, setClinics] = useState([]);
  const [loadingClinics, setLoadingClinics] = useState(true);
  const [clinicsError, setClinicsError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [clinicSearch, setClinicSearch] = useState("");

  const [availableDoctors, setAvailableDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [doctorsError, setDoctorsError] = useState("");

  const [createData, setCreateData] = useState({
    room_num: "",
    floor: "",
    doctor_id: "",
  });
  const [createError, setCreateError] = useState("");
  const [creating, setCreating] = useState(false);

  const [modalMode, setModalMode] = useState(null);
  const [selectedClinic, setSelectedClinic] = useState(null);

  const [editError, setEditError] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);
  const [initialEditData, setInitialEditData] = useState(null);
  const [editData, setEditData] = useState({
    room_num: "",
    floor: "",
    doctor_id: "",
  });

  const [deleteError, setDeleteError] = useState("");
  const [deleting, setDeleting] = useState(false);

  const fetchClinics = async () => {
    try {
      setLoadingClinics(true);
      setClinicsError("");
      const response = await authFetch("/api/admin/clinics");
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to load clinics");
      }

      setClinics(Array.isArray(result.data) ? result.data : []);
    } catch (err) {
      setClinicsError(err.message || "Failed to load clinics");
    } finally {
      setLoadingClinics(false);
    }
  };

  const fetchAvailableDoctors = async () => {
    try {
      setLoadingDoctors(true);
      setDoctorsError("");
      const response = await authFetch("/api/admin/clinics/available-doctors");
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to load available doctors");
      }

      setAvailableDoctors(Array.isArray(result.data) ? result.data : []);
    } catch (err) {
      setAvailableDoctors([]);
      setDoctorsError(err.message || "Failed to load available doctors");
    } finally {
      setLoadingDoctors(false);
    }
  };

  useEffect(() => {
    let active = true;

    (async () => {
      try {
        const [clinicsRes, doctorsRes] = await Promise.all([
          authFetch("/api/admin/clinics"),
          authFetch("/api/admin/clinics/available-doctors"),
        ]);

        const clinicsResult = await clinicsRes.json();
        if (!clinicsRes.ok) {
          throw new Error(clinicsResult.message || "Failed to load clinics");
        }

        if (active) {
          setClinics(
            Array.isArray(clinicsResult.data) ? clinicsResult.data : [],
          );
          setClinicsError("");
        }

        const doctorsResult = await doctorsRes.json();
        if (!doctorsRes.ok) {
          if (active) {
            setAvailableDoctors([]);
            setDoctorsError(
              doctorsResult.message || "Failed to load available doctors",
            );
          }
        } else if (active) {
          setAvailableDoctors(
            Array.isArray(doctorsResult.data) ? doctorsResult.data : [],
          );
          setDoctorsError("");
        }
      } catch (err) {
        if (active) {
          setClinicsError(err.message || "Failed to load clinics");
        }
      } finally {
        if (active) {
          setLoadingClinics(false);
          setLoadingDoctors(false);
        }
      }
    })();

    return () => {
      active = false;
    };
  }, [authFetch]);

  const validatePositiveInt = (label, rawValue) => {
    if (rawValue === "" || rawValue === null || rawValue === undefined) {
      return `${label} is required`;
    }
    const num = Number(rawValue);
    if (!Number.isInteger(num) || num < 1 || num > 2147483647) {
      return `Invalid ${label.toLowerCase()}`;
    }
    return "";
  };

  const handleCreateClinic = async (event) => {
    event.preventDefault();
    setCreateError("");
    setSuccessMessage("");

    const roomErr = validatePositiveInt("Room number", createData.room_num);
    if (roomErr) {
      setCreateError(roomErr);
      return;
    }

    const floorErr = validatePositiveInt("Floor", createData.floor);
    if (floorErr) {
      setCreateError(floorErr);
      return;
    }

    if (createData.doctor_id !== "") {
      const docErr = validatePositiveInt("Doctor ID", createData.doctor_id);
      if (docErr) {
        setCreateError(docErr);
        return;
      }
    }

    try {
      setCreating(true);
      const response = await authFetch("/api/admin/clinics", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          room_num: Number(createData.room_num),
          floor: Number(createData.floor),
          doctor_id:
            createData.doctor_id === "" ? null : Number(createData.doctor_id),
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        if (response.status === 409) {
          await fetchAvailableDoctors();
        }
        throw new Error(result.message || "Failed to create clinic");
      }

      setCreateData({ room_num: "", floor: "", doctor_id: "" });
      setSuccessMessage(result.message || "Clinic created successfully");
      await Promise.all([fetchClinics(), fetchAvailableDoctors()]);
    } catch (err) {
      setCreateError(err.message || "Failed to create clinic");
    } finally {
      setCreating(false);
    }
  };

  const closeClinicModal = () => {
    setModalMode(null);
    setSelectedClinic(null);
    setEditError("");
    setInitialEditData(null);
    setDeleteError("");
  };

  const openEditModal = async (clinic) => {
    setSelectedClinic(clinic);
    setEditError("");
    const initial = {
      room_num: String(clinic.room_num),
      floor: String(clinic.floor),
      doctor_id:
        clinic.doctor_id !== undefined && clinic.doctor_id !== null
          ? String(clinic.doctor_id)
          : "",
    };
    setInitialEditData(initial);
    setEditData(initial);
    setModalMode("edit");
    await fetchAvailableDoctors();
  };

  const buildClinicPatchPayload = () => {
    if (!initialEditData) return {};
    const payload = {};

    if (editData.room_num !== initialEditData.room_num) {
      payload.room_num = Number(editData.room_num);
    }

    if (editData.floor !== initialEditData.floor) {
      payload.floor = Number(editData.floor);
    }

    if (editData.doctor_id !== initialEditData.doctor_id) {
      payload.doctor_id =
        editData.doctor_id === "" ? null : Number(editData.doctor_id);
    }

    return payload;
  };

  const hasEditChanges = Object.keys(buildClinicPatchPayload()).length > 0;

  const handleUpdateClinic = async (event) => {
    event.preventDefault();
    if (!selectedClinic || !hasEditChanges) return;

    setEditError("");
    const payload = buildClinicPatchPayload();

    if ("room_num" in payload) {
      const err = validatePositiveInt("Room number", editData.room_num);
      if (err) {
        setEditError(err);
        return;
      }
    }

    if ("floor" in payload) {
      const err = validatePositiveInt("Floor", editData.floor);
      if (err) {
        setEditError(err);
        return;
      }
    }

    if ("doctor_id" in payload && payload.doctor_id !== null) {
      const err = validatePositiveInt("Doctor ID", editData.doctor_id);
      if (err) {
        setEditError(err);
        return;
      }
    }

    try {
      setSavingEdit(true);
      const response = await authFetch(
        `/api/admin/clinics/${selectedClinic.clinic_id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        },
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to update clinic");
      }

      setClinicsError("");
      setSuccessMessage(result.message || "Clinic updated successfully");
      closeClinicModal();
      await Promise.all([fetchClinics(), fetchAvailableDoctors()]);
    } catch (err) {
      setEditError(err.message || "Failed to update clinic");
    } finally {
      setSavingEdit(false);
    }
  };

  const openDeleteModal = (clinic) => {
    setSelectedClinic(clinic);
    setDeleteError("");
    setModalMode("delete");
  };

  const handleDeleteClinic = async () => {
    if (!selectedClinic) return;
    setDeleteError("");

    try {
      setDeleting(true);
      const response = await authFetch(
        `/api/admin/clinics/${selectedClinic.clinic_id}`,
        {
          method: "DELETE",
        },
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to delete clinic");
      }

      setClinicsError("");
      setSuccessMessage(result.message || "Clinic deleted successfully");
      closeClinicModal();
      await Promise.all([fetchClinics(), fetchAvailableDoctors()]);
    } catch (err) {
      setDeleteError(err.message || "Failed to delete clinic");
    } finally {
      setDeleting(false);
    }
  };

  const filteredClinics = clinics.filter((clinic) => {
    const query = clinicSearch.trim().toLowerCase();
    if (!query) return true;
    const roomStr = `room ${clinic.room_num}`.toLowerCase();
    const floorStr = `floor ${clinic.floor}`.toLowerCase();
    const doctorStr = (clinic.doctor_name || "Not Assigned").toLowerCase();
    return (
      String(clinic.room_num).includes(query) ||
      String(clinic.floor).includes(query) ||
      roomStr.includes(query) ||
      floorStr.includes(query) ||
      doctorStr.includes(query)
    );
  });

  return (
    <div className="admin-page">
      <PageHeader title="Clinics Management" />

      {clinicsError && <p className="error-message">⚠ {clinicsError}</p>}

      {successMessage && (
        <div className="success-message">{successMessage}</div>
      )}

      <section className="admin-card">
        <div className="admin-card-header">
          <h2 className="admin-card-title">Create Clinic</h2>
        </div>

        {createError && <p className="error-message">⚠ {createError}</p>}
        {doctorsError && <p className="error-message">⚠ {doctorsError}</p>}

        <form className="admin-form-grid" onSubmit={handleCreateClinic}>
          <div className="admin-field">
            <label className="admin-label">Room Number</label>
            <input
              className="admin-input"
              type="number"
              min="1"
              step="1"
              value={createData.room_num}
              onChange={(e) => {
                setCreateError("");
                setCreateData((prev) => ({
                  ...prev,
                  room_num: e.target.value,
                }));
              }}
              disabled={creating}
            />
          </div>
          <div className="admin-field">
            <label className="admin-label">Floor</label>
            <input
              className="admin-input"
              type="number"
              min="1"
              step="1"
              value={createData.floor}
              onChange={(e) => {
                setCreateError("");
                setCreateData((prev) => ({ ...prev, floor: e.target.value }));
              }}
              disabled={creating}
            />
          </div>
          <div className="admin-field admin-field--full">
            <label className="admin-label">Doctor (Optional)</label>
            {loadingDoctors ? (
              <div className="admin-note">Loading available doctors...</div>
            ) : (
              <select
                className="admin-select"
                value={createData.doctor_id}
                onChange={(e) => {
                  setCreateError("");
                  setCreateData((prev) => ({
                    ...prev,
                    doctor_id: e.target.value,
                  }));
                }}
                disabled={creating}
              >
                <option value="">Not Assigned</option>
                {availableDoctors.map((doc) => (
                  <option key={doc.user_id} value={doc.user_id}>
                    {doc.fullname}
                  </option>
                ))}
              </select>
            )}
          </div>
          <div className="admin-actions">
            <button
              type="submit"
              className="admin-btn admin-btn--primary"
              disabled={creating}
            >
              {creating ? "Creating..." : "Create Clinic"}
            </button>
          </div>
        </form>
      </section>

      <section className="admin-card">
        <div className="admin-field" style={{ marginBottom: 16 }}>
          <label className="admin-label">Search Clinic</label>
          <input
            className="admin-input"
            type="text"
            placeholder="Search by room number, floor, or doctor"
            value={clinicSearch}
            onChange={(e) => setClinicSearch(e.target.value)}
          />
        </div>

        {loadingClinics ? (
          <div className="admin-note">Loading clinics...</div>
        ) : filteredClinics.length === 0 ? (
          <div className="admin-note">
            {clinicSearch.trim()
              ? "No clinics match your search."
              : "No clinics found."}
          </div>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Room Number</th>
                  <th>Floor</th>
                  <th>Doctor</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredClinics.map((clinic) => (
                  <tr key={clinic.clinic_id}>
                    <td>Room {clinic.room_num}</td>
                    <td>Floor {clinic.floor}</td>
                    <td>
                      {clinic.doctor_name ? (
                        clinic.doctor_name
                      ) : (
                        <span className="admin-badge admin-badge--slate">
                          Not Assigned
                        </span>
                      )}
                    </td>
                    <td>
                      <div className="admin-actions">
                        <button
                          type="button"
                          className="admin-btn admin-btn--primary admin-btn--sm"
                          onClick={() => openEditModal(clinic)}
                        >
                          Update Info
                        </button>
                        <button
                          type="button"
                          className="admin-btn admin-btn--danger admin-btn--sm"
                          onClick={() => openDeleteModal(clinic)}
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

      <Modal
        open={modalMode === "edit"}
        title={`Update Clinic${selectedClinic ? ` — Room ${selectedClinic.room_num}, Floor ${selectedClinic.floor}` : ""}`}
        onClose={closeClinicModal}
      >
        <form className="admin-form-stack" onSubmit={handleUpdateClinic}>
          {editError && <p className="error-message">⚠ {editError}</p>}

          <div className="admin-grid-2">
            <div className="admin-field">
              <label className="admin-label">Room Number</label>
              <input
                className="admin-input"
                type="number"
                min="1"
                step="1"
                value={editData.room_num}
                onChange={(e) => {
                  setEditError("");
                  setEditData((prev) => ({
                    ...prev,
                    room_num: e.target.value,
                  }));
                }}
                disabled={savingEdit}
              />
            </div>
            <div className="admin-field">
              <label className="admin-label">Floor</label>
              <input
                className="admin-input"
                type="number"
                min="1"
                step="1"
                value={editData.floor}
                onChange={(e) => {
                  setEditError("");
                  setEditData((prev) => ({ ...prev, floor: e.target.value }));
                }}
                disabled={savingEdit}
              />
            </div>
          </div>

          <div className="admin-field">
            <label className="admin-label">Assigned Doctor</label>
            {loadingDoctors ? (
              <div className="admin-note">Loading available doctors...</div>
            ) : (
              <select
                className="admin-select"
                value={editData.doctor_id}
                onChange={(e) => {
                  setEditError("");
                  setEditData((prev) => ({
                    ...prev,
                    doctor_id: e.target.value,
                  }));
                }}
                disabled={savingEdit}
              >
                <option value="">Not Assigned</option>
                {selectedClinic?.doctor_id && selectedClinic?.doctor_name && (
                  <option
                    key={selectedClinic.doctor_id}
                    value={selectedClinic.doctor_id}
                  >
                    {`${selectedClinic.doctor_name} (Current Doctor)`}
                  </option>
                )}
                {availableDoctors
                  .filter((doc) => doc.user_id !== selectedClinic?.doctor_id)
                  .map((doc) => (
                    <option key={doc.user_id} value={doc.user_id}>
                      {doc.fullname}
                    </option>
                  ))}
              </select>
            )}
          </div>

          <div className="admin-actions">
            <button
              type="submit"
              className="admin-btn admin-btn--primary"
              disabled={savingEdit || !hasEditChanges}
            >
              {savingEdit ? "Saving..." : "Save Changes"}
            </button>
            <button
              type="button"
              className="admin-btn admin-btn--secondary"
              onClick={closeClinicModal}
              disabled={savingEdit}
            >
              Cancel
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        open={modalMode === "delete"}
        title="Delete Clinic"
        onClose={closeClinicModal}
      >
        <div className="admin-form-stack">
          {deleteError && <p className="error-message">⚠ {deleteError}</p>}

          <div className="admin-note">
            Are you sure you want to delete{" "}
            <strong>
              {selectedClinic
                ? `Room ${selectedClinic.room_num} — Floor ${selectedClinic.floor}`
                : "this clinic"}
            </strong>
            ? Any assigned doctor will be automatically unassigned. This action
            cannot be undone.
          </div>

          <div className="admin-actions">
            <button
              type="button"
              className="admin-btn admin-btn--danger"
              onClick={handleDeleteClinic}
              disabled={deleting}
            >
              {deleting ? "Deleting..." : "Delete"}
            </button>
            <button
              type="button"
              className="admin-btn admin-btn--secondary"
              onClick={closeClinicModal}
              disabled={deleting}
            >
              Cancel
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
