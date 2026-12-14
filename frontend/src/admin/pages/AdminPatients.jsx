import { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import PageHeader from "../../components/PageHeader";
import Modal from "../../components/Modal";

export default function AdminPatients() {
  const { authFetch } = useAuth();
  const [patients, setPatients] = useState([]);
  const [loadingPatients, setLoadingPatients] = useState(true);
  const [patientsError, setPatientsError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [searchInput, setSearchInput] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  const [modalMode, setModalMode] = useState(null);
  const [selectedPatient, setSelectedPatient] = useState(null);

  const [patientDetails, setPatientDetails] = useState(null);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [detailsError, setDetailsError] = useState("");

  const [insurances, setInsurances] = useState([]);
  const [loadingInsurances, setLoadingInsurances] = useState(false);
  const [selectedInsuranceId, setSelectedInsuranceId] = useState("");
  const [insuranceError, setInsuranceError] = useState("");
  const [savingInsurance, setSavingInsurance] = useState(false);

  const [removeError, setRemoveError] = useState("");
  const [removingInsurance, setRemovingInsurance] = useState(false);

  useEffect(() => {
    let active = true;

    (async () => {
      try {
        const response = await authFetch("/api/admin/patients");
        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || "Failed to load patients");
        }

        if (active) {
          setPatients(Array.isArray(result.data) ? result.data : []);
          setPatientsError("");
        }
      } catch (err) {
        if (active) {
          setPatientsError(err.message || "Failed to load patients");
        }
      } finally {
        if (active) {
          setLoadingPatients(false);
        }
      }
    })();

    return () => {
      active = false;
    };
  }, [authFetch]);

  const filteredPatients = patients.filter((patient) => {
    const query = searchTerm.trim().toLowerCase();
    if (!query) return true;
    const fullname = (patient.fullname || "").toLowerCase();
    const username = (patient.username || "").toLowerCase();
    return fullname.includes(query) || username.includes(query);
  });

  const closePatientModal = () => {
    setModalMode(null);
    setSelectedPatient(null);
    setPatientDetails(null);
    setDetailsError("");
    setSelectedInsuranceId("");
    setInsuranceError("");
    setRemoveError("");
  };

  const loadPatientDetails = async (patient) => {
    setLoadingDetails(true);
    setDetailsError("");

    try {
      const response = await authFetch(
        `/api/admin/patients/${patient.user_id}`,
      );
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to load patient details");
      }

      setPatientDetails(result.data || null);
    } catch (err) {
      setDetailsError(err.message || "Failed to load patient details");
    } finally {
      setLoadingDetails(false);
    }
  };

  const openDetailsModal = (patient) => {
    setSelectedPatient(patient);
    setPatientDetails(null);
    setModalMode("details");
    loadPatientDetails(patient);
  };

  const openInsuranceModal = async (patient) => {
    setSelectedPatient(patient);
    setSelectedInsuranceId("");
    setInsuranceError("");
    setModalMode("insurance");
    setLoadingInsurances(true);

    try {
      const [insResponse, detailsResponse] = await Promise.all([
        authFetch("/api/admin/insurance"),
        authFetch(`/api/admin/patients/${patient.user_id}`),
      ]);

      const insResult = await insResponse.json();
      if (!insResponse.ok) {
        throw new Error(
          insResult.message || "Failed to load insurance companies",
        );
      }

      const list = Array.isArray(insResult.data) ? insResult.data : [];
      setInsurances(list);

      if (detailsResponse.ok) {
        const detailsResult = await detailsResponse.json();
        const currentInsId = detailsResult?.data?.insurance?.insurance_id;
        if (currentInsId !== undefined && currentInsId !== null) {
          setSelectedInsuranceId(String(currentInsId));
        }
        setPatientDetails(detailsResult?.data || null);
      }
    } catch (err) {
      setInsurances([]);
      setInsuranceError(err.message || "Failed to load insurance companies");
    } finally {
      setLoadingInsurances(false);
    }
  };

  const handleAssignInsurance = async (event) => {
    event.preventDefault();
    if (!selectedPatient) return;

    setInsuranceError("");
    const parsedId = Number(selectedInsuranceId);

    if (!Number.isInteger(parsedId) || parsedId <= 0) {
      setInsuranceError("Please select an insurance company");
      return;
    }

    try {
      setSavingInsurance(true);
      const response = await authFetch(
        `/api/admin/patients/${selectedPatient.user_id}/insurance`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ insurance_id: parsedId }),
        },
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to update patient insurance");
      }

      setPatientsError("");
      setSuccessMessage(
        result.message || "Patient insurance updated successfully",
      );
      await loadPatientDetails(selectedPatient);
      setModalMode("details");
    } catch (err) {
      setInsuranceError(err.message || "Failed to update patient insurance");
    } finally {
      setSavingInsurance(false);
    }
  };

  const openRemoveInsuranceModal = (patient) => {
    setSelectedPatient(patient);
    setRemoveError("");
    setModalMode("remove-insurance");
  };

  const handleRemoveInsurance = async () => {
    if (!selectedPatient) return;
    setRemoveError("");

    try {
      setRemovingInsurance(true);
      const response = await authFetch(
        `/api/admin/patients/${selectedPatient.user_id}/insurance`,
        {
          method: "DELETE",
        },
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to remove patient insurance");
      }

      setPatientsError("");
      setSuccessMessage(
        result.message || "Patient insurance removed successfully",
      );
      await loadPatientDetails(selectedPatient);
      setModalMode("details");
    } catch (err) {
      setRemoveError(err.message || "Failed to remove patient insurance");
    } finally {
      setRemovingInsurance(false);
    }
  };

  const formatAmount = (value) => {
    if (value === null || value === undefined) return "Unavailable";
    return `${value} EGP`;
  };

  const formatGender = (gender) => {
    if (gender === "M") return "Male";
    if (gender === "F") return "Female";
    return "Not provided";
  };

  return (
    <div className="admin-page">
      <PageHeader title="Patients Management" />

      {patientsError && <p className="error-message">⚠ {patientsError}</p>}

      {successMessage && (
        <div className="success-message">{successMessage}</div>
      )}

      <section className="admin-card">
        <div className="admin-field">
          <label className="admin-label">Search Patient</label>
          <input
            className="admin-input"
            type="text"
            placeholder="Search by full name or username"
            value={searchInput}
            onChange={(e) => {
              setSearchInput(e.target.value);
              setSearchTerm(e.target.value);
            }}
          />
        </div>
      </section>

      <section className="admin-card">
        {loadingPatients ? (
          <div className="admin-note">Loading patients...</div>
        ) : filteredPatients.length === 0 ? (
          <div className="admin-note">
            {searchTerm.trim()
              ? "No patients match your search."
              : "No patients found."}
          </div>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Full Name</th>
                  <th>Username</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredPatients.map((patient) => (
                  <tr key={patient.user_id}>
                    <td>{patient.fullname}</td>
                    <td>{patient.username}</td>
                    <td>
                      <div className="admin-actions">
                        <button
                          type="button"
                          className="admin-btn admin-btn--secondary admin-btn--sm"
                          onClick={() => openDetailsModal(patient)}
                        >
                          Details &amp; Fees
                        </button>
                        <button
                          type="button"
                          className="admin-btn admin-btn--primary admin-btn--sm"
                          onClick={() => openInsuranceModal(patient)}
                        >
                          Assign Insurance
                        </button>
                        <button
                          type="button"
                          className="admin-btn admin-btn--danger admin-btn--sm"
                          onClick={() => openRemoveInsuranceModal(patient)}
                        >
                          Remove Insurance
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
        title={`Patient Details & Billing${selectedPatient ? ` — ${selectedPatient.fullname}` : ""}`}
        onClose={closePatientModal}
      >
        <div className="admin-form-stack">
          {detailsError && <p className="error-message">⚠ {detailsError}</p>}

          {loadingDetails ? (
            <div className="admin-note">Loading patient details...</div>
          ) : patientDetails ? (
            <>
              <div className="admin-grid-3">
                <div className="admin-stat-card">
                  <span className="admin-stat-label">Total Fees</span>
                  <span className="admin-stat-value">
                    {formatAmount(patientDetails.total_fees)}
                  </span>
                </div>
                <div className="admin-stat-card">
                  <span className="admin-stat-label">Total Paid</span>
                  <span className="admin-stat-value">
                    {formatAmount(patientDetails.total_paid ?? 0)}
                  </span>
                </div>
                <div className="admin-stat-card">
                  <span className="admin-stat-label">Remaining Fees</span>
                  <span className="admin-stat-value">
                    {formatAmount(patientDetails.remaining_fees)}
                  </span>
                </div>
              </div>

              <div className="admin-grid-2">
                <div className="admin-field">
                  <span className="admin-label">Full Name</span>
                  <div className="admin-note">
                    {patientDetails.fullname || "Not provided"}
                  </div>
                </div>
                <div className="admin-field">
                  <span className="admin-label">Username</span>
                  <div className="admin-note">
                    {patientDetails.username || "Not provided"}
                  </div>
                </div>
                <div className="admin-field">
                  <span className="admin-label">Phone</span>
                  <div className="admin-note">
                    {patientDetails.phone || "Not provided"}
                  </div>
                </div>
                <div className="admin-field">
                  <span className="admin-label">Email</span>
                  <div className="admin-note">
                    {patientDetails.email || "Not provided"}
                  </div>
                </div>
                <div className="admin-field">
                  <span className="admin-label">Birth Date</span>
                  <div className="admin-note">
                    {patientDetails.bdate || "Not provided"}
                  </div>
                </div>
                <div className="admin-field">
                  <span className="admin-label">Gender</span>
                  <div className="admin-note">
                    {formatGender(patientDetails.gender)}
                  </div>
                </div>
                <div className="admin-field">
                  <span className="admin-label">Blood Type</span>
                  <div className="admin-note">
                    {patientDetails.blood_type || "Not provided"}
                  </div>
                </div>
                <div className="admin-field">
                  <span className="admin-label">Emergency Phone</span>
                  <div className="admin-note">
                    {patientDetails.emergency_phone || "Not provided"}
                  </div>
                </div>
                <div className="admin-field">
                  <span className="admin-label">Joined At</span>
                  <div className="admin-note">
                    {patientDetails.created_at || "Not provided"}
                  </div>
                </div>
                <div className="admin-field">
                  <span className="admin-label">Address</span>
                  <div className="admin-note">
                    {[
                      patientDetails.governorate,
                      patientDetails.city,
                      patientDetails.street,
                    ]
                      .filter(Boolean)
                      .join(", ") || "Not provided"}
                  </div>
                </div>
              </div>

              <div className="admin-card" style={{ padding: "14px 16px" }}>
                <div className="admin-card-header" style={{ marginBottom: 10 }}>
                  <div>
                    <h3 className="admin-card-title">Insurance</h3>
                  </div>
                  {patientDetails.insurance ? (
                    <span className="admin-badge admin-badge--green">
                      {patientDetails.insurance.coverage_percent}% Coverage
                    </span>
                  ) : (
                    <span className="admin-badge admin-badge--slate">
                      No Insurance
                    </span>
                  )}
                </div>

                {patientDetails.insurance ? (
                  <div className="admin-form-stack">
                    <div className="admin-note">
                      <strong>Company:</strong>{" "}
                      {patientDetails.insurance.company_name} (
                      {patientDetails.insurance.coverage_percent}%)
                    </div>
                    <div className="admin-actions">
                      <button
                        type="button"
                        className="admin-btn admin-btn--primary admin-btn--sm"
                        onClick={() => openInsuranceModal(selectedPatient)}
                      >
                        Update Insurance
                      </button>
                      <button
                        type="button"
                        className="admin-btn admin-btn--danger admin-btn--sm"
                        onClick={() =>
                          openRemoveInsuranceModal(selectedPatient)
                        }
                      >
                        Remove Insurance
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="admin-actions">
                    <button
                      type="button"
                      className="admin-btn admin-btn--primary admin-btn--sm"
                      onClick={() => openInsuranceModal(selectedPatient)}
                    >
                      Assign Insurance
                    </button>
                  </div>
                )}
              </div>

              <div className="admin-actions">
                <button
                  type="button"
                  className="admin-btn admin-btn--secondary"
                  onClick={() => loadPatientDetails(selectedPatient)}
                >
                  Refresh Details
                </button>
                <button
                  type="button"
                  className="admin-btn admin-btn--primary"
                  onClick={closePatientModal}
                >
                  Close
                </button>
              </div>
            </>
          ) : null}
        </div>
      </Modal>

      <Modal
        open={modalMode === "insurance"}
        title={`Assign or Update Insurance${selectedPatient ? ` — ${selectedPatient.fullname}` : ""}`}
        onClose={closePatientModal}
      >
        <form className="admin-form-stack" onSubmit={handleAssignInsurance}>
          {insuranceError && (
            <p className="error-message">⚠ {insuranceError}</p>
          )}

          {loadingInsurances ? (
            <div className="admin-note">Loading insurance companies...</div>
          ) : insurances.length > 0 ? (
            <div className="admin-field">
              <label className="admin-label">Insurance Company</label>
              <select
                className="admin-select"
                value={selectedInsuranceId}
                onChange={(e) => {
                  setInsuranceError("");
                  setSelectedInsuranceId(e.target.value);
                }}
                disabled={savingInsurance}
              >
                <option value="">Select insurance company</option>
                {insurances.map((ins) => {
                  const id = ins.insurance_id ?? ins.id;
                  const name =
                    ins.company_name || ins.name || `Insurance #${id}`;
                  const discount =
                    ins.discount_percent ?? ins.coverage_percent ?? ins.percent;
                  return (
                    <option key={id} value={id}>
                      {discount !== undefined ? `${name} (${discount}%)` : name}
                    </option>
                  );
                })}
              </select>
            </div>
          ) : (
            <div className="admin-field">
              <label className="admin-label">Insurance ID</label>
              <input
                className="admin-input"
                type="number"
                min="1"
                step="1"
                placeholder="Enter insurance ID (e.g. 3)"
                value={selectedInsuranceId}
                onChange={(e) => {
                  setInsuranceError("");
                  setSelectedInsuranceId(e.target.value);
                }}
                disabled={savingInsurance}
              />
            </div>
          )}

          <div className="admin-actions">
            <button
              type="submit"
              className="admin-btn admin-btn--primary"
              disabled={savingInsurance || loadingInsurances}
            >
              {savingInsurance ? "Saving..." : "Save Insurance"}
            </button>
            <button
              type="button"
              className="admin-btn admin-btn--secondary"
              onClick={closePatientModal}
              disabled={savingInsurance}
            >
              Cancel
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        open={modalMode === "remove-insurance"}
        title="Remove Patient Insurance"
        onClose={closePatientModal}
      >
        <div className="admin-form-stack">
          {removeError && <p className="error-message">⚠ {removeError}</p>}

          <div className="admin-note">
            Are you sure you want to remove the current insurance for{" "}
            <strong>{selectedPatient?.fullname || "this patient"}</strong>?
          </div>

          <div className="admin-actions">
            <button
              type="button"
              className="admin-btn admin-btn--danger"
              onClick={handleRemoveInsurance}
              disabled={removingInsurance}
            >
              {removingInsurance ? "Removing..." : "Confirm Remove"}
            </button>
            <button
              type="button"
              className="admin-btn admin-btn--secondary"
              onClick={closePatientModal}
              disabled={removingInsurance}
            >
              Cancel
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
