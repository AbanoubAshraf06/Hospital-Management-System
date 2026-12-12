import { useState, useEffect, useCallback } from "react";
import { useAuth } from "../../context/AuthContext";
import PageHeader from "../../components/PageHeader";
import Modal from "../../components/Modal";
import { formatMoney } from "../utils/formatters";

export default function PatientHealthPackages() {
  const { authFetch, isCheckingAuth } = useAuth();

  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [selectedPackage, setSelectedPackage] = useState(null);
  const [purchasing, setPurchasing] = useState(false);
  const [purchaseError, setPurchaseError] = useState("");

  const fetchPackages = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const response = await authFetch("/api/patient/health-packages");
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message || "Failed to load health packages");
      }
      setPackages(Array.isArray(result.data) ? result.data : []);
    } catch (err) {
      setError(err.message || "Failed to load health packages");
    } finally {
      setLoading(false);
    }
  }, [authFetch]);

  useEffect(() => {
    if (isCheckingAuth) return;
    let active = true;
    authFetch("/api/patient/health-packages")
      .then(async (res) => {
        const result = await res.json();
        if (!res.ok) {
          throw new Error(result.message || "Failed to load health packages");
        }
        if (active) {
          setPackages(Array.isArray(result.data) ? result.data : []);
          setError("");
        }
      })
      .catch((err) => {
        if (active) {
          setError(err.message || "Failed to load health packages");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [authFetch, isCheckingAuth]);

  const handleConfirmPurchase = async () => {
    if (!selectedPackage || purchasing) return;
    setPurchaseError("");
    setSuccessMessage("");

    try {
      setPurchasing(true);
      const response = await authFetch(
        `/api/patient/health-packages/${selectedPackage.package_id}/purchase`,
        {
          method: "POST",
          credentials: "include",
        }
      );

      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message || "Failed to order health package");
      }

      const finalStr = formatMoney(result.data?.final_price);
      setSuccessMessage(
        finalStr !== null
          ? `${result.message || "Health package ordered successfully"} (Estimated Final Price: ${finalStr} EGP)`
          : result.message || "Health package ordered successfully"
      );
      setSelectedPackage(null);
    } catch (err) {
      setPurchaseError(err.message || "Failed to order health package");
    } finally {
      setPurchasing(false);
    }
  };

  const renderDepartments = (depts) => {
    if (!Array.isArray(depts) || depts.length === 0) return "—";
    return (
      <div className="patient-actions">
        {depts.map((dept) => (
          <span
            key={dept.department_id}
            className="patient-badge patient-badge--slate"
          >
            {dept.name} ×{dept.quantity}
          </span>
        ))}
      </div>
    );
  };

  return (
    <div className="patient-page">
      <PageHeader
        title="Health Packages"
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
              onClick={fetchPackages}
            >
              Retry
            </button>
          </div>
        )}

        {loading ? (
          <div className="patient-note">Loading health packages...</div>
        ) : packages.length === 0 ? (
          <div className="patient-note">
            No health packages available at the moment.
          </div>
        ) : (
          <div className="patient-grid-2">
            {packages.map((pkg) => (
              <div className="patient-session-box" key={pkg.package_id}>
                <div className="patient-session-box-top">
                  <div>
                    <h3 className="patient-session-doctor">{pkg.total_sessions} Sessions</h3>
                  </div>
                  <span className="patient-session-price">
                    {formatMoney(pkg.price)} EGP
                  </span>
                </div>

                <div>{renderDepartments(pkg.departments)}</div>

                <div className="patient-actions">
                  <button
                    type="button"
                    className="patient-btn patient-btn--primary"
                    onClick={() => {
                      setPurchaseError("");
                      setSelectedPackage(pkg);
                    }}
                  >
                    Order Package
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <Modal
        open={Boolean(selectedPackage)}
        title="Confirm Health Package Order"
        onClose={() => {
          if (!purchasing) {
            setSelectedPackage(null);
            setPurchaseError("");
          }
        }}
      >
        <div className="patient-form-stack">
          {purchaseError && <p className="error-message">⚠ {purchaseError}</p>}

          <div className="patient-receipt">
            <div className="patient-receipt-row">
              <span>Total Sessions</span>
              <strong>{selectedPackage?.total_sessions ?? 0}</strong>
            </div>
            <div className="patient-receipt-row">
              <span>Base Price</span>
              <strong>
                {formatMoney(selectedPackage?.price) ?? "0.00"} EGP
              </strong>
            </div>
            <div>{renderDepartments(selectedPackage?.departments || [])}</div>
          </div>

          <div className="patient-note">
            An admin will later select the specific appointment times and record
            your payment with any applicable insurance and reward discounts.
          </div>

          <div className="patient-actions">
            <button
              type="button"
              className="patient-btn patient-btn--primary"
              onClick={handleConfirmPurchase}
              disabled={purchasing}
            >
              {purchasing ? "Ordering..." : "Confirm Order"}
            </button>
            <button
              type="button"
              className="patient-btn patient-btn--secondary"
              onClick={() => {
                setSelectedPackage(null);
                setPurchaseError("");
              }}
              disabled={purchasing}
            >
              Cancel
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
