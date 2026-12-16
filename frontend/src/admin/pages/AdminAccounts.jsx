import { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import PageHeader from "../../components/PageHeader";
import Modal from "../../components/Modal";
import AdminFormField from "../components/AdminFormField";
import { getDate, trimFormData } from "../utils/validators";

const getInitialCreateAccountForm = () => ({
  role: "doctor",
  username: "",
  password: "",
  confirm_password: "",
  fname: "",
  lname: "",
  email: "",
  phone: "",
  bdate: getDate(),
  gender: "M",
  governorate: "",
  city: "",
  street: "",
  qualification: "",
  salary: "",
});

function getCreateAccountFields(role) {
  const baseFields = [
    {
      name: "role",
      label: "Role",
      type: "select",
      required: true,
      options: [
        { value: "doctor", label: "Doctor" },
        { value: "nurse", label: "Nurse" },
        { value: "admin", label: "Admin" },
      ],
    },
    {
      name: "username",
      label: "Username",
      type: "text",
      required: true,
      maxLength: 30,
    },
    {
      name: "fname",
      label: "First Name",
      type: "text",
      required: true,
      maxLength: 30,
    },
    {
      name: "lname",
      label: "Last Name",
      type: "text",
      required: true,
      maxLength: 30,
    },
    {
      name: "email",
      label: "Email",
      type: "email",
      required: false,
      maxLength: 50,
    },
    {
      name: "phone",
      label: "Phone",
      type: "tel",
      required: true,
      maxLength: 11,
      pattern: "01[0125][0-9]{8}",
      title: "Enter a valid Egyptian phone number",
      inputMode: "numeric",
    },
    {
      name: "bdate",
      label: "Birth Date",
      type: "date",
      required: true,
      max: getDate(),
    },
    {
      name: "gender",
      label: "Gender",
      type: "select",
      required: true,
      options: [
        { value: "M", label: "Male" },
        { value: "F", label: "Female" },
      ],
    },
    {
      name: "password",
      label: "Password",
      type: "password",
      required: true,
      pattern: ".{8,}",
      title: "Password must be at least 8 characters",
    },
    {
      name: "confirm_password",
      label: "Confirm Password",
      type: "password",
      required: true,
    },
  ];

  const addressFields = [
    {
      name: "governorate",
      label: "Governorate",
      type: "text",
      required: false,
      maxLength: 50,
    },
    {
      name: "city",
      label: "City",
      type: "text",
      required: false,
      maxLength: 50,
    },
    {
      name: "street",
      label: "Street",
      type: "text",
      required: false,
      maxLength: 50,
    },
  ];

  const salaryField = {
    name: "salary",
    label: "Salary",
    type: "number",
    required: true,
    min: 0,
    max: 99999999.99,
    step: "0.01",
  };

  if (role === "doctor") {
    return [
      ...baseFields,
      {
        name: "qualification",
        label: "Qualification",
        type: "text",
        required: true,
        maxLength: 50,
      },
      salaryField,
      ...addressFields,
    ];
  }

  if (role === "nurse") {
    return [...baseFields, salaryField, ...addressFields];
  }

  return baseFields;
}

/* 5.2 Accounts Management */
export default function AdminAccounts() {
  const { authFetch, user: currentUser } = useAuth();
  const [accounts, setAccounts] = useState([]);
  const [loadingAccounts, setLoadingAccounts] = useState(true);
  const [accountsError, setAccountsError] = useState("");
  const [accountSearch, setAccountSearch] = useState("");

  const [modalMode, setModalMode] = useState(null);
  const [selectedAccount, setSelectedAccount] = useState(null);

  const [resetData, setResetData] = useState({
    new_password: "",
    confirm_password: "",
  });
  const [resetError, setResetError] = useState("");
  const [confirmingReset, setConfirmingReset] = useState(false);
  const [resetting, setResetting] = useState(false);

  const [deleteError, setDeleteError] = useState("");
  const [deleting, setDeleting] = useState(false);

  const [formData, setFormData] = useState(getInitialCreateAccountForm);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const fields = getCreateAccountFields(formData.role);
  const currentAdminId = currentUser?.user_id ?? currentUser?.id;

  const fetchAccounts = async () => {
    try {
      setLoadingAccounts(true);
      setAccountsError("");
      const response = await authFetch("/api/admin/accounts");
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to load accounts");
      }

      setAccounts(Array.isArray(result.data) ? result.data : []);
    } catch (err) {
      setAccountsError(err.message || "Failed to load accounts");
    } finally {
      setLoadingAccounts(false);
    }
  };

  useEffect(() => {
    let active = true;

    (async () => {
      try {
        const response = await authFetch("/api/admin/accounts");
        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || "Failed to load accounts");
        }

        if (active) {
          setAccounts(Array.isArray(result.data) ? result.data : []);
          setAccountsError("");
        }
      } catch (err) {
        if (active) {
          setAccountsError(err.message || "Failed to load accounts");
        }
      } finally {
        if (active) {
          setLoadingAccounts(false);
        }
      }
    })();

    return () => {
      active = false;
    };
  }, [authFetch]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    if (name === "role") {
      setError("");
      setSuccessMessage("");
    }
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleBlur = (event) => {
    const { name, type, value, tagName } = event.target;
    if (type === "password" || tagName === "SELECT") return;
    const trimmedValue = value.trim();
    if (trimmedValue !== value) {
      setFormData((prev) => ({
        ...prev,
        [name]: trimmedValue,
      }));
    }
  };

  const handleCreateAccount = async (event) => {
    event.preventDefault();

    const trimmedData = trimFormData(formData, fields);
    setFormData(trimmedData);
    setError("");
    setSuccessMessage("");

    for (const field of fields) {
      if (!field.required) continue;
      const val = trimmedData[field.name];
      if (
        field.type === "password"
          ? !val || !val.trim()
          : val === undefined || val === null || val === ""
      ) {
        setError(`${field.label} is required`);
        return;
      }
    }

    if (trimmedData.password.length < 8) {
      setError("Password must be at least 8 characters");
      return;
    }

    if (new TextEncoder().encode(trimmedData.password).length > 72) {
      setError("Password must not exceed 72 bytes");
      return;
    }

    if (trimmedData.password !== trimmedData.confirm_password) {
      setError("Password and confirm password do not match");
      return;
    }

    if (trimmedData.bdate > getDate()) {
      setError("Birth date cannot be in the future");
      return;
    }

    const payload = {
      username: trimmedData.username,
      password: trimmedData.password,
      fname: trimmedData.fname,
      lname: trimmedData.lname,
      email: trimmedData.email || null,
      phone: trimmedData.phone,
      bdate: trimmedData.bdate,
      gender: trimmedData.gender,
      role: trimmedData.role,
    };

    if (trimmedData.role === "doctor" || trimmedData.role === "nurse") {
      const salaryNum = Number(trimmedData.salary);
      if (
        !Number.isFinite(salaryNum) ||
        salaryNum < 0 ||
        salaryNum > 99999999.99
      ) {
        setError("Salary must be a valid number between 0 and 99999999.99");
        return;
      }
      if (Number(salaryNum.toFixed(2)) !== salaryNum) {
        setError("Salary must have at most 2 decimal places");
        return;
      }

      payload.governorate = trimmedData.governorate || null;
      payload.city = trimmedData.city || null;
      payload.street = trimmedData.street || null;
      payload.salary = salaryNum;
    }

    if (trimmedData.role === "doctor") {
      payload.qualification = trimmedData.qualification;
    }

    try {
      setCreating(true);

      const response = await authFetch("/api/admin/accounts", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (!response.ok) {
        switch (response.status) {
          case 400:
            throw new Error(result.message || "Invalid account data");
          case 401:
            throw new Error(result.message || "Unauthorized");
          case 403:
            throw new Error(result.message || "Access denied");
          case 409:
            throw new Error(
              result.message || "Username or email already exists",
            );
          case 429:
            throw new Error("Too many requests. Please try again later.");
          case 500:
            throw new Error("Server error. Please try again later.");
          default:
            throw new Error(result.message || "Failed to create account");
        }
      }

      setFormData({
        ...getInitialCreateAccountForm(),
        role: trimmedData.role,
      });
      setSuccessMessage(
        result.message
          ? `${result.message} (@${result.data?.username || payload.username})`
          : "Account created successfully",
      );
      await fetchAccounts();
    } catch (err) {
      setError(err.message || "Failed to create account");
    } finally {
      setCreating(false);
    }
  };

  const closeAccountModal = () => {
    setModalMode(null);
    setSelectedAccount(null);
    setResetData({ new_password: "", confirm_password: "" });
    setResetError("");
    setConfirmingReset(false);
    setDeleteError("");
  };

  const openResetModal = (account) => {
    setSelectedAccount(account);
    setResetData({ new_password: "", confirm_password: "" });
    setResetError("");
    setConfirmingReset(false);
    setModalMode("password");
  };

  const openDeleteModal = (account) => {
    setSelectedAccount(account);
    setDeleteError("");
    setModalMode("delete");
  };

  const handleResetSubmit = async (event) => {
    event.preventDefault();
    setResetError("");

    const newPassword = resetData.new_password;
    const confirmPassword = resetData.confirm_password;

    if (!newPassword || !newPassword.trim()) {
      setResetError("New password is required");
      return;
    }

    if (newPassword.length < 8) {
      setResetError("Password must be at least 8 characters");
      return;
    }

    if (new TextEncoder().encode(newPassword).length > 72) {
      setResetError("Password must not exceed 72 bytes");
      return;
    }

    if (newPassword !== confirmPassword) {
      setResetError("Password and confirm password do not match");
      return;
    }

    if (!confirmingReset) {
      setConfirmingReset(true);
      return;
    }

    try {
      setResetting(true);
      const response = await authFetch(
        `/api/admin/accounts/${selectedAccount.user_id}/password`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ new_password: newPassword }),
        },
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to reset password");
      }

      setError("");
      setSuccessMessage(result.message || "Password reset successfully");
      closeAccountModal();
    } catch (err) {
      setConfirmingReset(false);
      setResetError(err.message || "Failed to reset password");
    } finally {
      setResetting(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (!selectedAccount) return;
    setDeleteError("");

    try {
      setDeleting(true);
      const response = await authFetch(
        `/api/admin/accounts/${selectedAccount.user_id}`,
        {
          method: "DELETE",
        },
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to delete account");
      }

      setAccounts((prev) =>
        prev.filter((item) => item.user_id !== selectedAccount.user_id),
      );
      setError("");
      setSuccessMessage(result.message || "Account deleted successfully");
      closeAccountModal();
    } catch (err) {
      setDeleteError(err.message || "Failed to delete account");
    } finally {
      setDeleting(false);
    }
  };

  const getRoleBadgeClass = (role) => {
    switch (role) {
      case "doctor":
        return "admin-badge admin-badge--blue";
      case "nurse":
        return "admin-badge admin-badge--green";
      case "patient":
        return "admin-badge admin-badge--amber";
      default:
        return "admin-badge admin-badge--slate";
    }
  };

  const filteredAccounts = accounts.filter((account) => {
    const query = accountSearch.trim().toLowerCase();
    if (!query) return true;
    const fullName =
      `${account.fname || ""} ${account.lname || ""}`.toLowerCase();
    const username = (account.username || "").toLowerCase();
    const role = (account.role || "").toLowerCase();
    return (
      fullName.includes(query) ||
      username.includes(query) ||
      role.includes(query)
    );
  });

  return (
    <div className="admin-page">
      <PageHeader title="Accounts Management" />

      {error && <p className="error-message">⚠ {error}</p>}

      {successMessage && (
        <div className="success-message">{successMessage}</div>
      )}

      <section className="admin-card">
        <div className="admin-card-header">
          <div>
            <h2 className="admin-card-title">Create New Account</h2>
          </div>
        </div>
        <form className="admin-form-grid" onSubmit={handleCreateAccount}>
          {fields.map((field) => (
            <AdminFormField
              key={field.name}
              field={field}
              idPrefix="create"
              value={formData[field.name]}
              onChange={handleChange}
              onBlur={handleBlur}
            />
          ))}
          <div className="admin-actions">
            <button
              type="submit"
              className="admin-btn admin-btn--primary"
              disabled={creating}
            >
              {creating ? "Please wait..." : "Create Account"}
            </button>
          </div>
        </form>
      </section>

      <section className="admin-card">
        <div className="admin-card-header">
          <div>
            <h2 className="admin-card-title">Manage Existing Accounts</h2>
          </div>
        </div>

        <div className="admin-field" style={{ marginBottom: 16 }}>
          <label className="admin-label">Search Accounts</label>
          <input
            className="admin-input"
            type="text"
            placeholder="Search by name, username, or role"
            value={accountSearch}
            onChange={(e) => setAccountSearch(e.target.value)}
          />
        </div>

        {accountsError && <p className="error-message">⚠ {accountsError}</p>}

        {loadingAccounts ? (
          <div className="admin-note">Loading accounts...</div>
        ) : filteredAccounts.length === 0 ? (
          <div className="admin-note">
            {accountSearch.trim()
              ? "No accounts match your search."
              : "No accounts found."}
          </div>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Username</th>
                  <th>Role</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredAccounts.map((account) => {
                  const isCurrentAdmin =
                    currentAdminId !== undefined &&
                    currentAdminId !== null &&
                    account.user_id === currentAdminId;

                  return (
                    <tr key={account.user_id}>
                      <td>{`${account.fname} ${account.lname}`}</td>
                      <td>{account.username}</td>
                      <td>
                        <span className={getRoleBadgeClass(account.role)}>
                          {account.role.charAt(0).toUpperCase() +
                            account.role.slice(1)}
                        </span>
                      </td>
                      <td>
                        {isCurrentAdmin ? (
                          <span className="admin-badge admin-badge--slate">
                            Current Account
                          </span>
                        ) : (
                          <div className="admin-actions">
                            <button
                              type="button"
                              className="admin-btn admin-btn--primary admin-btn--sm"
                              onClick={() => openResetModal(account)}
                            >
                              Reset Password
                            </button>
                            <button
                              type="button"
                              className="admin-btn admin-btn--danger admin-btn--sm"
                              onClick={() => openDeleteModal(account)}
                            >
                              Delete
                            </button>
                          </div>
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
        open={modalMode === "password"}
        title={`Reset Password${selectedAccount ? ` — @${selectedAccount.username}` : ""}`}
        onClose={closeAccountModal}
      >
        <form className="admin-form-stack" onSubmit={handleResetSubmit}>
          {resetError && <p className="error-message">⚠ {resetError}</p>}

          <div className="admin-field">
            <label className="admin-label">New Password</label>
            <input
              className="admin-input"
              type="password"
              value={resetData.new_password}
              onChange={(e) => {
                setConfirmingReset(false);
                setResetError("");
                setResetData((prev) => ({
                  ...prev,
                  new_password: e.target.value,
                }));
              }}
              disabled={resetting}
            />
          </div>
          <div className="admin-field">
            <label className="admin-label">Confirm Password</label>
            <input
              className="admin-input"
              type="password"
              value={resetData.confirm_password}
              onChange={(e) => {
                setConfirmingReset(false);
                setResetError("");
                setResetData((prev) => ({
                  ...prev,
                  confirm_password: e.target.value,
                }));
              }}
              disabled={resetting}
            />
          </div>

          {confirmingReset && (
            <div className="admin-note">
              Are you sure you want to reset the password for{" "}
              <strong>@{selectedAccount?.username}</strong>? Click{" "}
              <strong>Confirm Reset</strong> to proceed.
            </div>
          )}

          <div className="admin-actions">
            <button
              type="submit"
              className="admin-btn admin-btn--primary"
              disabled={resetting}
            >
              {resetting
                ? "Resetting..."
                : confirmingReset
                  ? "Confirm Reset"
                  : "Reset Password"}
            </button>
            <button
              type="button"
              className="admin-btn admin-btn--secondary"
              onClick={closeAccountModal}
              disabled={resetting}
            >
              Cancel
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        open={modalMode === "delete"}
        title="Confirm Account Deletion"
        onClose={closeAccountModal}
      >
        <div className="admin-form-stack">
          {deleteError && <p className="error-message">⚠ {deleteError}</p>}

          <div className="admin-note">
            Are you sure you want to permanently delete{" "}
            <strong>
              {selectedAccount
                ? `${selectedAccount.fname} ${selectedAccount.lname} (@${selectedAccount.username})`
                : "this account"}
            </strong>
            ? This action is permanent and may remove related records.
          </div>

          <div className="admin-actions">
            <button
              type="button"
              className="admin-btn admin-btn--danger"
              onClick={handleDeleteAccount}
              disabled={deleting}
            >
              {deleting ? "Deleting..." : "Confirm Delete"}
            </button>
            <button
              type="button"
              className="admin-btn admin-btn--secondary"
              onClick={closeAccountModal}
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
