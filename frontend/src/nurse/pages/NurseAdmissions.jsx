import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import PageHeader from "../../components/PageHeader";
import Modal from "../../components/Modal";

const EMPTY_VITALS = {
  blood_pressure: "",
  heart_rate: "",
  oxygen_saturation: "",
  temperature: "",
};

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

function getSeverityBadge(level) {
  const str = String(level || "").toUpperCase();
  if (str === "CRITICAL" || str === "5" || str === "HIGH" || str === "4") {
    return "nurse-badge--red";
  }
  if (str === "MODERATE" || str === "3") {
    return "nurse-badge--amber";
  }
  if (str === "LOW" || str === "2") {
    return "nurse-badge--green";
  }
  return "nurse-badge--slate";
}

function getBloodStatusMeta(req) {
  if (req.status === "FULFILLED") {
    return { label: "Fulfilled", badge: "nurse-badge--green" };
  }
  if (req.status === "CANCELLED") {
    return { label: "Cancelled", badge: "nurse-badge--red" };
  }
  if (req.allocated_quantity > 0 || req.status === "PARTIAL") {
    return { label: "Partial", badge: "nurse-badge--purple" };
  }
  return { label: "Pending", badge: "nurse-badge--amber" };
}

function validateVitalsForm(form, isPartial = false) {
  const payload = {};

  const bp = form.blood_pressure.trim();
  if (bp !== "") {
    const match = bp.match(/^(\d{2,3})\/(\d{2,3})$/);
    if (!match || bp.length > 10) {
      return {
        error:
          "Blood pressure must be in systolic/diastolic format (e.g. 120/80)",
      };
    }
    const sys = Number(match[1]);
    const dia = Number(match[2]);
    if (sys < 40 || sys > 300 || dia < 20 || dia > 200 || sys <= dia) {
      return {
        error:
          "Blood pressure must have systolic 40–300, diastolic 20–200, and systolic > diastolic",
      };
    }
    payload.blood_pressure = bp;
  } else if (isPartial) {
    payload.blood_pressure = null;
  }

  const hrStr = String(form.heart_rate).trim();
  if (hrStr !== "") {
    const hr = Number(hrStr);
    if (!Number.isInteger(hr) || hr < 20 || hr > 300) {
      return { error: "Heart rate must be an integer between 20 and 300 bpm" };
    }
    payload.heart_rate = hr;
  } else if (isPartial) {
    payload.heart_rate = null;
  }

  const spo2Str = String(form.oxygen_saturation).trim();
  if (spo2Str !== "") {
    const spo2 = Number(spo2Str);
    if (
      !Number.isFinite(spo2) ||
      spo2 < 0 ||
      spo2 > 100 ||
      Number(spo2.toFixed(2)) !== spo2
    ) {
      return {
        error:
          "Oxygen saturation must be between 0 and 100 with at most 2 decimal places",
      };
    }
    payload.oxygen_saturation = spo2;
  } else if (isPartial) {
    payload.oxygen_saturation = null;
  }

  const tempStr = String(form.temperature).trim();
  if (tempStr !== "") {
    const temp = Number(tempStr);
    if (
      !Number.isFinite(temp) ||
      temp < 25.0 ||
      temp > 45.0 ||
      Number(temp.toFixed(1)) !== temp
    ) {
      return {
        error:
          "Temperature must be between 25.0 and 45.0 °C with at most 1 decimal place",
      };
    }
    payload.temperature = temp;
  } else if (isPartial) {
    payload.temperature = null;
  }

  const hasAnyNonNull = Object.values(payload).some((v) => v !== null);
  if (!hasAnyNonNull) {
    return { error: "At least one vital sign measurement is required" };
  }

  return { payload };
}

export default function NurseAdmissions() {
  const { authFetch, isCheckingAuth, user: currentUser } = useAuth();
  const [admissions, setAdmissions] = useState([]);
  const [bloodRequests, setBloodRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [infoMessage, setInfoMessage] = useState("");
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [patientSearch, setPatientSearch] = useState("");

  const [modalMode, setModalMode] = useState(null);
  const [selectedAdmission, setSelectedAdmission] = useState(null);

  // Vital Signs modal state
  const [loadingTimes, setLoadingTimes] = useState(false);
  const [readingTimes, setReadingTimes] = useState([]);
  const [selectedReadingTime, setSelectedReadingTime] = useState("");
  const [loadingReading, setLoadingReading] = useState(false);
  const [readingDetails, setReadingDetails] = useState(null);
  const [vitalsError, setVitalsError] = useState("");
  const [vitalsTab, setVitalsTab] = useState("view"); // "view" | "new" | "edit"
  const [newVitals, setNewVitals] = useState(EMPTY_VITALS);
  const [editVitals, setEditVitals] = useState(EMPTY_VITALS);
  const [savingVitals, setSavingVitals] = useState(false);

  // Discharge modal state
  const [dischargeError, setDischargeError] = useState("");
  const [discharging, setDischarging] = useState(false);

  // Blood requests modal state
  const [loadingBags, setLoadingBags] = useState(false);
  const [bloodBags, setBloodBags] = useState([]);
  const [fulfillQtyMap, setFulfillQtyMap] = useState({});
  const [bloodModalError, setBloodModalError] = useState("");
  const [fulfillingId, setFulfillingId] = useState(null);

  const currentNurseId = currentUser?.user_id ?? currentUser?.id;

  const fetchAdmissionsAndRequests = async () => {
    try {
      setLoading(true);
      setError("");
      const [admRes, reqRes] = await Promise.all([
        authFetch("/api/nurse/admissions"),
        authFetch("/api/nurse/blood-requests"),
      ]);

      const admResult = await admRes.json();
      if (!admRes.ok) {
        throw new Error(admResult.message || "Failed to load ICU admissions");
      }

      const admList = Array.isArray(admResult.data) ? admResult.data : [];
      setAdmissions(admList);
      setInfoMessage(
        admList.length === 0 &&
          admResult.message === "No ICU room assigned to nurse"
          ? admResult.message
          : ""
      );

      if (reqRes.ok) {
        const reqResult = await reqRes.json();
        setBloodRequests(
          Array.isArray(reqResult.data)
            ? reqResult.data.filter((r) => r && r.request_id)
            : []
        );
      }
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
        const [admRes, reqRes] = await Promise.all([
          authFetch("/api/nurse/admissions"),
          authFetch("/api/nurse/blood-requests"),
        ]);

        const admResult = await admRes.json();
        if (!admRes.ok) {
          throw new Error(admResult.message || "Failed to load ICU admissions");
        }

        if (!active) return;

        const admList = Array.isArray(admResult.data) ? admResult.data : [];
        setAdmissions(admList);
        setInfoMessage(
          admList.length === 0 &&
            admResult.message === "No ICU room assigned to nurse"
            ? admResult.message
            : ""
        );

        if (reqRes.ok) {
          const reqResult = await reqRes.json();
          if (active) {
            setBloodRequests(
              Array.isArray(reqResult.data)
                ? reqResult.data.filter((r) => r && r.request_id)
                : []
            );
          }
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
    setVitalsError("");
    setReadingDetails(null);
    setReadingTimes([]);
    setSelectedReadingTime("");
    setDischargeError("");
    setBloodModalError("");
  };

  // ---------- Vital Signs ----------
  const loadReadingDetails = async (admitId, readingTime) => {
    if (!readingTime) {
      setReadingDetails(null);
      return;
    }
    setLoadingReading(true);
    setVitalsError("");
    try {
      const response = await authFetch(
        `/api/nurse/admissions/${admitId}/vital-signs/${encodeURIComponent(readingTime)}`
      );
      const result = await response.json();
      if (!response.ok) {
        throw new Error(
          result.message || "Failed to load vital sign details"
        );
      }
      const d = result.data;
      setReadingDetails(d);
      setEditVitals({
        blood_pressure: d?.blood_pressure || "",
        heart_rate:
          d?.heart_rate !== null && d?.heart_rate !== undefined
            ? String(d.heart_rate)
            : "",
        oxygen_saturation:
          d?.oxygen_saturation !== null && d?.oxygen_saturation !== undefined
            ? String(d.oxygen_saturation)
            : "",
        temperature:
          d?.temperature !== null && d?.temperature !== undefined
            ? String(d.temperature)
            : "",
      });
    } catch (err) {
      setVitalsError(err.message || "Failed to load vital sign details");
      setReadingDetails(null);
    } finally {
      setLoadingReading(false);
    }
  };

  const openVitalsModal = async (admission) => {
    setSelectedAdmission(admission);
    setVitalsError("");
    setReadingTimes([]);
    setSelectedReadingTime("");
    setReadingDetails(null);
    setNewVitals(EMPTY_VITALS);
    setVitalsTab("view");
    setModalMode("vitals");
    setLoadingTimes(true);

    try {
      const response = await authFetch(
        `/api/nurse/admissions/${admission.admit_id}/vital-signs`
      );
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message || "Failed to load vital signs");
      }

      const times = Array.isArray(result.data) ? result.data : [];
      setReadingTimes(times);

      if (times.length > 0) {
        const firstTime = times[0].reading_time;
        setSelectedReadingTime(firstTime);
        await loadReadingDetails(admission.admit_id, firstTime);
      }
    } catch (err) {
      setVitalsError(err.message || "Failed to load vital signs");
    } finally {
      setLoadingTimes(false);
    }
  };

  const handleRecordNewVitals = async (event) => {
    event.preventDefault();
    if (!selectedAdmission) return;

    setVitalsError("");
    const { error: valErr, payload } = validateVitalsForm(newVitals, false);
    if (valErr) {
      setVitalsError(valErr);
      return;
    }

    try {
      setSavingVitals(true);
      const response = await authFetch(
        `/api/nurse/admissions/${selectedAdmission.admit_id}/vital-signs`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        }
      );
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message || "Failed to record vital signs");
      }

      setSuccessMessage(
        result.message || "Vital sign reading recorded successfully"
      );
      setNewVitals(EMPTY_VITALS);
      setVitalsTab("view");

      // Refresh timestamps and select newly created reading
      const timesRes = await authFetch(
        `/api/nurse/admissions/${selectedAdmission.admit_id}/vital-signs`
      );
      if (timesRes.ok) {
        const timesResult = await timesRes.json();
        const times = Array.isArray(timesResult.data) ? timesResult.data : [];
        setReadingTimes(times);
        if (result.data?.reading_time) {
          setSelectedReadingTime(result.data.reading_time);
          setReadingDetails(result.data);
        }
      }
    } catch (err) {
      setVitalsError(err.message || "Failed to record vital signs");
    } finally {
      setSavingVitals(false);
    }
  };

  const handleUpdateVitals = async (event) => {
    event.preventDefault();
    if (!selectedAdmission || !readingDetails) return;

    setVitalsError("");
    const { error: valErr, payload } = validateVitalsForm(editVitals, true);
    if (valErr) {
      setVitalsError(valErr);
      return;
    }

    // Send only changed fields
    const patchPayload = {};
    if (
      payload.blood_pressure !== (readingDetails.blood_pressure ?? null)
    ) {
      patchPayload.blood_pressure = payload.blood_pressure;
    }
    if (payload.heart_rate !== (readingDetails.heart_rate ?? null)) {
      patchPayload.heart_rate = payload.heart_rate;
    }
    if (
      payload.oxygen_saturation !== (readingDetails.oxygen_saturation ?? null)
    ) {
      patchPayload.oxygen_saturation = payload.oxygen_saturation;
    }
    if (payload.temperature !== (readingDetails.temperature ?? null)) {
      patchPayload.temperature = payload.temperature;
    }

    if (Object.keys(patchPayload).length === 0) {
      setVitalsError("No changes were made");
      return;
    }

    try {
      setSavingVitals(true);
      const response = await authFetch(
        `/api/nurse/admissions/${selectedAdmission.admit_id}/vital-signs/${encodeURIComponent(readingDetails.reading_time)}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(patchPayload),
        }
      );
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message || "Failed to update vital sign reading");
      }

      setReadingDetails(result.data);
      setVitalsTab("view");
      setSuccessMessage(
        result.message || "Vital sign reading updated successfully"
      );
    } catch (err) {
      setVitalsError(err.message || "Failed to update vital sign reading");
    } finally {
      setSavingVitals(false);
    }
  };

  // ---------- Discharge ----------
  const openDischargeModal = (admission) => {
    setSelectedAdmission(admission);
    setDischargeError("");
    setModalMode("discharge");
  };

  const handleDischarge = async () => {
    if (!selectedAdmission) return;
    setDischargeError("");

    try {
      setDischarging(true);
      const response = await authFetch(
        `/api/nurse/admissions/${selectedAdmission.admit_id}/discharge`,
        {
          method: "PATCH",
        }
      );
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message || "Failed to discharge patient");
      }

      const days = result.data?.billable_days;
      const paid = result.data?.payment?.paid_amount;
      const extra =
        days !== undefined && paid !== undefined
          ? ` (${days} billable days — ${paid} EGP)`
          : "";
      setSuccessMessage(
        `${result.message || "Patient discharged successfully"}${extra}`
      );
      closeModal();
      await fetchAdmissionsAndRequests();
    } catch (err) {
      setDischargeError(err.message || "Failed to discharge patient");
    } finally {
      setDischarging(false);
    }
  };

  // ---------- Blood Requests ----------
  const openBloodRequestsModal = async (admission) => {
    setSelectedAdmission(admission);
    setBloodModalError("");
    setBloodBags([]);
    setFulfillQtyMap({});
    setModalMode("blood");
    setLoadingBags(true);

    try {
      const [bagsRes, reqRes] = await Promise.all([
        authFetch("/api/nurse/blood-bags"),
        authFetch("/api/nurse/blood-requests"),
      ]);

      const bagsResult = await bagsRes.json();
      if (!bagsRes.ok) {
        throw new Error(bagsResult.message || "Failed to load blood bank bags");
      }
      setBloodBags(Array.isArray(bagsResult.data) ? bagsResult.data : []);

      if (reqRes.ok) {
        const reqResult = await reqRes.json();
        const reqList = Array.isArray(reqResult.data)
          ? reqResult.data.filter((r) => r && r.request_id)
          : [];
        setBloodRequests(reqList);
      }
    } catch (err) {
      setBloodModalError(err.message || "Failed to load blood requests");
    } finally {
      setLoadingBags(false);
    }
  };

  const handleFulfillBloodRequest = async (req) => {
    setBloodModalError("");
    const matchingUnused = bloodBags.filter(
      (b) => !b.is_used && b.blood_type === req.blood_type
    );

    const rawQty = fulfillQtyMap[req.request_id] ?? String(req.remaining_quantity);
    const qty = Number(rawQty);
    const maxAllowed = Math.min(req.remaining_quantity, matchingUnused.length);

    if (!Number.isInteger(qty) || qty < 1 || qty > maxAllowed) {
      setBloodModalError(
        `Please enter a quantity between 1 and ${maxAllowed} available bags`
      );
      return;
    }

    const bagIds = matchingUnused.slice(0, qty).map((b) => b.bag_id);

    try {
      setFulfillingId(req.request_id);
      const response = await authFetch(
        `/api/nurse/blood-requests/${req.request_id}/fulfill`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ bag_ids: bagIds }),
        }
      );

      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message || "Failed to fulfill blood request");
      }

      setSuccessMessage(
        result.message || "Blood request fulfilled successfully"
      );

      // Refresh blood bags & requests
      const [bagsRes, reqRes] = await Promise.all([
        authFetch("/api/nurse/blood-bags"),
        authFetch("/api/nurse/blood-requests"),
      ]);
      if (bagsRes.ok) {
        const bagsResult = await bagsRes.json();
        setBloodBags(Array.isArray(bagsResult.data) ? bagsResult.data : []);
      }
      if (reqRes.ok) {
        const reqResult = await reqRes.json();
        setBloodRequests(
          Array.isArray(reqResult.data)
            ? reqResult.data.filter((r) => r && r.request_id)
            : []
        );
      }
    } catch (err) {
      setBloodModalError(err.message || "Failed to fulfill blood request");
    } finally {
      setFulfillingId(null);
    }
  };

  const normalizedSearch = patientSearch.trim().toLowerCase();
  const filteredAdmissions = admissions.filter((adm) => {
    if (statusFilter === "active" && adm.is_active !== true) return false;
    if (statusFilter === "discharged" && adm.is_active !== false) return false;
    if (
      normalizedSearch &&
      !String(adm.patient_name || "").toLowerCase().includes(normalizedSearch)
    ) {
      return false;
    }
    return true;
  });

  const admissionBloodRequests = selectedAdmission
    ? bloodRequests.filter((r) => r.admission_id === selectedAdmission.admit_id)
    : [];

  return (
    <div className="nurse-page">
      <PageHeader
        title="ICU Room Admissions"
      />

      {error && <p className="error-message">⚠ {error}</p>}
      {successMessage && (
        <div className="success-message">{successMessage}</div>
      )}

      <section className="nurse-card">
        <div className="nurse-toolbar">
          <div className="nurse-field">
            <label className="nurse-label">Search by Patient Name</label>
            <input
              type="text"
              className="nurse-input"
              placeholder="Type patient name..."
              value={patientSearch}
              onChange={(e) => setPatientSearch(e.target.value)}
            />
          </div>
          <div className="nurse-field">
            <label className="nurse-label">Filter by Status</label>
            <select
              className="nurse-select"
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

      <section className="nurse-card">
        {loading ? (
          <div className="nurse-note">Loading ICU admissions...</div>
        ) : infoMessage ? (
          <div className="nurse-note">{infoMessage}</div>
        ) : filteredAdmissions.length === 0 ? (
          <div className="nurse-note">No ICU admissions found.</div>
        ) : (
          <div className="nurse-table-wrap">
            <table className="nurse-table">
              <thead>
                <tr>
                  <th>Patient</th>
                  <th>Contact &amp; Info</th>
                  <th>Doctor &amp; Dept</th>
                  <th>Room</th>
                  <th>Severity</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredAdmissions.map((adm) => {
                  const patientReqs = bloodRequests.filter(
                    (r) => r.admission_id === adm.admit_id
                  );
                  const pendingCount = patientReqs.filter(
                    (r) => r.status === "PENDING" && r.remaining_quantity > 0
                  ).length;

                  return (
                    <tr key={adm.admit_id}>
                      <td>
                        <strong>{adm.patient_name || "Unavailable"}</strong>
                        <div className="nurse-stat-sub">
                          {formatGender(adm.patient_gender)} &bull;{" "}
                          {adm.patient_bdate || "N/A"}
                        </div>
                      </td>
                      <td>
                        <div>{adm.patient_phone || "N/A"}</div>
                        {adm.emergency_phone && (
                          <div className="nurse-stat-sub">
                            Emergency: {adm.emergency_phone}
                          </div>
                        )}
                      </td>
                      <td>
                        <div>{adm.doctor_name || "Unavailable"}</div>
                        <div className="nurse-stat-sub">
                          {adm.department_name || "—"}
                        </div>
                      </td>
                      <td>
                        Room {adm.room_num}, Floor {adm.floor}
                      </td>
                      <td>
                        <span
                          className={`nurse-badge ${getSeverityBadge(adm.severity_level)}`}
                        >
                          {adm.severity_level}
                        </span>
                      </td>
                      <td>
                        <span
                          className={`nurse-badge ${
                            adm.is_active
                              ? "nurse-badge--blue"
                              : "nurse-badge--slate"
                          }`}
                        >
                          {adm.is_active ? "Active" : "Discharged"}
                        </span>
                        <div className="nurse-stat-sub">
                          Admit: {formatDateTime(adm.admit_time)}
                        </div>
                      </td>
                      <td>
                        <div className="nurse-actions">
                          <button
                            type="button"
                            className="nurse-btn nurse-btn--secondary nurse-btn--sm"
                            onClick={() => openVitalsModal(adm)}
                          >
                            Vital Signs
                          </button>

                          {patientReqs.length > 0 && (
                            <button
                              type="button"
                              className="nurse-btn nurse-btn--primary nurse-btn--sm"
                              onClick={() => openBloodRequestsModal(adm)}
                            >
                              Blood Requests
                              {pendingCount > 0 ? ` (${pendingCount})` : ""}
                            </button>
                          )}

                          {adm.is_active && (
                            <button
                              type="button"
                              className="nurse-btn nurse-btn--danger nurse-btn--sm"
                              onClick={() => openDischargeModal(adm)}
                            >
                              Discharge
                            </button>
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

      {/* Vital Signs Modal */}
      <Modal
        open={modalMode === "vitals"}
        title={`Vital Signs${selectedAdmission?.patient_name ? ` — ${selectedAdmission.patient_name}` : ""}`}
        onClose={closeModal}
      >
        <div className="nurse-form-stack">
          {vitalsError && <p className="error-message">⚠ {vitalsError}</p>}

          <div className="nurse-actions">
            <button
              type="button"
              className={`nurse-btn nurse-btn--sm ${
                vitalsTab === "view"
                  ? "nurse-btn--primary"
                  : "nurse-btn--secondary"
              }`}
              onClick={() => {
                setVitalsError("");
                setVitalsTab("view");
              }}
            >
              View / Edit Readings
            </button>
            {selectedAdmission?.is_active && (
              <button
                type="button"
                className={`nurse-btn nurse-btn--sm ${
                  vitalsTab === "new"
                    ? "nurse-btn--primary"
                    : "nurse-btn--secondary"
                }`}
                onClick={() => {
                  setVitalsError("");
                  setVitalsTab("new");
                }}
              >
                + Record New Reading
              </button>
            )}
          </div>

          {vitalsTab === "new" && (
            <form className="nurse-form-grid" onSubmit={handleRecordNewVitals}>
              <div className="nurse-field">
                <label className="nurse-label">Blood Pressure (mmHg)</label>
                <input
                  className="nurse-input"
                  type="text"
                  maxLength={10}
                  placeholder="e.g. 120/80"
                  value={newVitals.blood_pressure}
                  onChange={(e) => {
                    setVitalsError("");
                    setNewVitals((prev) => ({
                      ...prev,
                      blood_pressure: e.target.value,
                    }));
                  }}
                  disabled={savingVitals}
                />
              </div>
              <div className="nurse-field">
                <label className="nurse-label">Heart Rate (bpm)</label>
                <input
                  className="nurse-input"
                  type="number"
                  min="20"
                  max="300"
                  placeholder="20–300"
                  value={newVitals.heart_rate}
                  onChange={(e) => {
                    setVitalsError("");
                    setNewVitals((prev) => ({
                      ...prev,
                      heart_rate: e.target.value,
                    }));
                  }}
                  disabled={savingVitals}
                />
              </div>
              <div className="nurse-field">
                <label className="nurse-label">Oxygen Saturation SpO2 (%)</label>
                <input
                  className="nurse-input"
                  type="number"
                  min="0"
                  max="100"
                  step="0.01"
                  placeholder="0–100"
                  value={newVitals.oxygen_saturation}
                  onChange={(e) => {
                    setVitalsError("");
                    setNewVitals((prev) => ({
                      ...prev,
                      oxygen_saturation: e.target.value,
                    }));
                  }}
                  disabled={savingVitals}
                />
              </div>
              <div className="nurse-field">
                <label className="nurse-label">Temperature (°C)</label>
                <input
                  className="nurse-input"
                  type="number"
                  min="25"
                  max="45"
                  step="0.1"
                  placeholder="25.0–45.0"
                  value={newVitals.temperature}
                  onChange={(e) => {
                    setVitalsError("");
                    setNewVitals((prev) => ({
                      ...prev,
                      temperature: e.target.value,
                    }));
                  }}
                  disabled={savingVitals}
                />
              </div>
              <div className="nurse-actions">
                <button
                  type="submit"
                  className="nurse-btn nurse-btn--primary"
                  disabled={savingVitals}
                >
                  {savingVitals ? "Saving..." : "Save Vital Signs"}
                </button>
                <button
                  type="button"
                  className="nurse-btn nurse-btn--secondary"
                  onClick={closeModal}
                  disabled={savingVitals}
                >
                  Close
                </button>
              </div>
            </form>
          )}

          {vitalsTab === "view" && (
            <>
              {loadingTimes ? (
                <div className="nurse-note">Loading reading timestamps...</div>
              ) : readingTimes.length === 0 ? (
                <div className="nurse-note">
                  No vital signs recorded for this admission yet.
                </div>
              ) : (
                <>
                  <div className="nurse-field">
                    <label className="nurse-label">Select Reading Time</label>
                    <select
                      className="nurse-select"
                      value={selectedReadingTime}
                      onChange={(e) => {
                        setSelectedReadingTime(e.target.value);
                        loadReadingDetails(
                          selectedAdmission.admit_id,
                          e.target.value
                        );
                      }}
                    >
                      {readingTimes.map((rt) => (
                        <option key={rt.reading_time} value={rt.reading_time}>
                          {formatDateTime(rt.reading_time)}
                        </option>
                      ))}
                    </select>
                  </div>

                  {loadingReading ? (
                    <div className="nurse-note">Loading measurements...</div>
                  ) : readingDetails ? (
                    <>
                      <div className="nurse-grid-2">
                        <div className="nurse-stat-card">
                          <span className="nurse-stat-label">
                            Blood Pressure
                          </span>
                          <span className="nurse-stat-value">
                            {readingDetails.blood_pressure || "—"}
                          </span>
                        </div>
                        <div className="nurse-stat-card">
                          <span className="nurse-stat-label">Heart Rate</span>
                          <span className="nurse-stat-value">
                            {readingDetails.heart_rate !== null
                              ? `${readingDetails.heart_rate} bpm`
                              : "—"}
                          </span>
                        </div>
                        <div className="nurse-stat-card">
                          <span className="nurse-stat-label">
                            Oxygen Saturation
                          </span>
                          <span className="nurse-stat-value">
                            {readingDetails.oxygen_saturation !== null
                              ? `${readingDetails.oxygen_saturation}%`
                              : "—"}
                          </span>
                        </div>
                        <div className="nurse-stat-card">
                          <span className="nurse-stat-label">Temperature</span>
                          <span className="nurse-stat-value">
                            {readingDetails.temperature !== null
                              ? `${readingDetails.temperature} °C`
                              : "—"}
                          </span>
                        </div>
                      </div>

                      <div className="nurse-note">
                        <strong>Recorded By:</strong>{" "}
                        {readingDetails.nurse_name || "Unknown"}
                      </div>

                      {selectedAdmission?.is_active &&
                        (!currentNurseId ||
                          readingDetails.nurse_id === currentNurseId) && (
                          <div className="nurse-actions">
                            <button
                              type="button"
                              className="nurse-btn nurse-btn--primary nurse-btn--sm"
                              onClick={() => {
                                setVitalsError("");
                                setVitalsTab("edit");
                              }}
                            >
                              Edit This Reading
                            </button>
                          </div>
                        )}
                    </>
                  ) : null}
                </>
              )}
            </>
          )}

          {vitalsTab === "edit" && readingDetails && (
            <form className="nurse-form-grid" onSubmit={handleUpdateVitals}>
              <div className="nurse-field">
                <label className="nurse-label">Blood Pressure (mmHg)</label>
                <input
                  className="nurse-input"
                  type="text"
                  maxLength={10}
                  value={editVitals.blood_pressure}
                  onChange={(e) => {
                    setVitalsError("");
                    setEditVitals((prev) => ({
                      ...prev,
                      blood_pressure: e.target.value,
                    }));
                  }}
                  disabled={savingVitals}
                />
              </div>
              <div className="nurse-field">
                <label className="nurse-label">Heart Rate (bpm)</label>
                <input
                  className="nurse-input"
                  type="number"
                  min="20"
                  max="300"
                  value={editVitals.heart_rate}
                  onChange={(e) => {
                    setVitalsError("");
                    setEditVitals((prev) => ({
                      ...prev,
                      heart_rate: e.target.value,
                    }));
                  }}
                  disabled={savingVitals}
                />
              </div>
              <div className="nurse-field">
                <label className="nurse-label">Oxygen Saturation SpO2 (%)</label>
                <input
                  className="nurse-input"
                  type="number"
                  min="0"
                  max="100"
                  step="0.01"
                  value={editVitals.oxygen_saturation}
                  onChange={(e) => {
                    setVitalsError("");
                    setEditVitals((prev) => ({
                      ...prev,
                      oxygen_saturation: e.target.value,
                    }));
                  }}
                  disabled={savingVitals}
                />
              </div>
              <div className="nurse-field">
                <label className="nurse-label">Temperature (°C)</label>
                <input
                  className="nurse-input"
                  type="number"
                  min="25"
                  max="45"
                  step="0.1"
                  value={editVitals.temperature}
                  onChange={(e) => {
                    setVitalsError("");
                    setEditVitals((prev) => ({
                      ...prev,
                      temperature: e.target.value,
                    }));
                  }}
                  disabled={savingVitals}
                />
              </div>
              <div className="nurse-actions">
                <button
                  type="submit"
                  className="nurse-btn nurse-btn--primary"
                  disabled={savingVitals}
                >
                  {savingVitals ? "Saving..." : "Save Changes"}
                </button>
                <button
                  type="button"
                  className="nurse-btn nurse-btn--secondary"
                  onClick={() => {
                    setVitalsError("");
                    setVitalsTab("view");
                  }}
                  disabled={savingVitals}
                >
                  Back
                </button>
              </div>
            </form>
          )}
        </div>
      </Modal>

      {/* Blood Requests Modal */}
      <Modal
        open={modalMode === "blood"}
        title={`Blood Requests${selectedAdmission?.patient_name ? ` — ${selectedAdmission.patient_name}` : ""}`}
        onClose={closeModal}
      >
        <div className="nurse-form-stack">
          {bloodModalError && (
            <p className="error-message">⚠ {bloodModalError}</p>
          )}

          {loadingBags ? (
            <div className="nurse-note">Loading blood bank availability...</div>
          ) : admissionBloodRequests.length === 0 ? (
            <div className="nurse-note">
              No blood requests for this admission.
            </div>
          ) : (
            admissionBloodRequests.map((req) => {
              const statusMeta = getBloodStatusMeta(req);
              const matchingUnused = bloodBags.filter(
                (b) => !b.is_used && b.blood_type === req.blood_type
              );
              const canFulfill =
                req.status === "PENDING" &&
                req.remaining_quantity > 0 &&
                matchingUnused.length > 0;
              const maxAlloc = Math.min(
                req.remaining_quantity,
                matchingUnused.length
              );

              return (
                <div className="nurse-card" key={req.request_id} style={{ padding: 16 }}>
                  <div className="nurse-card-header" style={{ marginBottom: 8 }}>
                    <div>
                      <h4 className="nurse-card-title">
                        Blood Type: {req.blood_type}
                      </h4>
                      <p className="nurse-card-desc">
                        Requested by Dr. {req.doctor_name || "Doctor"} &bull;{" "}
                        {formatDateTime(req.requested_at)}
                      </p>
                    </div>
                    <span className={`nurse-badge ${statusMeta.badge}`}>
                      {statusMeta.label}
                    </span>
                  </div>

                  <div className="nurse-note" style={{ marginBottom: 10 }}>
                    <strong>Requested:</strong> {req.quantity} &bull;{" "}
                    <strong>Allocated:</strong> {req.allocated_quantity} &bull;{" "}
                    <strong>Remaining:</strong> {req.remaining_quantity} &bull;{" "}
                    <strong>Available in Bank ({req.blood_type}):</strong>{" "}
                    {matchingUnused.length}
                  </div>

                  {req.status === "PENDING" && req.remaining_quantity > 0 && (
                    canFulfill ? (
                      <div className="nurse-toolbar">
                        <div className="nurse-field">
                          <label className="nurse-label">
                            Bags to Provide (1–{maxAlloc})
                          </label>
                          <input
                            className="nurse-input"
                            type="number"
                            min="1"
                            max={maxAlloc}
                            step="1"
                            value={
                              fulfillQtyMap[req.request_id] ??
                              String(maxAlloc)
                            }
                            onChange={(e) => {
                              setBloodModalError("");
                              setFulfillQtyMap((prev) => ({
                                ...prev,
                                [req.request_id]: e.target.value,
                              }));
                            }}
                            disabled={fulfillingId === req.request_id}
                          />
                        </div>
                        <button
                          type="button"
                          className="nurse-btn nurse-btn--success"
                          onClick={() => handleFulfillBloodRequest(req)}
                          disabled={fulfillingId === req.request_id}
                        >
                          {fulfillingId === req.request_id
                            ? "Providing..."
                            : "Provide Blood Bags"}
                        </button>
                      </div>
                    ) : (
                      <div className="nurse-note">
                        No unused {req.blood_type} bags currently available in
                        the blood bank.
                      </div>
                    )
                  )}
                </div>
              );
            })
          )}

          <div className="nurse-actions">
            <button
              type="button"
              className="nurse-btn nurse-btn--secondary"
              onClick={closeModal}
            >
              Close
            </button>
          </div>
        </div>
      </Modal>

      {/* Discharge Confirmation Modal */}
      <Modal
        open={modalMode === "discharge"}
        title="Confirm Patient Discharge"
        onClose={closeModal}
      >
        <div className="nurse-form-stack">
          {dischargeError && (
            <p className="error-message">⚠ {dischargeError}</p>
          )}

          <div className="nurse-note">
            Are you sure you want to discharge{" "}
            <strong>{selectedAdmission?.patient_name || "this patient"}</strong>{" "}
            from Room {selectedAdmission?.room_num}? This will free the ICU bed
            and automatically generate the ICU admission payment.
          </div>

          <div className="nurse-actions">
            <button
              type="button"
              className="nurse-btn nurse-btn--danger"
              onClick={handleDischarge}
              disabled={discharging}
            >
              {discharging ? "Discharging..." : "Confirm Discharge"}
            </button>
            <button
              type="button"
              className="nurse-btn nurse-btn--secondary"
              onClick={closeModal}
              disabled={discharging}
            >
              Cancel
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
