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
    { label: "Qualification", value: profile?.qualification || "—" },
    { label: "Hire Date", value: profile?.hire_date || "—" },
    { label: "Created At", value: profile?.created_at || "—" },
  ];
}

export default function DoctorProfile() {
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
        const response = await authFetch("/api/doctor/profile");
        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || "Failed to load doctor profile");
        }

        if (active) {
          setProfile(result.data);
        }
      } catch (err) {
        if (active) {
          setError(err.message || "Failed to load doctor profile");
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
      const response = await authFetch("/api/doctor/profile", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to update doctor profile");
      }

      setProfile(result.data);
      setFormData(INITIAL_PROFILE_FORM);
      setSuccessMessage(
        result.message || "Doctor profile updated successfully",
      );
    } catch (err) {
      setError(err.message || "Failed to update doctor profile");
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
      const response = await authFetch("/api/doctor/profile/password", {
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
      "DR"
    : "DR";

  const fullName = profile
    ? profile.fullname || `${profile.fname || ""} ${profile.lname || ""}`.trim()
    : "Doctor";

  const profileInfoItems = getProfileInfoItems(profile);

  return (
    <div className="doctor-page">
      <PageHeader title="My Profile" />

      {error && <p className="error-message">⚠ {error}</p>}

      {successMessage && (
        <div className="success-message">{successMessage}</div>
      )}

      {/* Personal Info Hero Card (same style as Admin & Patient) */}
      <section className="doctor-card">
        {loading || isCheckingAuth ? (
          <p className="doctor-page-subtitle">Loading profile...</p>
        ) : (
          <div className="doctor-profile-hero">
            <div className="doctor-profile-avatar">{initials}</div>

            <div className="doctor-profile-meta">
              <h3>{fullName}</h3>

              <div className="doctor-profile-submeta">
                {profileInfoItems.map((item) => (
                  <div className="doctor-profile-info-item" key={item.label}>
                    <span className="doctor-label">{item.label}</span>
                    <span className="doctor-profile-info-value">
                      {item.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Department, Clinic & Salary Cards under Personal Info */}
      {!loading && profile && (
        <div style={{display: "flex", flexDirection:"column", gap:"10px"}}>
          <div className="doctor-grid-2">
            <div className="doctor-stat-card">
              <span className="doctor-stat-label">Department</span>
              <span className="doctor-stat-value">
                {profile.department ? profile.department.name : "Not Assigned"}
              </span>
              <span className="doctor-stat-sub">
                {profile.department?.is_manager
                  ? "Department Manager"
                  : "Assigned department"}
              </span>
            </div>

            <div className="doctor-stat-card">
              <span className="doctor-stat-label">Assigned Clinic</span>
              <span className="doctor-stat-value">
                {profile.clinic
                  ? `Room ${profile.clinic.room_num}`
                  : "Not Assigned"}
              </span>
              <span className="doctor-stat-sub">
                {profile.clinic
                  ? `Floor ${profile.clinic.floor}`
                  : "No clinic assigned"}
              </span>
            </div>
          </div>
          <div className="doctor-grid-3">
            <div className="doctor-stat-card">
              <span className="doctor-stat-label">Base Salary</span>
              <span className="doctor-stat-value">{profile.salary} EGP</span>
            </div>

            <div className="doctor-stat-card">
              <span className="doctor-stat-label">Incentives / Deductions</span>
              <span className="doctor-stat-value">
                +{profile.incentives} / -{profile.deductions}
              </span>
            </div>
            <div className="doctor-stat-card">
              <span className="doctor-stat-label">Net Salary</span>
              <span className="doctor-stat-value">
                {profile.salary + profile.incentives - profile.deductions}{" "}
                EGP
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Update Profile & Change Password */}
      <div className="doctor-grid-2">
        <section className="doctor-card">
          <div className="doctor-card-header">
            <div>
              <h2 className="doctor-card-title">Update your profile details</h2>
            </div>
          </div>
          <form className="doctor-form-grid" onSubmit={handleUpdateProfile}>
            <div className="doctor-field">
              <label className="doctor-label" htmlFor="doc-fname">
                First Name
              </label>
              <input
                id="doc-fname"
                name="fname"
                className="doctor-input"
                type="text"
                maxLength={30}
                value={formData.fname}
                onChange={handleChange}
                onBlur={handleBlur}
                disabled={updating}
              />
            </div>

            <div className="doctor-field">
              <label className="doctor-label" htmlFor="doc-lname">
                Last Name
              </label>
              <input
                id="doc-lname"
                name="lname"
                className="doctor-input"
                type="text"
                maxLength={30}
                value={formData.lname}
                onChange={handleChange}
                onBlur={handleBlur}
                disabled={updating}
              />
            </div>

            <div className="doctor-field">
              <label className="doctor-label" htmlFor="doc-email">
                Email
              </label>
              <input
                id="doc-email"
                name="email"
                className="doctor-input"
                type="email"
                maxLength={50}
                value={formData.email}
                onChange={handleChange}
                onBlur={handleBlur}
                disabled={updating}
              />
            </div>

            <div className="doctor-field">
              <label className="doctor-label" htmlFor="doc-phone">
                Phone
              </label>
              <input
                id="doc-phone"
                name="phone"
                className="doctor-input"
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

            <div className="doctor-field">
              <label className="doctor-label" htmlFor="doc-bdate">
                Birth Date
              </label>
              <input
                id="doc-bdate"
                name="bdate"
                className="doctor-input"
                type="date"
                max={getDate()}
                value={formData.bdate}
                onChange={handleChange}
                disabled={updating}
              />
            </div>

            <div className="doctor-field">
              <label className="doctor-label" htmlFor="doc-gender">
                Gender
              </label>
              <select
                id="doc-gender"
                name="gender"
                className="doctor-select"
                value={formData.gender}
                onChange={handleChange}
                disabled={updating}
              >
                <option value="">Keep Current</option>
                <option value="M">Male</option>
                <option value="F">Female</option>
              </select>
            </div>

            <div className="doctor-field">
              <label className="doctor-label" htmlFor="doc-gov">
                Governorate
              </label>
              <input
                id="doc-gov"
                name="governorate"
                className="doctor-input"
                type="text"
                maxLength={50}
                value={formData.governorate}
                onChange={handleChange}
                onBlur={handleBlur}
                disabled={updating}
              />
            </div>

            <div className="doctor-field">
              <label className="doctor-label" htmlFor="doc-city">
                City
              </label>
              <input
                id="doc-city"
                name="city"
                className="doctor-input"
                type="text"
                maxLength={50}
                value={formData.city}
                onChange={handleChange}
                onBlur={handleBlur}
                disabled={updating}
              />
            </div>

            <div className="doctor-field doctor-field--full">
              <label className="doctor-label" htmlFor="doc-street">
                Street
              </label>
              <input
                id="doc-street"
                name="street"
                className="doctor-input"
                type="text"
                maxLength={50}
                value={formData.street}
                onChange={handleChange}
                onBlur={handleBlur}
                disabled={updating}
              />
            </div>

            <div className="doctor-actions">
              <button
                type="submit"
                className="doctor-btn doctor-btn--primary"
                disabled={updating}
              >
                {updating ? "Please wait..." : "Save Changes"}
              </button>
            </div>
          </form>
        </section>

        <section className="doctor-card">
          <div className="doctor-card-header">
            <div>
              <h2 className="doctor-card-title">Change Password</h2>
            </div>
          </div>
          <form className="doctor-form-stack" onSubmit={handleUpdatePassword}>
            <div className="doctor-field">
              <label className="doctor-label" htmlFor="doc-curr-pass">
                Current Password
              </label>
              <input
                id="doc-curr-pass"
                className="doctor-input"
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
            <div className="doctor-field">
              <label className="doctor-label" htmlFor="doc-new-pass">
                New Password
              </label>
              <input
                id="doc-new-pass"
                className="doctor-input"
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
            <div className="doctor-field">
              <label className="doctor-label" htmlFor="doc-confirm-pass">
                Confirm New Password
              </label>
              <input
                id="doc-confirm-pass"
                className="doctor-input"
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
            <div className="doctor-actions">
              <button
                type="submit"
                className="doctor-btn doctor-btn--primary"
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
