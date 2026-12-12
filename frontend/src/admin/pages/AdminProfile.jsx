import { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import PageHeader from "../../components/PageHeader";
import AdminFormField from "../components/AdminFormField";
import { getDate, trimFormData } from "../utils/validators";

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
export default function AdminProfile() {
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
          setError(
            err.message || "Something went wrong while fetching profile",
          );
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
            throw new Error(
              result.message || "Username or email already exists",
            );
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
            throw new Error(
              result.message || "Account changed, please try again",
            );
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
    ? `${profile.fname?.trim()?.[0] || ""}${profile.lname?.trim()?.[0] || ""}`.toUpperCase() ||
      "AD"
    : "AD";

  const fullName = profile
    ? `${profile.fname || ""} ${profile.lname || ""}`.trim()
    : "Beshoy Mores";

  return (
    <div className="admin-page">
      <PageHeader title="My Profile" />

      {error && <p className="error-message">⚠ {error}</p>}

      {successMessage && (
        <div className="success-message">{successMessage}</div>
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
                    <span className="admin-profile-info-value">
                      {item.value}
                    </span>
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
