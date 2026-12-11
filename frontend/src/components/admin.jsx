import { useState, useEffect, useRef } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Navbar from "./Navbar";
import "./admin.css";
import "../App.css";

const icons = {
  profile: (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  ),
  stats: (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <line x1="18" y1="20" x2="18" y2="10" />
      <line x1="12" y1="20" x2="12" y2="4" />
      <line x1="6" y1="20" x2="6" y2="14" />
    </svg>
  ),
  accounts: (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="8.5" cy="7" r="4" />
      <line x1="20" y1="8" x2="20" y2="14" />
      <line x1="23" y1="11" x2="17" y2="11" />
    </svg>
  ),
  patients: (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  ),
  doctors: (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M4.8 2.3A.3.3 0 1 0 5 2H4a2 2 0 0 0-2 2v5a6 6 0 0 0 6 6v0a6 6 0 0 0 6-6V4a2 2 0 0 0-2-2h-1a.2.2 0 1 0 .3.3" />
      <path d="M8 15v1a6 6 0 0 0 6 6v0a6 6 0 0 0 6-6v-4" />
      <circle cx="20" cy="10" r="2" />
    </svg>
  ),
  nurses: (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 2v4M10 4h4" />
      <rect x="4" y="6" width="16" height="14" rx="2" />
      <path d="M9 14h6" />
    </svg>
  ),
  departments: (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M3 21h18" />
      <path d="M5 21V7l7-4 7 4v14" />
      <path d="M9 21v-6h6v6" />
    </svg>
  ),
  clinics: (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <path d="M12 8v8M8 12h8" />
    </svg>
  ),
  sessions: (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  ),
  medicines: (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z" />
      <path d="m8.5 8.5 7 7" />
    </svg>
  ),
  insurance: (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    </svg>
  ),
  packages: (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
      <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
      <line x1="12" y1="22.08" x2="12" y2="12" />
    </svg>
  ),
  icu: (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M2 4v16" />
      <path d="M2 8h18a2 2 0 0 1 2 2v10" />
      <path d="M2 17h20" />
      <path d="M6 8v9" />
    </svg>
  ),
  admissions: (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="16" y1="13" x2="8" y2="13" />
      <line x1="16" y1="17" x2="8" y2="17" />
    </svg>
  ),
  payments: (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="1" y="4" width="22" height="16" rx="2" />
      <line x1="1" y1="10" x2="23" y2="10" />
    </svg>
  ),
  discounts: (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <line x1="19" y1="5" x2="5" y2="19" />
      <circle cx="6.5" cy="6.5" r="2.5" />
      <circle cx="17.5" cy="17.5" r="2.5" />
    </svg>
  ),
};

const ADMIN_NAV_SECTIONS = [
  {
    title: "Account & Overview",
    items: [
      { label: "Profile", to: "/admin/profile", icon: icons.profile },
      { label: "Statistics", to: "/admin/statistics", icon: icons.stats },
    ],
  },
  {
    title: "Users & Staff",
    items: [
      { label: "Accounts", to: "/admin/accounts", icon: icons.accounts },
      { label: "Patients", to: "/admin/patients", icon: icons.patients },
      { label: "Doctors", to: "/admin/doctors", icon: icons.doctors },
      { label: "Nurses", to: "/admin/nurses", icon: icons.nurses },
    ],
  },
  {
    title: "Hospital & Schedule",
    items: [
      {
        label: "Departments",
        to: "/admin/departments",
        icon: icons.departments,
      },
      { label: "Clinics", to: "/admin/clinics", icon: icons.clinics },
      { label: "Sessions", to: "/admin/sessions", icon: icons.sessions },
    ],
  },
  {
    title: "Pharmacy & Coverage",
    items: [
      { label: "Medicines", to: "/admin/medicines", icon: icons.medicines },
      { label: "Insurance", to: "/admin/insurance", icon: icons.insurance },
      {
        label: "Health Packages",
        to: "/admin/health-packages",
        icon: icons.packages,
      },
    ],
  },
  {
    title: "ICU & Finance",
    items: [
      { label: "ICU Rooms", to: "/admin/icu-rooms", icon: icons.icu },
      {
        label: "ICU Admissions",
        to: "/admin/icu-admissions",
        icon: icons.admissions,
      },
      { label: "Payments", to: "/admin/payments", icon: icons.payments },
      { label: "Discounts", to: "/admin/discounts", icon: icons.discounts },
    ],
  },
];

function PageHeader({ title, subtitle, action }) {
  return (
    <header className="admin-page-header">
      <div>
        <h1 className="admin-page-title">{title}</h1>
        {subtitle && <p className="admin-page-subtitle">{subtitle}</p>}
      </div>
      {action && <div className="admin-actions">{action}</div>}
    </header>
  );
}

function Modal({ open, title, onClose, children }) {
  if (!open) return null;
  return (
    <div className="admin-modal-backdrop" onClick={onClose}>
      <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
        <div className="admin-modal-header">
          <h3 className="admin-card-title">{title}</h3>
          <button
            type="button"
            className="admin-modal-close"
            onClick={onClose}
            aria-label="Close"
          >
            &times;
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

const INITIAL_PROFILE_FORM = {
  fname: "",
  lname: "",
  email: "",
  phone: "",
  bdate: "",
  username: "",
};

const INITIAL_PASSWORD_FORM = {
  current_password: "",
  new_password: "",
  confirm_password: "",
};

function getDate() {
  const date = new Date();
  return date.toLocaleDateString("en-CA");
}

function trimFormData(data, fields = null) {
  const trimmed = { ...data };
  if (fields) {
    for (const field of fields) {
      if (field.type !== "password" && typeof trimmed[field.name] === "string") {
        trimmed[field.name] = trimmed[field.name].trim();
      }
    }
    return trimmed;
  }
  for (const key of Object.keys(trimmed)) {
    if (typeof trimmed[key] === "string") {
      trimmed[key] = trimmed[key].trim();
    }
  }
  return trimmed;
}

function AdminFormField({ field, idPrefix, value, onChange, onBlur }) {
  const fieldId = `${idPrefix}-${field.name}`;
  return (
    <div className={`admin-field${field.fullWidth ? " admin-field--full" : ""}`}>
      <label className="admin-label" htmlFor={fieldId}>
        {field.label}
      </label>

      {field.type === "select" ? (
        <select
          id={fieldId}
          name={field.name}
          className="admin-select"
          value={value}
          onChange={onChange}
          required={field.required}
        >
          {field.options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      ) : (
        <input
          id={fieldId}
          name={field.name}
          type={field.type}
          className="admin-input"
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          required={field.required}
          maxLength={field.maxLength}
          max={field.max}
          min={field.min}
          step={field.step}
          pattern={field.pattern}
          title={field.title}
          inputMode={field.inputMode}
        />
      )}
    </div>
  );
}

function getProfileInfoItems(profile) {
  return [
    {
      label: "Username",
      value: profile?.username ? `@${profile.username}` : "—",
    },
    { label: "Phone", value: profile?.phone || "—" },
    { label: "Birth Date", value: profile?.bdate || "—" },
    { label: "Email", value: profile?.email || "-" },
  ];
}

function getProfileFields() {
  return [
    {
      name: "fname",
      label: "First Name",
      type: "text",
      required: false,
      maxLength: 30,
    },
    {
      name: "lname",
      label: "Last Name",
      type: "text",
      required: false,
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
      required: false,
      maxLength: 11,
      pattern: "01[0125][0-9]{8}",
      title: "Enter a valid Egyptian phone number",
      inputMode: "numeric",
    },
    {
      name: "bdate",
      label: "Birth Date",
      type: "date",
      required: false,
      max: getDate(),
    },
    {
      name: "username",
      label: "Username",
      type: "text",
      required: false,
      maxLength: 30,
    },
  ];
}

const PASSWORD_FIELDS = [
  {
    name: "current_password",
    label: "Current Password",
    type: "password",
    required: true,
  },
  {
    name: "new_password",
    label: "New Password",
    type: "password",
    required: true,
    pattern: ".{8,}",
    title: "Password must be at least 8 characters",
  },
  {
    name: "confirm_password",
    label: "Confirm New Password",
    type: "password",
    required: true,
  },
];

/* 5.1 Profile */
export function AdminProfile() {
  const { authFetch, isCheckingAuth } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [updatingPassword, setUpdatingPassword] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [formData, setFormData] = useState(INITIAL_PROFILE_FORM);
  const [passwordData, setPasswordData] = useState(INITIAL_PASSWORD_FORM);

  const profileFields = getProfileFields();
  const profileInfoItems = getProfileInfoItems(profile);

  useEffect(() => {
    if (isCheckingAuth) return;

    let isMounted = true;

    const fetchAdminProfile = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await authFetch("/api/admin/profile", {
          method: "GET",
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || "Failed to load profile");
        }

        if (!isMounted) return;

        const data = result.data;
        setProfile(data);
      } catch (err) {
        if (isMounted) {
          setError(err.message || "Something went wrong while fetching profile");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchAdminProfile();

    return () => {
      isMounted = false;
    };
  }, [authFetch, isCheckingAuth]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handlePasswordChange = (event) => {
    const { name, value } = event.target;
    setPasswordData((prev) => ({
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

  const handleUpdateProfile = async (event) => {
    event.preventDefault();

    const trimmedData = trimFormData(formData, profileFields);
    setFormData(trimmedData);
    setError("");
    setSuccessMessage("");

    const payload = {};
    for (const [key, value] of Object.entries(trimmedData)) {
      if (value !== "" && value !== (profile?.[key] ?? "")) {
        payload[key] = value;
      }
    }

    if (Object.keys(payload).length === 0) {
      setError("At least one field is required");
      return;
    }

    if (payload.bdate && payload.bdate > getDate()) {
      setError("Birth date cannot be in the future");
      return;
    }

    try {
      setUpdating(true);

      const response = await authFetch("/api/admin/profile", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (!response.ok) {
        switch (response.status) {
          case 400:
            throw new Error(result.message || "Invalid profile data");
          case 409:
            throw new Error(result.message || "Username or email already exists");
          case 429:
            throw new Error("Too many requests. Please try again later.");
          case 500:
            throw new Error("Server error. Please try again later.");
          default:
            throw new Error(result.message || "Failed to update profile");
        }
      }

      setProfile(result.data);
      setFormData(INITIAL_PROFILE_FORM);
      setSuccessMessage(result.message || "Profile updated successfully");
    } catch (err) {
      setError(err.message);
    } finally {
      setUpdating(false);
    }
  };

  const handleUpdatePassword = async (event) => {
    event.preventDefault();

    setError("");
    setSuccessMessage("");

    for (const field of PASSWORD_FIELDS) {
      if (!passwordData[field.name]?.trim()) {
        setError("All password fields are required");
        return;
      }
    }

    if (passwordData.new_password.length < 8) {
      setError("Password must be at least 8 characters");
      return;
    }

    if (new TextEncoder().encode(passwordData.new_password).length > 72) {
      setError("Password must not exceed 72 bytes");
      return;
    }

    if (passwordData.new_password === passwordData.current_password) {
      setError("New password must be different");
      return;
    }

    if (passwordData.new_password !== passwordData.confirm_password) {
      setError("New password and confirm password do not match");
      return;
    }

    try {
      setUpdatingPassword(true);

      const response = await authFetch("/api/admin/profile/password", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          current_password: passwordData.current_password,
          new_password: passwordData.new_password,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        switch (response.status) {
          case 400:
            throw new Error(result.message || "Invalid password data");
          case 403:
            throw new Error(result.message || "Access denied");
          case 404:
            throw new Error(result.message || "User not found");
          case 409:
            throw new Error(result.message || "Account changed, please try again");
          case 429:
            throw new Error("Too many requests. Please try again later.");
          case 500:
            throw new Error("Server error. Please try again later.");
          default:
            throw new Error(result.message || "Failed to update password");
        }
      }

      setPasswordData(INITIAL_PASSWORD_FORM);
      setSuccessMessage(result.message || "Password changed successfully");
    } catch (err) {
      setError(err.message);
    } finally {
      setUpdatingPassword(false);
    }
  };

  const initials = profile
    ? `${profile.fname?.trim()?.[0] || ""}${profile.lname?.trim()?.[0] || ""}`.toUpperCase() || "AD"
    : "AD";

  const fullName = profile
    ? `${profile.fname || ""} ${profile.lname || ""}`.trim()
    : "Beshoy Mores";

  return (
    <div className="admin-page">
      <PageHeader title="My Profile" />

      {error && <p className="error-message">⚠ {error}</p>}

      {successMessage && (
        <div className="success-message">
          {successMessage}
        </div>
      )}

      <section className="admin-card">
        {loading || isCheckingAuth ? (
          <p className="admin-page-subtitle">Loading profile...</p>
        ) : (
          <div className="admin-profile-hero">
            <div className="admin-profile-avatar">{initials}</div>

            <div className="admin-profile-meta">
              <h3>{fullName}</h3>

              <div className="admin-profile-submeta">
                {profileInfoItems.map((item) => (
                  <div className="admin-profile-info-item" key={item.label}>
                    <span className="admin-label">{item.label}</span>
                    <span className="admin-profile-info-value">{item.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </section>

      <div className="admin-grid-2">
        <section className="admin-card">
          <div className="admin-card-header">
            <div>
              <h2 className="admin-card-title">Update your profile details</h2>
            </div>
          </div>
          <form className="admin-form-grid" onSubmit={handleUpdateProfile}>
            {profileFields.map((field) => (
              <AdminFormField
                key={field.name}
                field={field}
                idPrefix="profile"
                value={formData[field.name]}
                onChange={handleChange}
                onBlur={handleBlur}
              />
            ))}
            <div className="admin-actions">
              <button
                type="submit"
                className="admin-btn admin-btn--primary"
                disabled={updating}
              >
                {updating ? "Please wait..." : "Save Changes"}
              </button>
            </div>
          </form>
        </section>

        <section className="admin-card">
          <div className="admin-card-header">
            <div>
              <h2 className="admin-card-title">Change Password</h2>
            </div>
          </div>
          <form className="admin-form-stack" onSubmit={handleUpdatePassword}>
            {PASSWORD_FIELDS.map((field) => (
              <AdminFormField
                key={field.name}
                field={field}
                idPrefix="password"
                value={passwordData[field.name]}
                onChange={handlePasswordChange}
              />
            ))}
            <div className="admin-actions">
              <button
                type="submit"
                className="admin-btn admin-btn--primary"
                disabled={updatingPassword}
              >
                {updatingPassword ? "Please wait..." : "Update Password"}
              </button>
            </div>
          </form>
        </section>
      </div>
    </div>
  );
}

const INITIAL_CREATE_ACCOUNT_FORM = {
  role: "doctor",
  username: "",
  password: "",
  confirm_password: "",
  fname: "",
  lname: "",
  email: "",
  phone: "",
  bdate: "",
  gender: "M",
  governorate: "",
  city: "",
  street: "",
  qualification: "",
  salary: "",
};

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
export function AdminAccounts() {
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

  const [formData, setFormData] = useState(INITIAL_CREATE_ACCOUNT_FORM);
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
            throw new Error(result.message || "Username or email already exists");
          case 429:
            throw new Error("Too many requests. Please try again later.");
          case 500:
            throw new Error("Server error. Please try again later.");
          default:
            throw new Error(result.message || "Failed to create account");
        }
      }

      setFormData({
        ...INITIAL_CREATE_ACCOUNT_FORM,
        role: trimmedData.role,
      });
      setSuccessMessage(
        result.message
          ? `${result.message} (@${result.data?.username || payload.username})`
          : "Account created successfully"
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
        }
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
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to delete account");
      }

      setAccounts((prev) =>
        prev.filter((item) => item.user_id !== selectedAccount.user_id)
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
    const fullName = `${account.fname || ""} ${account.lname || ""}`.toLowerCase();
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

/* 5.3 Patients Management */
export function AdminPatients() {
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
      const response = await authFetch(`/api/admin/patients/${patient.user_id}`);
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
          insResult.message || "Failed to load insurance companies"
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
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to update patient insurance");
      }

      setPatientsError("");
      setSuccessMessage(
        result.message || "Patient insurance updated successfully"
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
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to remove patient insurance");
      }

      setPatientsError("");
      setSuccessMessage(
        result.message || "Patient insurance removed successfully"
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
                <div
                  className="admin-card-header"
                  style={{ marginBottom: 10 }}
                >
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
                        onClick={() => openRemoveInsuranceModal(selectedPatient)}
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
          {insuranceError && <p className="error-message">⚠ {insuranceError}</p>}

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
                  const name = ins.company_name || ins.name || `Insurance #${id}`;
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

/* 5.4 Doctors Management */
export function AdminDoctors() {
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

  const [departments, setDepartments] = useState([]);
  const [loadingEdit, setLoadingEdit] = useState(false);
  const [editError, setEditError] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);
  const [initialEditData, setInitialEditData] = useState(null);
  const [editData, setEditData] = useState({
    department_id: "",
    qualification: "",
    hire_date: "",
    salary: "",
    incentives: "",
    deductions: "",
  });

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
      const [detailsRes, deptsRes] = await Promise.all([
        authFetch(`/api/admin/doctors/${doctor.user_id}`),
        authFetch("/api/admin/departments"),
      ]);

      const detailsResult = await detailsRes.json();
      if (!detailsRes.ok) {
        throw new Error(detailsResult.message || "Failed to load doctor info");
      }

      const deptsResult = await deptsRes.json();
      if (!deptsRes.ok) {
        throw new Error(deptsResult.message || "Failed to load departments");
      }

      const d = detailsResult.data || {};
      setDoctorDetails(d);
      setDepartments(Array.isArray(deptsResult.data) ? deptsResult.data : []);

      const formValues = {
        department_id:
          d.department?.department_id !== undefined &&
          d.department?.department_id !== null
            ? String(d.department.department_id)
            : "",
        qualification: d.qualification || "",
        hire_date: d.hire_date || "",
        salary: d.salary !== undefined && d.salary !== null ? String(d.salary) : "",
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

    if (editData.department_id !== initialEditData.department_id) {
      payload.department_id =
        editData.department_id === "" ? null : Number(editData.department_id);
    }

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
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Failed to update doctor information"
        );
      }

      setDoctorsError("");
      setSuccessMessage(
        result.message || "Doctor professional information updated successfully"
      );
      await Promise.all([fetchDoctors(), loadDoctorDetails(selectedDoctor)]);
      setModalMode("details");
    } catch (err) {
      setEditError(err.message || "Failed to update doctor information");
    } finally {
      setSavingEdit(false);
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
              <div className="admin-field">
                <label className="admin-label">Department</label>
                <select
                  className="admin-select"
                  value={editData.department_id}
                  onChange={(e) => {
                    setEditError("");
                    setEditData((prev) => ({
                      ...prev,
                      department_id: e.target.value,
                    }));
                  }}
                  disabled={savingEdit}
                >
                  <option value="">Not Assigned</option>
                  {departments.map((dept) => (
                    <option key={dept.department_id} value={dept.department_id}>
                      {dept.name}
                    </option>
                  ))}
                </select>
              </div>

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
    </div>
  );
}

/* 5.5 Nurses Management */
export function AdminNurses() {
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
        salary: n.salary !== undefined && n.salary !== null ? String(n.salary) : "",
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
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to update nurse information");
      }

      setNursesError("");
      setSuccessMessage(
        result.message || "Nurse professional information updated successfully"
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
      <PageHeader
        title="Nurses Management"
      />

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

/* 5.6 Departments Management */  
export function AdminDepartments() {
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
        `/api/admin/departments/${dept.department_id}/doctors`
      );
      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Failed to load department doctors"
        );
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
        `/api/admin/departments/${dept.department_id}/doctors`
      );
      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Failed to load department doctors"
        );
      }

      setDeptDoctors(Array.isArray(result.data) ? result.data : []);
    } catch (err) {
      setEditDoctorsError(
        err.message || "Failed to load department doctors"
      );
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
        }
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
        }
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
      <PageHeader
        title="Departments Management"
      />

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
            <strong>{selectedDepartment?.name || "this department"}</strong>? This
            action cannot be undone.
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

/* 5.7 Clinics Management */
export function AdminClinics() {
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
        throw new Error(
          result.message || "Failed to load available doctors"
        );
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
            Array.isArray(clinicsResult.data) ? clinicsResult.data : []
          );
          setClinicsError("");
        }

        const doctorsResult = await doctorsRes.json();
        if (!doctorsRes.ok) {
          if (active) {
            setAvailableDoctors([]);
            setDoctorsError(
              doctorsResult.message || "Failed to load available doctors"
            );
          }
        } else if (active) {
          setAvailableDoctors(
            Array.isArray(doctorsResult.data) ? doctorsResult.data : []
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
        }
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
        }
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
      <PageHeader
        title="Clinics Management"
      />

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

/* 5.8 Sessions Management */
function formatSessionDateTime(value) {
  if (!value) return "—";
  const match = String(value).match(/^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})/);
  if (match) {
    return `${match[1]} ${match[2]}`;
  }
  return String(value);
}

function toDateTimeLocalInput(value) {
  if (!value) return "";
  const match = String(value).match(/^(\d{4}-\d{2}-\d{2}T\d{2}:\d{2})/);
  return match ? match[1] : "";
}

function formatDiscountType(type) {
  if (type === "FIRST_PAYMENT") return "First Payment";
  if (type === "LOYALTY") return "Loyalty";
  return null;
}

function formatMoney(value) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) {
    return null;
  }
  return Number(value).toFixed(2);
}

function renderRewardDiscountBadge(percent, discountType) {
  if (percent === null || percent === undefined) {
    return "—";
  }
  if (percent === 0) {
    return <span className="admin-badge admin-badge--slate">0%</span>;
  }
  const typeLabel = formatDiscountType(discountType);
  return (
    <div className="admin-discount-cell">
      <span className="admin-badge admin-badge--purple">{percent}%</span>
      {typeLabel && <span className="admin-discount-type">{typeLabel}</span>}
    </div>
  );
}

function renderInsuranceBadge(percent) {
  if (percent === null || percent === undefined) {
    return "—";
  }
  if (percent === 0) {
    return <span className="admin-badge admin-badge--slate">0%</span>;
  }
  return <span className="admin-badge admin-badge--blue">{percent}%</span>;
}

export function AdminSessions() {
  const { authFetch } = useAuth();
  const [sessions, setSessions] = useState([]);
  const [loadingSessions, setLoadingSessions] = useState(true);
  const [sessionsError, setSessionsError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [departments, setDepartments] = useState([]);
  const [deptDoctors, setDeptDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(false);
  const [doctorFetchError, setDoctorFetchError] = useState("");
  const [verifyingClinic, setVerifyingClinic] = useState(false);
  const [clinicVerified, setClinicVerified] = useState(false);
  const [clinicError, setClinicError] = useState("");
  const [createData, setCreateData] = useState({
    department_id: "",
    doctor_id: "",
    start_time: "",
    end_time: "",
  });
  const [createError, setCreateError] = useState("");
  const [creating, setCreating] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [dateFilter, setDateFilter] = useState("");

  const [modalMode, setModalMode] = useState(null);
  const [selectedSession, setSelectedSession] = useState(null);

  const [editData, setEditData] = useState({ start_time: "", end_time: "" });
  const [initialEditData, setInitialEditData] = useState(null);
  const [editError, setEditError] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);

  const [deleteError, setDeleteError] = useState("");
  const [deleting, setDeleting] = useState(false);

  const [loadingPayPreview, setLoadingPayPreview] = useState(false);
  const [payError, setPayError] = useState("");
  const [paying, setPaying] = useState(false);
  const [paymentReceipt, setPaymentReceipt] = useState(null);
  const [expectedPayAmount, setExpectedPayAmount] = useState(null);

  const doctorRequestSeqRef = useRef(0);
  const clinicRequestSeqRef = useRef(0);

  const selectDepartmentAndDoctors = async (
    deptId,
    isActive = () => true
  ) => {
    const seq = ++doctorRequestSeqRef.current;
    clinicRequestSeqRef.current++;

    setCreateError("");
    setDoctorFetchError("");
    setClinicError("");
    setClinicVerified(false);
    setVerifyingClinic(false);
    setDeptDoctors([]);
    setCreateData((prev) => ({
      ...prev,
      department_id: deptId ? String(deptId) : "",
      doctor_id: "",
    }));

    if (!deptId) {
      setLoadingDoctors(false);
      return;
    }

    setLoadingDoctors(true);
    try {
      const response = await authFetch(
        `/api/admin/departments/${deptId}/doctors`
      );
      const result = await response.json();

      if (!isActive() || seq !== doctorRequestSeqRef.current) return;

      if (!response.ok) {
        throw new Error(result.message || "Failed to load department doctors");
      }

      const docs = Array.isArray(result.data) ? result.data : [];
      setDeptDoctors(docs);
      setLoadingDoctors(false);

      if (docs.length > 0) {
        await verifyDoctorClinic(docs[0].user_id, isActive);
      }
    } catch (err) {
      if (!isActive() || seq !== doctorRequestSeqRef.current) return;
      setDoctorFetchError(err.message || "Failed to load department doctors");
      setLoadingDoctors(false);
    }
  };

  const verifyDoctorClinic = async (doctorId, isActive = () => true) => {
    const seq = ++clinicRequestSeqRef.current;

    setCreateError("");
    setClinicError("");
    setClinicVerified(false);
    setCreateData((prev) => ({
      ...prev,
      doctor_id: doctorId ? String(doctorId) : "",
    }));

    if (!doctorId) {
      setVerifyingClinic(false);
      return;
    }

    setVerifyingClinic(true);
    try {
      const response = await authFetch(`/api/admin/doctors/${doctorId}`);
      const result = await response.json();

      if (!isActive() || seq !== clinicRequestSeqRef.current) return;

      if (!response.ok) {
        throw new Error(result.message || "Failed to verify doctor clinic");
      }

      if (!result.data?.clinic) {
        setClinicError("Doctor must be assigned to a clinic");
        setClinicVerified(false);
      } else {
        setClinicError("");
        setClinicVerified(true);
      }
    } catch (err) {
      if (!isActive() || seq !== clinicRequestSeqRef.current) return;
      setClinicError(err.message || "Failed to verify doctor clinic");
      setClinicVerified(false);
    } finally {
      if (isActive() && seq === clinicRequestSeqRef.current) {
        setVerifyingClinic(false);
      }
    }
  };

  const fetchSessions = async () => {
    try {
      setLoadingSessions(true);
      setSessionsError("");
      const response = await authFetch("/api/admin/sessions");
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to load sessions");
      }

      const list = Array.isArray(result.data) ? result.data : [];
      setSessions(list);
      return list;
    } catch (err) {
      setSessionsError(err.message || "Failed to load sessions");
      return null;
    } finally {
      setLoadingSessions(false);
    }
  };

  useEffect(() => {
    let active = true;

    (async () => {
      try {
        const [sessionsRes, deptsRes] = await Promise.all([
          authFetch("/api/admin/sessions"),
          authFetch("/api/admin/departments"),
        ]);

        const sessionsResult = await sessionsRes.json();
        if (!sessionsRes.ok) {
          throw new Error(sessionsResult.message || "Failed to load sessions");
        }

        if (active) {
          const list = Array.isArray(sessionsResult.data)
            ? sessionsResult.data
            : [];
          setSessions(list);
          setSessionsError("");
        }

        if (deptsRes.ok) {
          const deptsResult = await deptsRes.json();
          const deptsList = Array.isArray(deptsResult.data)
            ? deptsResult.data
            : [];
          if (active) {
            setDepartments(deptsList);
            if (deptsList.length > 0) {
              selectDepartmentAndDoctors(
                deptsList[0].department_id,
                () => active
              );
            }
          }
        }
      } catch (err) {
        if (active) {
          setSessionsError(err.message || "Failed to load sessions");
        }
      } finally {
        if (active) {
          setLoadingSessions(false);
        }
      }
    })();

    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authFetch]);

  const selectedDepartment = departments.find(
    (d) => String(d.department_id) === String(createData.department_id)
  );

  const handleDepartmentChange = (deptId) => {
    selectDepartmentAndDoctors(deptId);
  };

  const handleDoctorChange = (doctorId) => {
    verifyDoctorClinic(doctorId);
  };

  const handleCreateSession = async (event) => {
    event.preventDefault();
    setCreateError("");
    setSuccessMessage("");

    if (!createData.department_id) {
      setCreateError("Please select a department");
      return;
    }
    if (!createData.doctor_id) {
      setCreateError("Please select a doctor");
      return;
    }
    if (!clinicVerified) {
      setCreateError(clinicError || "Doctor must be assigned to a clinic");
      return;
    }
    if (!createData.start_time || !createData.end_time) {
      setCreateError("Start time and end time are required");
      return;
    }

    const startDate = new Date(createData.start_time);
    const endDate = new Date(createData.end_time);
    if (startDate <= new Date()) {
      setCreateError("Start time must be in the future");
      return;
    }
    if (endDate <= startDate) {
      setCreateError("End time must be after start time");
      return;
    }

    try {
      setCreating(true);
      const response = await authFetch("/api/admin/sessions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          doctor_id: Number(createData.doctor_id),
          start_time: createData.start_time,
          end_time: createData.end_time,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to create session");
      }

      setCreateData((prev) => ({
        ...prev,
        start_time: "",
        end_time: "",
      }));
      setSuccessMessage(result.message || "Session created successfully");
      await fetchSessions();
    } catch (err) {
      setCreateError(err.message || "Failed to create session");
    } finally {
      setCreating(false);
    }
  };

  const closeSessionModal = () => {
    setModalMode(null);
    setSelectedSession(null);
    setEditError("");
    setInitialEditData(null);
    setDeleteError("");
    setPayError("");
    setPaymentReceipt(null);
    setExpectedPayAmount(null);
  };

  const openEditModal = (session) => {
    const initial = {
      start_time: toDateTimeLocalInput(session.start_time),
      end_time: toDateTimeLocalInput(session.end_time),
    };
    setSelectedSession(session);
    setInitialEditData(initial);
    setEditData(initial);
    setEditError("");
    setModalMode("edit");
  };

  const buildSessionPatchPayload = () => {
    if (!initialEditData) return {};
    const payload = {};
    if (editData.start_time !== initialEditData.start_time) {
      payload.start_time = editData.start_time;
    }
    if (editData.end_time !== initialEditData.end_time) {
      payload.end_time = editData.end_time;
    }
    return payload;
  };

  const hasEditChanges = Object.keys(buildSessionPatchPayload()).length > 0;

  const handleUpdateSession = async (event) => {
    event.preventDefault();
    if (!selectedSession || !hasEditChanges) return;

    setEditError("");
    const payload = buildSessionPatchPayload();

    if (!editData.start_time || !editData.end_time) {
      setEditError("Start time and end time are required");
      return;
    }

    const startDate = new Date(editData.start_time);
    const endDate = new Date(editData.end_time);
    if (startDate <= new Date()) {
      setEditError("Start time must be in the future");
      return;
    }
    if (endDate <= startDate) {
      setEditError("End time must be after start time");
      return;
    }

    try {
      setSavingEdit(true);
      const url = `/api/admin/sessions/${selectedSession.doctor_id}/${encodeURIComponent(selectedSession.start_time)}`;
      const response = await authFetch(url, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (!response.ok) {
        if (response.status === 409 || response.status === 404) {
          await fetchSessions();
        }
        throw new Error(result.message || "Failed to update session");
      }

      setSessionsError("");
      setSuccessMessage(result.message || "Session updated successfully");
      closeSessionModal();
      await fetchSessions();
    } catch (err) {
      setEditError(err.message || "Failed to update session");
    } finally {
      setSavingEdit(false);
    }
  };

  const openDeleteModal = (session) => {
    setSelectedSession(session);
    setDeleteError("");
    setModalMode("delete");
  };

  const handleDeleteSession = async () => {
    if (!selectedSession) return;
    setDeleteError("");

    try {
      setDeleting(true);
      const url = `/api/admin/sessions/${selectedSession.doctor_id}/${encodeURIComponent(selectedSession.start_time)}`;
      const response = await authFetch(url, {
        method: "DELETE",
      });

      const result = await response.json();

      if (!response.ok) {
        if (response.status === 409 || response.status === 404) {
          await fetchSessions();
        }
        throw new Error(result.message || "Failed to delete session");
      }

      setSessionsError("");
      setSuccessMessage(result.message || "Session deleted successfully");
      closeSessionModal();
      await fetchSessions();
    } catch (err) {
      setDeleteError(err.message || "Failed to delete session");
    } finally {
      setDeleting(false);
    }
  };

  const openPayModal = async (session) => {
    setSelectedSession(session);
    setPayError("");
    setPaymentReceipt(null);
    setExpectedPayAmount(session.final_price);
    setModalMode("pay");
    setLoadingPayPreview(true);

    try {
      const response = await authFetch("/api/admin/sessions");
      const result = await response.json();
      if (response.ok && Array.isArray(result.data)) {
        setSessions(result.data);
        const fresh = result.data.find(
          (item) =>
            item.doctor_id === session.doctor_id &&
            item.start_time === session.start_time
        );
        if (fresh) {
          setSelectedSession(fresh);
          setExpectedPayAmount(fresh.final_price);
        } else {
          setPayError(
            "This session is no longer unpaid or has already been processed."
          );
        }
      }
    } catch {
      // Keep the current session snapshot if preview refresh fails
    } finally {
      setLoadingPayPreview(false);
    }
  };

  const handleRecordPayment = async () => {
    if (!selectedSession) return;
    setPayError("");

    try {
      setPaying(true);
      const url = `/api/admin/sessions/${selectedSession.doctor_id}/${encodeURIComponent(selectedSession.start_time)}/pay`;
      const response = await authFetch(url, {
        method: "PATCH",
      });

      const result = await response.json();

      if (!response.ok) {
        if (response.status === 409 || response.status === 404) {
          await fetchSessions();
        }
        throw new Error(result.message || "Failed to record session payment");
      }

      setPaymentReceipt({
        message: result.message || "Session payment recorded successfully",
        data: result.data,
        amountChanged:
          expectedPayAmount !== null &&
          result.data?.paid_amount !== undefined &&
          result.data.paid_amount !== expectedPayAmount,
      });
      setModalMode("pay-success");
      setSuccessMessage(
        result.message || "Session payment recorded successfully"
      );
      await fetchSessions();
    } catch (err) {
      setPayError(err.message || "Failed to record session payment");
    } finally {
      setPaying(false);
    }
  };

  const filteredSessions = sessions.filter((session) => {
    const query = searchQuery.trim().toLowerCase();
    if (query) {
      const docName = (session.doctor_name || "").toLowerCase();
      const patName = (session.patient_name || "").toLowerCase();
      const deptName = (session.department_name || "").toLowerCase();
      if (
        !docName.includes(query) &&
        !patName.includes(query) &&
        !deptName.includes(query)
      ) {
        return false;
      }
    }

    if (statusFilter === "unbooked" && session.is_booked !== false) {
      return false;
    }
    if (
      statusFilter === "available" &&
      !(session.is_booked === false && session.is_future === true)
    ) {
      return false;
    }
    if (
      statusFilter === "unavailable" &&
      !(session.is_booked === false && session.is_future === false)
    ) {
      return false;
    }
    if (
      statusFilter === "unpaid" &&
      !(session.is_booked === true && session.is_paid === false)
    ) {
      return false;
    }

    if (dateFilter) {
      const sessionDate = String(session.start_time || "").slice(0, 10);
      if (sessionDate !== dateFilter) return false;
    }

    return true;
  });

  const renderSessionStatus = (session) => {
    if (session.is_booked === true) {
      return <span className="admin-badge admin-badge--amber">Unpaid</span>;
    }
    if (session.is_future === true) {
      return <span className="admin-badge admin-badge--green">Available</span>;
    }
    return <span className="admin-badge admin-badge--slate">Unavailable</span>;
  };

  return (
    <div className="admin-page">
      <PageHeader
        title="Sessions Management"
      />

      {sessionsError && <p className="error-message">⚠ {sessionsError}</p>}

      {successMessage && (
        <div className="success-message">{successMessage}</div>
      )}

      <section className="admin-card">
        <div className="admin-card-header">
          <h2 className="admin-card-title">Create Session</h2>
        </div>

        {createError && <p className="error-message">⚠ {createError}</p>}
        {doctorFetchError && (
          <p className="error-message">⚠ {doctorFetchError}</p>
        )}
        {clinicError && <p className="error-message">⚠ {clinicError}</p>}

        <form className="admin-form-grid" onSubmit={handleCreateSession}>
          <div className="admin-field">
            <label className="admin-label">Department</label>
            <select
              className="admin-select"
              value={createData.department_id}
              onChange={(e) => handleDepartmentChange(e.target.value)}
              disabled={creating || departments.length === 0}
            >
              {departments.length === 0 ? (
                <option value="">No departments available</option>
              ) : (
                departments.map((dept) => (
                  <option key={dept.department_id} value={dept.department_id}>
                    {dept.name}
                  </option>
                ))
              )}
            </select>
          </div>

          <div className="admin-field">
            <label className="admin-label">Doctor</label>
            <select
              className="admin-select"
              value={createData.doctor_id}
              onChange={(e) => handleDoctorChange(e.target.value)}
              disabled={
                creating ||
                !createData.department_id ||
                loadingDoctors ||
                deptDoctors.length === 0
              }
            >
              {loadingDoctors ? (
                <option value="">Loading doctors...</option>
              ) : deptDoctors.length === 0 ? (
                <option value="">No doctors in this department</option>
              ) : (
                deptDoctors.map((doc) => (
                  <option key={doc.user_id} value={doc.user_id}>
                    {doc.fullname}
                  </option>
                ))
              )}
            </select>
          </div>

          <div className="admin-field">
            <label className="admin-label">Start Time</label>
            <input
              className="admin-input"
              type="datetime-local"
              value={createData.start_time}
              onChange={(e) => {
                setCreateError("");
                setCreateData((prev) => ({
                  ...prev,
                  start_time: e.target.value,
                }));
              }}
              disabled={creating}
            />
          </div>

          <div className="admin-field">
            <label className="admin-label">End Time</label>
            <input
              className="admin-input"
              type="datetime-local"
              value={createData.end_time}
              onChange={(e) => {
                setCreateError("");
                setCreateData((prev) => ({
                  ...prev,
                  end_time: e.target.value,
                }));
              }}
              disabled={creating}
            />
          </div>

          <div className="admin-field admin-field--full">
            <label className="admin-label">Session Price</label>
            <input
              className="admin-input"
              type="text"
              value={
                selectedDepartment ? `${selectedDepartment.price} EGP` : "—"
              }
              readOnly
            />
          </div>

          <div className="admin-actions">
            <button
              type="submit"
              className="admin-btn admin-btn--primary"
              disabled={creating || verifyingClinic || !clinicVerified}
            >
              {creating
                ? "Creating..."
                : verifyingClinic
                  ? "Verifying clinic..."
                  : "Create Session"}
            </button>
          </div>
        </form>
      </section>

      <section className="admin-card">
        <div className="admin-toolbar">
          <div className="admin-field">
            <label className="admin-label">Search Doctor, Patient, or Department</label>
            <input
              className="admin-input"
              type="text"
              placeholder="Search by doctor, patient, or department"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="admin-field">
            <label className="admin-label">Status</label>
            <select
              className="admin-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="">All</option>
              <option value="unbooked">Unbooked</option>
              <option value="available">Available</option>
              <option value="unavailable">Unavailable</option>
              <option value="unpaid">Unpaid</option>
            </select>
          </div>
          <div className="admin-field">
            <label className="admin-label">Date</label>
            <input
              className="admin-input"
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
            />
          </div>
        </div>
      </section>

      <section className="admin-card">
        {loadingSessions ? (
          <div className="admin-note">Loading sessions...</div>
        ) : filteredSessions.length === 0 ? (
          <div className="admin-note">
            {searchQuery.trim() || statusFilter || dateFilter
              ? "No sessions match your filters."
              : "No sessions found."}
          </div>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Doctor</th>
                  <th>Department</th>
                  <th>Patient</th>
                  <th>Start Time</th>
                  <th>End Time</th>
                  <th>Price</th>
                  <th>Discount</th>
                  <th>Insurance</th>
                  <th>Amount Due</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredSessions.map((session) => {
                  const canEdit =
                    session.is_booked === false && session.is_future === true;
                  const canDelete = session.is_booked === false;
                  const showPayButton =
                    session.is_booked === true && session.is_paid === false;
                  const canPay =
                    showPayButton &&
                    session.patient_id !== null &&
                    session.final_price !== null;

                  const priceStr = formatMoney(session.price);
                  const finalPriceStr = formatMoney(session.final_price);
                  const discountAmountStr = formatMoney(session.discount_amount);

                  return (
                    <tr key={`${session.doctor_id}-${session.start_time}`}>
                      <td>{session.doctor_name}</td>
                      <td>{session.department_name || "Not assigned"}</td>
                      <td>{session.patient_name || "—"}</td>
                      <td>{formatSessionDateTime(session.start_time)}</td>
                      <td>{formatSessionDateTime(session.end_time)}</td>
                      <td>
                        {priceStr !== null ? `${priceStr} EGP` : "Unavailable"}
                      </td>
                      <td>
                        {renderRewardDiscountBadge(
                          session.reward_discount_percent,
                          session.discount_type
                        )}
                      </td>
                      <td>{renderInsuranceBadge(session.insurance_percent)}</td>
                      <td>
                        {finalPriceStr !== null ? (
                          <div className="admin-discount-cell">
                            <span className="admin-price-final">
                              {finalPriceStr} EGP
                            </span>
                            {session.discount_percent !== null &&
                              session.discount_percent > 0 &&
                              discountAmountStr !== null && (
                                <span className="admin-discount-type">
                                  {session.discount_percent}% (-
                                  {discountAmountStr} EGP)
                                </span>
                              )}
                          </div>
                        ) : (
                          "—"
                        )}
                      </td>
                      <td>{renderSessionStatus(session)}</td>
                      <td>
                        {canDelete ? (
                          <div className="admin-actions">
                            {canEdit && (
                              <button
                                type="button"
                                className="admin-btn admin-btn--primary admin-btn--sm"
                                onClick={() => openEditModal(session)}
                              >
                                Edit
                              </button>
                            )}
                            <button
                              type="button"
                              className="admin-btn admin-btn--danger admin-btn--sm"
                              onClick={() => openDeleteModal(session)}
                            >
                              Delete
                            </button>
                          </div>
                        ) : showPayButton ? (
                          <button
                            type="button"
                            className="admin-btn admin-btn--success admin-btn--sm"
                            disabled={!canPay}
                            title={
                              canPay
                                ? "Record session payment"
                                : "Cannot determine session price or discount"
                            }
                            onClick={() => openPayModal(session)}
                          >
                            Mark as Paid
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
        )}
      </section>

      <Modal
        open={modalMode === "edit"}
        title="Edit Session"
        onClose={closeSessionModal}
      >
        <form className="admin-form-stack" onSubmit={handleUpdateSession}>
          {editError && <p className="error-message">⚠ {editError}</p>}

          <div className="admin-field">
            <label className="admin-label">Doctor</label>
            <input
              className="admin-input"
              type="text"
              value={selectedSession?.doctor_name || ""}
              readOnly
            />
          </div>

          <div className="admin-field">
            <label className="admin-label">Start Time</label>
            <input
              className="admin-input"
              type="datetime-local"
              value={editData.start_time}
              onChange={(e) => {
                setEditError("");
                setEditData((prev) => ({
                  ...prev,
                  start_time: e.target.value,
                }));
              }}
              disabled={savingEdit}
            />
          </div>

          <div className="admin-field">
            <label className="admin-label">End Time</label>
            <input
              className="admin-input"
              type="datetime-local"
              value={editData.end_time}
              onChange={(e) => {
                setEditError("");
                setEditData((prev) => ({
                  ...prev,
                  end_time: e.target.value,
                }));
              }}
              disabled={savingEdit}
            />
          </div>

          <div className="admin-field">
            <label className="admin-label">Price</label>
            <input
              className="admin-input"
              type="text"
              value={
                selectedSession?.price !== null &&
                selectedSession?.price !== undefined
                  ? `${selectedSession.price} EGP`
                  : "Unavailable"
              }
              readOnly
            />
          </div>

          <div className="admin-actions">
            <button
              type="submit"
              className="admin-btn admin-btn--primary"
              disabled={savingEdit || !hasEditChanges}
            >
              {savingEdit ? "Saving..." : "Save"}
            </button>
            <button
              type="button"
              className="admin-btn admin-btn--secondary"
              onClick={closeSessionModal}
              disabled={savingEdit}
            >
              Cancel
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        open={modalMode === "delete"}
        title="Delete Session"
        onClose={closeSessionModal}
      >
        <div className="admin-form-stack">
          {deleteError && <p className="error-message">⚠ {deleteError}</p>}

          <div className="admin-receipt">
            <div className="admin-receipt-row">
              <span>Doctor</span>
              <strong>{selectedSession?.doctor_name}</strong>
            </div>
            <div className="admin-receipt-row">
              <span>Start Time</span>
              <strong>
                {formatSessionDateTime(selectedSession?.start_time)}
              </strong>
            </div>
            <div className="admin-receipt-row">
              <span>End Time</span>
              <strong>
                {formatSessionDateTime(selectedSession?.end_time)}
              </strong>
            </div>
          </div>

          <div className="admin-note">
            Are you sure you want to delete this session? This action cannot be
            undone.
          </div>

          <div className="admin-actions">
            <button
              type="button"
              className="admin-btn admin-btn--danger"
              onClick={handleDeleteSession}
              disabled={deleting}
            >
              {deleting ? "Deleting..." : "Delete"}
            </button>
            <button
              type="button"
              className="admin-btn admin-btn--secondary"
              onClick={closeSessionModal}
              disabled={deleting}
            >
              Cancel
            </button>
          </div>
        </div>
      </Modal>

      <Modal
        open={modalMode === "pay"}
        title="Record Session Payment"
        onClose={closeSessionModal}
      >
        <div className="admin-form-stack">
          {payError && <p className="error-message">⚠ {payError}</p>}

          {loadingPayPreview ? (
            <div className="admin-note">Refreshing payment details...</div>
          ) : (
            <div className="admin-receipt">
              <div className="admin-receipt-row">
                <span>Doctor</span>
                <strong>{selectedSession?.doctor_name}</strong>
              </div>
              <div className="admin-receipt-row">
                <span>Department</span>
                <strong>
                  {selectedSession?.department_name || "Not assigned"}
                </strong>
              </div>
              <div className="admin-receipt-row">
                <span>Patient</span>
                <strong>{selectedSession?.patient_name || "—"}</strong>
              </div>
              <hr className="admin-receipt-divider" />
              <div className="admin-receipt-row">
                <span>Original Price</span>
                <strong>
                  {formatMoney(selectedSession?.price) !== null
                    ? `${formatMoney(selectedSession?.price)} EGP`
                    : "Unavailable"}
                </strong>
              </div>
              <div className="admin-receipt-row">
                <span>
                  Reward Discount
                  {formatDiscountType(selectedSession?.discount_type)
                    ? ` (${formatDiscountType(selectedSession?.discount_type)})`
                    : ""}
                </span>
                <span className="admin-receipt-discount">
                  {selectedSession?.reward_discount_percent !== null &&
                  selectedSession?.reward_discount_percent !== undefined
                    ? `${selectedSession.reward_discount_percent}%`
                    : "Unavailable"}
                </span>
              </div>
              <div className="admin-receipt-row">
                <span>Insurance Coverage</span>
                <strong>
                  {selectedSession?.insurance_percent !== null &&
                  selectedSession?.insurance_percent !== undefined
                    ? `${selectedSession.insurance_percent}%`
                    : "Unavailable"}
                </strong>
              </div>
              <div className="admin-receipt-row">
                <span>Combined Discount</span>
                <span className="admin-receipt-discount">
                  {selectedSession?.discount_percent !== null &&
                  selectedSession?.discount_percent !== undefined
                    ? `${selectedSession.discount_percent}%`
                    : "Unavailable"}
                </span>
              </div>
              <div className="admin-receipt-row">
                <span>Discount Amount</span>
                <span className="admin-receipt-discount">
                  {formatMoney(selectedSession?.discount_amount) !== null
                    ? `-${formatMoney(selectedSession?.discount_amount)} EGP`
                    : "Unavailable"}
                </span>
              </div>
              <hr className="admin-receipt-divider" />
              <div className="admin-receipt-total">
                <span>Amount Due</span>
                <span>
                  {formatMoney(selectedSession?.final_price) !== null
                    ? `${formatMoney(selectedSession?.final_price)} EGP`
                    : "Unavailable"}
                </span>
              </div>
            </div>
          )}

          <div className="admin-note">Confirm that the patient has paid.</div>

          <div className="admin-actions">
            <button
              type="button"
              className="admin-btn admin-btn--success"
              onClick={handleRecordPayment}
              disabled={
                paying ||
                loadingPayPreview ||
                selectedSession?.patient_id === null ||
                selectedSession?.final_price === null
              }
            >
              {paying ? "Recording..." : "Mark as Paid"}
            </button>
            <button
              type="button"
              className="admin-btn admin-btn--secondary"
              onClick={closeSessionModal}
              disabled={paying}
            >
              Cancel
            </button>
          </div>
        </div>
      </Modal>

      <Modal
        open={modalMode === "pay-success"}
        title="Payment Recorded Successfully"
        onClose={closeSessionModal}
      >
        <div className="admin-form-stack">
          {paymentReceipt?.amountChanged && (
            <div className="admin-note">
              Note: The recorded payment amount differs from the earlier preview
              because discount eligibility was recalculated at payment time.
            </div>
          )}

          <div className="admin-receipt">
            <div className="admin-receipt-row">
              <span>Original Price</span>
              <strong>
                {formatMoney(paymentReceipt?.data?.original_price) !== null
                  ? `${formatMoney(paymentReceipt?.data?.original_price)} EGP`
                  : "—"}
              </strong>
            </div>
            <div className="admin-receipt-row">
              <span>
                Reward Discount
                {formatDiscountType(paymentReceipt?.data?.discount_type)
                  ? ` (${formatDiscountType(paymentReceipt?.data?.discount_type)})`
                  : ""}
              </span>
              <span className="admin-receipt-discount">
                {paymentReceipt?.data?.reward_discount_percent ?? 0}%
              </span>
            </div>
            <div className="admin-receipt-row">
              <span>Insurance Coverage</span>
              <strong>
                {paymentReceipt?.data?.insurance_percent ?? 0}%
              </strong>
            </div>
            <div className="admin-receipt-row">
              <span>Combined Discount</span>
              <span className="admin-receipt-discount">
                {paymentReceipt?.data?.discount_percent ?? 0}%
              </span>
            </div>
            <div className="admin-receipt-row">
              <span>Discount Applied</span>
              <span className="admin-receipt-discount">
                -{formatMoney(paymentReceipt?.data?.discount_amount) ?? "0.00"}{" "}
                EGP
              </span>
            </div>
            <hr className="admin-receipt-divider" />
            <div className="admin-receipt-total admin-receipt-total--paid">
              <span>Amount Paid</span>
              <span>
                {formatMoney(paymentReceipt?.data?.paid_amount) ?? "0.00"} EGP
              </span>
            </div>
            <div className="admin-receipt-row">
              <span>Status</span>
              <span className="admin-badge admin-badge--green">Paid</span>
            </div>
          </div>

          <div className="admin-actions">
            <button
              type="button"
              className="admin-btn admin-btn--primary"
              onClick={closeSessionModal}
            >
              Done
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

/* 5.9 Medicines Management */
function validateMedicineInput({
  name,
  price,
  category,
  checkName = true,
  checkPrice = true,
  checkCategory = true,
}) {
  if (checkName) {
    const trimmedName = String(name ?? "").trim();
    if (!trimmedName) return "Medicine name is required";
    if (trimmedName.length > 100) {
      return "Medicine name must not exceed 100 characters";
    }
  }

  if (checkPrice) {
    const priceStr = String(price ?? "").trim();
    if (priceStr === "") return "Price is required";
    const numPrice = Number(priceStr);
    if (Number.isNaN(numPrice)) return "Price must be a number";
    if (numPrice < 0) return "Price cannot be negative";
    if (numPrice > 99999999.99) return "Price is too large";
    if (!/^\d+(\.\d{1,2})?$/.test(priceStr)) {
      return "Price must have at most 2 decimal places";
    }
  }

  if (checkCategory) {
    const trimmedCategory = String(category ?? "").trim();
    if (!trimmedCategory) return "Category is required";
    if (trimmedCategory.length > 50) {
      return "Category must not exceed 50 characters";
    }
  }

  return "";
}

export function AdminMedicines() {
  const { authFetch } = useAuth();

  const [medicines, setMedicines] = useState([]);
  const [loadingMedicines, setLoadingMedicines] = useState(true);
  const [medicinesError, setMedicinesError] = useState("");

  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [ordersError, setOrdersError] = useState("");

  const [successMessage, setSuccessMessage] = useState("");

  // Create Medicine form
  const [createData, setCreateData] = useState({
    name: "",
    price: "",
    category: "",
    is_available: true,
  });
  const [createError, setCreateError] = useState("");
  const [creating, setCreating] = useState(false);

  // Medicines search & filters
  const [medSearch, setMedSearch] = useState("");
  const [availabilityFilter, setAvailabilityFilter] = useState("");

  // Orders search
  const [orderSearch, setOrderSearch] = useState("");

  // Modals
  const [modalMode, setModalMode] = useState(null);
  const [selectedMedicine, setSelectedMedicine] = useState(null);
  const [editData, setEditData] = useState({
    name: "",
    price: "",
    category: "",
    is_available: true,
  });
  const [initialEditData, setInitialEditData] = useState(null);
  const [editError, setEditError] = useState("");
  const [confirmingEdit, setConfirmingEdit] = useState(false);
  const [savingEdit, setSavingEdit] = useState(false);

  const [selectedOrder, setSelectedOrder] = useState(null);
  const [loadingPayPreview, setLoadingPayPreview] = useState(false);
  const [payError, setPayError] = useState("");
  const [payingOrder, setPayingOrder] = useState(false);
  const [paymentReceipt, setPaymentReceipt] = useState(null);
  const [expectedPayAmount, setExpectedPayAmount] = useState(null);

  const fetchMedicines = async () => {
    try {
      setLoadingMedicines(true);
      setMedicinesError("");
      const response = await authFetch("/api/admin/medicines");
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to load medicines");
      }

      setMedicines(Array.isArray(result.data) ? result.data : []);
    } catch (err) {
      setMedicinesError(err.message || "Failed to load medicines");
    } finally {
      setLoadingMedicines(false);
    }
  };

  const fetchUnpaidOrders = async () => {
    try {
      setLoadingOrders(true);
      setOrdersError("");
      const response = await authFetch("/api/admin/medicine-orders/unpaid");
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to load unpaid orders");
      }

      const list = Array.isArray(result.data) ? result.data : [];
      setOrders(list);
      return list;
    } catch (err) {
      setOrdersError(err.message || "Failed to load unpaid orders");
      return null;
    } finally {
      setLoadingOrders(false);
    }
  };

  useEffect(() => {
    let active = true;

    (async () => {
      try {
        const [medsRes, ordersRes] = await Promise.all([
          authFetch("/api/admin/medicines"),
          authFetch("/api/admin/medicine-orders/unpaid"),
        ]);

        const medsResult = await medsRes.json();
        if (active) {
          if (!medsRes.ok) {
            setMedicinesError(medsResult.message || "Failed to load medicines");
          } else {
            setMedicines(Array.isArray(medsResult.data) ? medsResult.data : []);
            setMedicinesError("");
          }
          setLoadingMedicines(false);
        }

        const ordersResult = await ordersRes.json();
        if (active) {
          if (!ordersRes.ok) {
            setOrdersError(
              ordersResult.message || "Failed to load unpaid orders"
            );
          } else {
            setOrders(Array.isArray(ordersResult.data) ? ordersResult.data : []);
            setOrdersError("");
          }
          setLoadingOrders(false);
        }
      } catch (err) {
        if (active) {
          setMedicinesError((prev) => prev || err.message || "Failed to load medicines");
          setOrdersError((prev) => prev || err.message || "Failed to load unpaid orders");
          setLoadingMedicines(false);
          setLoadingOrders(false);
        }
      }
    })();

    return () => {
      active = false;
    };
  }, [authFetch]);

  const categories = [
    ...new Set(medicines.map((med) => med.category).filter(Boolean)),
  ];

  const handleCreateMedicine = async (event) => {
    event.preventDefault();
    if (creating) return;

    setCreateError("");
    setSuccessMessage("");

    const validationError = validateMedicineInput(createData);
    if (validationError) {
      setCreateError(validationError);
      return;
    }

    const payload = {
      name: createData.name.trim(),
      price: Number(String(createData.price).trim()),
      category: createData.category.trim(),
      is_available: Boolean(createData.is_available),
    };

    try {
      setCreating(true);
      const response = await authFetch("/api/admin/medicines", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to create medicine");
      }

      setCreateData({
        name: "",
        price: "",
        category: "",
        is_available: true,
      });
      setSuccessMessage(result.message || "Medicine created successfully");
      await fetchMedicines();
    } catch (err) {
      setCreateError(err.message || "Failed to create medicine");
    } finally {
      setCreating(false);
    }
  };

  const closeMedicineModal = () => {
    setModalMode(null);
    setSelectedMedicine(null);
    setInitialEditData(null);
    setEditError("");
    setConfirmingEdit(false);
    setSelectedOrder(null);
    setPayError("");
    setPaymentReceipt(null);
    setExpectedPayAmount(null);
  };

  const openEditMedicineModal = (medicine) => {
    const initial = {
      name: medicine.name ?? "",
      price: medicine.price !== undefined && medicine.price !== null ? String(medicine.price) : "",
      category: medicine.category ?? "",
      is_available: Boolean(medicine.is_available),
    };
    setSelectedMedicine(medicine);
    setInitialEditData(initial);
    setEditData(initial);
    setEditError("");
    setConfirmingEdit(false);
    setModalMode("edit");
  };

  const buildMedicinePatchPayload = () => {
    if (!initialEditData) return {};
    const payload = {};

    const trimmedName = editData.name.trim();
    if (trimmedName !== initialEditData.name) {
      payload.name = trimmedName;
    }

    const priceStr = String(editData.price ?? "").trim();
    if (
      priceStr !== "" &&
      Number(priceStr) !== Number(initialEditData.price)
    ) {
      payload.price = Number(priceStr);
    } else if (priceStr === "" && initialEditData.price !== "") {
      payload.price = "";
    }

    const trimmedCategory = editData.category.trim();
    if (trimmedCategory !== initialEditData.category) {
      payload.category = trimmedCategory;
    }

    if (Boolean(editData.is_available) !== Boolean(initialEditData.is_available)) {
      payload.is_available = Boolean(editData.is_available);
    }

    return payload;
  };

  const editPayload = buildMedicinePatchPayload();
  const hasEditChanges = Object.keys(editPayload).length > 0;
  const isPriceChanging =
    initialEditData !== null &&
    String(editData.price ?? "").trim() !== "" &&
    Number(String(editData.price).trim()) !== Number(initialEditData.price);
  const isMarkingUnavailable =
    initialEditData !== null &&
    initialEditData.is_available === true &&
    editData.is_available === false;

  const handleUpdateMedicine = async (event) => {
    event.preventDefault();
    if (!selectedMedicine || !hasEditChanges || savingEdit) return;

    setEditError("");
    setSuccessMessage("");

    const validationError = validateMedicineInput({
      name: editData.name,
      price: editData.price,
      category: editData.category,
      checkName: "name" in editPayload,
      checkPrice: "price" in editPayload,
      checkCategory: "category" in editPayload,
    });
    if (validationError) {
      setEditError(validationError);
      return;
    }

    if ((isPriceChanging || isMarkingUnavailable) && !confirmingEdit) {
      setConfirmingEdit(true);
      return;
    }

    try {
      setSavingEdit(true);
      const response = await authFetch(
        `/api/admin/medicines/${selectedMedicine.medicine_id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(editPayload),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to update medicine");
      }

      setSuccessMessage(result.message || "Medicine updated successfully");
      closeMedicineModal();
      await Promise.all([fetchMedicines(), fetchUnpaidOrders()]);
    } catch (err) {
      setEditError(err.message || "Failed to update medicine");
    } finally {
      setSavingEdit(false);
    }
  };

  const openPayOrderModal = async (order) => {
    setSelectedOrder(order);
    setPayError("");
    setPaymentReceipt(null);
    setExpectedPayAmount(order.final_price);
    setModalMode("pay-order");
    setLoadingPayPreview(true);

    try {
      const response = await authFetch("/api/admin/medicine-orders/unpaid");
      const result = await response.json();
      if (response.ok && Array.isArray(result.data)) {
        setOrders(result.data);
        const fresh = result.data.find(
          (item) =>
            item.patient_id === order.patient_id &&
            item.medicine_id === order.medicine_id &&
            item.order_time === order.order_time
        );
        if (fresh) {
          setSelectedOrder(fresh);
          setExpectedPayAmount(fresh.final_price);
        } else {
          setPayError("This medicine order has already been paid or is no longer available.");
        }
      }
    } catch {
      // Keep current snapshot if preview refresh fails
    } finally {
      setLoadingPayPreview(false);
    }
  };

  const handleRecordOrderPayment = async () => {
    if (!selectedOrder || payingOrder) return;
    setPayError("");

    try {
      setPayingOrder(true);
      const url = `/api/admin/medicine-orders/${selectedOrder.patient_id}/${selectedOrder.medicine_id}/${encodeURIComponent(selectedOrder.order_time)}/pay`;
      const response = await authFetch(url, {
        method: "PATCH",
      });

      const result = await response.json();

      if (!response.ok) {
        if (response.status === 409 || response.status === 404) {
          await fetchUnpaidOrders();
        }
        throw new Error(result.message || "Failed to record medicine order payment");
      }

      setPaymentReceipt({
        message: result.message || "Medicine order payment recorded successfully",
        data: result.data,
        amountChanged:
          expectedPayAmount !== null &&
          result.data?.paid_amount !== undefined &&
          result.data.paid_amount !== expectedPayAmount,
      });
      setModalMode("pay-order-success");
      setSuccessMessage(
        result.message || "Medicine order payment recorded successfully"
      );
      await fetchUnpaidOrders();
    } catch (err) {
      setPayError(err.message || "Failed to record medicine order payment");
    } finally {
      setPayingOrder(false);
    }
  };

  const filteredMedicines = medicines.filter((medicine) => {
    const query = medSearch.trim().toLowerCase();
    if (query) {
      const nameMatch = (medicine.name || "").toLowerCase().includes(query);
      const catMatch = (medicine.category || "").toLowerCase().includes(query);
      if (!nameMatch && !catMatch) return false;
    }

    if (availabilityFilter === "true" && medicine.is_available !== true) {
      return false;
    }
    if (availabilityFilter === "false" && medicine.is_available !== false) {
      return false;
    }

    return true;
  });

  const filteredOrders = orders.filter((order) => {
    const query = orderSearch.trim().toLowerCase();
    if (!query) return true;
    const medMatch = (order.medicine_name || "").toLowerCase().includes(query);
    const patMatch = (order.patient_name || "").toLowerCase().includes(query);
    return medMatch || patMatch;
  });

  return (
    <div className="admin-page">
      <PageHeader
        title="Medicines Management"
      />

      {successMessage && (
        <div className="success-message">{successMessage}</div>
      )}

      {/* 1. Create Medicine */}
      <section className="admin-card">
        <div className="admin-card-header">
          <h2 className="admin-card-title">Create Medicine</h2>
        </div>

        {createError && <p className="error-message">⚠ {createError}</p>}

        <form className="admin-form-grid" onSubmit={handleCreateMedicine}>
          <div className="admin-field">
            <label className="admin-label">Medicine Name</label>
            <input
              className="admin-input"
              type="text"
              maxLength={100}
              value={createData.name}
              onChange={(e) => {
                setCreateError("");
                setCreateData((prev) => ({ ...prev, name: e.target.value }));
              }}
              disabled={creating}
            />
          </div>

          <div className="admin-field">
            <label className="admin-label">Medicine Price (EGP)</label>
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

          <div className="admin-field">
            <label className="admin-label">Category</label>
            <input
              className="admin-input"
              type="text"
              list="medicine-category-suggestions"
              maxLength={50}
              value={createData.category}
              onChange={(e) => {
                setCreateError("");
                setCreateData((prev) => ({ ...prev, category: e.target.value }));
              }}
              disabled={creating}
            />
            <datalist id="medicine-category-suggestions">
              {categories.map((cat) => (
                <option key={cat} value={cat} />
              ))}
            </datalist>
          </div>

          <div className="admin-field">
            <label className="admin-label">Availability</label>
            <label className="admin-checkbox-field">
              <input
                type="checkbox"
                checked={createData.is_available}
                onChange={(e) => {
                  setCreateError("");
                  setCreateData((prev) => ({
                    ...prev,
                    is_available: e.target.checked,
                  }));
                }}
                disabled={creating}
              />
              <span>Available for ordering</span>
            </label>
          </div>

          <div className="admin-actions">
            <button
              type="submit"
              className="admin-btn admin-btn--primary"
              disabled={creating}
            >
              {creating ? "Adding..." : "Add Medicine"}
            </button>
          </div>
        </form>
      </section>

      {/* 2. All Medicines */}
      <section className="admin-card">
        <div className="admin-card-header">
          <h2 className="admin-card-title">All Medicines</h2>
        </div>

        {medicinesError && (
          <div style={{ marginBottom: 12 }}>
            <p className="error-message">⚠ {medicinesError}</p>
            <button
              type="button"
              className="admin-btn admin-btn--secondary admin-btn--sm"
              onClick={fetchMedicines}
            >
              Retry
            </button>
          </div>
        )}

        <div className="admin-toolbar" style={{ marginBottom: 16 }}>
          <div className="admin-field">
            <label className="admin-label">Search Medicines</label>
            <input
              className="admin-input"
              type="text"
              placeholder="Search by name or category"
              value={medSearch}
              onChange={(e) => setMedSearch(e.target.value)}
            />
          </div>

          <div className="admin-field">
            <label className="admin-label">Availability</label>
            <select
              className="admin-select"
              value={availabilityFilter}
              onChange={(e) => setAvailabilityFilter(e.target.value)}
            >
              <option value="">All</option>
              <option value="true">Available</option>
              <option value="false">Unavailable</option>
            </select>
          </div>
        </div>

        {loadingMedicines ? (
          <div className="admin-note">Loading medicines...</div>
        ) : filteredMedicines.length === 0 ? (
          <div className="admin-note">
            {medSearch.trim() || availabilityFilter
              ? "No medicines match your search or filters."
              : "No medicines found."}
          </div>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Medicine Name</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Availability</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredMedicines.map((medicine) => (
                  <tr key={medicine.medicine_id}>
                    <td>{medicine.name}</td>
                    <td>{medicine.category}</td>
                    <td>{formatMoney(medicine.price)} EGP</td>
                    <td>
                      {medicine.is_available ? (
                        <span className="admin-badge admin-badge--green">
                          Available
                        </span>
                      ) : (
                        <span className="admin-badge admin-badge--red">
                          Unavailable
                        </span>
                      )}
                    </td>
                    <td>
                      <button
                        type="button"
                        className="admin-btn admin-btn--primary admin-btn--sm"
                        onClick={() => openEditMedicineModal(medicine)}
                      >
                        Update Info
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* 3. Unpaid Medicine Orders */}
      <section className="admin-card">
        <div className="admin-card-header">
          <h2 className="admin-card-title">Unpaid Medicine Orders</h2>
        </div>

        {ordersError && (
          <div style={{ marginBottom: 12 }}>
            <p className="error-message">⚠ {ordersError}</p>
            <button
              type="button"
              className="admin-btn admin-btn--secondary admin-btn--sm"
              onClick={fetchUnpaidOrders}
            >
              Retry
            </button>
          </div>
        )}

        <div className="admin-toolbar" style={{ marginBottom: 16 }}>
          <div className="admin-field">
            <label className="admin-label">Search Orders</label>
            <input
              className="admin-input"
              type="text"
              placeholder="Search by medicine or patient name"
              value={orderSearch}
              onChange={(e) => setOrderSearch(e.target.value)}
            />
          </div>
        </div>

        {loadingOrders ? (
          <div className="admin-note">Loading unpaid medicine orders...</div>
        ) : filteredOrders.length === 0 ? (
          <div className="admin-note">
            {orderSearch.trim()
              ? "No unpaid medicine orders match your search."
              : "No unpaid medicine orders found."}
          </div>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Medicine</th>
                  <th>Patient</th>
                  <th>Order Time</th>
                  <th>Qty</th>
                  <th>Unit Price</th>
                  <th>Total</th>
                  <th>Discount</th>
                  <th>Insurance</th>
                  <th>Discount Amount</th>
                  <th>Final Price</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.map((order) => {
                  const canPay = order.can_pay === true;
                  const unitPriceStr = formatMoney(order.unit_price);
                  const totalPriceStr = formatMoney(order.total_price);
                  const discountAmtStr = formatMoney(order.discount_amount);
                  const finalPriceStr = formatMoney(order.final_price);

                  return (
                    <tr
                      key={`${order.patient_id}-${order.medicine_id}-${order.order_time}`}
                    >
                      <td>
                        <div>{order.medicine_name}</div>
                      </td>
                      <td>{order.patient_name}</td>
                      <td>{formatSessionDateTime(order.order_time)}</td>
                      <td>{order.quantity}</td>
                      <td>{unitPriceStr !== null ? `${unitPriceStr} EGP` : "—"}</td>
                      <td>
                        {totalPriceStr !== null ? `${totalPriceStr} EGP` : "—"}
                      </td>
                      <td>
                        {renderRewardDiscountBadge(
                          order.reward_discount_percent,
                          order.discount_type
                        )}
                      </td>
                      <td>{renderInsuranceBadge(order.insurance_percent)}</td>
                      <td>
                        {discountAmtStr !== null
                          ? `${discountAmtStr} EGP`
                          : "—"}
                      </td>
                      <td>
                        {finalPriceStr !== null ? (
                          <div className="admin-discount-cell">
                            <span className="admin-price-final">
                              {finalPriceStr} EGP
                            </span>
                            {order.discount_percent !== null &&
                              order.discount_percent > 0 && (
                                <span className="admin-discount-type">
                                  Combined {order.discount_percent}%
                                </span>
                              )}
                          </div>
                        ) : (
                          "—"
                        )}
                      </td>
                      <td>
                        <button
                          type="button"
                          className="admin-btn admin-btn--success admin-btn--sm"
                          disabled={!canPay}
                          title={
                            canPay
                              ? "Record medicine order payment"
                              : "Cannot determine payment discount"
                          }
                          onClick={() => openPayOrderModal(order)}
                        >
                          Mark as Paid
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Edit Medicine Modal */}
      <Modal
        open={modalMode === "edit"}
        title="Update Medicine Info"
        onClose={closeMedicineModal}
      >
        <form className="admin-form-stack" onSubmit={handleUpdateMedicine}>
          {editError && <p className="error-message">⚠ {editError}</p>}

          <div className="admin-field">
            <label className="admin-label">Medicine Name</label>
            <input
              className="admin-input"
              type="text"
              maxLength={100}
              value={editData.name}
              onChange={(e) => {
                setEditError("");
                setConfirmingEdit(false);
                setEditData((prev) => ({ ...prev, name: e.target.value }));
              }}
              disabled={savingEdit}
            />
          </div>

          <div className="admin-field">
            <label className="admin-label">Price (EGP)</label>
            <input
              className="admin-input"
              type="number"
              min="0"
              max="99999999.99"
              step="0.01"
              value={editData.price}
              onChange={(e) => {
                setEditError("");
                setConfirmingEdit(false);
                setEditData((prev) => ({ ...prev, price: e.target.value }));
              }}
              disabled={savingEdit}
            />
          </div>

          <div className="admin-field">
            <label className="admin-label">Category</label>
            <input
              className="admin-input"
              type="text"
              list="medicine-category-suggestions"
              maxLength={50}
              value={editData.category}
              onChange={(e) => {
                setEditError("");
                setConfirmingEdit(false);
                setEditData((prev) => ({ ...prev, category: e.target.value }));
              }}
              disabled={savingEdit}
            />
          </div>

          <div className="admin-field">
            <label className="admin-label">Availability</label>
            <label className="admin-checkbox-field">
              <input
                type="checkbox"
                checked={editData.is_available}
                onChange={(e) => {
                  setEditError("");
                  setConfirmingEdit(false);
                  setEditData((prev) => ({
                    ...prev,
                    is_available: e.target.checked,
                  }));
                }}
                disabled={savingEdit}
              />
              <span>Available</span>
            </label>
          </div>

          {confirmingEdit && (
            <div className="admin-note">
              {isPriceChanging && (
                <div>
                  Updating this medicine&apos;s price will also affect existing
                  unpaid orders. Previously recorded payments will not change.
                </div>
              )}
              {isMarkingUnavailable && (
                <div style={{ marginTop: isPriceChanging ? 6 : 0 }}>
                  Patients will not be able to place new orders for this
                  medicine. Existing orders will not be deleted.
                </div>
              )}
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
              onClick={closeMedicineModal}
              disabled={savingEdit}
            >
              Cancel
            </button>
          </div>
        </form>
      </Modal>

      {/* Confirm Medicine Payment Modal */}
      <Modal
        open={modalMode === "pay-order"}
        title="Confirm Medicine Payment"
        onClose={closeMedicineModal}
      >
        <div className="admin-form-stack">
          {payError && <p className="error-message">⚠ {payError}</p>}

          {loadingPayPreview ? (
            <div className="admin-note">Refreshing payment preview...</div>
          ) : (
            <div className="admin-receipt">
              <div className="admin-receipt-row">
                <span>Patient</span>
                <strong>{selectedOrder?.patient_name || "—"}</strong>
              </div>
              <div className="admin-receipt-row">
                <span>Medicine</span>
                <strong>{selectedOrder?.medicine_name || "—"}</strong>
              </div>
              <div className="admin-receipt-row">
                <span>Quantity</span>
                <strong>{selectedOrder?.quantity ?? "—"}</strong>
              </div>
              <div className="admin-receipt-row">
                <span>Unit Price</span>
                <strong>
                  {formatMoney(selectedOrder?.unit_price) !== null
                    ? `${formatMoney(selectedOrder?.unit_price)} EGP`
                    : "—"}
                </strong>
              </div>
              <hr className="admin-receipt-divider" />
              <div className="admin-receipt-row">
                <span>Total Price</span>
                <strong>
                  {formatMoney(selectedOrder?.total_price) !== null
                    ? `${formatMoney(selectedOrder?.total_price)} EGP`
                    : "—"}
                </strong>
              </div>
              <div className="admin-receipt-row">
                <span>
                  Reward Discount
                  {formatDiscountType(selectedOrder?.discount_type)
                    ? ` (${formatDiscountType(selectedOrder?.discount_type)})`
                    : ""}
                </span>
                <span className="admin-receipt-discount">
                  {selectedOrder?.reward_discount_percent !== null &&
                  selectedOrder?.reward_discount_percent !== undefined
                    ? `${selectedOrder.reward_discount_percent}%`
                    : "Unavailable"}
                </span>
              </div>
              <div className="admin-receipt-row">
                <span>Insurance Coverage</span>
                <strong>
                  {selectedOrder?.insurance_percent !== null &&
                  selectedOrder?.insurance_percent !== undefined
                    ? `${selectedOrder.insurance_percent}%`
                    : "Unavailable"}
                </strong>
              </div>
              <div className="admin-receipt-row">
                <span>Combined Discount</span>
                <span className="admin-receipt-discount">
                  {selectedOrder?.discount_percent !== null &&
                  selectedOrder?.discount_percent !== undefined
                    ? `${selectedOrder.discount_percent}%`
                    : "Unavailable"}
                </span>
              </div>
              <div className="admin-receipt-row">
                <span>Discount Amount</span>
                <span className="admin-receipt-discount">
                  {formatMoney(selectedOrder?.discount_amount) !== null
                    ? `-${formatMoney(selectedOrder?.discount_amount)} EGP`
                    : "Unavailable"}
                </span>
              </div>
              <hr className="admin-receipt-divider" />
              <div className="admin-receipt-total">
                <span>Amount to Pay</span>
                <span>
                  {formatMoney(selectedOrder?.final_price) !== null
                    ? `${formatMoney(selectedOrder?.final_price)} EGP`
                    : "Unavailable"}
                </span>
              </div>
            </div>
          )}

          <div className="admin-note">
            Confirm that the patient has paid before recording this payment.
          </div>

          <div className="admin-actions">
            <button
              type="button"
              className="admin-btn admin-btn--success"
              onClick={handleRecordOrderPayment}
              disabled={
                payingOrder ||
                loadingPayPreview ||
                selectedOrder?.can_pay !== true ||
                selectedOrder?.final_price === null
              }
            >
              {payingOrder ? "Recording..." : "Confirm Payment"}
            </button>
            <button
              type="button"
              className="admin-btn admin-btn--secondary"
              onClick={closeMedicineModal}
              disabled={payingOrder}
            >
              Cancel
            </button>
          </div>
        </div>
      </Modal>

      {/* Medicine Payment Receipt Modal */}
      <Modal
        open={modalMode === "pay-order-success"}
        title="Medicine Payment Recorded"
        onClose={closeMedicineModal}
      >
        <div className="admin-form-stack">
          {paymentReceipt?.amountChanged && (
            <div className="admin-note">
              Note: The recorded payment amount differs from the earlier preview
              because price or discount eligibility changed.
            </div>
          )}

          <div className="admin-receipt">
            <div className="admin-receipt-row">
              <span>Medicine</span>
              <strong>{paymentReceipt?.data?.medicine_name || "—"}</strong>
            </div>
            <div className="admin-receipt-row">
              <span>Total Price</span>
              <strong>
                {formatMoney(paymentReceipt?.data?.total_price) !== null
                  ? `${formatMoney(paymentReceipt?.data?.total_price)} EGP`
                  : "—"}
              </strong>
            </div>
            <div className="admin-receipt-row">
              <span>
                Reward Discount
                {formatDiscountType(paymentReceipt?.data?.discount_type)
                  ? ` (${formatDiscountType(paymentReceipt?.data?.discount_type)})`
                  : ""}
              </span>
              <span className="admin-receipt-discount">
                {paymentReceipt?.data?.reward_discount_percent ?? 0}%
              </span>
            </div>
            <div className="admin-receipt-row">
              <span>Insurance Coverage</span>
              <strong>
                {paymentReceipt?.data?.insurance_percent ?? 0}%
              </strong>
            </div>
            <div className="admin-receipt-row">
              <span>Combined Discount</span>
              <span className="admin-receipt-discount">
                {paymentReceipt?.data?.discount_percent ?? 0}%
              </span>
            </div>
            <div className="admin-receipt-row">
              <span>Discount Applied</span>
              <span className="admin-receipt-discount">
                -{formatMoney(paymentReceipt?.data?.discount_amount) ?? "0.00"}{" "}
                EGP
              </span>
            </div>
            <hr className="admin-receipt-divider" />
            <div className="admin-receipt-total admin-receipt-total--paid">
              <span>Amount Paid</span>
              <span>
                {formatMoney(paymentReceipt?.data?.paid_amount) ?? "0.00"} EGP
              </span>
            </div>
            <div className="admin-receipt-row">
              <span>Status</span>
              <span className="admin-badge admin-badge--green">Paid</span>
            </div>
          </div>

          <div className="admin-actions">
            <button
              type="button"
              className="admin-btn admin-btn--primary"
              onClick={closeMedicineModal}
            >
              Done
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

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

export function AdminInsurance() {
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
        throw new Error(
          result.message || "Failed to load insurance companies"
        );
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
            result.message || "Failed to load insurance companies"
          );
        }

        if (active) {
          setCompanies(Array.isArray(result.data) ? result.data : []);
          setCompaniesError("");
        }
      } catch (err) {
        if (active) {
          setCompaniesError(
            err.message || "Failed to load insurance companies"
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
        throw new Error(
          result.message || "Failed to create insurance company"
        );
      }

      setCreateData({
        company_name: "",
        company_email: "",
        coverage_percent: "",
      });
      setSuccessMessage(
        result.message || "Insurance company created successfully"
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
        }
      );

      const result = await response.json();

      if (!response.ok) {
        if (response.status === 404) {
          await fetchCompanies();
        }
        throw new Error(
          result.message || "Failed to update insurance company"
        );
      }

      setSuccessMessage(
        result.message || "Insurance company updated successfully"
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
        }
      );

      const result = await response.json();

      if (!response.ok) {
        if (response.status === 404) {
          await fetchCompanies();
        }
        throw new Error(
          result.message || "Failed to delete insurance company"
        );
      }

      setSuccessMessage(
        result.message || "Insurance company deleted successfully"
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
      <PageHeader
        title="Insurance Management"
      />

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
            insurance assignments from all associated patients. Patient accounts,
            medical records, and previous payments will not be deleted. This
            action cannot be undone.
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

/* 5.11 Health Packages Management */
function sessionsOverlap(first, second) {
  return (
    first.start_time < second.end_time && first.end_time > second.start_time
  );
}

function validatePackagePrice(priceValue) {
  const priceStr = String(priceValue ?? "").trim();
  if (priceStr === "") return "Price is required";
  const numPrice = Number(priceStr);
  if (Number.isNaN(numPrice)) return "Price must be a number";
  if (numPrice < 0) return "Price cannot be negative";
  if (numPrice > 99999999.99) return "Price is too large";
  if (!/^\d+(\.\d{1,2})?$/.test(priceStr)) {
    return "Price must have at most 2 decimal places";
  }
  return "";
}

export function AdminHealthPackages() {
  const { authFetch } = useAuth();

  const [packages, setPackages] = useState([]);
  const [loadingPackages, setLoadingPackages] = useState(true);
  const [packagesError, setPackagesError] = useState("");

  const [packageOrders, setPackageOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [ordersError, setOrdersError] = useState("");

  const [departments, setDepartments] = useState([]);
  const [sessions, setSessions] = useState([]);

  const [successMessage, setSuccessMessage] = useState("");

  // Create package state
  const [createPrice, setCreatePrice] = useState("");
  const [createDepts, setCreateDepts] = useState([
    { department_id: "", quantity: "1" },
  ]);
  const [createError, setCreateError] = useState("");
  const [creating, setCreating] = useState(false);

  // Order search
  const [orderSearch, setOrderSearch] = useState("");

  // Modals
  const [modalMode, setModalMode] = useState(null);
  const [selectedPackage, setSelectedPackage] = useState(null);
  const [editPrice, setEditPrice] = useState("");
  const [editError, setEditError] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);

  const [deleteError, setDeleteError] = useState("");
  const [deleting, setDeleting] = useState(false);

  // Book & Pay modal state
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [selectedSlots, setSelectedSlots] = useState({});
  const [loadingBookModal, setLoadingBookModal] = useState(false);
  const [payError, setPayError] = useState("");
  const [payingOrder, setPayingOrder] = useState(false);
  const [paymentReceipt, setPaymentReceipt] = useState(null);
  const [expectedPayAmount, setExpectedPayAmount] = useState(null);

  const fetchPackages = async () => {
    try {
      setLoadingPackages(true);
      setPackagesError("");
      const response = await authFetch("/api/admin/health-packages");
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message || "Failed to load health packages");
      }
      setPackages(Array.isArray(result.data) ? result.data : []);
    } catch (err) {
      setPackagesError(err.message || "Failed to load health packages");
    } finally {
      setLoadingPackages(false);
    }
  };

  const fetchPackageOrders = async () => {
    try {
      setLoadingOrders(true);
      setOrdersError("");
      const response = await authFetch("/api/admin/package-orders/unpaid");
      const result = await response.json();
      if (!response.ok) {
        throw new Error(
          result.message || "Failed to load unpaid package orders"
        );
      }
      const list = Array.isArray(result.data) ? result.data : [];
      setPackageOrders(list);
      return list;
    } catch (err) {
      setOrdersError(err.message || "Failed to load unpaid package orders");
      return null;
    } finally {
      setLoadingOrders(false);
    }
  };

  const fetchSessionsForPackages = async () => {
    try {
      const response = await authFetch("/api/admin/sessions");
      const result = await response.json();
      if (response.ok && Array.isArray(result.data)) {
        setSessions(result.data);
        return result.data;
      }
      return null;
    } catch {
      return null;
    }
  };

  useEffect(() => {
    let active = true;

    (async () => {
      try {
        const [pkgsRes, ordersRes, deptsRes] = await Promise.all([
          authFetch("/api/admin/health-packages"),
          authFetch("/api/admin/package-orders/unpaid"),
          authFetch("/api/admin/departments"),
        ]);

        const pkgsResult = await pkgsRes.json();
        if (active) {
          if (!pkgsRes.ok) {
            setPackagesError(
              pkgsResult.message || "Failed to load health packages"
            );
          } else {
            setPackages(Array.isArray(pkgsResult.data) ? pkgsResult.data : []);
            setPackagesError("");
          }
          setLoadingPackages(false);
        }

        const ordersResult = await ordersRes.json();
        if (active) {
          if (!ordersRes.ok) {
            setOrdersError(
              ordersResult.message || "Failed to load unpaid package orders"
            );
          } else {
            setPackageOrders(
              Array.isArray(ordersResult.data) ? ordersResult.data : []
            );
            setOrdersError("");
          }
          setLoadingOrders(false);
        }

        if (deptsRes.ok) {
          const deptsResult = await deptsRes.json();
          const deptsList = Array.isArray(deptsResult.data)
            ? deptsResult.data
            : [];
          if (active) {
            setDepartments(deptsList);
            if (deptsList.length > 0) {
              setCreateDepts([
                {
                  department_id: String(deptsList[0].department_id),
                  quantity: "1",
                },
              ]);
            }
          }
        }
      } catch (err) {
        if (active) {
          setPackagesError(
            (prev) => prev || err.message || "Failed to load health packages"
          );
          setOrdersError(
            (prev) =>
              prev || err.message || "Failed to load unpaid package orders"
          );
          setLoadingPackages(false);
          setLoadingOrders(false);
        }
      }
    })();

    return () => {
      active = false;
    };
  }, [authFetch]);

  const handleAddDeptRow = () => {
    setCreateError("");
    const usedIds = new Set(createDepts.map((d) => String(d.department_id)));
    const nextDept = departments.find(
      (d) => !usedIds.has(String(d.department_id))
    );
    setCreateDepts((prev) => [
      ...prev,
      {
        department_id: nextDept ? String(nextDept.department_id) : "",
        quantity: "1",
      },
    ]);
  };

  const handleRemoveDeptRow = (index) => {
    setCreateError("");
    setCreateDepts((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleDeptRowChange = (index, field, value) => {
    setCreateError("");
    setCreateDepts((prev) =>
      prev.map((row, idx) => (idx === index ? { ...row, [field]: value } : row))
    );
  };

  const totalCreateSessions = createDepts.reduce((sum, row) => {
    const qty = Number(row.quantity);
    return sum + (Number.isInteger(qty) && qty > 0 ? qty : 0);
  }, 0);

  const handleCreatePackage = async (event) => {
    event.preventDefault();
    if (creating) return;

    setCreateError("");
    setSuccessMessage("");

    const priceErr = validatePackagePrice(createPrice);
    if (priceErr) {
      setCreateError(priceErr);
      return;
    }

    if (createDepts.length === 0) {
      setCreateError("At least one department is required");
      return;
    }

    const seenDepts = new Set();
    const formattedDepts = [];
    for (const row of createDepts) {
      const deptId = Number(row.department_id);
      const qty = Number(row.quantity);
      if (!row.department_id || !Number.isInteger(deptId) || deptId <= 0) {
        setCreateError("Please select a department for each row");
        return;
      }
      if (seenDepts.has(deptId)) {
        setCreateError("Duplicate departments are not allowed");
        return;
      }
      if (!Number.isInteger(qty) || qty < 1) {
        setCreateError("Session quantity must be a positive integer");
        return;
      }
      seenDepts.add(deptId);
      formattedDepts.push({ department_id: deptId, quantity: qty });
    }

    try {
      setCreating(true);
      const response = await authFetch("/api/admin/health-packages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          price: Number(String(createPrice).trim()),
          departments: formattedDepts,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to create health package");
      }

      setCreatePrice("");
      setCreateDepts([
        {
          department_id:
            departments.length > 0 ? String(departments[0].department_id) : "",
          quantity: "1",
        },
      ]);
      setSuccessMessage(
        result.message || "Health package created successfully"
      );
      await fetchPackages();
    } catch (err) {
      setCreateError(err.message || "Failed to create health package");
    } finally {
      setCreating(false);
    }
  };

  const closePackageModal = () => {
    setModalMode(null);
    setSelectedPackage(null);
    setEditPrice("");
    setEditError("");
    setDeleteError("");
    setSelectedOrder(null);
    setSelectedSlots({});
    setPayError("");
    setPaymentReceipt(null);
    setExpectedPayAmount(null);
  };

  const openEditModal = (pkg) => {
    setSelectedPackage(pkg);
    setEditPrice(
      pkg.price !== null && pkg.price !== undefined ? String(pkg.price) : ""
    );
    setEditError("");
    setModalMode("edit");
  };

  const isEditPriceUnchanged =
    selectedPackage !== null &&
    String(editPrice ?? "").trim() !== "" &&
    Number(String(editPrice).trim()) === Number(selectedPackage.price);

  const handleUpdatePackagePrice = async (event) => {
    event.preventDefault();
    if (!selectedPackage || savingEdit || isEditPriceUnchanged) return;

    setEditError("");
    setSuccessMessage("");

    const priceErr = validatePackagePrice(editPrice);
    if (priceErr) {
      setEditError(priceErr);
      return;
    }

    try {
      setSavingEdit(true);
      const response = await authFetch(
        `/api/admin/health-packages/${selectedPackage.package_id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            price: Number(String(editPrice).trim()),
          }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        if (response.status === 404) {
          await fetchPackages();
        }
        throw new Error(
          result.message || "Failed to update health package price"
        );
      }

      setSuccessMessage(
        result.message || "Health package price updated successfully"
      );
      closePackageModal();
      await Promise.all([fetchPackages(), fetchPackageOrders()]);
    } catch (err) {
      setEditError(err.message || "Failed to update health package price");
    } finally {
      setSavingEdit(false);
    }
  };

  const openDeleteModal = (pkg) => {
    setSelectedPackage(pkg);
    setDeleteError("");
    setModalMode("delete");
  };

  const handleDeletePackage = async () => {
    if (!selectedPackage || deleting) return;
    setDeleteError("");
    setSuccessMessage("");

    try {
      setDeleting(true);
      const response = await authFetch(
        `/api/admin/health-packages/${selectedPackage.package_id}`,
        {
          method: "DELETE",
        }
      );

      const result = await response.json();

      if (!response.ok) {
        if (response.status === 404) {
          await fetchPackages();
        }
        throw new Error(result.message || "Failed to delete health package");
      }

      setSuccessMessage(
        result.message || "Health package deleted successfully"
      );
      closePackageModal();
      await Promise.all([fetchPackages(), fetchPackageOrders()]);
    } catch (err) {
      setDeleteError(err.message || "Failed to delete health package");
    } finally {
      setDeleting(false);
    }
  };

  const openBookPayModal = async (order) => {
    setSelectedOrder(order);
    setSelectedSlots({});
    setPayError("");
    setPaymentReceipt(null);
    setExpectedPayAmount(order.final_price);
    setModalMode("book-pay");
    setLoadingBookModal(true);

    try {
      const [freshOrders, freshSessions] = await Promise.all([
        fetchPackageOrders(),
        fetchSessionsForPackages(),
      ]);

      if (Array.isArray(freshOrders)) {
        const freshOrder = freshOrders.find(
          (item) =>
            item.patient_id === order.patient_id &&
            item.package_id === order.package_id &&
            item.order_time === order.order_time
        );
        if (freshOrder) {
          setSelectedOrder(freshOrder);
          setExpectedPayAmount(freshOrder.final_price);
        } else {
          setPayError(
            "This package order is no longer unpaid or has already been processed."
          );
        }
      }

      if (!Array.isArray(freshSessions)) {
        setPayError((prev) => prev || "Failed to load available sessions");
      }
    } finally {
      setLoadingBookModal(false);
    }
  };

  const getSessionKey = (s) => `${s.doctor_id}-${s.start_time}`;

  const selectedSessionObjects = Object.values(selectedSlots)
    .map((key) => sessions.find((s) => getSessionKey(s) === key))
    .filter(Boolean);

  const handleSlotChange = (slotId, sessionKey) => {
    setPayError("");
    setSelectedSlots((prev) => ({
      ...prev,
      [slotId]: sessionKey,
    }));
  };

  const appointmentGroups = (selectedOrder?.departments || []).map((dept) => {
    const availableSessions = sessions.filter(
      (s) =>
        s.is_booked === false &&
        s.is_future === true &&
        s.department_id === dept.department_id
    );

    const slots = Array.from({ length: dept.quantity }, (_, index) => {
      const slotId = `${dept.department_id}-${index}`;
      return {
        slotId,
        index,
        selectedKey: selectedSlots[slotId] || "",
      };
    });

    const selectedCount = slots.filter((sl) => Boolean(sl.selectedKey)).length;

    return {
      department_id: dept.department_id,
      department_name: dept.name,
      required: dept.quantity,
      availableSessions,
      slots,
      selectedCount,
    };
  });

  const allSlotsSelected =
    selectedOrder !== null &&
    selectedOrder.total_sessions > 0 &&
    appointmentGroups.every((g) => g.selectedCount === g.required) &&
    selectedSessionObjects.length === selectedOrder.total_sessions;

  const hasDuplicateOrOverlap = (() => {
    const keys = new Set();
    for (let i = 0; i < selectedSessionObjects.length; i++) {
      const a = selectedSessionObjects[i];
      const key = getSessionKey(a);
      if (keys.has(key)) return true;
      keys.add(key);
      for (let j = i + 1; j < selectedSessionObjects.length; j++) {
        if (sessionsOverlap(a, selectedSessionObjects[j])) {
          return true;
        }
      }
    }
    return false;
  })();

  const allSelectedValid =
    allSlotsSelected &&
    !hasDuplicateOrOverlap &&
    selectedSessionObjects.every(
      (s) => s.is_booked === false && s.is_future === true
    );

  const handleConfirmBookAndPay = async () => {
    if (
      !selectedOrder ||
      payingOrder ||
      loadingBookModal ||
      selectedOrder.can_pay !== true ||
      selectedOrder.final_price === null ||
      !allSelectedValid
    ) {
      return;
    }

    setPayError("");
    setSuccessMessage("");

    try {
      setPayingOrder(true);
      const url = `/api/admin/package-orders/${selectedOrder.patient_id}/${selectedOrder.package_id}/${encodeURIComponent(selectedOrder.order_time)}/pay`;
      const response = await authFetch(url, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          sessions: selectedSessionObjects.map((s) => ({
            doctor_id: s.doctor_id,
            start_time: s.start_time,
          })),
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        if (response.status === 409 || response.status === 404) {
          const [, freshSessions] = await Promise.all([
            fetchPackageOrders(),
            fetchSessionsForPackages(),
          ]);
          if (Array.isArray(freshSessions)) {
            setSelectedSlots((prev) => {
              const next = {};
              for (const [slotId, key] of Object.entries(prev)) {
                const stillValid = freshSessions.find(
                  (s) =>
                    getSessionKey(s) === key &&
                    s.is_booked === false &&
                    s.is_future === true
                );
                if (stillValid) next[slotId] = key;
              }
              return next;
            });
          }
        }
        throw new Error(
          result.message || "Failed to book and pay health package"
        );
      }

      const bookedWithNames = (result.data?.sessions || []).map((bs) => {
        const match = selectedSessionObjects.find(
          (s) => s.doctor_id === bs.doctor_id && s.start_time === bs.start_time
        );
        const deptMatch = (selectedOrder.departments || []).find(
          (d) => d.department_id === bs.department_id
        );
        return {
          ...bs,
          doctor_name: match?.doctor_name || "Doctor",
          department_name: deptMatch?.name || match?.department_name || "",
        };
      });

      setPaymentReceipt({
        message:
          result.message || "Package order payment recorded successfully",
        data: result.data,
        patient_name: selectedOrder.patient_name,
        bookedSessions: bookedWithNames,
        amountChanged:
          expectedPayAmount !== null &&
          result.data?.paid_amount !== undefined &&
          result.data.paid_amount !== expectedPayAmount,
      });
      setModalMode("book-pay-success");
      setSuccessMessage(
        result.message || "Package order payment recorded successfully"
      );
      await Promise.all([fetchPackageOrders(), fetchSessionsForPackages()]);
    } catch (err) {
      setPayError(err.message || "Failed to book and pay health package");
    } finally {
      setPayingOrder(false);
    }
  };

  const filteredOrders = packageOrders.filter((order) => {
    const query = orderSearch.trim().toLowerCase();
    if (!query) return true;
    const patMatch = (order.patient_name || "").toLowerCase().includes(query);
    const deptMatch = (order.departments || []).some((d) =>
      (d.name || "").toLowerCase().includes(query)
    );
    return patMatch || deptMatch;
  });

  const renderDepartmentSummary = (depts) => {
    if (!Array.isArray(depts) || depts.length === 0) return "—";
    return (
      <div className="admin-actions">
        {depts.map((dept) => (
          <span
            key={dept.department_id}
            className="admin-badge admin-badge--slate"
          >
            {dept.name} ×{dept.quantity}
          </span>
        ))}
      </div>
    );
  };

  return (
    <div className="admin-page">
      <PageHeader
        title="Health Packages Management"
      />

      {successMessage && (
        <div className="success-message">{successMessage}</div>
      )}

      {/* 1. Create Health Package */}
      <section className="admin-card">
        <div className="admin-card-header">
          <h2 className="admin-card-title">Create Health Package</h2>
        </div>

        {createError && <p className="error-message">⚠ {createError}</p>}

        <form className="admin-form-stack" onSubmit={handleCreatePackage}>
          <div className="admin-field">
            <label className="admin-label">Package Price (EGP)</label>
            <input
              className="admin-input"
              type="number"
              min={0}
              max={99999999.99}
              step={0.01}
              value={createPrice}
              onChange={(e) => {
                setCreateError("");
                setCreatePrice(e.target.value);
              }}
              disabled={creating}
            />
          </div>

          <div className="admin-field">
            <label className="admin-label">Included Departments</label>
            <div className="admin-form-stack">
              {createDepts.map((row, index) => {
                const usedInOtherRows = new Set(
                  createDepts
                    .filter((_, idx) => idx !== index)
                    .map((r) => String(r.department_id))
                );

                return (
                  <div
                    key={index}
                    style={{
                      display: "flex",
                      gap: 10,
                      alignItems: "center",
                      flexWrap: "wrap",
                    }}
                  >
                    <select
                      className="admin-select"
                      style={{ flex: 2, minWidth: 180 }}
                      value={row.department_id}
                      onChange={(e) =>
                        handleDeptRowChange(
                          index,
                          "department_id",
                          e.target.value
                        )
                      }
                      disabled={creating || departments.length === 0}
                    >
                      {departments.length === 0 ? (
                        <option value="">No departments available</option>
                      ) : (
                        departments
                          .filter(
                            (d) =>
                              String(d.department_id) ===
                                String(row.department_id) ||
                              !usedInOtherRows.has(String(d.department_id))
                          )
                          .map((d) => (
                            <option
                              key={d.department_id}
                              value={d.department_id}
                            >
                              {d.name}
                            </option>
                          ))
                      )}
                    </select>

                    <input
                      className="admin-input"
                      style={{ width: 110 }}
                      type="number"
                      min={1}
                      step={1}
                      placeholder="Qty"
                      value={row.quantity}
                      onChange={(e) =>
                        handleDeptRowChange(index, "quantity", e.target.value)
                      }
                      disabled={creating}
                    />

                    <button
                      type="button"
                      className="admin-btn admin-btn--danger admin-btn--sm"
                      onClick={() => handleRemoveDeptRow(index)}
                      disabled={creating || createDepts.length <= 1}
                    >
                      Remove
                    </button>
                  </div>
                );
              })}

              <div>
                <button
                  type="button"
                  className="admin-btn admin-btn--secondary admin-btn--sm"
                  onClick={handleAddDeptRow}
                  disabled={
                    creating ||
                    departments.length === 0 ||
                    createDepts.length >= departments.length
                  }
                >
                  + Add Department
                </button>
              </div>
            </div>
          </div>

          <div className="admin-note">
            Total Required Sessions: <strong>{totalCreateSessions}</strong>
          </div>

          <div className="admin-actions">
            <button
              type="submit"
              className="admin-btn admin-btn--primary"
              disabled={creating || departments.length === 0}
            >
              {creating ? "Creating..." : "Create Package"}
            </button>
          </div>
        </form>
      </section>

      {/* 2. All Health Packages */}
      <section className="admin-card">
        <div className="admin-card-header">
          <h2 className="admin-card-title">All Health Packages</h2>
        </div>

        {packagesError && (
          <div style={{ marginBottom: 12 }}>
            <p className="error-message">⚠ {packagesError}</p>
            <button
              type="button"
              className="admin-btn admin-btn--secondary admin-btn--sm"
              onClick={fetchPackages}
            >
              Retry
            </button>
          </div>
        )}

        {loadingPackages ? (
          <div className="admin-note">Loading health packages...</div>
        ) : packages.length === 0 ? (
          <div className="admin-note">No health packages found.</div>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Included Departments</th>
                  <th>Total Sessions</th>
                  <th>Price</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {packages.map((pkg) => (
                  <tr key={pkg.package_id}>
                    <td>{renderDepartmentSummary(pkg.departments)}</td>
                    <td>{pkg.total_sessions}</td>
                    <td>
                      {formatMoney(pkg.price) !== null
                        ? `${formatMoney(pkg.price)} EGP`
                        : "—"}
                    </td>
                    <td>
                      <div className="admin-actions">
                        <button
                          type="button"
                          className="admin-btn admin-btn--primary admin-btn--sm"
                          onClick={() => openEditModal(pkg)}
                        >
                          Edit Price
                        </button>
                        <button
                          type="button"
                          className="admin-btn admin-btn--danger admin-btn--sm"
                          onClick={() => openDeleteModal(pkg)}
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

      {/* 3. Unpaid Package Orders */}
      <section className="admin-card">
        <div className="admin-card-header">
          <h2 className="admin-card-title">Unpaid Health Package Orders</h2>
        </div>

        {ordersError && (
          <div style={{ marginBottom: 12 }}>
            <p className="error-message">⚠ {ordersError}</p>
            <button
              type="button"
              className="admin-btn admin-btn--secondary admin-btn--sm"
              onClick={fetchPackageOrders}
            >
              Retry
            </button>
          </div>
        )}

        <div className="admin-toolbar" style={{ marginBottom: 16 }}>
          <div className="admin-field">
            <label className="admin-label">Search Orders</label>
            <input
              className="admin-input"
              type="text"
              placeholder="Search by patient or department name"
              value={orderSearch}
              onChange={(e) => setOrderSearch(e.target.value)}
            />
          </div>
        </div>

        {loadingOrders ? (
          <div className="admin-note">Loading unpaid package orders...</div>
        ) : filteredOrders.length === 0 ? (
          <div className="admin-note">
            {orderSearch.trim()
              ? "No unpaid package orders match your search."
              : "No unpaid package orders found."}
          </div>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Patient</th>
                  <th>Order Time</th>
                  <th>Departments</th>
                  <th>Sessions</th>
                  <th>Price</th>
                  <th>Discount</th>
                  <th>Insurance</th>
                  <th>Final Price</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.map((order) => {
                  const canPay = order.can_pay === true;
                  const priceStr = formatMoney(order.price);
                  const discountAmtStr = formatMoney(order.discount_amount);
                  const finalPriceStr = formatMoney(order.final_price);

                  return (
                    <tr
                      key={`${order.patient_id}-${order.package_id}-${order.order_time}`}
                    >
                      <td>{order.patient_name}</td>
                      <td>{formatSessionDateTime(order.order_time)}</td>
                      <td>{renderDepartmentSummary(order.departments)}</td>
                      <td>{order.total_sessions}</td>
                      <td>{priceStr !== null ? `${priceStr} EGP` : "—"}</td>
                      <td>
                        {renderRewardDiscountBadge(
                          order.reward_discount_percent,
                          order.discount_type
                        )}
                      </td>
                      <td>{renderInsuranceBadge(order.insurance_percent)}</td>
                      <td>
                        {finalPriceStr !== null ? (
                          <div className="admin-discount-cell">
                            <span className="admin-price-final">
                              {finalPriceStr} EGP
                            </span>
                            {order.discount_percent !== null &&
                              order.discount_percent > 0 &&
                              discountAmtStr !== null && (
                                <span className="admin-discount-type">
                                  {order.discount_percent}% (-{discountAmtStr}{" "}
                                  EGP)
                                </span>
                              )}
                          </div>
                        ) : (
                          "—"
                        )}
                      </td>
                      <td>
                        <button
                          type="button"
                          className="admin-btn admin-btn--success admin-btn--sm"
                          disabled={!canPay}
                          title={
                            canPay
                              ? "Book appointments and record payment"
                              : "Cannot determine payment discount or no sessions"
                          }
                          onClick={() => openBookPayModal(order)}
                        >
                          Book &amp; Pay
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Edit Package Price Modal */}
      <Modal
        open={modalMode === "edit"}
        title="Edit Health Package Price"
        onClose={closePackageModal}
      >
        <form className="admin-form-stack" onSubmit={handleUpdatePackagePrice}>
          {editError && <p className="error-message">⚠ {editError}</p>}

          <div className="admin-receipt">
            <div className="admin-receipt-row">
              <span>Total Sessions</span>
              <strong>{selectedPackage?.total_sessions ?? 0}</strong>
            </div>
            <div className="admin-receipt-row">
              <span>Current Price</span>
              <strong>
                {formatMoney(selectedPackage?.price) !== null
                  ? `${formatMoney(selectedPackage?.price)} EGP`
                  : "—"}
              </strong>
            </div>
            <div>
              {renderDepartmentSummary(selectedPackage?.departments || [])}
            </div>
          </div>

          <div className="admin-field">
            <label className="admin-label">New Price (EGP)</label>
            <input
              className="admin-input"
              type="number"
              min={0}
              max={99999999.99}
              step={0.01}
              value={editPrice}
              onChange={(e) => {
                setEditError("");
                setEditPrice(e.target.value);
              }}
              disabled={savingEdit}
            />
          </div>

          <div className="admin-actions">
            <button
              type="submit"
              className="admin-btn admin-btn--primary"
              disabled={savingEdit || isEditPriceUnchanged}
            >
              {savingEdit ? "Saving..." : "Save Changes"}
            </button>
            <button
              type="button"
              className="admin-btn admin-btn--secondary"
              onClick={closePackageModal}
              disabled={savingEdit}
            >
              Cancel
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Package Confirmation Modal */}
      <Modal
        open={modalMode === "delete"}
        title="Delete Health Package"
        onClose={closePackageModal}
      >
        <div className="admin-form-stack">
          {deleteError && <p className="error-message">⚠ {deleteError}</p>}

          <div className="admin-receipt">
            <div className="admin-receipt-row">
              <span>Package Price</span>
              <strong>
                {formatMoney(selectedPackage?.price) !== null
                  ? `${formatMoney(selectedPackage?.price)} EGP`
                  : "—"}
              </strong>
            </div>
            <div className="admin-receipt-row">
              <span>Total Sessions</span>
              <strong>{selectedPackage?.total_sessions ?? 0}</strong>
            </div>
            <div>
              {renderDepartmentSummary(selectedPackage?.departments || [])}
            </div>
          </div>

          <div className="admin-note">
            Are you sure you want to delete this package? This action is
            permanent. Paid order records will be removed, while existing
            appointments and recorded payments will remain unchanged.
          </div>

          <div className="admin-actions">
            <button
              type="button"
              className="admin-btn admin-btn--danger"
              onClick={handleDeletePackage}
              disabled={deleting}
            >
              {deleting ? "Deleting..." : "Delete Package"}
            </button>
            <button
              type="button"
              className="admin-btn admin-btn--secondary"
              onClick={closePackageModal}
              disabled={deleting}
            >
              Cancel
            </button>
          </div>
        </div>
      </Modal>

      {/* Book & Pay Package Modal */}
      <Modal
        open={modalMode === "book-pay"}
        title="Book & Pay Health Package"
        onClose={closePackageModal}
      >
        <div className="admin-form-stack">
          {payError && <p className="error-message">⚠ {payError}</p>}

          <div className="admin-receipt">
            <div className="admin-receipt-row">
              <span>Patient</span>
              <strong>{selectedOrder?.patient_name || "—"}</strong>
            </div>
            <div className="admin-receipt-row">
              <span>Total Selected</span>
              <strong>
                {selectedSessionObjects.length} /{" "}
                {selectedOrder?.total_sessions ?? 0}
              </strong>
            </div>
          </div>

          {loadingBookModal ? (
            <div className="admin-note">
              Loading available appointments and payment preview...
            </div>
          ) : (
            <>
              {appointmentGroups.map((group) => (
                <div key={group.department_id} className="admin-form-stack">
                  <div className="admin-label">
                    {group.department_name} ({group.selectedCount}/
                    {group.required} Selected)
                  </div>

                  {group.availableSessions.length < group.required && (
                    <p className="error-message">
                      Not enough available appointments for{" "}
                      {group.department_name}. Required: {group.required},
                      Available: {group.availableSessions.length}
                    </p>
                  )}

                  {group.slots.map((slot) => {
                    const otherSelected = Object.entries(selectedSlots)
                      .filter(([id, val]) => id !== slot.slotId && val)
                      .map(([, val]) =>
                        sessions.find((s) => getSessionKey(s) === val)
                      )
                      .filter(Boolean);

                    const selectableOptions = group.availableSessions.filter(
                      (candidate) => {
                        const candidateKey = getSessionKey(candidate);
                        if (candidateKey === slot.selectedKey) return true;
                        for (const other of otherSelected) {
                          if (getSessionKey(other) === candidateKey) {
                            return false;
                          }
                          if (sessionsOverlap(candidate, other)) {
                            return false;
                          }
                        }
                        return true;
                      }
                    );

                    return (
                      <div key={slot.slotId} className="admin-field">
                        <select
                          className="admin-select"
                          value={slot.selectedKey}
                          onChange={(e) =>
                            handleSlotChange(slot.slotId, e.target.value)
                          }
                          disabled={
                            payingOrder || group.availableSessions.length === 0
                          }
                        >
                          <option value="">
                            Select Appointment {slot.index + 1}
                          </option>
                          {selectableOptions.map((s) => {
                            const key = getSessionKey(s);
                            return (
                              <option key={key} value={key}>
                                {s.doctor_name} |{" "}
                                {formatSessionDateTime(s.start_time)} -{" "}
                                {String(s.end_time).slice(11, 16)}
                              </option>
                            );
                          })}
                        </select>
                      </div>
                    );
                  })}
                </div>
              ))}

              <div className="admin-receipt">
                <div className="admin-receipt-row">
                  <span>Package Price</span>
                  <strong>
                    {formatMoney(selectedOrder?.price) !== null
                      ? `${formatMoney(selectedOrder?.price)} EGP`
                      : "—"}
                  </strong>
                </div>
                <div className="admin-receipt-row">
                  <span>
                    Reward Discount
                    {formatDiscountType(selectedOrder?.discount_type)
                      ? ` (${formatDiscountType(selectedOrder?.discount_type)})`
                      : ""}
                  </span>
                  <span className="admin-receipt-discount">
                    {selectedOrder?.reward_discount_percent !== null &&
                    selectedOrder?.reward_discount_percent !== undefined
                      ? `${selectedOrder.reward_discount_percent}%`
                      : "Unavailable"}
                  </span>
                </div>
                <div className="admin-receipt-row">
                  <span>Insurance Coverage</span>
                  <strong>
                    {selectedOrder?.insurance_percent !== null &&
                    selectedOrder?.insurance_percent !== undefined
                      ? `${selectedOrder.insurance_percent}%`
                      : "Unavailable"}
                  </strong>
                </div>
                <div className="admin-receipt-row">
                  <span>Combined Discount</span>
                  <span className="admin-receipt-discount">
                    {selectedOrder?.discount_percent !== null &&
                    selectedOrder?.discount_percent !== undefined
                      ? `${selectedOrder.discount_percent}%`
                      : "Unavailable"}
                  </span>
                </div>
                <div className="admin-receipt-row">
                  <span>Discount Amount</span>
                  <span className="admin-receipt-discount">
                    {formatMoney(selectedOrder?.discount_amount) !== null
                      ? `-${formatMoney(selectedOrder?.discount_amount)} EGP`
                      : "Unavailable"}
                  </span>
                </div>
                <hr className="admin-receipt-divider" />
                <div className="admin-receipt-total">
                  <span>Amount Due</span>
                  <span>
                    {formatMoney(selectedOrder?.final_price) !== null
                      ? `${formatMoney(selectedOrder?.final_price)} EGP`
                      : "Unavailable"}
                  </span>
                </div>
              </div>
            </>
          )}

          <div className="admin-actions">
            <button
              type="button"
              className="admin-btn admin-btn--success"
              onClick={handleConfirmBookAndPay}
              disabled={
                payingOrder ||
                loadingBookModal ||
                selectedOrder?.can_pay !== true ||
                selectedOrder?.final_price === null ||
                !allSelectedValid
              }
            >
              {payingOrder ? "Processing..." : "Confirm Book & Pay"}
            </button>
            <button
              type="button"
              className="admin-btn admin-btn--secondary"
              onClick={closePackageModal}
              disabled={payingOrder}
            >
              Cancel
            </button>
          </div>
        </div>
      </Modal>

      {/* Book & Pay Success Modal */}
      <Modal
        open={modalMode === "book-pay-success"}
        title="Booking & Payment Successful"
        onClose={closePackageModal}
      >
        <div className="admin-form-stack">
          {paymentReceipt?.amountChanged && (
            <div className="admin-note">
              Note: The recorded payment amount differs from the earlier preview
              because package price, insurance, or reward eligibility changed.
            </div>
          )}

          <div className="admin-receipt">
            <div className="admin-receipt-row">
              <span>Patient</span>
              <strong>{paymentReceipt?.patient_name || "—"}</strong>
            </div>
            <div className="admin-receipt-row">
              <span>Booked Appointments</span>
              <strong>
                {paymentReceipt?.bookedSessions?.length ?? 0} /{" "}
                {paymentReceipt?.data?.total_sessions ?? 0}
              </strong>
            </div>
            {(paymentReceipt?.bookedSessions || []).map((bs) => (
              <div
                key={`${bs.doctor_id}-${bs.start_time}`}
                className="admin-receipt-row"
              >
                <span>
                  {bs.department_name ? `${bs.department_name} — ` : ""}
                  {bs.doctor_name}
                </span>
                <strong>{formatSessionDateTime(bs.start_time)}</strong>
              </div>
            ))}
            <hr className="admin-receipt-divider" />
            <div className="admin-receipt-row">
              <span>Original Price</span>
              <strong>
                {formatMoney(paymentReceipt?.data?.original_price) !== null
                  ? `${formatMoney(paymentReceipt?.data?.original_price)} EGP`
                  : "—"}
              </strong>
            </div>
            <div className="admin-receipt-row">
              <span>
                Reward Discount
                {formatDiscountType(paymentReceipt?.data?.discount_type)
                  ? ` (${formatDiscountType(paymentReceipt?.data?.discount_type)})`
                  : ""}
              </span>
              <span className="admin-receipt-discount">
                {paymentReceipt?.data?.reward_discount_percent ?? 0}%
              </span>
            </div>
            <div className="admin-receipt-row">
              <span>Insurance Coverage</span>
              <strong>
                {paymentReceipt?.data?.insurance_percent ?? 0}%
              </strong>
            </div>
            <div className="admin-receipt-row">
              <span>Combined Discount</span>
              <span className="admin-receipt-discount">
                {paymentReceipt?.data?.discount_percent ?? 0}%
              </span>
            </div>
            <div className="admin-receipt-row">
              <span>Discount Applied</span>
              <span className="admin-receipt-discount">
                -{formatMoney(paymentReceipt?.data?.discount_amount) ?? "0.00"}{" "}
                EGP
              </span>
            </div>
            <hr className="admin-receipt-divider" />
            <div className="admin-receipt-total admin-receipt-total--paid">
              <span>Amount Paid</span>
              <span>
                {formatMoney(paymentReceipt?.data?.paid_amount) ?? "0.00"} EGP
              </span>
            </div>
            <div className="admin-receipt-row">
              <span>Status</span>
              <span className="admin-badge admin-badge--green">Paid</span>
            </div>
          </div>

          <div className="admin-actions">
            <button
              type="button"
              className="admin-btn admin-btn--primary"
              onClick={closePackageModal}
            >
              Done
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

/* 5.12 ICU Rooms Management */
function validateIcuRoomFields({
  room_num,
  floor,
  capacity,
  price_per_day,
  minCapacity = 1,
  checkRoomNum = true,
  checkFloor = true,
  checkCapacity = true,
  checkPrice = true,
}) {
  const validatePositiveInt = (val, label, minVal = 1) => {
    const str = String(val ?? "").trim();
    if (str === "") return `${label} is required`;
    const num = Number(str);
    if (Number.isNaN(num)) return `${label} must be a number`;
    if (!Number.isInteger(num)) return `${label} must be an integer`;
    if (num <= 0) return `${label} must be greater than 0`;
    if (num < minVal) return `${label} cannot be less than occupied beds (${minVal})`;
    if (num > 2147483647) return `${label} exceeds the allowed limit`;
    return "";
  };

  if (checkRoomNum) {
    const err = validatePositiveInt(room_num, "Room number");
    if (err) return err;
  }
  if (checkFloor) {
    const err = validatePositiveInt(floor, "Floor");
    if (err) return err;
  }
  if (checkCapacity) {
    const err = validatePositiveInt(capacity, "Capacity", minCapacity);
    if (err) return err;
  }
  if (checkPrice) {
    const str = String(price_per_day ?? "").trim();
    if (str === "") return "Daily price is required";
    const num = Number(str);
    if (Number.isNaN(num)) return "Daily price must be a number";
    if (num < 0) return "Daily price cannot be negative";
    if (num > 99999999.99) return "Daily price exceeds the allowed limit";
    if (!/^\d+(\.\d{1,2})?$/.test(str)) {
      return "Daily price must have at most two decimal places";
    }
  }
  return "";
}

export function AdminIcuRooms() {
  const { authFetch } = useAuth();

  const [rooms, setRooms] = useState([]);
  const [loadingRooms, setLoadingRooms] = useState(true);
  const [roomsError, setRoomsError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [createData, setCreateData] = useState({
    room_num: "",
    floor: "",
    capacity: "",
    price_per_day: "",
  });
  const [createError, setCreateError] = useState("");
  const [creating, setCreating] = useState(false);

  const [roomSearch, setRoomSearch] = useState("");
  const [floorFilter, setFloorFilter] = useState("");

  const [modalMode, setModalMode] = useState(null);
  const [selectedRoom, setSelectedRoom] = useState(null);

  const [editData, setEditData] = useState({
    room_num: "",
    floor: "",
    capacity: "",
    price_per_day: "",
  });
  const [initialEditData, setInitialEditData] = useState(null);
  const [editError, setEditError] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);

  const [deleteError, setDeleteError] = useState("");
  const [deleting, setDeleting] = useState(false);

  const fetchRooms = async () => {
    try {
      setLoadingRooms(true);
      setRoomsError("");
      const response = await authFetch("/api/admin/icu-rooms");
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message || "Failed to load ICU rooms");
      }
      setRooms(Array.isArray(result.data) ? result.data : []);
    } catch (err) {
      setRoomsError(err.message || "Failed to load ICU rooms");
    } finally {
      setLoadingRooms(false);
    }
  };

  useEffect(() => {
    let active = true;

    (async () => {
      try {
        const response = await authFetch("/api/admin/icu-rooms");
        const result = await response.json();
        if (!response.ok) {
          throw new Error(result.message || "Failed to load ICU rooms");
        }
        if (active) {
          setRooms(Array.isArray(result.data) ? result.data : []);
          setRoomsError("");
        }
      } catch (err) {
        if (active) {
          setRoomsError(err.message || "Failed to load ICU rooms");
        }
      } finally {
        if (active) {
          setLoadingRooms(false);
        }
      }
    })();

    return () => {
      active = false;
    };
  }, [authFetch]);

  const handleCreateRoom = async (event) => {
    event.preventDefault();
    if (creating) return;

    setCreateError("");
    setSuccessMessage("");

    const validationError = validateIcuRoomFields(createData);
    if (validationError) {
      setCreateError(validationError);
      return;
    }

    const payload = {
      room_num: Number(String(createData.room_num).trim()),
      floor: Number(String(createData.floor).trim()),
      capacity: Number(String(createData.capacity).trim()),
      price_per_day: Number(String(createData.price_per_day).trim()),
    };

    try {
      setCreating(true);
      const response = await authFetch("/api/admin/icu-rooms", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to create ICU room");
      }

      setCreateData({
        room_num: "",
        floor: "",
        capacity: "",
        price_per_day: "",
      });
      setSuccessMessage(result.message || "ICU room created successfully");
      await fetchRooms();
    } catch (err) {
      setCreateError(err.message || "Failed to create ICU room");
    } finally {
      setCreating(false);
    }
  };

  const closeRoomModal = () => {
    setModalMode(null);
    setSelectedRoom(null);
    setInitialEditData(null);
    setEditError("");
    setDeleteError("");
  };

  const openNursesModal = (room) => {
    setSelectedRoom(room);
    setModalMode("nurses");
  };

  const openEditModal = (room) => {
    const initial = {
      room_num: String(room.room_num),
      floor: String(room.floor),
      capacity: String(room.capacity),
      price_per_day: String(room.price_per_day),
    };
    setSelectedRoom(room);
    setInitialEditData(initial);
    setEditData(initial);
    setEditError("");
    setModalMode("edit");
  };

  const buildRoomPatchPayload = () => {
    if (!initialEditData) return {};
    const payload = {};

    const numStr = String(editData.room_num ?? "").trim();
    if (numStr === "" || Number(numStr) !== Number(initialEditData.room_num)) {
      payload.room_num = numStr === "" ? "" : Number(numStr);
    }

    const floorStr = String(editData.floor ?? "").trim();
    if (floorStr === "" || Number(floorStr) !== Number(initialEditData.floor)) {
      payload.floor = floorStr === "" ? "" : Number(floorStr);
    }

    const capStr = String(editData.capacity ?? "").trim();
    if (
      capStr === "" ||
      Number(capStr) !== Number(initialEditData.capacity)
    ) {
      payload.capacity = capStr === "" ? "" : Number(capStr);
    }

    const priceStr = String(editData.price_per_day ?? "").trim();
    if (
      priceStr === "" ||
      Number(priceStr) !== Number(initialEditData.price_per_day)
    ) {
      payload.price_per_day = priceStr === "" ? "" : Number(priceStr);
    }

    return payload;
  };

  const editPayload = buildRoomPatchPayload();
  const hasEditChanges = Object.keys(editPayload).length > 0;
  const isPriceChangingOnOccupied =
    selectedRoom !== null &&
    selectedRoom.busy_beds > 0 &&
    "price_per_day" in editPayload;

  const handleUpdateRoom = async (event) => {
    event.preventDefault();
    if (!selectedRoom || !hasEditChanges || savingEdit) return;

    setEditError("");
    setSuccessMessage("");

    const minCap = Math.max(1, selectedRoom.busy_beds);
    const validationError = validateIcuRoomFields({
      ...editData,
      minCapacity: minCap,
      checkRoomNum: "room_num" in editPayload,
      checkFloor: "floor" in editPayload,
      checkCapacity: "capacity" in editPayload,
      checkPrice: "price_per_day" in editPayload,
    });
    if (validationError) {
      setEditError(validationError);
      return;
    }

    try {
      setSavingEdit(true);
      const response = await authFetch(
        `/api/admin/icu-rooms/${selectedRoom.room_id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(editPayload),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        if (response.status === 404 || response.status === 409) {
          await fetchRooms();
        }
        throw new Error(result.message || "Failed to update ICU room");
      }

      setSuccessMessage(result.message || "ICU room updated successfully");
      closeRoomModal();
      await fetchRooms();
    } catch (err) {
      setEditError(err.message || "Failed to update ICU room");
    } finally {
      setSavingEdit(false);
    }
  };

  const openDeleteModal = (room) => {
    setSelectedRoom(room);
    setDeleteError("");
    setModalMode("delete");
  };

  const handleDeleteRoom = async () => {
    if (!selectedRoom || deleting) return;
    setDeleteError("");
    setSuccessMessage("");

    try {
      setDeleting(true);
      const response = await authFetch(
        `/api/admin/icu-rooms/${selectedRoom.room_id}`,
        {
          method: "DELETE",
        }
      );

      const result = await response.json();

      if (!response.ok) {
        if (response.status === 404 || response.status === 409) {
          await fetchRooms();
        }
        throw new Error(result.message || "Failed to delete ICU room");
      }

      setSuccessMessage(result.message || "ICU room deleted successfully");
      closeRoomModal();
      await fetchRooms();
    } catch (err) {
      setDeleteError(err.message || "Failed to delete ICU room");
    } finally {
      setDeleting(false);
    }
  };

  const uniqueFloors = [...new Set(rooms.map((r) => r.floor))].sort(
    (a, b) => a - b
  );

  const filteredRooms = rooms.filter((room) => {
    const query = roomSearch.trim();
    if (query) {
      const roomMatch = String(room.room_num).includes(query);
      const floorMatch = String(room.floor).includes(query);
      if (!roomMatch && !floorMatch) return false;
    }
    if (floorFilter && String(room.floor) !== floorFilter) {
      return false;
    }
    return true;
  });

  return (
    <div className="admin-page">
      <PageHeader
        title="ICU Rooms Management"
        subtitle="Manage ICU rooms, bed capacity, daily pricing, and assigned nurses"
      />

      {successMessage && (
        <div className="success-message">{successMessage}</div>
      )}

      {/* 1. Add ICU Room */}
      <section className="admin-card">
        <div className="admin-card-header">
          <h2 className="admin-card-title">Add ICU Room</h2>
        </div>

        {createError && <p className="error-message">⚠ {createError}</p>}

        <form className="admin-form-grid" onSubmit={handleCreateRoom}>
          <div className="admin-field">
            <label className="admin-label">Room Number *</label>
            <input
              className="admin-input"
              type="number"
              min={1}
              max={2147483647}
              step={1}
              placeholder="e.g. 301"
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
            <label className="admin-label">Floor *</label>
            <input
              className="admin-input"
              type="number"
              min={1}
              max={2147483647}
              step={1}
              placeholder="e.g. 3"
              value={createData.floor}
              onChange={(e) => {
                setCreateError("");
                setCreateData((prev) => ({ ...prev, floor: e.target.value }));
              }}
              disabled={creating}
            />
          </div>

          <div className="admin-field">
            <label className="admin-label">Capacity *</label>
            <input
              className="admin-input"
              type="number"
              min={1}
              max={2147483647}
              step={1}
              placeholder="e.g. 5"
              value={createData.capacity}
              onChange={(e) => {
                setCreateError("");
                setCreateData((prev) => ({
                  ...prev,
                  capacity: e.target.value,
                }));
              }}
              disabled={creating}
            />
          </div>

          <div className="admin-field">
            <label className="admin-label">Price per Day (EGP) *</label>
            <input
              className="admin-input"
              type="number"
              min={0}
              max={99999999.99}
              step={0.01}
              placeholder="0.00"
              value={createData.price_per_day}
              onChange={(e) => {
                setCreateError("");
                setCreateData((prev) => ({
                  ...prev,
                  price_per_day: e.target.value,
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
              {creating ? "Creating..." : "Add Room"}
            </button>
          </div>
        </form>
      </section>

      {/* 2. All ICU Rooms */}
      <section className="admin-card">
        <div className="admin-card-header">
          <h2 className="admin-card-title">All ICU Rooms</h2>
        </div>

        {roomsError && (
          <div style={{ marginBottom: 12 }}>
            <p className="error-message">⚠ {roomsError}</p>
            <button
              type="button"
              className="admin-btn admin-btn--secondary admin-btn--sm"
              onClick={fetchRooms}
            >
              Retry
            </button>
          </div>
        )}

        <div className="admin-toolbar" style={{ marginBottom: 16 }}>
          <div className="admin-field">
            <label className="admin-label">Search Room or Floor</label>
            <input
              className="admin-input"
              type="text"
              placeholder="Search by room number or floor"
              value={roomSearch}
              onChange={(e) => setRoomSearch(e.target.value)}
            />
          </div>

          <div className="admin-field">
            <label className="admin-label">Floor</label>
            <select
              className="admin-select"
              value={floorFilter}
              onChange={(e) => setFloorFilter(e.target.value)}
            >
              <option value="">All Floors</option>
              {uniqueFloors.map((f) => (
                <option key={f} value={String(f)}>
                  Floor {f}
                </option>
              ))}
            </select>
          </div>
        </div>

        {loadingRooms ? (
          <div className="admin-note">Loading ICU rooms...</div>
        ) : filteredRooms.length === 0 ? (
          <div className="admin-note">
            {roomSearch.trim() || floorFilter
              ? "No ICU rooms match your search or filters."
              : "No ICU rooms found."}
          </div>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Room Number</th>
                  <th>Floor</th>
                  <th>Capacity</th>
                  <th>Available Beds</th>
                  <th>Price / Day</th>
                  <th>Nurse Count</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredRooms.map((room) => {
                  const canDelete = room.busy_beds === 0;
                  return (
                    <tr key={room.room_id}>
                      <td>{room.room_num}</td>
                      <td>{room.floor}</td>
                      <td>{room.capacity}</td>
                      <td>{room.available_beds}</td>
                      <td>
                        {formatMoney(room.price_per_day) !== null
                          ? `${formatMoney(room.price_per_day)} EGP`
                          : "—"}
                      </td>
                      <td>{room.nurses_count}</td>
                      <td>
                        <div className="admin-actions">
                          <button
                            type="button"
                            className="admin-btn admin-btn--secondary admin-btn--sm"
                            onClick={() => openNursesModal(room)}
                          >
                            View Nurses
                          </button>
                          <button
                            type="button"
                            className="admin-btn admin-btn--primary admin-btn--sm"
                            onClick={() => openEditModal(room)}
                          >
                            Update Info
                          </button>
                          <button
                            type="button"
                            className="admin-btn admin-btn--danger admin-btn--sm"
                            disabled={!canDelete}
                            title={
                              canDelete
                                ? "Delete ICU room"
                                : "This ICU room cannot be deleted while it has occupied beds."
                            }
                            onClick={() => openDeleteModal(room)}
                          >
                            Delete
                          </button>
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

      {/* View Nurses Modal */}
      <Modal
        open={modalMode === "nurses"}
        title={`Assigned Nurses — Room ${selectedRoom?.room_num ?? ""}, Floor ${selectedRoom?.floor ?? ""}`}
        onClose={closeRoomModal}
      >
        <div className="admin-form-stack">
          {!selectedRoom?.nurses || selectedRoom.nurses.length === 0 ? (
            <div className="admin-note">
              No nurses assigned to this room.
            </div>
          ) : (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Nurse Name</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedRoom.nurses.map((nurse) => (
                    <tr key={nurse.nurse_id}>
                      <td>{nurse.fullname}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="admin-actions">
            <button
              type="button"
              className="admin-btn admin-btn--secondary"
              onClick={closeRoomModal}
            >
              Close
            </button>
          </div>
        </div>
      </Modal>

      {/* Update ICU Room Modal */}
      <Modal
        open={modalMode === "edit"}
        title="Update ICU Room Info"
        onClose={closeRoomModal}
      >
        <form className="admin-form-stack" onSubmit={handleUpdateRoom}>
          {editError && <p className="error-message">⚠ {editError}</p>}

          <div className="admin-receipt">
            <div className="admin-receipt-row">
              <span>Occupied Beds</span>
              <strong>{selectedRoom?.busy_beds ?? 0}</strong>
            </div>
            <div className="admin-receipt-row">
              <span>Available Beds</span>
              <strong>{selectedRoom?.available_beds ?? 0}</strong>
            </div>
            <div className="admin-receipt-row">
              <span>Minimum Capacity</span>
              <strong>{Math.max(1, selectedRoom?.busy_beds ?? 0)}</strong>
            </div>
          </div>

          <div className="admin-field">
            <label className="admin-label">Room Number</label>
            <input
              className="admin-input"
              type="number"
              min={1}
              max={2147483647}
              step={1}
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
              min={1}
              max={2147483647}
              step={1}
              value={editData.floor}
              onChange={(e) => {
                setEditError("");
                setEditData((prev) => ({ ...prev, floor: e.target.value }));
              }}
              disabled={savingEdit}
            />
          </div>

          <div className="admin-field">
            <label className="admin-label">Capacity</label>
            <input
              className="admin-input"
              type="number"
              min={Math.max(1, selectedRoom?.busy_beds ?? 0)}
              max={2147483647}
              step={1}
              value={editData.capacity}
              onChange={(e) => {
                setEditError("");
                setEditData((prev) => ({
                  ...prev,
                  capacity: e.target.value,
                }));
              }}
              disabled={savingEdit}
            />
          </div>

          <div className="admin-field">
            <label className="admin-label">Price per Day (EGP)</label>
            <input
              className="admin-input"
              type="number"
              min={0}
              max={99999999.99}
              step={0.01}
              value={editData.price_per_day}
              onChange={(e) => {
                setEditError("");
                setEditData((prev) => ({
                  ...prev,
                  price_per_day: e.target.value,
                }));
              }}
              disabled={savingEdit}
            />
          </div>

          {isPriceChangingOnOccupied && (
            <div className="admin-note">
              This room currently has admitted patients. Changing the daily
              price may affect their final admission charges.
            </div>
          )}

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
              onClick={closeRoomModal}
              disabled={savingEdit}
            >
              Cancel
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete ICU Room Modal */}
      <Modal
        open={modalMode === "delete"}
        title="Delete ICU Room"
        onClose={closeRoomModal}
      >
        <div className="admin-form-stack">
          {deleteError && <p className="error-message">⚠ {deleteError}</p>}

          <div className="admin-receipt">
            <div className="admin-receipt-row">
              <span>Room Number</span>
              <strong>{selectedRoom?.room_num}</strong>
            </div>
            <div className="admin-receipt-row">
              <span>Floor</span>
              <strong>{selectedRoom?.floor}</strong>
            </div>
            <div className="admin-receipt-row">
              <span>Capacity</span>
              <strong>{selectedRoom?.capacity} beds</strong>
            </div>
            <div className="admin-receipt-row">
              <span>Occupied Beds</span>
              <strong>{selectedRoom?.busy_beds} beds</strong>
            </div>
            <div className="admin-receipt-row">
              <span>Assigned Nurses</span>
              <strong>{selectedRoom?.nurses_count ?? 0}</strong>
            </div>
          </div>

          {selectedRoom?.nurses_count > 0 && (
            <div className="admin-note">
              The following nurses will become unassigned (their accounts will
              not be deleted):{" "}
              <strong>
                {selectedRoom.nurses.map((n) => n.fullname).join(", ")}
              </strong>
            </div>
          )}

          <div className="admin-note">
            Are you sure you want to permanently delete this ICU room?
            Historical admissions, if any, will no longer be linked to this
            room. This action cannot be undone.
          </div>

          <div className="admin-actions">
            <button
              type="button"
              className="admin-btn admin-btn--danger"
              onClick={handleDeleteRoom}
              disabled={deleting}
            >
              {deleting ? "Deleting..." : "Delete"}
            </button>
            <button
              type="button"
              className="admin-btn admin-btn--secondary"
              onClick={closeRoomModal}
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

/* 5.13 ICU Admissions */
export function AdminIcuAdmissions() {
  const { authFetch } = useAuth();

  const [admissions, setAdmissions] = useState([]);
  const [loadingAdmissions, setLoadingAdmissions] = useState(true);
  const [admissionsError, setAdmissionsError] = useState("");

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const [detailsOpen, setDetailsOpen] = useState(false);
  const [admissionDetails, setAdmissionDetails] = useState(null);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [detailsError, setDetailsError] = useState("");

  const fetchAdmissions = async () => {
    try {
      setLoadingAdmissions(true);
      setAdmissionsError("");
      const response = await authFetch("/api/admin/icu-admissions");
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message || "Failed to load ICU admissions");
      }
      setAdmissions(Array.isArray(result.data) ? result.data : []);
    } catch (err) {
      setAdmissionsError(err.message || "Failed to load ICU admissions");
    } finally {
      setLoadingAdmissions(false);
    }
  };

  useEffect(() => {
    let active = true;

    (async () => {
      try {
        const response = await authFetch("/api/admin/icu-admissions");
        const result = await response.json();
        if (!response.ok) {
          throw new Error(result.message || "Failed to load ICU admissions");
        }
        if (active) {
          setAdmissions(Array.isArray(result.data) ? result.data : []);
          setAdmissionsError("");
        }
      } catch (err) {
        if (active) {
          setAdmissionsError(err.message || "Failed to load ICU admissions");
        }
      } finally {
        if (active) {
          setLoadingAdmissions(false);
        }
      }
    })();

    return () => {
      active = false;
    };
  }, [authFetch]);

  const openDetailsModal = async (admission) => {
    setDetailsOpen(true);
    setAdmissionDetails(null);
    setDetailsError("");
    setLoadingDetails(true);

    try {
      const response = await authFetch(
        `/api/admin/icu-admissions/${admission.admit_id}`
      );
      const result = await response.json();
      if (!response.ok) {
        throw new Error(
          result.message || "Failed to load ICU admission details"
        );
      }
      setAdmissionDetails(result.data || null);
    } catch (err) {
      setDetailsError(err.message || "Failed to load ICU admission details");
    } finally {
      setLoadingDetails(false);
    }
  };

  const closeDetailsModal = () => {
    setDetailsOpen(false);
    setAdmissionDetails(null);
    setDetailsError("");
  };

  const filteredAdmissions = admissions.filter((admission) => {
    const query = searchQuery.trim().toLowerCase();
    if (query) {
      const patientMatch = (admission.patient_name || "")
        .toLowerCase()
        .includes(query);
      const roomMatch =
        admission.room_num !== null &&
        admission.room_num !== undefined &&
        String(admission.room_num).includes(query);
      const floorMatch =
        admission.floor !== null &&
        admission.floor !== undefined &&
        String(admission.floor).includes(query);
      if (!patientMatch && !roomMatch && !floorMatch) {
        return false;
      }
    }

    if (statusFilter === "active" && admission.is_active !== true) {
      return false;
    }
    if (statusFilter === "discharged" && admission.is_active !== false) {
      return false;
    }

    return true;
  });

  const formatNullablePrice = (val) =>
    val === null || val === undefined ? "N/A" : `${formatMoney(val)} EGP`;

  return (
    <div className="admin-page">
      <PageHeader
        title="ICU Admissions"
        subtitle="View all ICU admissions and inspect administrative admission details"
      />

      <section className="admin-card">
        {admissionsError && (
          <div style={{ marginBottom: 12 }}>
            <p className="error-message">⚠ {admissionsError}</p>
            <button
              type="button"
              className="admin-btn admin-btn--secondary admin-btn--sm"
              onClick={fetchAdmissions}
            >
              Retry
            </button>
          </div>
        )}

        <div className="admin-toolbar" style={{ marginBottom: 16 }}>
          <div className="admin-field">
            <label className="admin-label">Search Admissions</label>
            <input
              className="admin-input"
              type="text"
              placeholder="Search by patient name, room number, or floor"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="admin-field">
            <label className="admin-label">Status</label>
            <select
              className="admin-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="">All Admissions</option>
              <option value="active">Active</option>
              <option value="discharged">Discharged</option>
            </select>
          </div>
        </div>

        {loadingAdmissions ? (
          <div className="admin-note">Loading ICU admissions...</div>
        ) : filteredAdmissions.length === 0 ? (
          <div className="admin-note">
            {searchQuery.trim() || statusFilter
              ? "No ICU admissions match your filters."
              : "No ICU admissions found."}
          </div>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Patient</th>
                  <th>Room Number</th>
                  <th>Floor</th>
                  <th>Admit Date</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredAdmissions.map((admission) => (
                  <tr key={admission.admit_id}>
                    <td>
                      {admission.patient_name || "Patient no longer available"}
                    </td>
                    <td>
                      {admission.room_id !== null
                        ? admission.room_num
                        : "Room no longer available"}
                    </td>
                    <td>{admission.room_id !== null ? admission.floor : "—"}</td>
                    <td>{formatSessionDateTime(admission.admit_time)}</td>
                    <td>
                      {admission.is_active ? (
                        <span className="admin-badge admin-badge--green">
                          Active
                        </span>
                      ) : (
                        <span className="admin-badge admin-badge--slate">
                          Discharged
                        </span>
                      )}
                    </td>
                    <td>
                      <button
                        type="button"
                        className="admin-btn admin-btn--secondary admin-btn--sm"
                        onClick={() => openDetailsModal(admission)}
                      >
                        View Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <Modal
        open={detailsOpen}
        title="ICU Admission Details"
        onClose={closeDetailsModal}
      >
        <div className="admin-form-stack">
          {detailsError && <p className="error-message">⚠ {detailsError}</p>}

          {loadingDetails ? (
            <div className="admin-note">Loading admission details...</div>
          ) : (
            admissionDetails && (
              <>
                <div className="admin-receipt">
                  <div className="admin-receipt-row">
                    <span>Status</span>
                    {admissionDetails.is_active ? (
                      <span className="admin-badge admin-badge--green">
                        Active
                      </span>
                    ) : (
                      <span className="admin-badge admin-badge--slate">
                        Discharged
                      </span>
                    )}
                  </div>
                  <div className="admin-receipt-row">
                    <span>Patient</span>
                    <strong>
                      {admissionDetails.patient_name ||
                        "Patient no longer available"}
                    </strong>
                  </div>
                  <div className="admin-receipt-row">
                    <span>Patient Phone</span>
                    <strong>{admissionDetails.patient_phone || "—"}</strong>
                  </div>
                  <div className="admin-receipt-row">
                    <span>Emergency Phone</span>
                    <strong>
                      {admissionDetails.emergency_phone || "Not provided"}
                    </strong>
                  </div>
                  <hr className="admin-receipt-divider" />
                  <div className="admin-receipt-row">
                    <span>Supervising Doctor</span>
                    <strong>
                      {admissionDetails.doctor_name ||
                        "Doctor no longer available"}
                    </strong>
                  </div>
                  <div className="admin-receipt-row">
                    <span>Department</span>
                    <strong>
                      {admissionDetails.department_name ||
                        "Department not assigned"}
                    </strong>
                  </div>
                  <hr className="admin-receipt-divider" />
                  <div className="admin-receipt-row">
                    <span>ICU Room</span>
                    <strong>
                      {admissionDetails.room_id !== null
                        ? `Room ${admissionDetails.room_num} — Floor ${admissionDetails.floor}`
                        : "Room no longer available"}
                    </strong>
                  </div>
                  <div className="admin-receipt-row">
                    <span>Admission Time</span>
                    <strong>
                      {formatSessionDateTime(admissionDetails.admit_time)}
                    </strong>
                  </div>
                  <div className="admin-receipt-row">
                    <span>Discharge Time</span>
                    <strong>
                      {admissionDetails.discharge_time
                        ? formatSessionDateTime(admissionDetails.discharge_time)
                        : "Not discharged"}
                    </strong>
                  </div>
                  <div className="admin-receipt-row">
                    <span>Severity Level</span>
                    <strong>{admissionDetails.severity_level}</strong>
                  </div>
                  <div className="admin-receipt-row">
                    <span>Billable Days</span>
                    <strong>{admissionDetails.billable_days}</strong>
                  </div>
                  <hr className="admin-receipt-divider" />
                  <div className="admin-receipt-row">
                    <span>Current Insurance</span>
                    <strong>
                      {admissionDetails.current_insurance
                        ? `${admissionDetails.current_insurance.company_name} (${admissionDetails.current_insurance.coverage_percent}%)`
                        : "No Insurance"}
                    </strong>
                  </div>
                </div>

                {admissionDetails.is_active ? (
                  <>
                    <div className="admin-receipt">
                      <div className="admin-receipt-row">
                        <span>Daily Price</span>
                        <strong>
                          {formatNullablePrice(
                            admissionDetails.current_price_per_day
                          )}
                        </strong>
                      </div>
                      <div className="admin-receipt-row">
                        <span>Billable Days</span>
                        <strong>{admissionDetails.billable_days}</strong>
                      </div>
                      <div className="admin-receipt-row">
                        <span>Estimated Cost</span>
                        <strong>
                          {formatNullablePrice(admissionDetails.estimated_cost)}
                        </strong>
                      </div>
                      <div className="admin-receipt-row">
                        <span>
                          Reward Discount
                          {formatDiscountType(admissionDetails.discount_type)
                            ? ` (${formatDiscountType(admissionDetails.discount_type)})`
                            : ""}
                        </span>
                        <span className="admin-receipt-discount">
                          {admissionDetails.reward_discount_percent !== null &&
                          admissionDetails.reward_discount_percent !== undefined
                            ? `${admissionDetails.reward_discount_percent}%`
                            : "N/A"}
                        </span>
                      </div>
                      <div className="admin-receipt-row">
                        <span>Insurance Coverage</span>
                        <strong>
                          {admissionDetails.insurance_percent !== null &&
                          admissionDetails.insurance_percent !== undefined
                            ? `${admissionDetails.insurance_percent}%`
                            : "N/A"}
                        </strong>
                      </div>
                      <div className="admin-receipt-row">
                        <span>Combined Discount</span>
                        <span className="admin-receipt-discount">
                          {admissionDetails.discount_percent !== null &&
                          admissionDetails.discount_percent !== undefined
                            ? `${admissionDetails.discount_percent}%`
                            : "N/A"}
                        </span>
                      </div>
                      <div className="admin-receipt-row">
                        <span>Discount Amount</span>
                        <span className="admin-receipt-discount">
                          {admissionDetails.discount_amount !== null &&
                          admissionDetails.discount_amount !== undefined
                            ? `-${formatMoney(admissionDetails.discount_amount)} EGP`
                            : "N/A"}
                        </span>
                      </div>
                      <hr className="admin-receipt-divider" />
                      <div className="admin-receipt-total">
                        <span>Estimated Final Price</span>
                        <span>
                          {formatNullablePrice(admissionDetails.final_price)}
                        </span>
                      </div>
                    </div>

                    <div className="admin-note">
                      Estimated Final Price — Final charges will be calculated
                      at discharge.
                    </div>
                  </>
                ) : (
                  <div className="admin-note">
                    Admission completed. Historical payment breakdown is
                    unavailable.
                  </div>
                )}
              </>
            )
          )}

          <div className="admin-actions">
            <button
              type="button"
              className="admin-btn admin-btn--secondary"
              onClick={closeDetailsModal}
            >
              Close
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

/* 5.14 Payments Management */
const PAYMENT_TYPE_LABELS = {
  SESSION: "Session",
  ICU_ADMISSION: "ICU Admission",
  HEALTH_PACKAGE: "Health Package",
  MEDICINE: "Medicine",
};

export function AdminPayments() {
  const { authFetch } = useAuth();

  const [payments, setPayments] = useState([]);
  const [loadingPayments, setLoadingPayments] = useState(true);
  const [paymentsError, setPaymentsError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  const fetchPayments = async () => {
    try {
      setLoadingPayments(true);
      setPaymentsError("");
      const response = await authFetch("/api/admin/payments");
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message || "Failed to load payments");
      }
      setPayments(Array.isArray(result.data) ? result.data : []);
    } catch (err) {
      setPaymentsError(err.message || "Failed to load payments");
    } finally {
      setLoadingPayments(false);
    }
  };

  useEffect(() => {
    let active = true;

    (async () => {
      try {
        const response = await authFetch("/api/admin/payments");
        const result = await response.json();
        if (!response.ok) {
          throw new Error(result.message || "Failed to load payments");
        }
        if (active) {
          setPayments(Array.isArray(result.data) ? result.data : []);
          setPaymentsError("");
        }
      } catch (err) {
        if (active) {
          setPaymentsError(err.message || "Failed to load payments");
        }
      } finally {
        if (active) {
          setLoadingPayments(false);
        }
      }
    })();

    return () => {
      active = false;
    };
  }, [authFetch]);

  const filteredPayments = payments.filter((payment) => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return true;

    const nameMatch = (payment.patient_name || "")
      .toLowerCase()
      .includes(query);
    const usernameMatch = (payment.patient_username || "")
      .toLowerCase()
      .includes(query);
    const typeLabel = (PAYMENT_TYPE_LABELS[payment.type] || "").toLowerCase();
    const typeRaw = (payment.type || "").toLowerCase();
    const dateMatch = (payment.date || "").toLowerCase().includes(query);

    return (
      nameMatch ||
      usernameMatch ||
      typeLabel.includes(query) ||
      typeRaw.includes(query) ||
      dateMatch
    );
  });

  return (
    <div className="admin-page">
      <PageHeader
        title="Payments Management"
        subtitle="View all recorded hospital payments"
      />

      <section className="admin-card">
        {paymentsError && (
          <div style={{ marginBottom: 12 }}>
            <p className="error-message">⚠ {paymentsError}</p>
            <button
              type="button"
              className="admin-btn admin-btn--secondary admin-btn--sm"
              onClick={fetchPayments}
            >
              Retry
            </button>
          </div>
        )}

        <div className="admin-toolbar" style={{ marginBottom: 16 }}>
          <div className="admin-field">
            <label className="admin-label">Search Payments</label>
            <input
              className="admin-input"
              type="text"
              placeholder="Search by patient name, username, type, or date (YYYY-MM-DD)"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        {loadingPayments ? (
          <div className="admin-note">Loading payments...</div>
        ) : filteredPayments.length === 0 ? (
          <div className="admin-note">
            {searchQuery.trim()
              ? "No payments match your search."
              : "No payments recorded yet."}
          </div>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Patient Name</th>
                  <th>Username</th>
                  <th>Type</th>
                  <th>Paid Amount</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {filteredPayments.map((payment) => (
                  <tr key={payment.payment_id}>
                    <td>
                      {payment.patient_name || "Patient no longer available"}
                    </td>
                    <td>{payment.patient_username || "—"}</td>
                    <td>
                      <span className="admin-badge admin-badge--blue">
                        {PAYMENT_TYPE_LABELS[payment.type] || payment.type}
                      </span>
                    </td>
                    <td>
                      <span className="admin-price-final">
                        {formatMoney(payment.paid_amount) ?? "0.00"} EGP
                      </span>
                    </td>
                    <td>{payment.date}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

/* 5.15 Discounts Management */
const DISCOUNT_LABELS = {
  FIRST_PAYMENT: "First Payment Discount",
  LOYALTY: "Loyalty Discount",
};

const DISCOUNT_DESCRIPTIONS = {
  FIRST_PAYMENT: "Applied to the patient's first recorded payment.",
  LOYALTY: "A reward for every 10,000 EGP accumulated in recorded payments.",
};

export function AdminDiscounts() {
  const { authFetch } = useAuth();

  const [discounts, setDiscounts] = useState([]);
  const [loadingDiscounts, setLoadingDiscounts] = useState(true);
  const [discountsError, setDiscountsError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [modalMode, setModalMode] = useState(null);
  const [selectedDiscount, setSelectedDiscount] = useState(null);

  const [editPercent, setEditPercent] = useState("");
  const [editError, setEditError] = useState("");
  const [confirmingEdit, setConfirmingEdit] = useState(false);
  const [savingEdit, setSavingEdit] = useState(false);

  const [discountDetails, setDiscountDetails] = useState(null);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [detailsError, setDetailsError] = useState("");
  const [historySearch, setHistorySearch] = useState("");

  const fetchDiscounts = async () => {
    try {
      setLoadingDiscounts(true);
      setDiscountsError("");
      const response = await authFetch("/api/admin/discounts");
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message || "Failed to load discount settings");
      }
      setDiscounts(Array.isArray(result.data) ? result.data : []);
    } catch (err) {
      setDiscountsError(err.message || "Failed to load discount settings");
    } finally {
      setLoadingDiscounts(false);
    }
  };

  useEffect(() => {
    let active = true;

    (async () => {
      try {
        const response = await authFetch("/api/admin/discounts");
        const result = await response.json();
        if (!response.ok) {
          throw new Error(result.message || "Failed to load discount settings");
        }
        if (active) {
          setDiscounts(Array.isArray(result.data) ? result.data : []);
          setDiscountsError("");
        }
      } catch (err) {
        if (active) {
          setDiscountsError(err.message || "Failed to load discount settings");
        }
      } finally {
        if (active) {
          setLoadingDiscounts(false);
        }
      }
    })();

    return () => {
      active = false;
    };
  }, [authFetch]);

  const closeDiscountModal = () => {
    setModalMode(null);
    setSelectedDiscount(null);
    setEditPercent("");
    setEditError("");
    setConfirmingEdit(false);
    setDiscountDetails(null);
    setDetailsError("");
    setHistorySearch("");
  };

  const openEditModal = (discount) => {
    setSelectedDiscount(discount);
    setEditPercent(String(discount.percent));
    setEditError("");
    setConfirmingEdit(false);
    setModalMode("edit");
  };

  const openDetailsModal = async (discount) => {
    setSelectedDiscount(discount);
    setDiscountDetails(null);
    setDetailsError("");
    setHistorySearch("");
    setModalMode("details");
    setLoadingDetails(true);

    try {
      const response = await authFetch(`/api/admin/discounts/${discount.type}`);
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message || "Failed to load discount details");
      }
      setDiscountDetails(result.data || null);
    } catch (err) {
      setDetailsError(err.message || "Failed to load discount details");
    } finally {
      setLoadingDetails(false);
    }
  };

  const isEditUnchanged =
    selectedDiscount !== null &&
    String(editPercent ?? "").trim() !== "" &&
    Number(String(editPercent).trim()) === Number(selectedDiscount.percent);

  const handleUpdateDiscount = async (event) => {
    event.preventDefault();
    if (!selectedDiscount || savingEdit || isEditUnchanged) return;

    setEditError("");
    setSuccessMessage("");

    const str = String(editPercent ?? "").trim();
    if (str === "") {
      setEditError("Discount percentage is required");
      return;
    }
    const num = Number(str);
    if (Number.isNaN(num)) {
      setEditError("Discount percentage must be a number");
      return;
    }
    if (num < 0) {
      setEditError("Discount percentage cannot be less than 0");
      return;
    }
    if (num > 100) {
      setEditError("Discount percentage cannot exceed 100");
      return;
    }
    if (!/^\d+(\.\d{1,2})?$/.test(str)) {
      setEditError(
        "Discount percentage must have at most two decimal places"
      );
      return;
    }

    if ((num === 0 || num === 100) && !confirmingEdit) {
      setConfirmingEdit(true);
      return;
    }

    try {
      setSavingEdit(true);
      const response = await authFetch(
        `/api/admin/discounts/${selectedDiscount.type}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ percent: num }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        if (response.status === 404) {
          await fetchDiscounts();
        }
        throw new Error(
          result.message || "Failed to update discount percentage"
        );
      }

      setSuccessMessage(
        result.message || "Discount percentage updated successfully"
      );
      closeDiscountModal();
      await fetchDiscounts();
    } catch (err) {
      setEditError(err.message || "Failed to update discount percentage");
    } finally {
      setSavingEdit(false);
    }
  };

  const filteredUsageHistory = (discountDetails?.usage_history || []).filter(
    (usage) => {
      const query = historySearch.trim().toLowerCase();
      if (!query) return true;

      const nameMatch = (usage.patient_name || "")
        .toLowerCase()
        .includes(query);
      const usernameMatch = (usage.patient_username || "")
        .toLowerCase()
        .includes(query);
      const dateMatch = (usage.date || "").toLowerCase().includes(query);

      return nameMatch || usernameMatch || dateMatch;
    }
  );

  return (
    <div className="admin-page">
      <PageHeader
        title="Discounts Management"
        subtitle="View and update reward discount percentages and inspect usage history"
      />

      {successMessage && (
        <div className="success-message">{successMessage}</div>
      )}

      {discountsError && (
        <section className="admin-card">
          <p className="error-message">⚠ {discountsError}</p>
          <button
            type="button"
            className="admin-btn admin-btn--secondary admin-btn--sm"
            onClick={fetchDiscounts}
          >
            Retry
          </button>
        </section>
      )}

      {loadingDiscounts ? (
        <section className="admin-card">
          <div className="admin-note">Loading discount settings...</div>
        </section>
      ) : discounts.length === 0 ? (
        <section className="admin-card">
          <div className="admin-note">
            Discount settings are unavailable or incomplete.
          </div>
        </section>
      ) : (
        <div className="admin-grid-2">
          {discounts.map((discount) => {
            const isEnabled = discount.percent > 0;
            return (
              <section className="admin-card" key={discount.type}>
                <div className="admin-card-header">
                  <div>
                    <h2 className="admin-card-title">
                      {DISCOUNT_LABELS[discount.type] || discount.type}
                    </h2>
                    <p className="admin-card-desc">
                      {DISCOUNT_DESCRIPTIONS[discount.type] || ""}
                    </p>
                  </div>
                  {isEnabled ? (
                    <span className="admin-badge admin-badge--green">
                      Enabled
                    </span>
                  ) : (
                    <span className="admin-badge admin-badge--slate">
                      Disabled
                    </span>
                  )}
                </div>

                <div className="admin-receipt" style={{ marginBottom: 16 }}>
                  <div className="admin-receipt-row">
                    <span>Current Percentage</span>
                    <strong>{discount.percent}%</strong>
                  </div>
                  {discount.type === "LOYALTY" && (
                    <div className="admin-receipt-row">
                      <span>Loyalty Threshold</span>
                      <strong>10,000 EGP</strong>
                    </div>
                  )}
                </div>

                <div className="admin-actions">
                  <button
                    type="button"
                    className="admin-btn admin-btn--primary admin-btn--sm"
                    onClick={() => openEditModal(discount)}
                  >
                    Update Info
                  </button>
                  <button
                    type="button"
                    className="admin-btn admin-btn--secondary admin-btn--sm"
                    onClick={() => openDetailsModal(discount)}
                  >
                    View Details
                  </button>
                </div>
              </section>
            );
          })}
        </div>
      )}

      {/* Update Discount Percentage Modal */}
      <Modal
        open={modalMode === "edit"}
        title={`Update ${DISCOUNT_LABELS[selectedDiscount?.type] || "Discount"}`}
        onClose={closeDiscountModal}
      >
        <form className="admin-form-stack" onSubmit={handleUpdateDiscount}>
          {editError && <p className="error-message">⚠ {editError}</p>}

          <div className="admin-receipt">
            <div className="admin-receipt-row">
              <span>Discount Type</span>
              <strong>
                {DISCOUNT_LABELS[selectedDiscount?.type] ||
                  selectedDiscount?.type}
              </strong>
            </div>
            <div className="admin-receipt-row">
              <span>Current Percentage</span>
              <strong>{selectedDiscount?.percent}%</strong>
            </div>
          </div>

          <div className="admin-field">
            <label className="admin-label">New Percentage (%)</label>
            <input
              className="admin-input"
              type="number"
              min={0}
              max={100}
              step={0.01}
              value={editPercent}
              onChange={(e) => {
                setEditError("");
                setConfirmingEdit(false);
                setEditPercent(e.target.value);
              }}
              disabled={savingEdit}
            />
          </div>

          {confirmingEdit && (
            <div className="admin-note">
              {Number(editPercent) === 0
                ? "Setting this discount to 0% will disable its monetary benefit for future payments. Previously recorded payments and used reward records will remain unchanged."
                : "Setting this discount to 100% will make eligible future payments free of charge. Are you sure you want to continue?"}
            </div>
          )}

          <div className="admin-note">
            Changes apply to future payments only and do not modify previous
            transactions.
          </div>

          <div className="admin-actions">
            <button
              type="submit"
              className="admin-btn admin-btn--primary"
              disabled={savingEdit || isEditUnchanged}
            >
              {savingEdit
                ? "Saving..."
                : confirmingEdit
                  ? "Confirm Update"
                  : "Save Changes"}
            </button>
            <button
              type="button"
              className="admin-btn admin-btn--secondary"
              onClick={closeDiscountModal}
              disabled={savingEdit}
            >
              Cancel
            </button>
          </div>
        </form>
      </Modal>

      {/* View Discount Details Modal */}
      <Modal
        open={modalMode === "details"}
        title={`${DISCOUNT_LABELS[selectedDiscount?.type] || "Discount"} Details`}
        onClose={closeDiscountModal}
      >
        <div className="admin-form-stack">
          {detailsError && <p className="error-message">⚠ {detailsError}</p>}

          {loadingDetails ? (
            <div className="admin-note">Loading discount details...</div>
          ) : (
            discountDetails && (
              <>
                <div className="admin-receipt">
                  <div className="admin-receipt-row">
                    <span>Current Percentage</span>
                    <strong>{discountDetails.percent}%</strong>
                  </div>
                  <div className="admin-receipt-row">
                    <span>Status</span>
                    {discountDetails.percent > 0 ? (
                      <span className="admin-badge admin-badge--green">
                        Enabled
                      </span>
                    ) : (
                      <span className="admin-badge admin-badge--slate">
                        Disabled
                      </span>
                    )}
                  </div>
                  <div className="admin-receipt-row">
                    <span>Total Usage</span>
                    <strong>{discountDetails.total_usage}</strong>
                  </div>
                  <div className="admin-receipt-row">
                    <span>Unique Patients</span>
                    <strong>{discountDetails.unique_patients}</strong>
                  </div>
                  {discountDetails.type === "LOYALTY" && (
                    <div className="admin-receipt-row">
                      <span>Loyalty Threshold</span>
                      <strong>10,000 EGP</strong>
                    </div>
                  )}
                </div>

                <div className="admin-field">
                  <label className="admin-label">Search Usage History</label>
                  <input
                    className="admin-input"
                    type="text"
                    placeholder="Search by patient name, username, or date (YYYY-MM-DD)"
                    value={historySearch}
                    onChange={(e) => setHistorySearch(e.target.value)}
                  />
                </div>

                {filteredUsageHistory.length === 0 ? (
                  <div className="admin-note">
                    {historySearch.trim()
                      ? "No usage records match your search."
                      : "This discount has not been used yet."}
                  </div>
                ) : (
                  <div className="admin-table-wrap">
                    <table className="admin-table">
                      <thead>
                        <tr>
                          <th>Patient</th>
                          <th>Username</th>
                          <th>Date</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredUsageHistory.map((usage) => (
                          <tr key={usage.discount_id}>
                            <td>
                              {usage.patient_name ||
                                "Patient no longer available"}
                            </td>
                            <td>{usage.patient_username || "—"}</td>
                            <td>{usage.date}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </>
            )
          )}

          <div className="admin-actions">
            <button
              type="button"
              className="admin-btn admin-btn--secondary"
              onClick={closeDiscountModal}
            >
              Close
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

/* 5.16 Statistics */
export function AdminStatistics() {
  const stats = [
    {
      category: "Patients",
      label: "Total Patients",
      value: "—",
      sub: "Registered patients",
    },
    {
      category: "Doctors",
      label: "Total Doctors",
      value: "—",
      sub: "Active medical staff",
    },
    {
      category: "Nurses",
      label: "Total Nurses",
      value: "—",
      sub: "Active nursing staff",
    },
    {
      category: "Departments",
      label: "Total Departments",
      value: "—",
      sub: "Hospital departments",
    },
    {
      category: "Sessions",
      label: "Booked & Available",
      value: "— / —",
      sub: "Booked / Available sessions",
    },
    {
      category: "ICU",
      label: "Occupied & Available Beds",
      value: "— / —",
      sub: "Occupied / Available beds",
    },
    {
      category: "Medicines",
      label: "Available Medicines",
      value: "—",
      sub: "Active pharmacy stock",
    },
    {
      category: "Blood Bank",
      label: "Blood Bags",
      value: "— / —",
      sub: "Available / Allocated bags",
    },
    {
      category: "Finance",
      label: "Paid & Unpaid Fees",
      value: "— / —",
      sub: "Total paid / Total unpaid",
    },
  ];

  return (
    <div className="admin-page">
      <PageHeader title="Dashboard Statistics" />

      <div className="admin-grid-3">
        {stats.map((item) => (
          <div className="admin-stat-card" key={item.category}>
            <span className="admin-stat-label">{item.category}</span>
            <span className="admin-stat-value">{item.value}</span>
            <span className="admin-stat-sub">{item.sub}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* Main Admin Layout with Left Navbar */
function Admin() {
  const navigate = useNavigate();
  const { logout } = useAuth();

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <div className="admin-layout">
      <Navbar
        brandTitle="Hospital System"
        brandSubtitle="Admin Portal"
        userInfo={{ name: "Admin", role: "Administrator" }}
        sections={ADMIN_NAV_SECTIONS}
        onLogout={handleLogout}
      />
      <main className="admin-main">
        <Outlet />
      </main>
    </div>
  );
}

export default Admin;
