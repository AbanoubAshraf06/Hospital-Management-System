import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import PageHeader from "../../components/PageHeader";
import Modal from "../../components/Modal";

const BLOOD_TYPES = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

const SEVERITY_OPTIONS = [
  { value: 1, label: "1 — Mild", badge: "doctor-badge--slate" },
  { value: 2, label: "2 — Low", badge: "doctor-badge--green" },
  { value: 3, label: "3 — Moderate", badge: "doctor-badge--amber" },
  { value: 4, label: "4 — High", badge: "doctor-badge--red" },
  { value: 5, label: "5 — Critical", badge: "doctor-badge--red" },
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

function getSeverityMeta(level) {
  return (
    SEVERITY_OPTIONS.find((s) => s.value === Number(level)) || {
      value: level,
      label: `Level ${level}`,
      badge: "doctor-badge--slate",
    }
  );
}

function arraysEqual(a = [], b = []) {
  if (a.length !== b.length) return false;
  return a.every((item, idx) => item === b[idx]);
}

export default function DoctorIcuSupervise() {
  const { authFetch, isCheckingAuth, user: currentUser } = useAuth();
  const [admissions, setAdmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [modalMode, setModalMode] = useState(null);
  const [selectedAdmission, setSelectedAdmission] = useState(null);

  // Full details state
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [detailsError, setDetailsError] = useState("");
  const [details, setDetails] = useState(null);

  // Update severity state
  const [severityValue, setSeverityValue] = useState("3");
  const [severityError, setSeverityError] = useState("");
  const [savingSeverity, setSavingSeverity] = useState(false);

  // Blood request state
  const [loadingBloodInfo, setLoadingBloodInfo] = useState(false);
  const [patientBloodType, setPatientBloodType] = useState(null);
  const [bloodQuantity, setBloodQuantity] = useState("1");
  const [bloodError, setBloodError] = useState("");
  const [submittingBlood, setSubmittingBlood] = useState(false);

  // Cancel blood request state
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancellingBlood, setCancellingBlood] = useState(false);
  const [cancelBloodError, setCancelBloodError] = useState("");

  // Update Medical Record state
  const [loadingRecord, setLoadingRecord] = useState(false);
  const [recordError, setRecordError] = useState("");
  const [savingRecord, setSavingRecord] = useState(false);
  const [matchedSessionStart, setMatchedSessionStart] = useState(null);
  const [recordPatientInfo, setRecordPatientInfo] = useState(null);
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

  const fetchAdmissions = async () => {
    try {
      setLoading(true);
      setError("");
      const response = await authFetch("/api/doctor/icu-admissions");
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to load ICU admissions");
      }

      setAdmissions(Array.isArray(result.data) ? result.data : []);
    } catch (err) {
      setError(err.message || "Failed to load ICU admissions");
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
        const response = await authFetch("/api/doctor/icu-admissions");
        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || "Failed to load ICU admissions");
        }

        if (active) {
          setAdmissions(Array.isArray(result.data) ? result.data : []);
        }
      } catch (err) {
        if (active) {
          setError(err.message || "Failed to load ICU admissions");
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
    setSelectedAdmission(null);
    setDetails(null);
    setDetailsError("");
    setSeverityError("");
    setBloodError("");
    setPatientBloodType(null);
    setRecordError("");
    setMatchedSessionStart(null);
    setRecordPatientInfo(null);
    setInitialRecord(null);
    setCancelTarget(null);
    setCancelBloodError("");
  };

  const openDetailsModal = async (admission) => {
    setSelectedAdmission(admission);
    setDetails(null);
    setDetailsError("");
    setCancelTarget(null);
    setCancelBloodError("");
    setModalMode("details");
    setLoadingDetails(true);

    try {
      const response = await authFetch(
        `/api/doctor/icu-admissions/${admission.admit_id}`
      );
      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Failed to load ICU admission details"
        );
      }

      setDetails(result.data || null);
    } catch (err) {
      setDetailsError(
        err.message || "Failed to load ICU admission details"
      );
    } finally {
      setLoadingDetails(false);
    }
  };

  const refreshAdmissionDetails = async (admitId) => {
    try {
      const response = await authFetch(`/api/doctor/icu-admissions/${admitId}`);
      const result = await response.json();
      if (response.ok) {
        setDetails(result.data || null);
      }
    } catch {
      // ignore refresh error
    }
  };

  const handleConfirmCancelBloodRequest = async () => {
    if (!cancelTarget || !details) return;
    setCancelBloodError("");

    try {
      setCancellingBlood(true);
      const response = await authFetch(
        `/api/doctor/blood-requests/${cancelTarget.request_id}/cancel`,
        {
          method: "PATCH",
        }
      );

      const result = await response.json();

      if (!response.ok) {
        if (response.status === 409) {
          await refreshAdmissionDetails(details.admit_id);
        }
        throw new Error(result.message || "Failed to cancel blood request");
      }

      setCancelTarget(null);
      setSuccessMessage(
        result.message || "Blood request cancelled successfully"
      );
      await refreshAdmissionDetails(details.admit_id);
    } catch (err) {
      setCancelBloodError(err.message || "Failed to cancel blood request");
    } finally {
      setCancellingBlood(false);
    }
  };

  const getBloodRequestStatusMeta = (br) => {
    if (br.status === "FULFILLED") {
      return { label: "Fulfilled", badge: "doctor-badge--green" };
    }
    if (br.status === "CANCELLED") {
      return { label: "Cancelled", badge: "doctor-badge--red" };
    }
    if (br.allocated_quantity > 0 || br.status === "PARTIAL") {
      return { label: "Partial", badge: "doctor-badge--purple" };
    }
    return { label: "Pending", badge: "doctor-badge--amber" };
  };

  const openSeverityModal = (admission) => {
    setSelectedAdmission(admission);
    setSeverityValue(String(admission.severity_level));
    setSeverityError("");
    setModalMode("severity");
  };

  const handleUpdateSeverity = async (event) => {
    event.preventDefault();
    if (!selectedAdmission) return;

    setSeverityError("");
    const level = Number(severityValue);
    if (!Number.isInteger(level) || level < 1 || level > 5) {
      setSeverityError("Severity level must be between 1 and 5");
      return;
    }

    try {
      setSavingSeverity(true);
      const response = await authFetch(
        `/api/doctor/icu-admissions/${selectedAdmission.admit_id}/severity`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ severity_level: level }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to update severity level");
      }

      setSuccessMessage(
        result.message || "ICU admission severity updated successfully"
      );
      closeModal();
      await fetchAdmissions();
    } catch (err) {
      setSeverityError(err.message || "Failed to update severity level");
    } finally {
      setSavingSeverity(false);
    }
  };

  // ---------- Blood Request (uses patient's recorded blood_type) ----------
  const openBloodRequestModal = async (admission) => {
    setSelectedAdmission(admission);
    setBloodQuantity("1");
    setBloodError("");
    setPatientBloodType(null);
    setModalMode("blood");
    setLoadingBloodInfo(true);

    try {
      const response = await authFetch(
        `/api/doctor/icu-admissions/${admission.admit_id}`
      );
      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Failed to load patient blood type"
        );
      }

      const bt = result.data?.medical_record?.blood_type || null;
      setPatientBloodType(bt);
    } catch (err) {
      setBloodError(err.message || "Failed to load patient blood type");
    } finally {
      setLoadingBloodInfo(false);
    }
  };

  const handleCreateBloodRequest = async (event) => {
    event.preventDefault();
    if (!selectedAdmission) return;

    setBloodError("");

    if (!patientBloodType || !BLOOD_TYPES.includes(patientBloodType)) {
      setBloodError(
        "Patient blood type is not recorded. Please add it in the medical record first."
      );
      return;
    }

    const qty = Number(bloodQuantity);
    if (!Number.isInteger(qty) || qty < 1 || qty > 2147483647) {
      setBloodError("Quantity must be a positive integer");
      return;
    }

    try {
      setSubmittingBlood(true);
      const response = await authFetch(
        `/api/doctor/icu-admissions/${selectedAdmission.admit_id}/blood-requests`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            blood_type: patientBloodType,
            quantity: qty,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to create blood request");
      }

      setSuccessMessage(
        result.message || "Blood request created successfully"
      );
      closeModal();
    } catch (err) {
      setBloodError(err.message || "Failed to create blood request");
    } finally {
      setSubmittingBlood(false);
    }
  };

  // ---------- Update Medical Record ----------
  const openMedicalRecordModal = async (admission) => {
    setSelectedAdmission(admission);
    setRecordError("");
    setMatchedSessionStart(null);
    setRecordPatientInfo(null);
    setInitialRecord(null);
    setNewListInputs({
      allergies: "",
      chronic_diseases: "",
      previous_surgeries: "",
      current_medications: "",
    });
    setModalMode("medical-record");
    setLoadingRecord(true);

    try {
      const [detailsRes, sessionsRes] = await Promise.all([
        authFetch(`/api/doctor/icu-admissions/${admission.admit_id}`),
        authFetch("/api/doctor/sessions"),
      ]);

      const detailsResult = await detailsRes.json();
      if (!detailsRes.ok) {
        throw new Error(
          detailsResult.message || "Failed to load patient medical record"
        );
      }

      const sessionsResult = await sessionsRes.json();
      if (!sessionsRes.ok) {
        throw new Error(
          sessionsResult.message || "Failed to load booked sessions"
        );
      }

      const d = detailsResult.data || {};
      const patientId = d.patient?.patient_id ?? admission.patient_id;
      const sessionsList = Array.isArray(sessionsResult.data)
        ? sessionsResult.data
        : [];
      const bookedMatch = sessionsList.find(
        (s) => s.is_booked && s.patient_id === patientId
      );

      setMatchedSessionStart(bookedMatch ? bookedMatch.start_time : null);
      setRecordPatientInfo(d.patient || null);

      const mr = d.medical_record || {};
      const vals = {
        blood_type: mr.blood_type || "",
        allergies: Array.isArray(mr.allergies) ? mr.allergies : [],
        chronic_diseases: Array.isArray(mr.chronic_diseases)
          ? mr.chronic_diseases
          : [],
        previous_surgeries: Array.isArray(mr.previous_surgeries)
          ? mr.previous_surgeries
          : [],
        current_medications: Array.isArray(mr.current_medications)
          ? mr.current_medications
          : [],
      };

      setInitialRecord(vals);
      setEditRecord(vals);

      if (!bookedMatch) {
        setRecordError(
          "No booked session found with this patient to update their medical record."
        );
      }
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
    if (!matchedSessionStart || !hasRecordChanges) return;

    setRecordError("");
    const payload = buildRecordPatchPayload();

    try {
      setSavingRecord(true);
      const response = await authFetch(
        `/api/doctor/sessions/${encodeURIComponent(matchedSessionStart)}/patient`,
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

  const sortedAndFiltered = [...admissions]
    .filter((adm) => {
      if (statusFilter === "active") return adm.is_active === true;
      if (statusFilter === "discharged") return adm.is_active === false;
      return true;
    })
    .sort((a, b) => {
      if (a.is_active !== b.is_active) return a.is_active ? -1 : 1;
      if (b.severity_level !== a.severity_level) {
        return b.severity_level - a.severity_level;
      }
      return b.admit_id - a.admit_id;
    });

  return (
    <div className="doctor-page">
      <PageHeader
        title="ICU Supervision"
        subtitle="ICU admissions under your supervision, ordered by active status and severity"
      />

      {error && <p className="error-message">⚠ {error}</p>}
      {successMessage && (
        <div className="success-message">{successMessage}</div>
      )}

      <section className="doctor-card">
        <div className="doctor-toolbar">
          <div className="doctor-field">
            <label className="doctor-label">Filter by Status</label>
            <select
              className="doctor-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">All Admissions</option>
              <option value="active">Active Only</option>
              <option value="discharged">Discharged Only</option>
            </select>
          </div>
        </div>
      </section>

      <section className="doctor-card">
        {loading ? (
          <div className="doctor-note">Loading ICU admissions...</div>
        ) : sortedAndFiltered.length === 0 ? (
          <div className="doctor-note">No ICU admissions found.</div>
        ) : (
          <div className="doctor-table-wrap">
            <table className="doctor-table">
              <thead>
                <tr>
                  <th>Severity</th>
                  <th>Patient Name</th>
                  <th>ICU Room</th>
                  <th>Admit Time</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {sortedAndFiltered.map((adm) => {
                  const sev = getSeverityMeta(adm.severity_level);
                  return (
                    <tr key={adm.admit_id}>
                      <td>
                        <span className={`doctor-badge ${sev.badge}`}>
                          {sev.label}
                        </span>
                      </td>
                      <td>{adm.patient_name || "Unavailable"}</td>
                      <td>
                        {adm.room_num
                          ? `Room ${adm.room_num}, Floor ${adm.floor}`
                          : "Unavailable"}
                      </td>
                      <td>{formatDateTime(adm.admit_time)}</td>
                      <td>
                        <span
                          className={`doctor-badge ${
                            adm.is_active
                              ? "doctor-badge--blue"
                              : "doctor-badge--slate"
                          }`}
                        >
                          {adm.is_active ? "Active" : "Discharged"}
                        </span>
                      </td>
                      <td>
                        <div className="doctor-actions">
                          <button
                            type="button"
                            className="doctor-btn doctor-btn--secondary doctor-btn--sm"
                            onClick={() => openDetailsModal(adm)}
                          >
                            View Details
                          </button>
                          <button
                            type="button"
                            className="doctor-btn doctor-btn--secondary doctor-btn--sm"
                            onClick={() => openMedicalRecordModal(adm)}
                          >
                            Update Medical Record
                          </button>
                          {adm.is_active && (
                            <>
                              <button
                                type="button"
                                className="doctor-btn doctor-btn--secondary doctor-btn--sm"
                                onClick={() => openSeverityModal(adm)}
                              >
                                Update Severity
                              </button>
                              <button
                                type="button"
                                className="doctor-btn doctor-btn--primary doctor-btn--sm"
                                onClick={() => openBloodRequestModal(adm)}
                              >
                                Request Blood
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Full Admission Details Modal */}
      <Modal
        tall
        open={modalMode === "details"}
        title="ICU Admission Details"
        onClose={closeModal}
      >
        <div className="doctor-form-stack">
          {detailsError && <p className="error-message">⚠ {detailsError}</p>}

          {loadingDetails ? (
            <div className="doctor-note">Loading admission details...</div>
          ) : details ? (
            <>
              <div className="doctor-grid-3">
                <div className="doctor-field">
                  <span className="doctor-label">Status</span>
                  <div className="doctor-note">
                    {details.is_active ? "Active" : "Discharged"}
                  </div>
                </div>
                <div className="doctor-field">
                  <span className="doctor-label">Severity</span>
                  <div className="doctor-note">
                    {getSeverityMeta(details.severity_level).label}
                  </div>
                </div>
                <div className="doctor-field">
                  <span className="doctor-label">ICU Room</span>
                  <div className="doctor-note">
                    {details.room
                      ? `Room ${details.room.room_num}, Floor ${details.room.floor}`
                      : "Unavailable"}
                  </div>
                </div>
              </div>

              <div className="doctor-grid-2">
                <div className="doctor-field">
                  <span className="doctor-label">Admit Time</span>
                  <div className="doctor-note">
                    {formatDateTime(details.admit_time)}
                  </div>
                </div>
                <div className="doctor-field">
                  <span className="doctor-label">Discharge Time</span>
                  <div className="doctor-note">
                    {details.discharge_time
                      ? formatDateTime(details.discharge_time)
                      : "Still Admitted"}
                  </div>
                </div>
              </div>

              {details.patient ? (
                <div className="doctor-note">
                  <strong>Patient:</strong> {details.patient.patient_name} &bull;{" "}
                  <strong>Birth Date:</strong> {details.patient.bdate} &bull;{" "}
                  <strong>Gender:</strong>{" "}
                  {formatGender(details.patient.gender)}
                </div>
              ) : (
                <div className="doctor-note">Patient record unavailable.</div>
              )}

              {details.medical_record && (
                <div className="doctor-note">
                  <strong>Blood Type:</strong>{" "}
                  {details.medical_record.blood_type || "Not recorded"}
                  <br />
                  <strong>Allergies:</strong>{" "}
                  {details.medical_record.allergies?.length
                    ? details.medical_record.allergies.join(", ")
                    : "None"}
                  <br />
                  <strong>Chronic Diseases:</strong>{" "}
                  {details.medical_record.chronic_diseases?.length
                    ? details.medical_record.chronic_diseases.join(", ")
                    : "None"}
                  <br />
                  <strong>Previous Surgeries:</strong>{" "}
                  {details.medical_record.previous_surgeries?.length
                    ? details.medical_record.previous_surgeries.join(", ")
                    : "None"}
                  <br />
                  <strong>Current Medications:</strong>{" "}
                  {details.medical_record.current_medications?.length
                    ? details.medical_record.current_medications.join(", ")
                    : "None"}
                </div>
              )}

              <div>
                <h4 className="doctor-card-title" style={{ marginBottom: 8 }}>
                  Vital Signs History
                </h4>
                {details.vital_signs?.length ? (
                  <div className="doctor-table-wrap">
                    <table className="doctor-table">
                      <thead>
                        <tr>
                          <th>Time</th>
                          <th>BP</th>
                          <th>HR</th>
                          <th>SpO2</th>
                          <th>Temp</th>
                          <th>Nurse</th>
                        </tr>
                      </thead>
                      <tbody>
                        {details.vital_signs.map((v, idx) => (
                          <tr key={idx}>
                            <td>{formatDateTime(v.reading_time)}</td>
                            <td>{v.blood_pressure}</td>
                            <td>{v.heart_rate}</td>
                            <td>{v.oxygen_saturation}%</td>
                            <td>{v.temperature}°C</td>
                            <td>{v.nurse_name || "—"}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="doctor-note">No vital signs recorded yet.</div>
                )}
              </div>

              <div>
                <h4 className="doctor-card-title" style={{ marginBottom: 8 }}>
                  Blood Requests History
                </h4>
                {cancelBloodError && (
                  <p className="error-message">⚠ {cancelBloodError}</p>
                )}
                {cancelTarget && (
                  <div
                    className="doctor-note doctor-note--error"
                    style={{ marginBottom: 12 }}
                  >
                    <strong>Cancel Blood Request?</strong>
                    <div>
                      Are you sure you want to cancel this {cancelTarget.blood_type}{" "}
                      blood request ({cancelTarget.quantity} bags)? Previously
                      allocated blood bags will remain allocated.
                    </div>
                    <div className="doctor-actions" style={{ marginTop: 10 }}>
                      <button
                        type="button"
                        className="doctor-btn doctor-btn--secondary doctor-btn--sm"
                        onClick={() => {
                          setCancelTarget(null);
                          setCancelBloodError("");
                        }}
                        disabled={cancellingBlood}
                      >
                        Keep Request
                      </button>
                      <button
                        type="button"
                        className="doctor-btn doctor-btn--danger doctor-btn--sm"
                        onClick={handleConfirmCancelBloodRequest}
                        disabled={cancellingBlood}
                      >
                        {cancellingBlood
                          ? "Cancelling..."
                          : "Confirm Cancellation"}
                      </button>
                    </div>
                  </div>
                )}
                {details.blood_requests?.length ? (
                  <div className="doctor-table-wrap">
                    <table className="doctor-table">
                      <thead>
                        <tr>
                          <th>Blood Type</th>
                          <th>Qty</th>
                          <th>Allocated</th>
                          <th>Remaining</th>
                          <th>Status</th>
                          <th>Requested At</th>
                          <th>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {details.blood_requests.map((br) => {
                          const statusMeta = getBloodRequestStatusMeta(br);
                          const currentDoctorId =
                            currentUser?.user_id ?? currentUser?.id;
                          const canCancel =
                            details.is_active &&
                            (br.status === "PENDING" ||
                              br.status === "PARTIAL") &&
                            (!currentDoctorId ||
                              br.doctor_id === currentDoctorId);

                          return (
                            <tr key={br.request_id}>
                              <td>
                                <strong>{br.blood_type}</strong>
                              </td>
                              <td>{br.quantity}</td>
                              <td>{br.allocated_quantity}</td>
                              <td>{br.remaining_quantity}</td>
                              <td>
                                <span
                                  className={`doctor-badge ${statusMeta.badge}`}
                                >
                                  {statusMeta.label}
                                </span>
                              </td>
                              <td>{formatDateTime(br.requested_at)}</td>
                              <td>
                                {canCancel ? (
                                  <button
                                    type="button"
                                    className="doctor-btn doctor-btn--danger doctor-btn--sm"
                                    onClick={() => {
                                      setCancelBloodError("");
                                      setCancelTarget(br);
                                    }}
                                    disabled={cancellingBlood}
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
                ) : (
                  <div className="doctor-note">No blood requests yet.</div>
                )}
              </div>

              <div className="doctor-actions">
                <button
                  type="button"
                  className="doctor-btn doctor-btn--primary"
                  onClick={closeModal}
                >
                  Close
                </button>
              </div>
            </>
          ) : null}
        </div>
      </Modal>

      {/* Update Medical Record Modal */}
      <Modal
        open={modalMode === "medical-record"}
        title={`Update Medical Record${selectedAdmission?.patient_name ? ` — ${selectedAdmission.patient_name}` : ""}`}
        onClose={closeModal}
      >
        <form className="doctor-form-stack" onSubmit={handleSaveMedicalRecord}>
          {recordError && <p className="error-message">⚠ {recordError}</p>}

          {loadingRecord ? (
            <div className="doctor-note">Loading medical record...</div>
          ) : initialRecord ? (
            <>
              {recordPatientInfo && (
                <div className="doctor-grid-3">
                  <div className="doctor-field">
                    <span className="doctor-label">Patient</span>
                    <div className="doctor-note">
                      {recordPatientInfo.patient_name}
                    </div>
                  </div>
                  <div className="doctor-field">
                    <span className="doctor-label">Birth Date</span>
                    <div className="doctor-note">{recordPatientInfo.bdate}</div>
                  </div>
                  <div className="doctor-field">
                    <span className="doctor-label">Gender</span>
                    <div className="doctor-note">
                      {formatGender(recordPatientInfo.gender)}
                    </div>
                  </div>
                </div>
              )}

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
                  disabled={savingRecord || !matchedSessionStart}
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
                        <span
                          className="doctor-chip"
                          key={`${field.key}-${item}`}
                        >
                          <span>{item}</span>
                          <button
                            type="button"
                            className="doctor-chip-remove"
                            onClick={() => handleRemoveListItem(field.key, idx)}
                            disabled={savingRecord || !matchedSessionStart}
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
                      disabled={savingRecord || !matchedSessionStart}
                    />
                    <button
                      type="button"
                      className="doctor-btn doctor-btn--secondary"
                      onClick={() => handleAddListItem(field.key)}
                      disabled={savingRecord || !matchedSessionStart}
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
                  disabled={
                    savingRecord || !matchedSessionStart || !hasRecordChanges
                  }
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

      {/* Update Severity Modal */}
      <Modal
        open={modalMode === "severity"}
        title={`Update Severity${selectedAdmission?.patient_name ? ` — ${selectedAdmission.patient_name}` : ""}`}
        onClose={closeModal}
      >
        <form className="doctor-form-stack" onSubmit={handleUpdateSeverity}>
          {severityError && <p className="error-message">⚠ {severityError}</p>}

          <div className="doctor-field">
            <label className="doctor-label">Severity Level (1–5)</label>
            <select
              className="doctor-select"
              value={severityValue}
              onChange={(e) => {
                setSeverityError("");
                setSeverityValue(e.target.value);
              }}
              disabled={savingSeverity}
            >
              {SEVERITY_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="doctor-actions">
            <button
              type="submit"
              className="doctor-btn doctor-btn--primary"
              disabled={savingSeverity}
            >
              {savingSeverity ? "Saving..." : "Save Severity"}
            </button>
            <button
              type="button"
              className="doctor-btn doctor-btn--secondary"
              onClick={closeModal}
              disabled={savingSeverity}
            >
              Cancel
            </button>
          </div>
        </form>
      </Modal>

      {/* Request Blood Bag Modal (Patient blood type + Quantity only) */}
      <Modal
        open={modalMode === "blood"}
        title={`Request Blood Bag${selectedAdmission?.patient_name ? ` — ${selectedAdmission.patient_name}` : ""}`}
        onClose={closeModal}
      >
        <form className="doctor-form-stack" onSubmit={handleCreateBloodRequest}>
          {bloodError && <p className="error-message">⚠ {bloodError}</p>}

          {loadingBloodInfo ? (
            <div className="doctor-note">Loading patient blood type...</div>
          ) : !patientBloodType ? (
            <>
              <div className="doctor-note doctor-note--error">
                This patient does not have a recorded blood type. Please add
                their blood type in the medical record first before requesting
                blood.
              </div>
              <div className="doctor-actions">
                <button
                  type="button"
                  className="doctor-btn doctor-btn--primary"
                  onClick={() => openMedicalRecordModal(selectedAdmission)}
                >
                  Update Medical Record
                </button>
                <button
                  type="button"
                  className="doctor-btn doctor-btn--secondary"
                  onClick={closeModal}
                >
                  Cancel
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="doctor-field">
                <label className="doctor-label">Patient Blood Type</label>
                <input
                  className="doctor-input"
                  type="text"
                  value={patientBloodType}
                  readOnly
                />
              </div>

              <div className="doctor-field">
                <label className="doctor-label">Quantity (Bags / Units)</label>
                <input
                  className="doctor-input"
                  type="number"
                  min="1"
                  step="1"
                  value={bloodQuantity}
                  onChange={(e) => {
                    setBloodError("");
                    setBloodQuantity(e.target.value);
                  }}
                  disabled={submittingBlood}
                />
              </div>

              <div className="doctor-actions">
                <button
                  type="submit"
                  className="doctor-btn doctor-btn--primary"
                  disabled={submittingBlood}
                >
                  {submittingBlood ? "Submitting..." : "Submit Blood Request"}
                </button>
                <button
                  type="button"
                  className="doctor-btn doctor-btn--secondary"
                  onClick={closeModal}
                  disabled={submittingBlood}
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
