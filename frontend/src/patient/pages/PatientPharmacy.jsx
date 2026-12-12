import { useState, useEffect, useCallback } from "react";
import { useAuth } from "../../context/AuthContext";
import PageHeader from "../../components/PageHeader";
import Modal from "../../components/Modal";
import { formatMoney } from "../utils/formatters";

export default function PatientPharmacy() {
  const { authFetch, isCheckingAuth } = useAuth();

  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");

  const [selectedMedicine, setSelectedMedicine] = useState(null);
  const [quantity, setQuantity] = useState("1");
  const [orderError, setOrderError] = useState("");
  const [ordering, setOrdering] = useState(false);

  const fetchMedicines = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const response = await authFetch("/api/patient/medicines");
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message || "Failed to load available medicines");
      }
      setMedicines(Array.isArray(result.data) ? result.data : []);
    } catch (err) {
      setError(err.message || "Failed to load available medicines");
    } finally {
      setLoading(false);
    }
  }, [authFetch]);

  useEffect(() => {
    if (isCheckingAuth) return;
    let active = true;
    authFetch("/api/patient/medicines")
      .then(async (res) => {
        const result = await res.json();
        if (!res.ok) {
          throw new Error(
            result.message || "Failed to load available medicines"
          );
        }
        if (active) {
          setMedicines(Array.isArray(result.data) ? result.data : []);
          setError("");
        }
      })
      .catch((err) => {
        if (active) {
          setError(err.message || "Failed to load available medicines");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [authFetch, isCheckingAuth]);

  const categories = [
    ...new Set(medicines.map((m) => m.category).filter(Boolean)),
  ].sort();

  const filteredMedicines = medicines.filter((med) => {
    const query = searchQuery.trim().toLowerCase();
    if (query) {
      const nameMatch = (med.name || "").toLowerCase().includes(query);
      if (!nameMatch) return false;
    }
    if (
      categoryFilter &&
      (med.category || "").toLowerCase() !== categoryFilter.toLowerCase()
    ) {
      return false;
    }
    return true;
  });

  const handleOrderMedicine = async (event) => {
    event.preventDefault();
    if (!selectedMedicine || ordering) return;

    setOrderError("");
    setSuccessMessage("");

    const qty = Number(String(quantity).trim());
    if (!Number.isInteger(qty) || qty < 1 || qty > 2147483647) {
      setOrderError("Quantity must be at least 1");
      return;
    }

    try {
      setOrdering(true);
      const response = await authFetch("/api/patient/medicine-orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          medicine_id: selectedMedicine.medicine_id,
          quantity: qty,
        }),
      });

      const result = await response.json();
      if (!response.ok) {
        if (response.status === 409 || response.status === 404) {
          await fetchMedicines();
        }
        throw new Error(result.message || "Failed to place medicine order");
      }

      const finalStr = formatMoney(result.data?.final_price);
      setSuccessMessage(
        finalStr !== null
          ? `${result.message || "Medicine ordered successfully"} (Estimated Final Price: ${finalStr} EGP)`
          : result.message || "Medicine ordered successfully"
      );
      setSelectedMedicine(null);
      setQuantity("1");
    } catch (err) {
      setOrderError(err.message || "Failed to place medicine order");
    } finally {
      setOrdering(false);
    }
  };

  return (
    <div className="patient-page">
      <PageHeader
        title="Hospital Pharmacy"
        subtitle="Browse available medicines and place orders"
      />

      {successMessage && (
        <div className="success-message">{successMessage}</div>
      )}

      <section className="patient-card">
        {error && (
          <div style={{ marginBottom: 12 }}>
            <p className="error-message">⚠ {error}</p>
            <button
              type="button"
              className="patient-btn patient-btn--secondary patient-btn--sm"
              onClick={fetchMedicines}
            >
              Retry
            </button>
          </div>
        )}

        <div className="patient-toolbar" style={{ marginBottom: 16 }}>
          <div className="patient-field">
            <label className="patient-label">Search Medicine</label>
            <input
              className="patient-input"
              type="text"
              placeholder="Search by medicine name"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="patient-field">
            <label className="patient-label">Category</label>
            <select
              className="patient-select"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              <option value="">All Categories</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>

        {loading ? (
          <div className="patient-note">Loading available medicines...</div>
        ) : filteredMedicines.length === 0 ? (
          <div className="patient-note">
            {searchQuery.trim() || categoryFilter
              ? "No medicines match your search or category."
              : "No medicines available at the moment."}
          </div>
        ) : (
          <div className="patient-table-wrap">
            <table className="patient-table">
              <thead>
                <tr>
                  <th>Medicine Name</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredMedicines.map((med) => (
                  <tr key={med.medicine_id}>
                    <td>{med.name}</td>
                    <td>{med.category}</td>
                    <td>{formatMoney(med.price)} EGP</td>
                    <td>
                      <span className="patient-badge patient-badge--green">
                        Available
                      </span>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="patient-btn patient-btn--primary patient-btn--sm"
                        onClick={() => {
                          setOrderError("");
                          setQuantity("1");
                          setSelectedMedicine(med);
                        }}
                      >
                        Order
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
        open={Boolean(selectedMedicine)}
        title="Order Medicine"
        onClose={() => {
          if (!ordering) {
            setSelectedMedicine(null);
            setOrderError("");
          }
        }}
      >
        <form className="patient-form-stack" onSubmit={handleOrderMedicine}>
          {orderError && <p className="error-message">⚠ {orderError}</p>}

          <div className="patient-receipt">
            <div className="patient-receipt-row">
              <span>Medicine</span>
              <strong>{selectedMedicine?.name}</strong>
            </div>
            <div className="patient-receipt-row">
              <span>Category</span>
              <strong>{selectedMedicine?.category}</strong>
            </div>
            <div className="patient-receipt-row">
              <span>Unit Price</span>
              <strong>
                {formatMoney(selectedMedicine?.price) ?? "0.00"} EGP
              </strong>
            </div>
          </div>

          <div className="patient-field">
            <label className="patient-label">Quantity *</label>
            <input
              className="patient-input"
              type="number"
              min={1}
              max={2147483647}
              step={1}
              value={quantity}
              onChange={(e) => {
                setOrderError("");
                setQuantity(e.target.value);
              }}
              disabled={ordering}
            />
          </div>

          <div className="patient-note">
            Estimated Total:{" "}
            <strong>
              {formatMoney(
                (Number(selectedMedicine?.price) || 0) *
                  (Number(quantity) > 0 ? Number(quantity) : 0)
              ) ?? "0.00"}{" "}
              EGP
            </strong>{" "}
            (applicable insurance &amp; reward discounts will be calculated).
          </div>

          <div className="patient-actions">
            <button
              type="submit"
              className="patient-btn patient-btn--primary"
              disabled={ordering}
            >
              {ordering ? "Placing Order..." : "Confirm Order"}
            </button>
            <button
              type="button"
              className="patient-btn patient-btn--secondary"
              onClick={() => {
                setSelectedMedicine(null);
                setOrderError("");
              }}
              disabled={ordering}
            >
              Cancel
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
