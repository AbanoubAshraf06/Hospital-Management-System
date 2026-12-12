import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import PageHeader from "../../components/PageHeader";
import { getDate } from "../../admin/utils/validators";

const BLOOD_TYPES = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

function formatDateTime(value) {
  if (!value) return "—";
  const match = String(value).match(/^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})/);
  return match ? `${match[1]} ${match[2]}` : String(value);
}

export default function NurseBloodBank() {
  const { authFetch, isCheckingAuth } = useAuth();
  const [bloodBags, setBloodBags] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [formData, setFormData] = useState({
    blood_type: "O+",
    donation_date: "",
  });
  const [submitting, setSubmitting] = useState(false);

  const [typeFilter, setTypeFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const fetchBloodBags = async () => {
    try {
      setLoading(true);
      setError("");
      const response = await authFetch("/api/nurse/blood-bags");
      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Failed to load blood bank inventory"
        );
      }

      setBloodBags(Array.isArray(result.data) ? result.data : []);
    } catch (err) {
      setError(err.message || "Failed to load blood bank inventory");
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
        const response = await authFetch("/api/nurse/blood-bags");
        const result = await response.json();

        if (!response.ok) {
          throw new Error(
            result.message || "Failed to load blood bank inventory"
          );
        }

        if (active) {
          setBloodBags(Array.isArray(result.data) ? result.data : []);
        }
      } catch (err) {
        if (active) {
          setError(err.message || "Failed to load blood bank inventory");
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

  const handleRegisterBag = async (event) => {
    event.preventDefault();
    setError("");
    setSuccessMessage("");

    if (!BLOOD_TYPES.includes(formData.blood_type)) {
      setError("Please select a valid blood type");
      return;
    }

    if (formData.donation_date && formData.donation_date > getDate()) {
      setError("Donation date cannot be in the future");
      return;
    }

    const payload = {
      blood_type: formData.blood_type,
    };
    if (formData.donation_date) {
      payload.donation_date = formData.donation_date;
    }

    try {
      setSubmitting(true);
      const response = await authFetch("/api/nurse/blood-bags", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message || "Failed to register blood bag");
      }

      setFormData({ blood_type: formData.blood_type, donation_date: "" });
      setSuccessMessage(result.message || "Blood bag registered successfully");
      await fetchBloodBags();
    } catch (err) {
      setError(err.message || "Failed to register blood bag");
    } finally {
      setSubmitting(false);
    }
  };

  const filteredBags = bloodBags.filter((bag) => {
    if (typeFilter && bag.blood_type !== typeFilter) return false;
    if (statusFilter === "available" && bag.is_used) return false;
    if (statusFilter === "used" && !bag.is_used) return false;
    return true;
  });

  return (
    <div className="nurse-page">
      <PageHeader
        title="Blood Bank"
        subtitle="Register new blood bags and monitor blood bank inventory"
      />

      {error && <p className="error-message">⚠ {error}</p>}
      {successMessage && (
        <div className="success-message">{successMessage}</div>
      )}

      <section className="nurse-card">
        <div className="nurse-card-header">
          <div>
            <h2 className="nurse-card-title">Register New Blood Bag</h2>
            <p className="nurse-card-desc">
              Leave donation date empty to default to today&apos;s date
            </p>
          </div>
        </div>
        <form className="nurse-form-grid" onSubmit={handleRegisterBag}>
          <div className="nurse-field">
            <label className="nurse-label">Blood Type</label>
            <select
              className="nurse-select"
              value={formData.blood_type}
              onChange={(e) => {
                setError("");
                setFormData((prev) => ({
                  ...prev,
                  blood_type: e.target.value,
                }));
              }}
              disabled={submitting}
            >
              {BLOOD_TYPES.map((bt) => (
                <option key={bt} value={bt}>
                  {bt}
                </option>
              ))}
            </select>
          </div>
          <div className="nurse-field">
            <label className="nurse-label">Donation Date (Optional)</label>
            <input
              className="nurse-input"
              type="date"
              max={getDate()}
              value={formData.donation_date}
              onChange={(e) => {
                setError("");
                setFormData((prev) => ({
                  ...prev,
                  donation_date: e.target.value,
                }));
              }}
              disabled={submitting}
            />
          </div>
          <div className="nurse-actions">
            <button
              type="submit"
              className="nurse-btn nurse-btn--primary"
              disabled={submitting}
            >
              {submitting ? "Registering..." : "Add Blood Bag"}
            </button>
          </div>
        </form>
      </section>

      <section className="nurse-card">
        <div className="nurse-card-header">
          <h2 className="nurse-card-title">Blood Bank Inventory</h2>
        </div>

        <div className="nurse-toolbar" style={{ marginBottom: 16 }}>
          <div className="nurse-field">
            <label className="nurse-label">Filter by Blood Type</label>
            <select
              className="nurse-select"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
            >
              <option value="">All Blood Types</option>
              {BLOOD_TYPES.map((bt) => (
                <option key={bt} value={bt}>
                  {bt}
                </option>
              ))}
            </select>
          </div>
          <div className="nurse-field">
            <label className="nurse-label">Filter by Status</label>
            <select
              className="nurse-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="">All</option>
              <option value="available">Available</option>
              <option value="used">Used</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="nurse-note">Loading blood bank inventory...</div>
        ) : filteredBags.length === 0 ? (
          <div className="nurse-note">No blood bags found.</div>
        ) : (
          <div className="nurse-table-wrap">
            <table className="nurse-table">
              <thead>
                <tr>
                  <th>Blood Type</th>
                  <th>Donation Date</th>
                  <th>Status</th>
                  <th>Patient</th>
                  <th>ICU Room</th>
                  <th>Doctor</th>
                  <th>Admit Time</th>
                </tr>
              </thead>
              <tbody>
                {filteredBags.map((bag) => (
                  <tr key={bag.bag_id}>
                    <td>
                      <strong>{bag.blood_type}</strong>
                    </td>
                    <td>{bag.donation_date}</td>
                    <td>
                      <span
                        className={`nurse-badge ${
                          bag.is_used
                            ? "nurse-badge--slate"
                            : "nurse-badge--green"
                        }`}
                      >
                        {bag.is_used ? "Used" : "Available"}
                      </span>
                    </td>
                    <td>{bag.admission?.patient?.fullname || "—"}</td>
                    <td>
                      {bag.admission?.room
                        ? `Room ${bag.admission.room.room_num}, Floor ${bag.admission.room.floor}`
                        : "—"}
                    </td>
                    <td>{bag.admission?.doctor?.fullname || "—"}</td>
                    <td>
                      {bag.admission?.admit_time
                        ? formatDateTime(bag.admission.admit_time)
                        : "—"}
                    </td>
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
