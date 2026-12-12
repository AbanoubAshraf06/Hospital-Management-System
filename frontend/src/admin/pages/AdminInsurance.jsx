import { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import PageHeader from "../../components/PageHeader";
import Modal from "../../components/Modal";

/* 5.10 Insurance Management */
function validateInsuranceInput({
  company_name,
  company_email,
  coverage_percent,
  checkName = true,
  checkEmail = true,
  checkCoverage = true,
}) {
  if (checkName) {
    const trimmedName = String(company_name ?? "").trim();
    if (!trimmedName) return "Company name is required";
    if (trimmedName.length > 100) {
      return "Company name must not exceed 100 characters";
    }
  }

  if (checkEmail) {
    const trimmedEmail = String(company_email ?? "").trim();
    if (trimmedEmail !== "") {
      if (trimmedEmail.length > 100) {
        return "Company email must not exceed 100 characters";
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
        return "Invalid company email";
      }
    }
  }

  if (checkCoverage) {
    const covStr = String(coverage_percent ?? "").trim();
    if (covStr === "") return "Coverage percent is required";
    const numCov = Number(covStr);
    if (Number.isNaN(numCov)) return "Coverage percent must be a number";
    if (numCov < 0) return "Coverage percent cannot be negative";
    if (numCov > 100) return "Coverage percent cannot exceed 100";
    if (!/^\d+(\.\d{1,2})?$/.test(covStr)) {
      return "Coverage percent must have at most 2 decimal places";
    }
  }

  return "";
}

export default function AdminInsurance() {
  const { authFetch } = useAuth();

  const [companies, setCompanies] = useState([]);
  const [loadingCompanies, setLoadingCompanies] = useState(true);
  const [companiesError, setCompaniesError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [createData, setCreateData] = useState({
    company_name: "",
    company_email: "",
    coverage_percent: "",
  });
  const [createError, setCreateError] = useState("");
  const [creating, setCreating] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");

  const [modalMode, setModalMode] = useState(null);
  const [selectedCompany, setSelectedCompany] = useState(null);

  const [editData, setEditData] = useState({
    company_name: "",
    company_email: "",
    coverage_percent: "",
  });
  const [initialEditData, setInitialEditData] = useState(null);
  const [editError, setEditError] = useState("");
  const [confirmingEdit, setConfirmingEdit] = useState(false);
  const [savingEdit, setSavingEdit] = useState(false);

  const [deleteError, setDeleteError] = useState("");
  const [deleting, setDeleting] = useState(false);

  const fetchCompanies = async () => {
    try {
      setLoadingCompanies(true);
      setCompaniesError("");
      const response = await authFetch("/api/admin/insurance");
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to load insurance companies");
      }

      setCompanies(Array.isArray(result.data) ? result.data : []);
    } catch (err) {
      setCompaniesError(err.message || "Failed to load insurance companies");
    } finally {
      setLoadingCompanies(false);
    }
  };

  useEffect(() => {
    let active = true;

    (async () => {
      try {
        const response = await authFetch("/api/admin/insurance");
        const result = await response.json();

        if (!response.ok) {
          throw new Error(
            result.message || "Failed to load insurance companies",
          );
        }

        if (active) {
          setCompanies(Array.isArray(result.data) ? result.data : []);
          setCompaniesError("");
        }
      } catch (err) {
        if (active) {
          setCompaniesError(
            err.message || "Failed to load insurance companies",
          );
        }
      } finally {
        if (active) {
          setLoadingCompanies(false);
        }
      }
    })();

    return () => {
      active = false;
    };
  }, [authFetch]);

  const handleCreateInsurance = async (event) => {
    event.preventDefault();
    if (creating) return;

    setCreateError("");
    setSuccessMessage("");

    const validationError = validateInsuranceInput(createData);
    if (validationError) {
      setCreateError(validationError);
      return;
    }

    const trimmedEmail = createData.company_email.trim();
    const payload = {
      company_name: createData.company_name.trim(),
      company_email: trimmedEmail === "" ? null : trimmedEmail,
      coverage_percent: Number(String(createData.coverage_percent).trim()),
    };

    try {
      setCreating(true);
      const response = await authFetch("/api/admin/insurance", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to create insurance company");
      }

      setCreateData({
        company_name: "",
        company_email: "",
        coverage_percent: "",
      });
      setSuccessMessage(
        result.message || "Insurance company created successfully",
      );
      await fetchCompanies();
    } catch (err) {
      setCreateError(err.message || "Failed to create insurance company");
    } finally {
      setCreating(false);
    }
  };

  const closeInsuranceModal = () => {
    setModalMode(null);
    setSelectedCompany(null);
    setInitialEditData(null);
    setEditError("");
    setConfirmingEdit(false);
    setDeleteError("");
  };

  const openEditModal = (company) => {
    const initial = {
      company_name: company.company_name ?? "",
      company_email: company.company_email ?? "",
      coverage_percent:
        company.coverage_percent !== null &&
        company.coverage_percent !== undefined
          ? String(company.coverage_percent)
          : "",
    };
    setSelectedCompany(company);
    setInitialEditData(initial);
    setEditData(initial);
    setEditError("");
    setConfirmingEdit(false);
    setModalMode("edit");
  };

  const buildInsurancePatchPayload = () => {
    if (!initialEditData) return {};
    const payload = {};

    const trimmedName = editData.company_name.trim();
    if (trimmedName !== initialEditData.company_name) {
      payload.company_name = trimmedName;
    }

    const trimmedEmail = editData.company_email.trim();
    if (trimmedEmail !== initialEditData.company_email) {
      payload.company_email = trimmedEmail === "" ? null : trimmedEmail;
    }

    const covStr = String(editData.coverage_percent ?? "").trim();
    if (
      covStr !== "" &&
      Number(covStr) !== Number(initialEditData.coverage_percent)
    ) {
      payload.coverage_percent = Number(covStr);
    } else if (covStr === "" && initialEditData.coverage_percent !== "") {
      payload.coverage_percent = "";
    }

    return payload;
  };

  const editPayload = buildInsurancePatchPayload();
  const hasEditChanges = Object.keys(editPayload).length > 0;
  const isCoverageChanging =
    initialEditData !== null &&
    String(editData.coverage_percent ?? "").trim() !== "" &&
    Number(String(editData.coverage_percent).trim()) !==
      Number(initialEditData.coverage_percent);

  const handleUpdateInsurance = async (event) => {
    event.preventDefault();
    if (!selectedCompany || !hasEditChanges || savingEdit) return;

    setEditError("");
    setSuccessMessage("");

    const validationError = validateInsuranceInput({
      company_name: editData.company_name,
      company_email: editData.company_email,
      coverage_percent: editData.coverage_percent,
      checkName: "company_name" in editPayload,
      checkEmail: "company_email" in editPayload,
      checkCoverage: "coverage_percent" in editPayload,
    });
    if (validationError) {
      setEditError(validationError);
      return;
    }

    if (isCoverageChanging && !confirmingEdit) {
      setConfirmingEdit(true);
      return;
    }

    try {
      setSavingEdit(true);
      const response = await authFetch(
        `/api/admin/insurance/${selectedCompany.insurance_id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(editPayload),
        },
      );

      const result = await response.json();

      if (!response.ok) {
        if (response.status === 404) {
          await fetchCompanies();
        }
        throw new Error(result.message || "Failed to update insurance company");
      }

      setSuccessMessage(
        result.message || "Insurance company updated successfully",
      );
      closeInsuranceModal();
      await fetchCompanies();
    } catch (err) {
      setEditError(err.message || "Failed to update insurance company");
    } finally {
      setSavingEdit(false);
    }
  };

  const openDeleteModal = (company) => {
    setSelectedCompany(company);
    setDeleteError("");
    setModalMode("delete");
  };

  const handleDeleteInsurance = async () => {
    if (!selectedCompany || deleting) return;
    setDeleteError("");
    setSuccessMessage("");

    try {
      setDeleting(true);
      const response = await authFetch(
        `/api/admin/insurance/${selectedCompany.insurance_id}`,
        {
          method: "DELETE",
        },
      );

      const result = await response.json();

      if (!response.ok) {
        if (response.status === 404) {
          await fetchCompanies();
        }
        throw new Error(result.message || "Failed to delete insurance company");
      }

      setSuccessMessage(
        result.message || "Insurance company deleted successfully",
      );
      closeInsuranceModal();
      await fetchCompanies();
    } catch (err) {
      setDeleteError(err.message || "Failed to delete insurance company");
    } finally {
      setDeleting(false);
    }
  };

  const filteredCompanies = companies.filter((company) => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return true;
    const nameMatch = (company.company_name || "")
      .toLowerCase()
      .includes(query);
    const emailMatch = (company.company_email || "")
      .toLowerCase()
      .includes(query);
    return nameMatch || emailMatch;
  });

  return (
    <div className="admin-page">
      <PageHeader title="Insurance Management" />

      {successMessage && (
        <div className="success-message">{successMessage}</div>
      )}

      <section className="admin-card">
        <div className="admin-card-header">
          <h2 className="admin-card-title">Add Insurance Company</h2>
        </div>

        {createError && <p className="error-message">⚠ {createError}</p>}

        <form className="admin-form-grid" onSubmit={handleCreateInsurance}>
          <div className="admin-field">
            <label className="admin-label">Company Name</label>
            <input
              className="admin-input"
              type="text"
              maxLength={100}
              value={createData.company_name}
              onChange={(e) => {
                setCreateError("");
                setCreateData((prev) => ({
                  ...prev,
                  company_name: e.target.value,
                }));
              }}
              disabled={creating}
            />
          </div>

          <div className="admin-field">
            <label className="admin-label">Company Email</label>
            <input
              className="admin-input"
              type="email"
              maxLength={100}
              value={createData.company_email}
              onChange={(e) => {
                setCreateError("");
                setCreateData((prev) => ({
                  ...prev,
                  company_email: e.target.value,
                }));
              }}
              disabled={creating}
            />
          </div>

          <div className="admin-field">
            <label className="admin-label">Coverage Percentage (%)</label>
            <input
              className="admin-input"
              type="number"
              min={0}
              max={100}
              step={0.01}
              value={createData.coverage_percent}
              onChange={(e) => {
                setCreateError("");
                setCreateData((prev) => ({
                  ...prev,
                  coverage_percent: e.target.value,
                }));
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
              {creating ? "Adding..." : "Add Insurance"}
            </button>
          </div>
        </form>
      </section>

      <section className="admin-card">
        {companiesError && (
          <div style={{ marginBottom: 12 }}>
            <p className="error-message">⚠ {companiesError}</p>
            <button
              type="button"
              className="admin-btn admin-btn--secondary admin-btn--sm"
              onClick={fetchCompanies}
            >
              Retry
            </button>
          </div>
        )}

        <div className="admin-toolbar" style={{ marginBottom: 16 }}>
          <div className="admin-field">
            <label className="admin-label">Search Insurance</label>
            <input
              className="admin-input"
              type="text"
              placeholder="Search by company name or email"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        {loadingCompanies ? (
          <div className="admin-note">Loading insurance companies...</div>
        ) : filteredCompanies.length === 0 ? (
          <div className="admin-note">
            {searchQuery.trim()
              ? "No insurance companies match your search."
              : "No insurance companies found."}
          </div>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Company Name</th>
                  <th>Email</th>
                  <th>Coverage</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredCompanies.map((company) => (
                  <tr key={company.insurance_id}>
                    <td>{company.company_name}</td>
                    <td>{company.company_email || "—"}</td>
                    <td>{company.coverage_percent}%</td>
                    <td>
                      <div className="admin-actions">
                        <button
                          type="button"
                          className="admin-btn admin-btn--primary admin-btn--sm"
                          onClick={() => openEditModal(company)}
                        >
                          Update Info
                        </button>
                        <button
                          type="button"
                          className="admin-btn admin-btn--danger admin-btn--sm"
                          onClick={() => openDeleteModal(company)}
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
        title="Update Insurance Company"
        onClose={closeInsuranceModal}
      >
        <form className="admin-form-stack" onSubmit={handleUpdateInsurance}>
          {editError && <p className="error-message">⚠ {editError}</p>}

          <div className="admin-field">
            <label className="admin-label">Company Name</label>
            <input
              className="admin-input"
              type="text"
              maxLength={100}
              value={editData.company_name}
              onChange={(e) => {
                setEditError("");
                setConfirmingEdit(false);
                setEditData((prev) => ({
                  ...prev,
                  company_name: e.target.value,
                }));
              }}
              disabled={savingEdit}
            />
          </div>

          <div className="admin-field">
            <label className="admin-label">Company Email</label>
            <input
              className="admin-input"
              type="email"
              maxLength={100}
              value={editData.company_email}
              onChange={(e) => {
                setEditError("");
                setConfirmingEdit(false);
                setEditData((prev) => ({
                  ...prev,
                  company_email: e.target.value,
                }));
              }}
              disabled={savingEdit}
            />
          </div>

          <div className="admin-field">
            <label className="admin-label">Coverage Percentage (%)</label>
            <input
              className="admin-input"
              type="number"
              min={0}
              max={100}
              step={0.01}
              value={editData.coverage_percent}
              onChange={(e) => {
                setEditError("");
                setConfirmingEdit(false);
                setEditData((prev) => ({
                  ...prev,
                  coverage_percent: e.target.value,
                }));
              }}
              disabled={savingEdit}
            />
          </div>

          {confirmingEdit && (
            <div className="admin-note">
              This change will affect the insurance coverage information of all
              patients assigned to this company. Previously recorded payments
              will not change.
            </div>
          )}

          <div className="admin-actions">
            <button
              type="submit"
              className="admin-btn admin-btn--primary"
              disabled={savingEdit || !hasEditChanges}
            >
              {savingEdit
                ? "Saving..."
                : confirmingEdit
                  ? "Confirm Update"
                  : "Save"}
            </button>
            <button
              type="button"
              className="admin-btn admin-btn--secondary"
              onClick={closeInsuranceModal}
              disabled={savingEdit}
            >
              Cancel
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        open={modalMode === "delete"}
        title="Delete Insurance Company?"
        onClose={closeInsuranceModal}
      >
        <div className="admin-form-stack">
          {deleteError && <p className="error-message">⚠ {deleteError}</p>}

          <div className="admin-receipt">
            <div className="admin-receipt-row">
              <span>Company</span>
              <strong>{selectedCompany?.company_name}</strong>
            </div>
            <div className="admin-receipt-row">
              <span>Email</span>
              <strong>{selectedCompany?.company_email || "—"}</strong>
            </div>
            <div className="admin-receipt-row">
              <span>Coverage</span>
              <strong>{selectedCompany?.coverage_percent}%</strong>
            </div>
          </div>

          <div className="admin-note">
            This action will permanently delete this company and remove its
            insurance assignments from all associated patients. Patient
            accounts, medical records, and previous payments will not be
            deleted. This action cannot be undone.
          </div>

          <div className="admin-actions">
            <button
              type="button"
              className="admin-btn admin-btn--danger"
              onClick={handleDeleteInsurance}
              disabled={deleting}
            >
              {deleting ? "Deleting..." : "Delete"}
            </button>
            <button
              type="button"
              className="admin-btn admin-btn--secondary"
              onClick={closeInsuranceModal}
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
