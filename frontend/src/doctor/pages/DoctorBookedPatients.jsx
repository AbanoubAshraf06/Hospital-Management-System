import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import PageHeader from "../../components/PageHeader";
import Modal from "../../components/Modal";

const BLOOD_TYPES = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

const SEVERITY_OPTIONS = [
  { value: 1, label: "1 — Mild" },
  { value: 2, label: "2 — Low" },
  { value: 3, label: "3 — Moderate" },
  { value: 4, label: "4 — High" },
  { value: 5, label: "5 — Critical" },
];

const MEDICAL_LIST_FIELDS = [
  { key: "allergies", label: "Allergies", placeholder: "Add allergy..." },
  {
    key: "chronic_diseases",
    label: "Chronic Diseases",
    placeholder: "Add chronic disease...",
  },
  {
    key: "previous_surgeries",
    label: "Previous Surgeries",
    placeholder: "Add previous surgery...",
  },
  {
    key: "current_medications",
    label: "Current Medications",
    placeholder: "Add current medication...",
  },
];

function formatDateTime(value) {
  if (!value) return "—";
  const match = String(value).match(/^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})/);
  return match ? `${match[1]} ${match[2]}` : String(value);
}

function formatGender(gender) {
  if (gender === "M") return "Male";
  if (gender === "F") return "Female";
  return "N/A";
}

function arraysEqual(a = [], b = []) {
  if (a.length !== b.length) return false;
  return a.every((item, idx) => item === b[idx]);
}

export default function DoctorBookedPatients() {
  const { authFetch, isCheckingAuth } = useAuth();
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  const [modalMode, setModalMode] = useState(null);
  const [selectedSession, setSelectedSession] = useState(null);

  // Medical Record state
  const [loadingRecord, setLoadingRecord] = useState(false);
  const [recordError, setRecordError] = useState("");
  const [savingRecord, setSavingRecord] = useState(false);
  const [recordInfo, setRecordInfo] = useState(null);
  const [initialRecord, setInitialRecord] = useState(null);
  const [editRecord, setEditRecord] = useState({
    blood_type: "",
    allergies: [],
    chronic_diseases: [],
    previous_surgeries: [],
    current_medications: [],
  });
  const [newListInputs, setNewListInputs] = useState({
    allergies: "",
    chronic_diseases: "",
    previous_surgeries: "",
    current_medications: "",
  });

  // Prescription state
  const [loadingRx, setLoadingRx] = useState(false);
  const [rxError, setRxError] = useState("");
  const [savingRx, setSavingRx] = useState(false);
  const [rxExists, setRxExists] = useState(false);
  const [medicinesCatalog, setMedicinesCatalog] = useState([]);
  const [medSearch, setMedSearch] = useState("");
  const [rxForm, setRxForm] = useState({
    diagnosis: "",
    doctor_notes: "",
    medicine_ids: [],
  });

  // ICU Admission state
  const [loadingRooms, setLoadingRooms] = useState(false);
  const [icuRooms, setIcuRooms] = useState([]);
  const [icuError, setIcuError] = useState("");
  const [admittingIcu, setAdmittingIcu] = useState(false);
  const [icuForm, setIcuForm] = useState({
    room_id: "",
    severity_level: "3",
  });

  // Feedback state
  const [loadingFeedback, setLoadingFeedback] = useState(false);
  const [feedbackError, setFeedbackError] = useState("");
  const [feedbackData, setFeedbackData] = useState(null);

  const fetchBookedSessions = async () => {
    try {
      setLoading(true);
      setError("");
      const response = await authFetch("/api/doctor/sessions");
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to load booked sessions");
      }

      const list = Array.isArray(result.data) ? result.data : [];
      setSessions(list.filter((s) => s.is_booked === true));
    } catch (err) {
      setError(err.message || "Failed to load booked sessions");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isCheckingAuth) return;

    let active = true;

    (async () => {
      try {
        setLoading(true);
        setError("");
        const response = await authFetch("/api/doctor/sessions");
        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || "Failed to load booked sessions");
        }

        if (active) {
          const list = Array.isArray(result.data) ? result.data : [];
          setSessions(list.filter((s) => s.is_booked === true));
        }
      } catch (err) {
        if (active) {
          setError(err.message || "Failed to load booked sessions");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    })();

    return () => {
      active = false;
    };
  }, [authFetch, isCheckingAuth]);

  const closeModal = () => {
    setModalMode(null);
    setSelectedSession(null);
    setRecordError("");
    setRxError("");
    setIcuError("");
    setFeedbackError("");
    setMedSearch("");
  };

  // ---------- Medical Record ----------
  const openMedicalRecordModal = async (session) => {
    setSelectedSession(session);
    setRecordError("");
    setRecordInfo(null);
    setInitialRecord(null);
    setNewListInputs({
      allergies: "",
      chronic_diseases: "",
      previous_surgeries: "",
      current_medications: "",
    });
    setModalMode("patient");
    setLoadingRecord(true);

    try {
      const response = await authFetch(
        `/api/doctor/sessions/${encodeURIComponent(session.start_time)}/patient`
      );
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to load medical record");
      }

      const d = result.data || {};
      setRecordInfo({
        patient_name: d.patient_name,
        bdate: d.bdate,
        gender: d.gender,
      });

      const vals = {
        blood_type: d.blood_type || "",
        allergies: Array.isArray(d.allergies) ? d.allergies : [],
        chronic_diseases: Array.isArray(d.chronic_diseases)
          ? d.chronic_diseases
          : [],
        previous_surgeries: Array.isArray(d.previous_surgeries)
          ? d.previous_surgeries
          : [],
        current_medications: Array.isArray(d.current_medications)
          ? d.current_medications
          : [],
      };

      setInitialRecord(vals);
      setEditRecord(vals);
    } catch (err) {
      setRecordError(err.message || "Failed to load medical record");
    } finally {
      setLoadingRecord(false);
    }
  };

  const handleAddListItem = (fieldKey) => {
    setRecordError("");
    const raw = newListInputs[fieldKey] || "";
    const trimmed = raw.trim();

    if (!trimmed) {
      setRecordError("Entry cannot be empty");
      return;
    }
    if (trimmed.length > 100) {
      setRecordError("Entry cannot exceed 100 characters");
      return;
    }
    if (editRecord[fieldKey].includes(trimmed)) {
      setRecordError("Duplicate entry in the same list is not allowed");
      return;
    }

    setEditRecord((prev) => ({
      ...prev,
      [fieldKey]: [...prev[fieldKey], trimmed],
    }));
    setNewListInputs((prev) => ({ ...prev, [fieldKey]: "" }));
  };

  const handleRemoveListItem = (fieldKey, idx) => {
    setRecordError("");
    setEditRecord((prev) => ({
      ...prev,
      [fieldKey]: prev[fieldKey].filter((_, i) => i !== idx),
    }));
  };

  const buildRecordPatchPayload = () => {
    if (!initialRecord) return {};
    const payload = {};

    if (editRecord.blood_type !== initialRecord.blood_type) {
      payload.blood_type =
        editRecord.blood_type === "" ? null : editRecord.blood_type;
    }
    for (const f of MEDICAL_LIST_FIELDS) {
      if (!arraysEqual(editRecord[f.key], initialRecord[f.key])) {
        payload[f.key] = editRecord[f.key];
      }
    }
    return payload;
  };

  const hasRecordChanges = Object.keys(buildRecordPatchPayload()).length > 0;

  const handleSaveMedicalRecord = async (event) => {
    event.preventDefault();
    if (!selectedSession || !hasRecordChanges) return;

    setRecordError("");
    const payload = buildRecordPatchPayload();

    try {
      setSavingRecord(true);
      const response = await authFetch(
        `/api/doctor/sessions/${encodeURIComponent(selectedSession.start_time)}/patient`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to update medical record");
      }

      setSuccessMessage(
        result.message || "Patient medical record updated successfully"
      );
      closeModal();
    } catch (err) {
      setRecordError(err.message || "Failed to update medical record");
    } finally {
      setSavingRecord(false);
    }
  };

  // ---------- Prescription ----------
  const openPrescriptionModal = async (session) => {
    setSelectedSession(session);
    setRxError("");
    setRxExists(false);
    setMedSearch("");
    setRxForm({ diagnosis: "", doctor_notes: "", medicine_ids: [] });
    setModalMode("prescription");
    setLoadingRx(true);

    try {
      const [rxRes, medRes] = await Promise.all([
        authFetch(
          `/api/doctor/sessions/${encodeURIComponent(session.start_time)}/prescription`
        ),
        authFetch("/api/doctor/medicines"),
      ]);

      const rxResult = await rxRes.json();
      if (!rxRes.ok) {
        throw new Error(rxResult.message || "Failed to load prescription");
      }

      const medResult = await medRes.json();
      if (!medRes.ok) {
        throw new Error(medResult.message || "Failed to load medicines catalog");
      }

      setMedicinesCatalog(Array.isArray(medResult.data) ? medResult.data : []);

      if (rxResult.data) {
        setRxExists(true);
        setRxForm({
          diagnosis: rxResult.data.diagnosis || "",
          doctor_notes: rxResult.data.doctor_notes || "",
          medicine_ids: Array.isArray(rxResult.data.medicines)
            ? rxResult.data.medicines.map((m) => m.medicine_id)
            : [],
        });
      }
    } catch (err) {
      setRxError(err.message || "Failed to load prescription");
    } finally {
      setLoadingRx(false);
    }
  };

  const toggleMedicineId = (medId) => {
    setRxError("");
    setRxForm((prev) => ({
      ...prev,
      medicine_ids: prev.medicine_ids.includes(medId)
        ? prev.medicine_ids.filter((id) => id !== medId)
        : [...prev.medicine_ids, medId],
    }));
  };

  const handleSavePrescription = async (event) => {
    event.preventDefault();
    if (!selectedSession) return;

    setRxError("");
    const trimmedDiagnosis = rxForm.diagnosis.trim();
    if (!trimmedDiagnosis) {
      setRxError("Diagnosis is required");
      return;
    }

    const trimmedNotes = rxForm.doctor_notes.trim();

    try {
      setSavingRx(true);
      const response = await authFetch(
        `/api/doctor/sessions/${encodeURIComponent(selectedSession.start_time)}/prescription`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            diagnosis: trimmedDiagnosis,
            doctor_notes: trimmedNotes === "" ? null : trimmedNotes,
            medicine_ids: rxForm.medicine_ids,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to save prescription");
      }

      setSuccessMessage(
        result.message ||
          (rxExists
            ? "Prescription updated successfully"
            : "Prescription created successfully")
      );
      closeModal();
      await fetchBookedSessions();
    } catch (err) {
      setRxError(err.message || "Failed to save prescription");
    } finally {
      setSavingRx(false);
    }
  };

  // ---------- Admit to ICU ----------
  const openIcuModal = async (session) => {
    setSelectedSession(session);
    setIcuError("");
    setIcuRooms([]);
    setIcuForm({ room_id: "", severity_level: "3" });
    setModalMode("icu");
    setLoadingRooms(true);

    try {
      const response = await authFetch("/api/doctor/icu-rooms");
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to load ICU rooms");
      }

      const rooms = Array.isArray(result.data) ? result.data : [];
      setIcuRooms(rooms);
      const firstAvailable = rooms.find((r) => r.is_available);
      if (firstAvailable) {
        setIcuForm((prev) => ({
          ...prev,
          room_id: String(firstAvailable.room_id),
        }));
      }
    } catch (err) {
      setIcuError(err.message || "Failed to load ICU rooms");
    } finally {
      setLoadingRooms(false);
    }
  };

  const handleAdmitToIcu = async (event) => {
    event.preventDefault();
    if (!selectedSession) return;

    setIcuError("");
    const roomId = Number(icuForm.room_id);
    const severity = Number(icuForm.severity_level);

    if (!Number.isInteger(roomId) || roomId < 1) {
      setIcuError("Please select an available ICU room");
      return;
    }
    if (!Number.isInteger(severity) || severity < 1 || severity > 5) {
      setIcuError("Severity level must be between 1 and 5");
      return;
    }

    try {
      setAdmittingIcu(true);
      const response = await authFetch(
        `/api/doctor/sessions/${encodeURIComponent(selectedSession.start_time)}/icu-admissions`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            room_id: roomId,
            severity_level: severity,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to admit patient to ICU");
      }

      setSuccessMessage(
        result.message || "ICU admission created successfully"
      );
      closeModal();
    } catch (err) {
      setIcuError(err.message || "Failed to admit patient to ICU");
    } finally {
      setAdmittingIcu(false);
    }
  };

  // ---------- Feedback ----------
  const openFeedbackModal = async (session) => {
    setSelectedSession(session);
    setFeedbackError("");
    setFeedbackData(null);
    setModalMode("feedback");
    setLoadingFeedback(true);

    try {
      const response = await authFetch(
        `/api/doctor/sessions/${encodeURIComponent(session.start_time)}/feedback`
      );
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to load feedback");
      }

      setFeedbackData(result.data || null);
    } catch (err) {
      setFeedbackError(err.message || "Failed to load feedback");
    } finally {
      setLoadingFeedback(false);
    }
  };

  const sortedAndFiltered = [...sessions]
    .sort((a, b) => String(a.start_time).localeCompare(String(b.start_time)))
    .filter((s) => {
      const q = searchQuery.trim().toLowerCase();
      if (!q) return true;
      return (
        (s.patient_name || "").toLowerCase().includes(q) ||
        (s.patient_username || "").toLowerCase().includes(q)
      );
    });

  const filteredMedicines = medicinesCatalog.filter((m) => {
    const q = medSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      (m.name || "").toLowerCase().includes(q) ||
      (m.category || "").toLowerCase().includes(q)
    );
  });

  return (
    <div className="doctor-page">
      <PageHeader
        title="Booked Patients"
        subtitle="Booked sessions ordered from nearest to farthest; ongoing session is highlighted"
      />

      {error && <p className="error-message">⚠ {error}</p>}
      {successMessage && (
        <div className="success-message">{successMessage}</div>
      )}

      <section className="doctor-card">
        <div className="doctor-field">
          <label className="doctor-label">Search Booked Patient</label>
          <input
            className="doctor-input"
            type="text"
            placeholder="Search by patient name or username"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </section>

      <section className="doctor-card">
        {loading ? (
          <div className="doctor-note">Loading booked sessions...</div>
        ) : sortedAndFiltered.length === 0 ? (
          <div className="doctor-note">
            {searchQuery.trim()
              ? "No booked patients match your search."
              : "No booked sessions found."}
          </div>
        ) : (
          <div className="doctor-table-wrap">
            <table className="doctor-table">
              <thead>
                <tr>
                  <th>Date &amp; Time</th>
                  <th>Patient Name</th>
                  <th>Status</th>
                  <th>Prescription</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {sortedAndFiltered.map((s) => (
                  <tr
                    key={s.start_time}
                    className={s.is_ongoing ? "doctor-row--current" : ""}
                  >
                    <td>
                      <div>
                        <strong>{formatDateTime(s.start_time)}</strong> —{" "}
                        {formatDateTime(s.end_time).slice(11)}
                      </div>
                      {s.is_ongoing && (
                        <span className="doctor-badge doctor-badge--purple">
                          Current Session
                        </span>
                      )}
                    </td>
                    <td>{s.patient_name || "Unknown Patient"}</td>
                    <td>
                      {s.is_ongoing ? (
                        <span className="doctor-badge doctor-badge--blue">
                          Ongoing
                        </span>
                      ) : s.is_future ? (
                        <span className="doctor-badge doctor-badge--amber">
                          Upcoming
                        </span>
                      ) : (
                        <span className="doctor-badge doctor-badge--green">
                          Past
                        </span>
                      )}
                    </td>
                    <td>
                      {s.has_prescription ? (
                        <span className="doctor-badge doctor-badge--green">
                          Added
                        </span>
                      ) : (
                        <span className="doctor-badge doctor-badge--slate">
                          None
                        </span>
                      )}
                    </td>
                    <td>
                      <div className="doctor-actions">
                        <button
                          type="button"
                          className="doctor-btn doctor-btn--secondary doctor-btn--sm"
                          onClick={() => openMedicalRecordModal(s)}
                        >
                          Medical Record
                        </button>
                        <button
                          type="button"
                          className="doctor-btn doctor-btn--primary doctor-btn--sm"
                          onClick={() => openPrescriptionModal(s)}
                        >
                          {s.has_prescription
                            ? "Edit Prescription"
                            : "Add Prescription"}
                        </button>
                        <button
                          type="button"
                          className="doctor-btn doctor-btn--danger doctor-btn--sm"
                          onClick={() => openIcuModal(s)}
                        >
                          Admit to ICU
                        </button>
                        <button
                          type="button"
                          className="doctor-btn doctor-btn--secondary doctor-btn--sm"
                          onClick={() => openFeedbackModal(s)}
                        >
                          Feedback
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

      {/* Medical Record Modal */}
      <Modal
        open={modalMode === "patient"}
        title={`Patient Medical Record${selectedSession?.patient_name ? ` — ${selectedSession.patient_name}` : ""}`}
        onClose={closeModal}
      >
        <form className="doctor-form-stack" onSubmit={handleSaveMedicalRecord}>
          {recordError && <p className="error-message">⚠ {recordError}</p>}

          {loadingRecord ? (
            <div className="doctor-note">Loading medical record...</div>
          ) : recordInfo ? (
            <>
              <div className="doctor-grid-3">
                <div className="doctor-field">
                  <span className="doctor-label">Patient</span>
                  <div className="doctor-note">{recordInfo.patient_name}</div>
                </div>
                <div className="doctor-field">
                  <span className="doctor-label">Birth Date</span>
                  <div className="doctor-note">{recordInfo.bdate}</div>
                </div>
                <div className="doctor-field">
                  <span className="doctor-label">Gender</span>
                  <div className="doctor-note">
                    {formatGender(recordInfo.gender)}
                  </div>
                </div>
              </div>

              <div className="doctor-field">
                <label className="doctor-label">Blood Type</label>
                <select
                  className="doctor-select"
                  value={editRecord.blood_type}
                  onChange={(e) => {
                    setRecordError("");
                    setEditRecord((prev) => ({
                      ...prev,
                      blood_type: e.target.value,
                    }));
                  }}
                  disabled={savingRecord}
                >
                  <option value="">Not Recorded</option>
                  {BLOOD_TYPES.map((bt) => (
                    <option key={bt} value={bt}>
                      {bt}
                    </option>
                  ))}
                </select>
              </div>

              {MEDICAL_LIST_FIELDS.map((field) => (
                <div className="doctor-field" key={field.key}>
                  <label className="doctor-label">{field.label}</label>
                  {editRecord[field.key].length === 0 ? (
                    <div className="doctor-note">None recorded</div>
                  ) : (
                    <div className="doctor-chip-list">
                      {editRecord[field.key].map((item, idx) => (
                        <span className="doctor-chip" key={`${field.key}-${item}`}>
                          <span>{item}</span>
                          <button
                            type="button"
                            className="doctor-chip-remove"
                            onClick={() => handleRemoveListItem(field.key, idx)}
                            disabled={savingRecord}
                            aria-label={`Remove ${item}`}
                          >
                            &times;
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                  <div className="doctor-inline-add">
                    <input
                      className="doctor-input"
                      type="text"
                      maxLength={100}
                      placeholder={field.placeholder}
                      value={newListInputs[field.key]}
                      onChange={(e) =>
                        setNewListInputs((prev) => ({
                          ...prev,
                          [field.key]: e.target.value,
                        }))
                      }
                      disabled={savingRecord}
                    />
                    <button
                      type="button"
                      className="doctor-btn doctor-btn--secondary"
                      onClick={() => handleAddListItem(field.key)}
                      disabled={savingRecord}
                    >
                      Add
                    </button>
                  </div>
                </div>
              ))}

              <div className="doctor-actions">
                <button
                  type="submit"
                  className="doctor-btn doctor-btn--primary"
                  disabled={savingRecord || !hasRecordChanges}
                >
                  {savingRecord ? "Saving..." : "Save Medical Record"}
                </button>
                <button
                  type="button"
                  className="doctor-btn doctor-btn--secondary"
                  onClick={closeModal}
                  disabled={savingRecord}
                >
                  Cancel
                </button>
              </div>
            </>
          ) : null}
        </form>
      </Modal>

      {/* Prescription Modal */}
      <Modal
        open={modalMode === "prescription"}
        title={`${rxExists ? "Update" : "Create"} Prescription${selectedSession?.patient_name ? ` — ${selectedSession.patient_name}` : ""}`}
        onClose={closeModal}
      >
        <form className="doctor-form-stack" onSubmit={handleSavePrescription}>
          {rxError && <p className="error-message">⚠ {rxError}</p>}

          {loadingRx ? (
            <div className="doctor-note">Loading prescription...</div>
          ) : (
            <>
              <div className="doctor-field">
                <label className="doctor-label">Diagnosis *</label>
                <input
                  className="doctor-input"
                  type="text"
                  placeholder="Enter diagnosis"
                  value={rxForm.diagnosis}
                  onChange={(e) => {
                    setRxError("");
                    setRxForm((prev) => ({
                      ...prev,
                      diagnosis: e.target.value,
                    }));
                  }}
                  disabled={savingRx}
                />
              </div>

              <div className="doctor-field">
                <label className="doctor-label">Doctor Notes (Optional)</label>
                <textarea
                  className="doctor-textarea"
                  placeholder="Additional instructions for patient"
                  value={rxForm.doctor_notes}
                  onChange={(e) => {
                    setRxError("");
                    setRxForm((prev) => ({
                      ...prev,
                      doctor_notes: e.target.value,
                    }));
                  }}
                  disabled={savingRx}
                />
              </div>

              <div className="doctor-field">
                <label className="doctor-label">
                  Prescribed Medicines ({rxForm.medicine_ids.length} selected)
                </label>
                <input
                  className="doctor-input"
                  type="text"
                  placeholder="Search medicines catalog..."
                  value={medSearch}
                  onChange={(e) => setMedSearch(e.target.value)}
                  disabled={savingRx}
                />
                {medicinesCatalog.length === 0 ? (
                  <div className="doctor-note">
                    No medicines available in the catalog.
                  </div>
                ) : (
                  <div className="doctor-med-list">
                    {filteredMedicines.map((med) => {
                      const checked = rxForm.medicine_ids.includes(
                        med.medicine_id
                      );
                      return (
                        <label
                          key={med.medicine_id}
                          className="doctor-med-item"
                        >
                          <span className="doctor-med-item-left">
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleMedicineId(med.medicine_id)}
                              disabled={savingRx}
                            />
                            <span>
                              <strong>{med.name}</strong> ({med.category}) —{" "}
                              {med.price} EGP
                            </span>
                          </span>
                          <span
                            className={`doctor-badge ${
                              med.is_available
                                ? "doctor-badge--green"
                                : "doctor-badge--red"
                            }`}
                          >
                            {med.is_available ? "Available" : "Unavailable"}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="doctor-actions">
                <button
                  type="submit"
                  className="doctor-btn doctor-btn--primary"
                  disabled={savingRx}
                >
                  {savingRx
                    ? "Saving..."
                    : rxExists
                      ? "Update Prescription"
                      : "Create Prescription"}
                </button>
                <button
                  type="button"
                  className="doctor-btn doctor-btn--secondary"
                  onClick={closeModal}
                  disabled={savingRx}
                >
                  Cancel
                </button>
              </div>
            </>
          )}
        </form>
      </Modal>

      {/* Admit to ICU Modal */}
      <Modal
        open={modalMode === "icu"}
        title={`Admit Patient to ICU${selectedSession?.patient_name ? ` — ${selectedSession.patient_name}` : ""}`}
        onClose={closeModal}
      >
        <form className="doctor-form-stack" onSubmit={handleAdmitToIcu}>
          {icuError && <p className="error-message">⚠ {icuError}</p>}

          {loadingRooms ? (
            <div className="doctor-note">Loading ICU rooms...</div>
          ) : (
            <>
              <div className="doctor-field">
                <label className="doctor-label">ICU Room</label>
                {icuRooms.length === 0 ? (
                  <div className="doctor-note">No ICU rooms found.</div>
                ) : (
                  <select
                    className="doctor-select"
                    value={icuForm.room_id}
                    onChange={(e) => {
                      setIcuError("");
                      setIcuForm((prev) => ({
                        ...prev,
                        room_id: e.target.value,
                      }));
                    }}
                    disabled={admittingIcu}
                  >
                    <option value="">Select available ICU room</option>
                    {icuRooms.map((room) => (
                      <option
                        key={room.room_id}
                        value={room.room_id}
                        disabled={!room.is_available}
                      >
                        {`Room ${room.room_num} — Floor ${room.floor} (${room.available_beds}/${room.capacity} beds free, ${room.price_per_day} EGP/day)${!room.is_available ? " [Full]" : ""}`}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <div className="doctor-field">
                <label className="doctor-label">Severity Level (1–5)</label>
                <select
                  className="doctor-select"
                  value={icuForm.severity_level}
                  onChange={(e) => {
                    setIcuError("");
                    setIcuForm((prev) => ({
                      ...prev,
                      severity_level: e.target.value,
                    }));
                  }}
                  disabled={admittingIcu}
                >
                  {SEVERITY_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="doctor-note">
                You will automatically be assigned as the supervising doctor for
                this ICU admission.
              </div>

              <div className="doctor-actions">
                <button
                  type="submit"
                  className="doctor-btn doctor-btn--primary"
                  disabled={admittingIcu || !icuForm.room_id}
                >
                  {admittingIcu ? "Admitting..." : "Confirm ICU Admission"}
                </button>
                <button
                  type="button"
                  className="doctor-btn doctor-btn--secondary"
                  onClick={closeModal}
                  disabled={admittingIcu}
                >
                  Cancel
                </button>
              </div>
            </>
          )}
        </form>
      </Modal>

      {/* Feedback Modal */}
      <Modal
        open={modalMode === "feedback"}
        title={`Patient Feedback${selectedSession?.patient_name ? ` — ${selectedSession.patient_name}` : ""}`}
        onClose={closeModal}
      >
        <div className="doctor-form-stack">
          {feedbackError && <p className="error-message">⚠ {feedbackError}</p>}

          {loadingFeedback ? (
            <div className="doctor-note">Loading feedback...</div>
          ) : !feedbackData ? (
            <div className="doctor-note">
              No feedback submitted by the patient yet.
            </div>
          ) : (
            <div className="doctor-note">
              <strong>Patient:</strong> {feedbackData.patient_name}
              <br />
              <strong>Rating:</strong>{" "}
              {feedbackData.rate !== null && feedbackData.rate !== undefined
                ? `${feedbackData.rate} / 5`
                : "Not rated"}
              <br />
              <strong>Comment:</strong>{" "}
              {feedbackData.comment || "No comment provided."}
            </div>
          )}

          <div className="doctor-actions">
            <button
              type="button"
              className="doctor-btn doctor-btn--primary"
              onClick={closeModal}
            >
              Close
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
