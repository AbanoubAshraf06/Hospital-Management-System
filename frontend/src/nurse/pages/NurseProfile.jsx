import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import PageHeader from "../../components/PageHeader";
import { getDate } from "../../admin/utils/validators";

const INITIAL_PROFILE_FORM = {
  fname: "",
  lname: "",
  email: "",
  phone: "",
  bdate: "",
  gender: "",
  governorate: "",
  city: "",
  street: "",
};

const INITIAL_PASSWORD_FORM = {
  current_password: "",
  new_password: "",
  confirm_password: "",
};

function formatGender(gender) {
  if (gender === "M") return "Male";
  if (gender === "F") return "Female";
  return "—";
}

function getProfileInfoItems(profile) {
  const address = [profile?.governorate, profile?.city, profile?.street]
    .filter(Boolean)
    .join(", ");

  return [
    {
      label: "Username",
      value: profile?.username ? `@${profile.username}` : "—",
    },
    { label: "Phone", value: profile?.phone || "—" },
    { label: "Email", value: profile?.email || "—" },
    { label: "Birth Date", value: profile?.bdate || "—" },
    { label: "Gender", value: formatGender(profile?.gender) },
    { label: "Address", value: address || "—" },
    { label: "Hire Date", value: profile?.hire_date || "—" },
    { label: "Created At", value: profile?.created_at || "—" },
  ];
}

export default function NurseProfile() {
  const { authFetch, isCheckingAuth } = useAuth();

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [formData, setFormData] = useState(INITIAL_PROFILE_FORM);
  const [updating, setUpdating] = useState(false);

  const [passwordData, setPasswordData] = useState(INITIAL_PASSWORD_FORM);
  const [updatingPassword, setUpdatingPassword] = useState(false);

  useEffect(() => {
    if (isCheckingAuth) return;

    let active = true;

    (async () => {
      try {
        setLoading(true);
        setError("");
        const response = await authFetch("/api/nurse/profile");
        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || "Failed to load nurse profile");
        }

        if (active) {
          setProfile(result.data);
        }
      } catch (err) {
        if (active) {
          setError(err.message || "Failed to load nurse profile");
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

  const handleChange = (event) => {
    const { name, value } = event.target;
    setError("");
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

  const handleUpdateProfile = async (event) => {
    event.preventDefault();
    setError("");
    setSuccessMessage("");

    const payload = {};
    for (const [key, rawValue] of Object.entries(formData)) {
      const value = typeof rawValue === "string" ? rawValue.trim() : rawValue;
      if (value !== "" && value !== (profile?.[key] ?? "")) {
        payload[key] = value;
      }
    }

    if (Object.keys(payload).length === 0) {
      setError("At least one field must be provided for update");
      return;
    }

    if (payload.fname && payload.fname.length > 30) {
      setError("First name must not exceed 30 characters");
      return;
    }
    if (payload.lname && payload.lname.length > 30) {
      setError("Last name must not exceed 30 characters");
      return;
    }
    if (payload.email) {
      if (
        payload.email.length > 50 ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email)
      ) {
        setError("Please enter a valid email (max 50 characters)");
        return;
      }
    }
    if (payload.phone && !/^01[0125][0-9]{8}$/.test(payload.phone)) {
      setError("Enter a valid Egyptian phone number (e.g. 01012345678)");
      return;
    }
    if (payload.bdate && payload.bdate > getDate()) {
      setError("Birth date cannot be in the future");
      return;
    }
    for (const key of ["governorate", "city", "street"]) {
      if (payload[key] && payload[key].length > 50) {
        setError(`${key} must not exceed 50 characters`);
        return;
      }
    }

    try {
      setUpdating(true);
      const response = await authFetch("/api/nurse/profile", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to update nurse profile");
      }

      setProfile(result.data);
      setFormData(INITIAL_PROFILE_FORM);
      setSuccessMessage(result.message || "Nurse profile updated successfully");
    } catch (err) {
      setError(err.message || "Failed to update nurse profile");
    } finally {
      setUpdating(false);
    }
  };

  const handleUpdatePassword = async (event) => {
    event.preventDefault();
    setError("");
    setSuccessMessage("");

    const { current_password, new_password, confirm_password } = passwordData;

    if (
      !current_password.trim() ||
      !new_password.trim() ||
      !confirm_password.trim()
    ) {
      setError("All password fields are required");
      return;
    }
    if (new_password.length < 8) {
      setError("Password must be at least 8 characters");
      return;
    }
    if (new TextEncoder().encode(new_password).length > 72) {
      setError("Password must not exceed 72 bytes");
      return;
    }
    if (new_password === current_password) {
      setError("New password must be different");
      return;
    }
    if (new_password !== confirm_password) {
      setError("New password and confirm password do not match");
      return;
    }

    try {
      setUpdatingPassword(true);
      const response = await authFetch("/api/nurse/profile/password", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          current_password,
          new_password,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to update password");
      }

      setPasswordData(INITIAL_PASSWORD_FORM);
      setSuccessMessage(result.message || "Password changed successfully");
    } catch (err) {
      setError(err.message || "Failed to update password");
    } finally {
      setUpdatingPassword(false);
    }
  };

  const initials = profile
    ? `${profile.fname?.trim()?.[0] || ""}${profile.lname?.trim()?.[0] || ""}`.toUpperCase() ||
      "NR"
    : "NR";

  const fullName = profile
    ? profile.fullname || `${profile.fname || ""} ${profile.lname || ""}`.trim()
    : "Nurse";

  const profileInfoItems = getProfileInfoItems(profile);

  return (
    <div className="nurse-page">
      <PageHeader title="My Profile" />

      {error && <p className="error-message">⚠ {error}</p>}

      {successMessage && (
        <div className="success-message">{successMessage}</div>
      )}

      {/* Personal Info Hero Card */}
      <section className="nurse-card">
        {loading || isCheckingAuth ? (
          <p className="nurse-page-subtitle">Loading profile...</p>
        ) : (
          <div className="nurse-profile-hero">
            <div className="nurse-profile-avatar">{initials}</div>

            <div className="nurse-profile-meta">
              <h3>{fullName}</h3>

              <div className="nurse-profile-submeta">
                {profileInfoItems.map((item) => (
                  <div className="nurse-profile-info-item" key={item.label}>
                    <span className="nurse-label">{item.label}</span>
                    <span className="nurse-profile-info-value">
                      {item.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Assigned ICU Room, Salary & Incentives/Deductions */}
      {!loading && profile && (
        <div className="nurse-grid-3">
          <div className="nurse-stat-card">
            <span className="nurse-stat-label">Assigned ICU Room</span>
            <span className="nurse-stat-value">
              {profile.location
                ? `Room ${profile.location.room_num}`
                : "Not Assigned"}
            </span>
            <span className="nurse-stat-sub">
              {profile.location
                ? `Floor ${profile.location.floor}`
                : "No ICU room assigned"}
            </span>
          </div>

          <div className="nurse-stat-card">
            <span className="nurse-stat-label">Base Salary</span>
            <span className="nurse-stat-value">{profile.salary} EGP</span>
            <span className="nurse-stat-sub">Monthly salary</span>
          </div>

          <div className="nurse-stat-card">
            <span className="nurse-stat-label">Incentives / Deductions</span>
            <span className="nurse-stat-value">
              +{profile.incentives} / -{profile.deductions}
            </span>
            <span className="nurse-stat-sub">
              EGP (Net:{" "}
              {profile.salary + profile.incentives - profile.deductions} EGP)
            </span>
          </div>
        </div>
      )}

      {/* Update Profile & Change Password */}
      <div className="nurse-grid-2">
        <section className="nurse-card">
          <div className="nurse-card-header">
            <div>
              <h2 className="nurse-card-title">Update your profile details</h2>
            </div>
          </div>
          <form className="nurse-form-grid" onSubmit={handleUpdateProfile}>
            <div className="nurse-field">
              <label className="nurse-label" htmlFor="nurse-fname">
                First Name
              </label>
              <input
                id="nurse-fname"
                name="fname"
                className="nurse-input"
                type="text"
                maxLength={30}
                value={formData.fname}
                onChange={handleChange}
                onBlur={handleBlur}
                disabled={updating}
              />
            </div>

            <div className="nurse-field">
              <label className="nurse-label" htmlFor="nurse-lname">
                Last Name
              </label>
              <input
                id="nurse-lname"
                name="lname"
                className="nurse-input"
                type="text"
                maxLength={30}
                value={formData.lname}
                onChange={handleChange}
                onBlur={handleBlur}
                disabled={updating}
              />
            </div>

            <div className="nurse-field">
              <label className="nurse-label" htmlFor="nurse-email">
                Email
              </label>
              <input
                id="nurse-email"
                name="email"
                className="nurse-input"
                type="email"
                maxLength={50}
                value={formData.email}
                onChange={handleChange}
                onBlur={handleBlur}
                disabled={updating}
              />
            </div>

            <div className="nurse-field">
              <label className="nurse-label" htmlFor="nurse-phone">
                Phone
              </label>
              <input
                id="nurse-phone"
                name="phone"
                className="nurse-input"
                type="tel"
                maxLength={11}
                pattern="01[0125][0-9]{8}"
                title="Enter a valid Egyptian phone number"
                inputMode="numeric"
                value={formData.phone}
                onChange={handleChange}
                onBlur={handleBlur}
                disabled={updating}
              />
            </div>

            <div className="nurse-field">
              <label className="nurse-label" htmlFor="nurse-bdate">
                Birth Date
              </label>
              <input
                id="nurse-bdate"
                name="bdate"
                className="nurse-input"
                type="date"
                max={getDate()}
                value={formData.bdate}
                onChange={handleChange}
                disabled={updating}
              />
            </div>

            <div className="nurse-field">
              <label className="nurse-label" htmlFor="nurse-gender">
                Gender
              </label>
              <select
                id="nurse-gender"
                name="gender"
                className="nurse-select"
                value={formData.gender}
                onChange={handleChange}
                disabled={updating}
              >
                <option value="">Keep Current</option>
                <option value="M">Male</option>
                <option value="F">Female</option>
              </select>
            </div>

            <div className="nurse-field">
              <label className="nurse-label" htmlFor="nurse-gov">
                Governorate
              </label>
              <input
                id="nurse-gov"
                name="governorate"
                className="nurse-input"
                type="text"
                maxLength={50}
                value={formData.governorate}
                onChange={handleChange}
                onBlur={handleBlur}
                disabled={updating}
              />
            </div>

            <div className="nurse-field">
              <label className="nurse-label" htmlFor="nurse-city">
                City
              </label>
              <input
                id="nurse-city"
                name="city"
                className="nurse-input"
                type="text"
                maxLength={50}
                value={formData.city}
                onChange={handleChange}
                onBlur={handleBlur}
                disabled={updating}
              />
            </div>

            <div className="nurse-field nurse-field--full">
              <label className="nurse-label" htmlFor="nurse-street">
                Street
              </label>
              <input
                id="nurse-street"
                name="street"
                className="nurse-input"
                type="text"
                maxLength={50}
                value={formData.street}
                onChange={handleChange}
                onBlur={handleBlur}
                disabled={updating}
              />
            </div>

            <div className="nurse-actions">
              <button
                type="submit"
                className="nurse-btn nurse-btn--primary"
                disabled={updating}
              >
                {updating ? "Please wait..." : "Save Changes"}
              </button>
            </div>
          </form>
        </section>

        <section className="nurse-card">
          <div className="nurse-card-header">
            <div>
              <h2 className="nurse-card-title">Change Password</h2>
            </div>
          </div>
          <form className="nurse-form-stack" onSubmit={handleUpdatePassword}>
            <div className="nurse-field">
              <label className="nurse-label" htmlFor="nurse-curr-pass">
                Current Password
              </label>
              <input
                id="nurse-curr-pass"
                className="nurse-input"
                type="password"
                value={passwordData.current_password}
                onChange={(e) => {
                  setError("");
                  setPasswordData((prev) => ({
                    ...prev,
                    current_password: e.target.value,
                  }));
                }}
                disabled={updatingPassword}
              />
            </div>
            <div className="nurse-field">
              <label className="nurse-label" htmlFor="nurse-new-pass">
                New Password
              </label>
              <input
                id="nurse-new-pass"
                className="nurse-input"
                type="password"
                value={passwordData.new_password}
                onChange={(e) => {
                  setError("");
                  setPasswordData((prev) => ({
                    ...prev,
                    new_password: e.target.value,
                  }));
                }}
                disabled={updatingPassword}
              />
            </div>
            <div className="nurse-field">
              <label className="nurse-label" htmlFor="nurse-confirm-pass">
                Confirm New Password
              </label>
              <input
                id="nurse-confirm-pass"
                className="nurse-input"
                type="password"
                value={passwordData.confirm_password}
                onChange={(e) => {
                  setError("");
                  setPasswordData((prev) => ({
                    ...prev,
                    confirm_password: e.target.value,
                  }));
                }}
                disabled={updatingPassword}
              />
            </div>
            <div className="nurse-actions">
              <button
                type="submit"
                className="nurse-btn nurse-btn--primary"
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
