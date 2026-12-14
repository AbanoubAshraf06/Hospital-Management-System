import { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import PageHeader from "../../components/PageHeader";
import Modal from "../../components/Modal";

/* 5.5 Nurses Management */
export default function AdminNurses() {
  const { authFetch } = useAuth();
  const [nurses, setNurses] = useState([]);
  const [loadingNurses, setLoadingNurses] = useState(true);
  const [nursesError, setNursesError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [nurseSearch, setNurseSearch] = useState("");

  const [modalMode, setModalMode] = useState(null);
  const [selectedNurse, setSelectedNurse] = useState(null);

  const [nurseDetails, setNurseDetails] = useState(null);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [detailsError, setDetailsError] = useState("");

  const [icuRooms, setIcuRooms] = useState([]);
  const [loadingEdit, setLoadingEdit] = useState(false);
  const [editError, setEditError] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);
  const [initialEditData, setInitialEditData] = useState(null);
  const [editData, setEditData] = useState({
    room_id: "",
    hire_date: "",
    salary: "",
    incentives: "",
    deductions: "",
  });

  const fetchNurses = async () => {
    try {
      setLoadingNurses(true);
      setNursesError("");
      const response = await authFetch("/api/admin/nurses");
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to load nurses");
      }

      setNurses(Array.isArray(result.data) ? result.data : []);
    } catch (err) {
      setNursesError(err.message || "Failed to load nurses");
    } finally {
      setLoadingNurses(false);
    }
  };

  useEffect(() => {
    let active = true;

    (async () => {
      try {
        const response = await authFetch("/api/admin/nurses");
        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || "Failed to load nurses");
        }

        if (active) {
          setNurses(Array.isArray(result.data) ? result.data : []);
          setNursesError("");
        }
      } catch (err) {
        if (active) {
          setNursesError(err.message || "Failed to load nurses");
        }
      } finally {
        if (active) {
          setLoadingNurses(false);
        }
      }
    })();

    return () => {
      active = false;
    };
  }, [authFetch]);

  const closeNurseModal = () => {
    setModalMode(null);
    setSelectedNurse(null);
    setNurseDetails(null);
    setDetailsError("");
    setEditError("");
    setInitialEditData(null);
  };

  const loadNurseDetails = async (nurse) => {
    setLoadingDetails(true);
    setDetailsError("");

    try {
      const response = await authFetch(`/api/admin/nurses/${nurse.user_id}`);
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to load nurse details");
      }

      setNurseDetails(result.data || null);
    } catch (err) {
      setDetailsError(err.message || "Failed to load nurse details");
    } finally {
      setLoadingDetails(false);
    }
  };

  const openDetailsModal = (nurse) => {
    setSelectedNurse(nurse);
    setNurseDetails(null);
    setModalMode("details");
    loadNurseDetails(nurse);
  };

  const openEditModal = async (nurse) => {
    setSelectedNurse(nurse);
    setEditError("");
    setInitialEditData(null);
    setModalMode("edit");
    setLoadingEdit(true);

    try {
      const [detailsRes, roomsRes] = await Promise.all([
        authFetch(`/api/admin/nurses/${nurse.user_id}`),
        authFetch("/api/admin/icu-rooms"),
      ]);

      const detailsResult = await detailsRes.json();
      if (!detailsRes.ok) {
        throw new Error(detailsResult.message || "Failed to load nurse info");
      }

      const roomsResult = await roomsRes.json();
      if (!roomsRes.ok) {
        throw new Error(roomsResult.message || "Failed to load ICU rooms");
      }

      const n = detailsResult.data || {};
      setNurseDetails(n);
      setIcuRooms(Array.isArray(roomsResult.data) ? roomsResult.data : []);

      const formValues = {
        room_id:
          n.location?.room_id !== undefined && n.location?.room_id !== null
            ? String(n.location.room_id)
            : "",
        hire_date: n.hire_date || "",
        salary:
          n.salary !== undefined && n.salary !== null ? String(n.salary) : "",
        incentives:
          n.incentives !== undefined && n.incentives !== null
            ? String(n.incentives)
            : "0",
        deductions:
          n.deductions !== undefined && n.deductions !== null
            ? String(n.deductions)
            : "0",
      };

      setInitialEditData(formValues);
      setEditData(formValues);
    } catch (err) {
      setEditError(err.message || "Failed to load nurse info");
    } finally {
      setLoadingEdit(false);
    }
  };

  const buildNursePatchPayload = () => {
    if (!initialEditData) return {};
    const payload = {};

    if (editData.room_id !== initialEditData.room_id) {
      payload.room_id =
        editData.room_id === "" ? null : Number(editData.room_id);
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

  const hasEditChanges = Object.keys(buildNursePatchPayload()).length > 0;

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

  const handleUpdateNurse = async (event) => {
    event.preventDefault();
    if (!selectedNurse || !hasEditChanges) return;

    setEditError("");
    const payload = buildNursePatchPayload();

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
        `/api/admin/nurses/${selectedNurse.user_id}`,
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
        throw new Error(result.message || "Failed to update nurse information");
      }

      setNursesError("");
      setSuccessMessage(
        result.message || "Nurse professional information updated successfully",
      );
      await Promise.all([fetchNurses(), loadNurseDetails(selectedNurse)]);
      setModalMode("details");
    } catch (err) {
      setEditError(err.message || "Failed to update nurse information");
    } finally {
      setSavingEdit(false);
    }
  };

  const filteredNurses = nurses.filter((nurse) => {
    const query = nurseSearch.trim().toLowerCase();
    if (!query) return true;
    const fullname = (nurse.fullname || "").toLowerCase();
    const username = (nurse.username || "").toLowerCase();
    return fullname.includes(query) || username.includes(query);
  });

  const formatGender = (gender) => {
    if (gender === "M") return "Male";
    if (gender === "F") return "Female";
    return "Not Provided";
  };

  return (
    <div className="admin-page">
      <PageHeader title="Nurses Management" />

      {nursesError && <p className="error-message">⚠ {nursesError}</p>}

      {successMessage && (
        <div className="success-message">{successMessage}</div>
      )}

      <section className="admin-card">
        <div className="admin-field">
          <label className="admin-label">Search Nurse</label>
          <input
            className="admin-input"
            type="text"
            placeholder="Search by name or username"
            value={nurseSearch}
            onChange={(e) => setNurseSearch(e.target.value)}
          />
        </div>
      </section>

      <section className="admin-card">
        {loadingNurses ? (
          <div className="admin-note">Loading nurses...</div>
        ) : filteredNurses.length === 0 ? (
          <div className="admin-note">
            {nurseSearch.trim()
              ? "No nurses match your search."
              : "No nurses found."}
          </div>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Username</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredNurses.map((nurse) => (
                  <tr key={nurse.user_id}>
                    <td>{nurse.fullname}</td>
                    <td>{nurse.username}</td>
                    <td>
                      <div className="admin-actions">
                        <button
                          type="button"
                          className="admin-btn admin-btn--secondary admin-btn--sm"
                          onClick={() => openDetailsModal(nurse)}
                        >
                          View Details
                        </button>
                        <button
                          type="button"
                          className="admin-btn admin-btn--primary admin-btn--sm"
                          onClick={() => openEditModal(nurse)}
                        >
                          Update Info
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
        tall
        open={modalMode === "details"}
        title={`Nurse Details${selectedNurse ? ` — ${selectedNurse.fullname}` : ""}`}
        onClose={closeNurseModal}
      >
        <div className="admin-form-stack">
          {detailsError && <p className="error-message">⚠ {detailsError}</p>}

          {loadingDetails ? (
            <div className="admin-note">Loading nurse details...</div>
          ) : nurseDetails ? (
            <>
              <div className="admin-grid-3">
                <div className="admin-stat-card">
                  <span className="admin-stat-label">Salary</span>
                  <span className="admin-stat-value">
                    {nurseDetails.salary} EGP
                  </span>
                </div>
                <div className="admin-stat-card">
                  <span className="admin-stat-label">Incentives</span>
                  <span className="admin-stat-value">
                    {nurseDetails.incentives} EGP
                  </span>
                </div>
                <div className="admin-stat-card">
                  <span className="admin-stat-label">Deductions</span>
                  <span className="admin-stat-value">
                    {nurseDetails.deductions} EGP
                  </span>
                </div>
              </div>

              <div className="admin-grid-2">
                <div className="admin-field">
                  <span className="admin-label">Full Name</span>
                  <div className="admin-note">
                    {nurseDetails.fullname || "Not Provided"}
                  </div>
                </div>
                <div className="admin-field">
                  <span className="admin-label">Username</span>
                  <div className="admin-note">
                    {nurseDetails.username || "Not Provided"}
                  </div>
                </div>
                <div className="admin-field">
                  <span className="admin-label">Email</span>
                  <div className="admin-note">
                    {nurseDetails.email || "Not Provided"}
                  </div>
                </div>
                <div className="admin-field">
                  <span className="admin-label">Phone</span>
                  <div className="admin-note">
                    {nurseDetails.phone || "Not Provided"}
                  </div>
                </div>
                <div className="admin-field">
                  <span className="admin-label">Birth Date</span>
                  <div className="admin-note">
                    {nurseDetails.bdate || "Not Provided"}
                  </div>
                </div>
                <div className="admin-field">
                  <span className="admin-label">Gender</span>
                  <div className="admin-note">
                    {formatGender(nurseDetails.gender)}
                  </div>
                </div>
                <div className="admin-field">
                  <span className="admin-label">Hire Date</span>
                  <div className="admin-note">
                    {nurseDetails.hire_date || "Not Provided"}
                  </div>
                </div>
                <div className="admin-field">
                  <span className="admin-label">Assigned ICU Room</span>
                  <div className="admin-note">
                    {nurseDetails.location
                      ? `ICU — Room ${nurseDetails.location.room_num}, Floor ${nurseDetails.location.floor}`
                      : "Not Assigned"}
                  </div>
                </div>
                <div className="admin-field">
                  <span className="admin-label">Account Creation Date</span>
                  <div className="admin-note">
                    {nurseDetails.created_at || "Not Provided"}
                  </div>
                </div>
                <div className="admin-field">
                  <span className="admin-label">Address</span>
                  <div className="admin-note">
                    {[
                      nurseDetails.governorate,
                      nurseDetails.city,
                      nurseDetails.street,
                    ]
                      .filter(Boolean)
                      .join(", ") || "Not Provided"}
                  </div>
                </div>
              </div>

              <div className="admin-actions">
                <button
                  type="button"
                  className="admin-btn admin-btn--secondary"
                  onClick={() => openEditModal(selectedNurse)}
                >
                  Update Info
                </button>
                <button
                  type="button"
                  className="admin-btn admin-btn--primary"
                  onClick={closeNurseModal}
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
        title={`Update Nurse Info${selectedNurse ? ` — ${selectedNurse.fullname}` : ""}`}
        onClose={closeNurseModal}
      >
        <form className="admin-form-stack" onSubmit={handleUpdateNurse}>
          {editError && <p className="error-message">⚠ {editError}</p>}

          {loadingEdit ? (
            <div className="admin-note">Loading nurse information...</div>
          ) : (
            <>
              <div className="admin-grid-2">
                <div className="admin-field">
                  <label className="admin-label">Location (ICU Room)</label>
                  <select
                    className="admin-select"
                    value={editData.room_id}
                    onChange={(e) => {
                      setEditError("");
                      setEditData((prev) => ({
                        ...prev,
                        room_id: e.target.value,
                      }));
                    }}
                    disabled={savingEdit}
                  >
                    <option value="">Not Assigned</option>
                    {icuRooms.map((room) => (
                      <option key={room.room_id} value={room.room_id}>
                        {`Room ${room.room_num} — Floor ${room.floor}`}
                      </option>
                    ))}
                  </select>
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
                  onClick={closeNurseModal}
                  disabled={savingEdit}
                >
                  Cancel
                </button>
              </div>
            </>
          )}
        </form>
      </Modal>
    </div>
  );
}
