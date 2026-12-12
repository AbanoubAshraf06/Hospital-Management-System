import { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import PageHeader from "../../components/PageHeader";
import Modal from "../../components/Modal";

/* 5.6 Departments Management */
export default function AdminDepartments() {
  const { authFetch } = useAuth();
  const [departments, setDepartments] = useState([]);
  const [loadingDepartments, setLoadingDepartments] = useState(true);
  const [departmentsError, setDepartmentsError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [createData, setCreateData] = useState({ name: "", price: "" });
  const [createError, setCreateError] = useState("");
  const [creating, setCreating] = useState(false);

  const [modalMode, setModalMode] = useState(null);
  const [selectedDepartment, setSelectedDepartment] = useState(null);

  const [deptDoctors, setDeptDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(false);
  const [doctorsError, setDoctorsError] = useState("");

  const [loadingEdit, setLoadingEdit] = useState(false);
  const [editError, setEditError] = useState("");
  const [editDoctorsError, setEditDoctorsError] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);
  const [initialEditData, setInitialEditData] = useState(null);
  const [editData, setEditData] = useState({
    name: "",
    price: "",
    manager_dr_id: "",
  });

  const [deleteError, setDeleteError] = useState("");
  const [deleting, setDeleting] = useState(false);

  const fetchDepartments = async () => {
    try {
      setLoadingDepartments(true);
      setDepartmentsError("");
      const response = await authFetch("/api/admin/departments");
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to load departments");
      }

      setDepartments(Array.isArray(result.data) ? result.data : []);
    } catch (err) {
      setDepartmentsError(err.message || "Failed to load departments");
    } finally {
      setLoadingDepartments(false);
    }
  };

  useEffect(() => {
    let active = true;

    (async () => {
      try {
        const response = await authFetch("/api/admin/departments");
        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || "Failed to load departments");
        }

        if (active) {
          setDepartments(Array.isArray(result.data) ? result.data : []);
          setDepartmentsError("");
        }
      } catch (err) {
        if (active) {
          setDepartmentsError(err.message || "Failed to load departments");
        }
      } finally {
        if (active) {
          setLoadingDepartments(false);
        }
      }
    })();

    return () => {
      active = false;
    };
  }, [authFetch]);

  const validatePrice = (rawValue) => {
    if (rawValue === "" || rawValue === null || rawValue === undefined) {
      return "Price is required";
    }
    const num = Number(rawValue);
    if (!Number.isFinite(num) || num < 0 || num > 99999999.99) {
      return "Price must be between 0 and 99999999.99";
    }
    if (Number(num.toFixed(2)) !== num) {
      return "Price must have at most 2 decimal places";
    }
    return "";
  };

  const handleCreateDepartment = async (event) => {
    event.preventDefault();
    setCreateError("");
    setSuccessMessage("");

    const trimmedName = createData.name.trim();
    if (!trimmedName) {
      setCreateError("Department name cannot be empty");
      return;
    }
    if (trimmedName.length > 50) {
      setCreateError("Department name cannot exceed 50 characters");
      return;
    }

    const priceErr = validatePrice(createData.price);
    if (priceErr) {
      setCreateError(priceErr);
      return;
    }

    try {
      setCreating(true);
      const response = await authFetch("/api/admin/departments", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: trimmedName,
          price: Number(createData.price),
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to create department");
      }

      setCreateData({ name: "", price: "" });
      setSuccessMessage(result.message || "Department created successfully");
      await fetchDepartments();
    } catch (err) {
      setCreateError(err.message || "Failed to create department");
    } finally {
      setCreating(false);
    }
  };

  const closeDepartmentModal = () => {
    setModalMode(null);
    setSelectedDepartment(null);
    setDeptDoctors([]);
    setDoctorsError("");
    setEditError("");
    setEditDoctorsError("");
    setInitialEditData(null);
    setDeleteError("");
  };

  const openViewDoctorsModal = async (dept) => {
    setSelectedDepartment(dept);
    setDeptDoctors([]);
    setDoctorsError("");
    setModalMode("doctors");
    setLoadingDoctors(true);

    try {
      const response = await authFetch(
        `/api/admin/departments/${dept.department_id}/doctors`,
      );
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to load department doctors");
      }

      setDeptDoctors(Array.isArray(result.data) ? result.data : []);
    } catch (err) {
      setDoctorsError(err.message || "Failed to load department doctors");
    } finally {
      setLoadingDoctors(false);
    }
  };

  const openUpdateModal = async (dept) => {
    setSelectedDepartment(dept);
    setDeptDoctors([]);
    setEditError("");
    setEditDoctorsError("");

    const initial = {
      name: dept.name || "",
      price:
        dept.price !== undefined && dept.price !== null
          ? String(dept.price)
          : "",
      manager_dr_id:
        dept.manager?.user_id !== undefined && dept.manager?.user_id !== null
          ? String(dept.manager.user_id)
          : "",
    };

    setInitialEditData(initial);
    setEditData(initial);
    setModalMode("edit");
    setLoadingEdit(true);

    try {
      const response = await authFetch(
        `/api/admin/departments/${dept.department_id}/doctors`,
      );
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to load department doctors");
      }

      setDeptDoctors(Array.isArray(result.data) ? result.data : []);
    } catch (err) {
      setEditDoctorsError(err.message || "Failed to load department doctors");
    } finally {
      setLoadingEdit(false);
    }
  };

  const buildDepartmentPatchPayload = () => {
    if (!initialEditData) return {};
    const payload = {};

    const trimmedName = editData.name.trim();
    if (trimmedName !== initialEditData.name) {
      payload.name = trimmedName;
    }

    if (editData.price !== initialEditData.price) {
      payload.price = Number(editData.price);
    }

    if (editData.manager_dr_id !== initialEditData.manager_dr_id) {
      payload.manager_dr_id =
        editData.manager_dr_id === "" ? null : Number(editData.manager_dr_id);
    }

    return payload;
  };

  const hasEditChanges = Object.keys(buildDepartmentPatchPayload()).length > 0;

  const handleUpdateDepartment = async (event) => {
    event.preventDefault();
    if (!selectedDepartment || !hasEditChanges) return;

    setEditError("");
    const payload = buildDepartmentPatchPayload();

    if ("name" in payload) {
      if (!payload.name) {
        setEditError("Department name cannot be empty");
        return;
      }
      if (payload.name.length > 50) {
        setEditError("Department name cannot exceed 50 characters");
        return;
      }
    }

    if ("price" in payload) {
      const priceErr = validatePrice(editData.price);
      if (priceErr) {
        setEditError(priceErr);
        return;
      }
    }

    try {
      setSavingEdit(true);
      const response = await authFetch(
        `/api/admin/departments/${selectedDepartment.department_id}`,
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
        throw new Error(result.message || "Failed to update department");
      }

      setDepartmentsError("");
      setSuccessMessage(result.message || "Department updated successfully");
      closeDepartmentModal();
      await fetchDepartments();
    } catch (err) {
      setEditError(err.message || "Failed to update department");
    } finally {
      setSavingEdit(false);
    }
  };

  const openDeleteModal = (dept) => {
    setSelectedDepartment(dept);
    setDeleteError("");
    setModalMode("delete");
  };

  const handleDeleteDepartment = async () => {
    if (!selectedDepartment) return;
    setDeleteError("");

    try {
      setDeleting(true);
      const response = await authFetch(
        `/api/admin/departments/${selectedDepartment.department_id}`,
        {
          method: "DELETE",
        },
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to delete department");
      }

      setDepartmentsError("");
      setSuccessMessage(result.message || "Department deleted successfully");
      closeDepartmentModal();
      await fetchDepartments();
    } catch (err) {
      setDeleteError(err.message || "Failed to delete department");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="admin-page">
      <PageHeader title="Departments Management" />

      {departmentsError && (
        <p className="error-message">⚠ {departmentsError}</p>
      )}

      {successMessage && (
        <div className="success-message">{successMessage}</div>
      )}

      <section className="admin-card">
        <div className="admin-card-header">
          <h2 className="admin-card-title">Create Department</h2>
        </div>

        {createError && <p className="error-message">⚠ {createError}</p>}

        <form className="admin-form-grid" onSubmit={handleCreateDepartment}>
          <div className="admin-field">
            <label className="admin-label">Department Name</label>
            <input
              className="admin-input"
              type="text"
              maxLength={50}
              value={createData.name}
              onChange={(e) => {
                setCreateError("");
                setCreateData((prev) => ({ ...prev, name: e.target.value }));
              }}
              onBlur={(e) =>
                setCreateData((prev) => ({
                  ...prev,
                  name: e.target.value.trim(),
                }))
              }
              disabled={creating}
            />
          </div>
          <div className="admin-field">
            <label className="admin-label">Session Price (EGP)</label>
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
          <div className="admin-actions">
            <button
              type="submit"
              className="admin-btn admin-btn--primary"
              disabled={creating}
            >
              {creating ? "Creating..." : "Create Department"}
            </button>
          </div>
        </form>
      </section>

      <section className="admin-card">
        {loadingDepartments ? (
          <div className="admin-note">Loading departments...</div>
        ) : departments.length === 0 ? (
          <div className="admin-note">No departments found.</div>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Department</th>
                  <th>Session Price</th>
                  <th>Manager</th>
                  <th>Doctors Count</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {departments.map((dept) => (
                  <tr key={dept.department_id}>
                    <td>{dept.name}</td>
                    <td>{dept.price} EGP</td>
                    <td>
                      {dept.manager ? (
                        dept.manager.fullname
                      ) : (
                        <span className="admin-badge admin-badge--slate">
                          Not Assigned
                        </span>
                      )}
                    </td>
                    <td>{dept.doctors_count}</td>
                    <td>
                      <div className="admin-actions">
                        <button
                          type="button"
                          className="admin-btn admin-btn--secondary admin-btn--sm"
                          onClick={() => openViewDoctorsModal(dept)}
                        >
                          View Doctors
                        </button>
                        <button
                          type="button"
                          className="admin-btn admin-btn--primary admin-btn--sm"
                          onClick={() => openUpdateModal(dept)}
                        >
                          Update Info
                        </button>
                        <button
                          type="button"
                          className="admin-btn admin-btn--danger admin-btn--sm"
                          onClick={() => openDeleteModal(dept)}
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
        open={modalMode === "doctors"}
        title={`Department Doctors${selectedDepartment ? ` — ${selectedDepartment.name}` : ""}`}
        onClose={closeDepartmentModal}
      >
        <div className="admin-form-stack">
          {doctorsError && <p className="error-message">⚠ {doctorsError}</p>}

          {loadingDoctors ? (
            <div className="admin-note">Loading department doctors...</div>
          ) : deptDoctors.length === 0 && !doctorsError ? (
            <div className="admin-note">
              No doctors assigned to this department.
            </div>
          ) : (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Username</th>
                  </tr>
                </thead>
                <tbody>
                  {deptDoctors.map((doc) => (
                    <tr key={doc.user_id}>
                      <td>{doc.fullname}</td>
                      <td>{doc.username}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </Modal>

      <Modal
        open={modalMode === "edit"}
        title={`Update Department Info${selectedDepartment ? ` — ${selectedDepartment.name}` : ""}`}
        onClose={closeDepartmentModal}
      >
        <form className="admin-form-stack" onSubmit={handleUpdateDepartment}>
          {editError && <p className="error-message">⚠ {editError}</p>}
          {editDoctorsError && (
            <p className="error-message">⚠ {editDoctorsError}</p>
          )}

          <div className="admin-field">
            <label className="admin-label">Department Name</label>
            <input
              className="admin-input"
              type="text"
              maxLength={50}
              value={editData.name}
              onChange={(e) => {
                setEditError("");
                setEditData((prev) => ({ ...prev, name: e.target.value }));
              }}
              disabled={savingEdit}
              placeholder="Department name"
            />
          </div>

          <div className="admin-field">
            <label className="admin-label">Session Price (EGP)</label>
            <input
              className="admin-input"
              type="number"
              min="0"
              max="99999999.99"
              step="0.01"
              value={editData.price}
              onChange={(e) => {
                setEditError("");
                setEditData((prev) => ({ ...prev, price: e.target.value }));
              }}
              disabled={savingEdit}
            />
          </div>

          <div className="admin-field">
            <label className="admin-label">Department Manager</label>
            {loadingEdit ? (
              <div className="admin-note">Loading department doctors...</div>
            ) : (
              <select
                className="admin-select"
                value={editData.manager_dr_id}
                onChange={(e) => {
                  setEditError("");
                  setEditData((prev) => ({
                    ...prev,
                    manager_dr_id: e.target.value,
                  }));
                }}
                disabled={savingEdit || Boolean(editDoctorsError)}
              >
                <option value="">Not Assigned</option>
                {deptDoctors.map((doc) => (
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
              disabled={savingEdit || loadingEdit || !hasEditChanges}
            >
              {savingEdit ? "Saving..." : "Save Changes"}
            </button>
            <button
              type="button"
              className="admin-btn admin-btn--secondary"
              onClick={closeDepartmentModal}
              disabled={savingEdit}
            >
              Cancel
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        open={modalMode === "delete"}
        title="Delete Department"
        onClose={closeDepartmentModal}
      >
        <div className="admin-form-stack">
          {deleteError && <p className="error-message">⚠ {deleteError}</p>}

          <div className="admin-note">
            Are you sure you want to delete{" "}
            <strong>{selectedDepartment?.name || "this department"}</strong>?
            This action cannot be undone.
          </div>

          <div className="admin-actions">
            <button
              type="button"
              className="admin-btn admin-btn--danger"
              onClick={handleDeleteDepartment}
              disabled={deleting}
            >
              {deleting ? "Deleting..." : "Delete"}
            </button>
            <button
              type="button"
              className="admin-btn admin-btn--secondary"
              onClick={closeDepartmentModal}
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
