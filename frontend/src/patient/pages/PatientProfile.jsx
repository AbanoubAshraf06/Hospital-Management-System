import { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import PageHeader from "../../components/PageHeader";
import { getDate } from "../../admin/utils/validators";

const BLOOD_TYPES = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

const INITIAL_PROFILE_FORM = {
  fname: "",
  lname: "",
  email: "",
  phone: "",
  bdate: "",
  gender: "M",
  governorate: "",
  city: "",
  street: "",
  blood_type: "",
  emergency_phone: "",
};

const INITIAL_PASSWORD_FORM = {
  current_password: "",
  new_password: "",
  confirm_password: "",
};

function profileToForm(data) {
  if (!data) return INITIAL_PROFILE_FORM;
  return {
    fname: data.fname ?? "",
    lname: data.lname ?? "",
    email: data.email ?? "",
    phone: data.phone ?? "",
    bdate: data.bdate ?? "",
    gender: data.gender ?? "M",
    governorate: data.governorate ?? "",
    city: data.city ?? "",
    street: data.street ?? "",
    blood_type: data.blood_type ?? "",
    emergency_phone: data.emergency_phone ?? "",
  };
}

export default function PatientProfile() {
  const { authFetch, isCheckingAuth } = useAuth();

  const [profile, setProfile] = useState(null);
  const [insurance, setInsurance] = useState(null);
  const [medicalRecord, setMedicalRecord] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [formData, setFormData] = useState(INITIAL_PROFILE_FORM);
  const [updating, setUpdating] = useState(false);

  const [passwordData, setPasswordData] = useState(INITIAL_PASSWORD_FORM);
  const [updatingPassword, setUpdatingPassword] = useState(false);

  useEffect(() => {
    if (isCheckingAuth) return;

    let isMounted = true;

    (async () => {
      try {
        setLoading(true);
        setError("");

        const [profileRes, insuranceRes, recordRes] = await Promise.all([
          authFetch("/api/patient/profile"),
          authFetch("/api/patient/insurance"),
          authFetch("/api/patient/medical-record"),
        ]);

        const profileResult = await profileRes.json();
        if (!profileRes.ok) {
          throw new Error(profileResult.message || "Failed to load profile");
        }

        const insuranceResult = await insuranceRes.json();
        const recordResult = await recordRes.json();

        if (!isMounted) return;

        setProfile(profileResult.data);
        setFormData(profileToForm(profileResult.data));
        setInsurance(insuranceRes.ok ? insuranceResult.data : null);
        setMedicalRecord(recordRes.ok ? recordResult.data : null);
      } catch (err) {
        if (isMounted) {
          setError(err.message || "Failed to load patient profile");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    })();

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

  const handleUpdateProfile = async (event) => {
    event.preventDefault();
    if (updating) return;

    setError("");
    setSuccessMessage("");

    const nullableFields = new Set([
      "governorate",
      "city",
      "street",
      "blood_type",
      "emergency_phone",
    ]);

    const payload = {};
    for (const [key, rawValue] of Object.entries(formData)) {
      const trimmed = typeof rawValue === "string" ? rawValue.trim() : rawValue;
      const original = profile?.[key] ?? "";

      if (trimmed !== original) {
        if (nullableFields.has(key)) {
          payload[key] = trimmed === "" ? null : trimmed;
        } else {
          if (trimmed === "") {
            setError(`${key} cannot be empty`);
            return;
          }
          payload[key] = trimmed;
        }
      }
    }

    if (Object.keys(payload).length === 0) {
      setError("At least one field must be modified");
      return;
    }

    if (payload.bdate && payload.bdate > getDate()) {
      setError("Birth date cannot be in the future");
      return;
    }

    if (payload.phone && !/^\d{10,15}$/.test(payload.phone)) {
      setError("Phone number must be 10 to 15 digits");
      return;
    }

    if (
      payload.emergency_phone &&
      !/^\d{10,15}$/.test(payload.emergency_phone)
    ) {
      setError("Emergency phone must be 10 to 15 digits");
      return;
    }

    try {
      setUpdating(true);
      const response = await authFetch("/api/patient/profile", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(payload),
      });

      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message || "Failed to update profile");
      }

      setProfile(result.data);
      setFormData(profileToForm(result.data));
      setSuccessMessage(result.message || "Patient profile updated successfully");

      // Refresh medical record in case blood_type or emergency_phone changed
      try {
        const recRes = await authFetch("/api/patient/medical-record");
        if (recRes.ok) {
          const recResult = await recRes.json();
          setMedicalRecord(recResult.data);
        }
      } catch {
        // ignore secondary refresh error
      }
    } catch (err) {
      setError(err.message || "Failed to update profile");
    } finally {
      setUpdating(false);
    }
  };

  const handleUpdatePassword = async (event) => {
    event.preventDefault();
    if (updatingPassword) return;

    setError("");
    setSuccessMessage("");

    if (
      !passwordData.current_password?.trim() ||
      !passwordData.new_password?.trim() ||
      !passwordData.confirm_password?.trim()
    ) {
      setError("All password fields are required");
      return;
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
      const response = await authFetch("/api/patient/profile/password", {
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
        throw new Error(result.message || "Failed to change password");
      }

      setPasswordData(INITIAL_PASSWORD_FORM);
      setSuccessMessage(result.message || "Password changed successfully");
    } catch (err) {
      setError(err.message || "Failed to change password");
    } finally {
      setUpdatingPassword(false);
    }
  };

  const initials = profile
    ? `${profile.fname?.trim()?.[0] || ""}${profile.lname?.trim()?.[0] || ""}`.toUpperCase() ||
      "PT"
    : "PT";

  const fullName = profile?.fullname || "Patient";

  const profileInfoItems = [
    {
      label: "Username",
      value: profile?.username ? `@${profile.username}` : "—",
    },
    { label: "Email", value: profile?.email || "—" },
    { label: "Phone", value: profile?.phone || "—" },
    { label: "Birth Date", value: profile?.bdate || "—" },
    {
      label: "Gender",
      value:
        profile?.gender === "M"
          ? "Male"
          : profile?.gender === "F"
            ? "Female"
            : "—",
    },
    { label: "Blood Type", value: profile?.blood_type || "—" },
    { label: "Emergency Phone", value: profile?.emergency_phone || "—" },
    { label: "Governorate", value: profile?.governorate || "—" },
    { label: "City", value: profile?.city || "—" },
    { label: "Street", value: profile?.street || "—" },
    { label: "Member Since", value: profile?.created_at || "—" },
  ];

  const renderMedicalList = (items) => {
    if (!Array.isArray(items) || items.length === 0) {
      return <span className="patient-note">None recorded</span>;
    }
    return (
      <div className="patient-actions">
        {items.map((item) => (
          <span key={item} className="patient-badge patient-badge--slate">
            {item}
          </span>
        ))}
      </div>
    );
  };

  return (
    <div className="patient-page">
      <PageHeader title="My Profile & Medical Record" />

      {error && <p className="error-message">⚠ {error}</p>}
      {successMessage && (
        <div className="success-message">{successMessage}</div>
      )}

      {/* Profile Hero */}
      <section className="patient-card">
        {loading || isCheckingAuth ? (
          <div className="patient-note">Loading profile...</div>
        ) : (
          <div className="patient-profile-hero">
            <div className="patient-profile-avatar">{initials}</div>

            <div className="patient-profile-meta">
              <h3>{fullName}</h3>

              <div className="patient-profile-submeta">
                {profileInfoItems.map((item) => (
                  <div className="patient-profile-info-item" key={item.label}>
                    <span className="patient-label">{item.label}</span>
                    <span className="patient-profile-info-value">
                      {item.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Insurance & Medical Record */}
      <div className="patient-grid-2">
        <section className="patient-card">
          <div className="patient-card-header">
            <h2 className="patient-card-title">My Insurance</h2>
          </div>

          {loading ? (
            <div className="patient-note">Loading insurance...</div>
          ) : !insurance ? (
            <div className="patient-note">No insurance plan assigned.</div>
          ) : (
            <div className="patient-receipt">
              <div className="patient-receipt-row">
                <span>Company Name</span>
                <strong>{insurance.company_name}</strong>
              </div>
              <div className="patient-receipt-row">
                <span>Company Email</span>
                <strong>{insurance.company_email || "—"}</strong>
              </div>
              <div className="patient-receipt-row">
                <span>Coverage Percentage</span>
                <span className="patient-badge patient-badge--blue">
                  {insurance.coverage_percent}%
                </span>
              </div>
            </div>
          )}
        </section>

        <section className="patient-card">
          <div className="patient-card-header">
            <h2 className="patient-card-title">Medical Record</h2>
          </div>

          {loading ? (
            <div className="patient-note">Loading medical record...</div>
          ) : !medicalRecord ? (
            <div className="patient-note">Medical record unavailable.</div>
          ) : (
            <div className="patient-form-stack">
              <div className="patient-receipt">
                <div className="patient-receipt-row">
                  <span>Blood Type</span>
                  <strong>{medicalRecord.blood_type || "—"}</strong>
                </div>
                <div className="patient-receipt-row">
                  <span>Emergency Phone</span>
                  <strong>{medicalRecord.emergency_phone || "—"}</strong>
                </div>
              </div>

              <div className="patient-field">
                <span className="patient-label">Allergies</span>
                {renderMedicalList(medicalRecord.allergies)}
              </div>

              <div className="patient-field">
                <span className="patient-label">Chronic Diseases</span>
                {renderMedicalList(medicalRecord.chronic_diseases)}
              </div>

              <div className="patient-field">
                <span className="patient-label">Previous Surgeries</span>
                {renderMedicalList(medicalRecord.previous_surgeries)}
              </div>

              <div className="patient-field">
                <span className="patient-label">Current Medications</span>
                {renderMedicalList(medicalRecord.current_medications)}
              </div>
            </div>
          )}
        </section>
      </div>

      {/* Update Profile & Change Password */}
      <div className="patient-grid-2">
        <section className="patient-card">
          <div className="patient-card-header">
            <h2 className="patient-card-title">Update Profile Details</h2>
          </div>
          <form className="patient-form-grid" onSubmit={handleUpdateProfile}>
            <div className="patient-field">
              <label className="patient-label">First Name</label>
              <input
                className="patient-input"
                type="text"
                name="fname"
                maxLength={50}
                value={formData.fname}
                onChange={handleChange}
                disabled={updating}
              />
            </div>

            <div className="patient-field">
              <label className="patient-label">Last Name</label>
              <input
                className="patient-input"
                type="text"
                name="lname"
                maxLength={50}
                value={formData.lname}
                onChange={handleChange}
                disabled={updating}
              />
            </div>

            <div className="patient-field">
              <label className="patient-label">Email</label>
              <input
                className="patient-input"
                type="email"
                name="email"
                maxLength={100}
                value={formData.email}
                onChange={handleChange}
                disabled={updating}
              />
            </div>

            <div className="patient-field">
              <label className="patient-label">Phone</label>
              <input
                className="patient-input"
                type="tel"
                name="phone"
                maxLength={15}
                value={formData.phone}
                onChange={handleChange}
                disabled={updating}
              />
            </div>

            <div className="patient-field">
              <label className="patient-label">Birth Date</label>
              <input
                className="patient-input"
                type="date"
                name="bdate"
                max={getDate()}
                value={formData.bdate}
                onChange={handleChange}
                disabled={updating}
              />
            </div>

            <div className="patient-field">
              <label className="patient-label">Gender</label>
              <select
                className="patient-select"
                name="gender"
                value={formData.gender}
                onChange={handleChange}
                disabled={updating}
              >
                <option value="M">Male</option>
                <option value="F">Female</option>
              </select>
            </div>

            <div className="patient-field">
              <label className="patient-label">Blood Type</label>
              <select
                className="patient-select"
                name="blood_type"
                value={formData.blood_type}
                onChange={handleChange}
                disabled={updating}
              >
                <option value="">Not specified</option>
                {BLOOD_TYPES.map((bt) => (
                  <option key={bt} value={bt}>
                    {bt}
                  </option>
                ))}
              </select>
            </div>

            <div className="patient-field">
              <label className="patient-label">Emergency Phone</label>
              <input
                className="patient-input"
                type="tel"
                name="emergency_phone"
                maxLength={15}
                placeholder="10-15 digits"
                value={formData.emergency_phone}
                onChange={handleChange}
                disabled={updating}
              />
            </div>

            <div className="patient-field">
              <label className="patient-label">Governorate</label>
              <input
                className="patient-input"
                type="text"
                name="governorate"
                maxLength={100}
                value={formData.governorate}
                onChange={handleChange}
                disabled={updating}
              />
            </div>

            <div className="patient-field">
              <label className="patient-label">City</label>
              <input
                className="patient-input"
                type="text"
                name="city"
                maxLength={100}
                value={formData.city}
                onChange={handleChange}
                disabled={updating}
              />
            </div>

            <div className="patient-field patient-field--full">
              <label className="patient-label">Street</label>
              <input
                className="patient-input"
                type="text"
                name="street"
                maxLength={255}
                value={formData.street}
                onChange={handleChange}
                disabled={updating}
              />
            </div>

            <div className="patient-actions">
              <button
                type="submit"
                className="patient-btn patient-btn--primary"
                disabled={updating}
              >
                {updating ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </form>
        </section>

        <section className="patient-card">
          <div className="patient-card-header">
            <h2 className="patient-card-title">Change Password</h2>
          </div>
          <form className="patient-form-stack" onSubmit={handleUpdatePassword}>
            <div className="patient-field">
              <label className="patient-label">Current Password</label>
              <input
                className="patient-input"
                type="password"
                name="current_password"
                value={passwordData.current_password}
                onChange={handlePasswordChange}
                disabled={updatingPassword}
              />
            </div>

            <div className="patient-field">
              <label className="patient-label">New Password</label>
              <input
                className="patient-input"
                type="password"
                name="new_password"
                value={passwordData.new_password}
                onChange={handlePasswordChange}
                disabled={updatingPassword}
              />
            </div>

            <div className="patient-field">
              <label className="patient-label">Confirm New Password</label>
              <input
                className="patient-input"
                type="password"
                name="confirm_password"
                value={passwordData.confirm_password}
                onChange={handlePasswordChange}
                disabled={updatingPassword}
              />
            </div>

            <div className="patient-actions">
              <button
                type="submit"
                className="patient-btn patient-btn--primary"
                disabled={updatingPassword}
              >
                {updatingPassword ? "Updating..." : "Update Password"}
              </button>
            </div>
          </form>
        </section>
      </div>
    </div>
  );
}
