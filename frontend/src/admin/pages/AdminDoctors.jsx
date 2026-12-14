import { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import PageHeader from "../../components/PageHeader";
import Modal from "../../components/Modal";

/* 5.4 Doctors Management */
export default function AdminDoctors() {
  const { authFetch } = useAuth();
  const [doctors, setDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [doctorsError, setDoctorsError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [doctorSearch, setDoctorSearch] = useState("");

  const [modalMode, setModalMode] = useState(null);
  const [selectedDoctor, setSelectedDoctor] = useState(null);

  const [doctorDetails, setDoctorDetails] = useState(null);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [detailsError, setDetailsError] = useState("");

  const [loadingEdit, setLoadingEdit] = useState(false);
  const [editError, setEditError] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);
  const [initialEditData, setInitialEditData] = useState(null);
  const [editData, setEditData] = useState({
    qualification: "",
    hire_date: "",
    salary: "",
    incentives: "",
    deductions: "",
  });

  const [departments, setDepartments] = useState([]);
  const [loadingAssignDept, setLoadingAssignDept] = useState(false);
  const [assignDeptId, setAssignDeptId] = useState("");
  const [assignDeptError, setAssignDeptError] = useState("");
  const [savingAssignDept, setSavingAssignDept] = useState(false);

  const fetchDoctors = async () => {
    try {
      setLoadingDoctors(true);
      setDoctorsError("");
      const response = await authFetch("/api/admin/doctors");
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to load doctors");
      }

      setDoctors(Array.isArray(result.data) ? result.data : []);
    } catch (err) {
      setDoctorsError(err.message || "Failed to load doctors");
    } finally {
      setLoadingDoctors(false);
    }
  };

  useEffect(() => {
    let active = true;

    (async () => {
      try {
        const response = await authFetch("/api/admin/doctors");
        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || "Failed to load doctors");
        }

        if (active) {
          setDoctors(Array.isArray(result.data) ? result.data : []);
          setDoctorsError("");
        }
      } catch (err) {
        if (active) {
          setDoctorsError(err.message || "Failed to load doctors");
        }
      } finally {
        if (active) {
          setLoadingDoctors(false);
        }
      }
    })();

    return () => {
      active = false;
    };
  }, [authFetch]);

  const closeDoctorModal = () => {
    setModalMode(null);
    setSelectedDoctor(null);
    setDoctorDetails(null);
    setDetailsError("");
    setEditError("");
    setInitialEditData(null);
  };

  const loadDoctorDetails = async (doctor) => {
    setLoadingDetails(true);
    setDetailsError("");

    try {
      const response = await authFetch(`/api/admin/doctors/${doctor.user_id}`);
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to load doctor details");
      }

      setDoctorDetails(result.data || null);
    } catch (err) {
      setDetailsError(err.message || "Failed to load doctor details");
    } finally {
      setLoadingDetails(false);
    }
  };

  const openDetailsModal = (doctor) => {
    setSelectedDoctor(doctor);
    setDoctorDetails(null);
    setModalMode("details");
    loadDoctorDetails(doctor);
  };

  const openEditModal = async (doctor) => {
    setSelectedDoctor(doctor);
    setEditError("");
    setInitialEditData(null);
    setModalMode("edit");
    setLoadingEdit(true);

    try {
      const detailsRes = await authFetch(`/api/admin/doctors/${doctor.user_id}`);

      const detailsResult = await detailsRes.json();
      if (!detailsRes.ok) {
        throw new Error(detailsResult.message || "Failed to load doctor info");
      }

      const d = detailsResult.data || {};
      setDoctorDetails(d);

      const formValues = {
        qualification: d.qualification || "",
        hire_date: d.hire_date || "",
        salary:
          d.salary !== undefined && d.salary !== null ? String(d.salary) : "",
        incentives:
          d.incentives !== undefined && d.incentives !== null
            ? String(d.incentives)
            : "0",
        deductions:
          d.deductions !== undefined && d.deductions !== null
            ? String(d.deductions)
            : "0",
      };

      setInitialEditData(formValues);
      setEditData(formValues);
    } catch (err) {
      setEditError(err.message || "Failed to load doctor info");
    } finally {
      setLoadingEdit(false);
    }
  };

  const buildDoctorPatchPayload = () => {
    if (!initialEditData) return {};
    const payload = {};

    const trimmedQual = editData.qualification.trim();
    if (trimmedQual !== initialEditData.qualification) {
      payload.qualification = trimmedQual;
    }

    if (editData.hire_date !== initialEditData.hire_date) {
      payload.hire_date = editData.hire_date;
    }

    if (editData.salary !== initialEditData.salary) {
      payload.salary = Number(editData.salary);
    }

    if (editData.incentives !== initialEditData.incentives) {
      payload.incentives = Number(editData.incentives);
    }

    if (editData.deductions !== initialEditData.deductions) {
      payload.deductions = Number(editData.deductions);
    }

    return payload;
  };

  const hasEditChanges = Object.keys(buildDoctorPatchPayload()).length > 0;

  const validateMoneyField = (label, rawValue) => {
    if (rawValue === "" || rawValue === null || rawValue === undefined) {
      return `${label} is required`;
    }
    const num = Number(rawValue);
    if (!Number.isFinite(num) || num < 0 || num > 99999999.99) {
      return `${label} must be between 0 and 99999999.99`;
    }
    if (Number(num.toFixed(2)) !== num) {
      return `${label} must have at most 2 decimal places`;
    }
    return "";
  };

  const handleUpdateDoctor = async (event) => {
    event.preventDefault();
    if (!selectedDoctor || !hasEditChanges) return;

    setEditError("");
    const payload = buildDoctorPatchPayload();

    if ("qualification" in payload) {
      if (
        payload.qualification.length < 1 ||
        payload.qualification.length > 50
      ) {
        setEditError("Qualification must be between 1 and 50 characters");
        return;
      }
    }

    if ("hire_date" in payload && !payload.hire_date) {
      setEditError("Hire date is required");
      return;
    }

    if ("salary" in payload) {
      const msg = validateMoneyField("Salary", editData.salary);
      if (msg) {
        setEditError(msg);
        return;
      }
    }

    if ("incentives" in payload) {
      const msg = validateMoneyField("Incentives", editData.incentives);
      if (msg) {
        setEditError(msg);
        return;
      }
    }

    if ("deductions" in payload) {
      const msg = validateMoneyField("Deductions", editData.deductions);
      if (msg) {
        setEditError(msg);
        return;
      }
    }

    try {
      setSavingEdit(true);
      const response = await authFetch(
        `/api/admin/doctors/${selectedDoctor.user_id}`,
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
        throw new Error(
          result.message || "Failed to update doctor information",
        );
      }

      setDoctorsError("");
      setSuccessMessage(
        result.message ||
          "Doctor professional information updated successfully",
      );
      await Promise.all([fetchDoctors(), loadDoctorDetails(selectedDoctor)]);
      setModalMode("details");
    } catch (err) {
      setEditError(err.message || "Failed to update doctor information");
    } finally {
      setSavingEdit(false);
    }
  };

  const openAssignDeptModal = async (doctor) => {
    setSelectedDoctor(doctor);
    setAssignDeptId("");
    setAssignDeptError("");
    setDepartments([]);
    setModalMode("assign-dept");
    setLoadingAssignDept(true);

    try {
      const response = await authFetch("/api/admin/departments");
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message || "Failed to load departments");
      }
      setDepartments(Array.isArray(result.data) ? result.data : []);
    } catch (err) {
      setAssignDeptError(err.message || "Failed to load departments");
    } finally {
      setLoadingAssignDept(false);
    }
  };

  const handleAssignDepartment = async (event) => {
    event.preventDefault();
    if (!selectedDoctor) return;

    setAssignDeptError("");
    const deptId = Number(assignDeptId);
    if (!Number.isInteger(deptId) || deptId < 1) {
      setAssignDeptError("Please select a department");
      return;
    }

    try {
      setSavingAssignDept(true);
      const response = await authFetch(
        `/api/admin/doctors/${selectedDoctor.user_id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ department_id: deptId }),
        }
      );

      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message || "Failed to assign department");
      }

      setDoctorsError("");
      setSuccessMessage(
        result.message || "Doctor department assigned successfully"
      );
      closeDoctorModal();
      await fetchDoctors();
    } catch (err) {
      setAssignDeptError(err.message || "Failed to assign department");
    } finally {
      setSavingAssignDept(false);
    }
  };

  const filteredDoctors = doctors.filter((doctor) => {
    const query = doctorSearch.trim().toLowerCase();
    if (!query) return true;
    const fullname = (doctor.fullname || "").toLowerCase();
    const username = (doctor.username || "").toLowerCase();
    const dept = (doctor.department || "Not Assigned").toLowerCase();
    return (
      fullname.includes(query) ||
      username.includes(query) ||
      dept.includes(query)
    );
  });

  const formatGender = (gender) => {
    if (gender === "M") return "Male";
    if (gender === "F") return "Female";
    return "Not provided";
  };

  return (
    <div className="admin-page">
      <PageHeader title="Doctors Management" />

      {doctorsError && <p className="error-message">⚠ {doctorsError}</p>}

      {successMessage && (
        <div className="success-message">{successMessage}</div>
      )}

      <section className="admin-card">
        <div className="admin-field">
          <label className="admin-label">Search Doctor</label>
          <input
            className="admin-input"
            type="text"
            placeholder="Search by name, username, or department"
            value={doctorSearch}
            onChange={(e) => setDoctorSearch(e.target.value)}
          />
        </div>
      </section>

      <section className="admin-card">
        {loadingDoctors ? (
          <div className="admin-note">Loading doctors...</div>
        ) : filteredDoctors.length === 0 ? (
          <div className="admin-note">
            {doctorSearch.trim()
              ? "No doctors match your search."
              : "No doctors found."}
          </div>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Username</th>
                  <th>Department</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredDoctors.map((doctor) => (
                  <tr key={doctor.user_id}>
                    <td>{doctor.fullname}</td>
                    <td>{doctor.username}</td>
                    <td>
                      {doctor.department ? (
                        <span className="admin-badge admin-badge--blue">
                          {doctor.department}
                        </span>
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
                          className="admin-btn admin-btn--secondary admin-btn--sm"
                          onClick={() => openDetailsModal(doctor)}
                        >
                          View Details
                        </button>
                        <button
                          type="button"
                          className="admin-btn admin-btn--primary admin-btn--sm"
                          onClick={() => openEditModal(doctor)}
                        >
                          Update Info
                        </button>
                        {!doctor.department && (
                          <button
                            type="button"
                            className="admin-btn admin-btn--primary admin-btn--sm"
                            onClick={() => openAssignDeptModal(doctor)}
                          >
                            Assign Department
                          </button>
                        )}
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
        tall
        open={modalMode === "details"}
        title={`Doctor Details${selectedDoctor ? ` — ${selectedDoctor.fullname}` : ""}`}
        onClose={closeDoctorModal}
      >
        <div className="admin-form-stack">
          {detailsError && <p className="error-message">⚠ {detailsError}</p>}

          {loadingDetails ? (
            <div className="admin-note">Loading doctor details...</div>
          ) : doctorDetails ? (
            <>
              <div className="admin-grid-3">
                <div className="admin-stat-card">
                  <span className="admin-stat-label">Salary</span>
                  <span className="admin-stat-value">
                    {doctorDetails.salary} EGP
                  </span>
                </div>
                <div className="admin-stat-card">
                  <span className="admin-stat-label">Incentives</span>
                  <span className="admin-stat-value">
                    {doctorDetails.incentives} EGP
                  </span>
                </div>
                <div className="admin-stat-card">
                  <span className="admin-stat-label">Deductions</span>
                  <span className="admin-stat-value">
                    {doctorDetails.deductions} EGP
                  </span>
                </div>
              </div>

              <div className="admin-grid-2">
                <div className="admin-field">
                  <span className="admin-label">Full Name</span>
                  <div className="admin-note">
                    {doctorDetails.fullname || "Not provided"}
                  </div>
                </div>
                <div className="admin-field">
                  <span className="admin-label">Username</span>
                  <div className="admin-note">
                    {doctorDetails.username || "Not provided"}
                  </div>
                </div>
                <div className="admin-field">
                  <span className="admin-label">Email</span>
                  <div className="admin-note">
                    {doctorDetails.email || "Not provided"}
                  </div>
                </div>
                <div className="admin-field">
                  <span className="admin-label">Phone</span>
                  <div className="admin-note">
                    {doctorDetails.phone || "Not provided"}
                  </div>
                </div>
                <div className="admin-field">
                  <span className="admin-label">Birth Date</span>
                  <div className="admin-note">
                    {doctorDetails.bdate || "Not provided"}
                  </div>
                </div>
                <div className="admin-field">
                  <span className="admin-label">Gender</span>
                  <div className="admin-note">
                    {formatGender(doctorDetails.gender)}
                  </div>
                </div>
                <div className="admin-field">
                  <span className="admin-label">Qualification</span>
                  <div className="admin-note">
                    {doctorDetails.qualification || "Not provided"}
                  </div>
                </div>
                <div className="admin-field">
                  <span className="admin-label">Hire Date</span>
                  <div className="admin-note">
                    {doctorDetails.hire_date || "Not provided"}
                  </div>
                </div>
                <div className="admin-field">
                  <span className="admin-label">Department</span>
                  <div className="admin-note">
                    {doctorDetails.department?.name || "Not Assigned"}
                  </div>
                </div>
                <div className="admin-field">
                  <span className="admin-label">Clinic</span>
                  <div className="admin-note">
                    {doctorDetails.clinic
                      ? `Room ${doctorDetails.clinic.room_num} (Floor ${doctorDetails.clinic.floor})`
                      : "Not Assigned"}
                  </div>
                </div>
                <div className="admin-field">
                  <span className="admin-label">Joined At</span>
                  <div className="admin-note">
                    {doctorDetails.created_at || "Not provided"}
                  </div>
                </div>
                <div className="admin-field">
                  <span className="admin-label">Address</span>
                  <div className="admin-note">
                    {[
                      doctorDetails.governorate,
                      doctorDetails.city,
                      doctorDetails.street,
                    ]
                      .filter(Boolean)
                      .join(", ") || "Not provided"}
                  </div>
                </div>
              </div>

              <div className="admin-actions">
                <button
                  type="button"
                  className="admin-btn admin-btn--secondary"
                  onClick={() => openEditModal(selectedDoctor)}
                >
                  Update Info
                </button>
                <button
                  type="button"
                  className="admin-btn admin-btn--primary"
                  onClick={closeDoctorModal}
                >
                  Close
                </button>
              </div>
            </>
          ) : null}
        </div>
      </Modal>

      <Modal
        open={modalMode === "edit"}
        title={`Update Doctor Info${selectedDoctor ? ` — ${selectedDoctor.fullname}` : ""}`}
        onClose={closeDoctorModal}
      >
        <form className="admin-form-stack" onSubmit={handleUpdateDoctor}>
          {editError && <p className="error-message">⚠ {editError}</p>}

          {loadingEdit ? (
            <div className="admin-note">Loading doctor information...</div>
          ) : (
            <>
              <div className="admin-grid-2">
                <div className="admin-field">
                  <label className="admin-label">Qualification</label>
                  <input
                    className="admin-input"
                    type="text"
                    maxLength={50}
                    value={editData.qualification}
                    onChange={(e) => {
                      setEditError("");
                      setEditData((prev) => ({
                        ...prev,
                        qualification: e.target.value,
                      }));
                    }}
                    disabled={savingEdit}
                    placeholder="e.g. MD Cardiology"
                  />
                </div>
                <div className="admin-field">
                  <label className="admin-label">Hire Date</label>
                  <input
                    className="admin-input"
                    type="date"
                    value={editData.hire_date}
                    onChange={(e) => {
                      setEditError("");
                      setEditData((prev) => ({
                        ...prev,
                        hire_date: e.target.value,
                      }));
                    }}
                    disabled={savingEdit}
                  />
                </div>
              </div>

              <div className="admin-grid-3">
                <div className="admin-field">
                  <label className="admin-label">Salary (EGP)</label>
                  <input
                    className="admin-input"
                    type="number"
                    min="0"
                    max="99999999.99"
                    step="0.01"
                    value={editData.salary}
                    onChange={(e) => {
                      setEditError("");
                      setEditData((prev) => ({
                        ...prev,
                        salary: e.target.value,
                      }));
                    }}
                    disabled={savingEdit}
                  />
                </div>
                <div className="admin-field">
                  <label className="admin-label">Incentives (EGP)</label>
                  <input
                    className="admin-input"
                    type="number"
                    min="0"
                    max="99999999.99"
                    step="0.01"
                    value={editData.incentives}
                    onChange={(e) => {
                      setEditError("");
                      setEditData((prev) => ({
                        ...prev,
                        incentives: e.target.value,
                      }));
                    }}
                    disabled={savingEdit}
                  />
                </div>
                <div className="admin-field">
                  <label className="admin-label">Deductions (EGP)</label>
                  <input
                    className="admin-input"
                    type="number"
                    min="0"
                    max="99999999.99"
                    step="0.01"
                    value={editData.deductions}
                    onChange={(e) => {
                      setEditError("");
                      setEditData((prev) => ({
                        ...prev,
                        deductions: e.target.value,
                      }));
                    }}
                    disabled={savingEdit}
                  />
                </div>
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
                  onClick={closeDoctorModal}
                  disabled={savingEdit}
                >
                  Cancel
                </button>
              </div>
            </>
          )}
        </form>
      </Modal>

      <Modal
        open={modalMode === "assign-dept"}
        title={`Assign Department${selectedDoctor ? ` — ${selectedDoctor.fullname}` : ""}`}
        onClose={closeDoctorModal}
      >
        <form className="admin-form-stack" onSubmit={handleAssignDepartment}>
          {assignDeptError && (
            <p className="error-message">⚠ {assignDeptError}</p>
          )}

          {loadingAssignDept ? (
            <div className="admin-note">Loading departments...</div>
          ) : departments.length === 0 ? (
            <div className="admin-note">No departments available.</div>
          ) : (
            <div className="admin-field">
              <label className="admin-label">Department</label>
              <select
                className="admin-select"
                value={assignDeptId}
                onChange={(e) => {
                  setAssignDeptError("");
                  setAssignDeptId(e.target.value);
                }}
                disabled={savingAssignDept}
              >
                <option value="">Select department</option>
                {departments.map((dept) => (
                  <option key={dept.department_id} value={dept.department_id}>
                    {dept.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="admin-actions">
            <button
              type="submit"
              className="admin-btn admin-btn--primary"
              disabled={
                savingAssignDept || loadingAssignDept || !assignDeptId
              }
            >
              {savingAssignDept ? "Assigning..." : "Assign Department"}
            </button>
            <button
              type="button"
              className="admin-btn admin-btn--secondary"
              onClick={closeDoctorModal}
              disabled={savingAssignDept}
            >
              Cancel
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
