import { useState, useEffect, useCallback } from "react";
import { useAuth } from "../../context/AuthContext";
import PageHeader from "../../components/PageHeader";

const TYPES = { SESSION: "Sessions", ICU_ADMISSION: "ICU Admissions", HEALTH_PACKAGE: "Health Packages", MEDICINE: "Medicines" };
const na = (fmt) => (v) => (v == null ? "N/A" : fmt(v));
const num = na((v) => v.toLocaleString("en-EG", { maximumFractionDigits: 2 }));
const egp = na((v) => `${num(v)} EGP`);
const pct = na((v) => `${v.toFixed(2)}%`);
const title = (k) => k.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

const Cards = ({ items }) => (
  <div className="admin-grid-3">
    {items.map(([label, value]) => (
      <div className="admin-stat-card" key={label}>
        <span className="admin-stat-label">{label}</span>
        <span className="admin-stat-value">{value}</span>
      </div>
    ))}
  </div>
);

// columns: [heading, render(row)]
const Table = ({ heading, columns, rows }) => (
  <section className="admin-card">
    <div className="admin-card-header"><h2 className="admin-card-title">{heading}</h2></div>
    <div className="admin-table-wrap">
      <table className="admin-table">
        <thead><tr>{columns.map(([h]) => <th key={h}>{h}</th>)}</tr></thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i}>{columns.map(([h, render]) => <td key={h}>{render(row)}</td>)}</tr>
          ))}
          {!rows.length && <tr><td colSpan={columns.length}>No data</td></tr>}
        </tbody>
      </table>
    </div>
  </section>
);
const col = (key, fmt = num, label = title(key)) => [label, (r) => fmt(r[key])];
const text = (v) => v;

export default function AdminStatistics() {
  const { authFetch, isCheckingAuth } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [tab, setTab] = useState("Overview");
  const [deptSearch, setDeptSearch] = useState("");
  const [roomSearch, setRoomSearch] = useState("");

  const load = useCallback(
    () =>
      authFetch("/api/admin/statistics", { method: "GET" })
        .then(async (res) => {
          const result = await res.json();
          if (!res.ok) throw new Error(result.message || "Failed to retrieve statistics");
          setStats(result.data);
          setError("");
        })
        .catch((e) => setError(e.message))
        .finally(() => setLoading(false)),
    [authFetch],
  );

  const handleRetry = () => {
    setLoading(true);
    setError("");
    load();
  };

  useEffect(() => {
    if (!isCheckingAuth) load();
  }, [isCheckingAuth, load]);



  const renderTab = () => {
    const { users, salaries, payments, icu } = stats.managerial;
    const { revenue_by_type, departments, icu_rooms } = stats.detailed;
    const deptQuery = deptSearch.trim().toLowerCase();
    const roomQuery = roomSearch.trim();
    const filteredDepartments = departments.filter((d) => d.department_name.toLowerCase().includes(deptQuery));
    // room number matches partially, floor must match exactly
    const filteredRooms = icu_rooms.filter(
      (r) => String(r.room_num).includes(roomQuery) || String(r.floor) === roomQuery,
    );

    if (tab === "Overview") return (
      <>
        <Cards
          items={Object.entries(users)
            .filter(([k]) => k !== "total_users")
            .map(([k, v]) => [title(k), num(v)])}
        />
        <Cards items={Object.entries(icu).map(([k, v]) => [title(k), k === "occupancy_percent" ? pct(v) : num(v)])} />
      </>
    );
    if (tab === "Finance") return (
      <>
        <Cards items={Object.entries(payments).map(([k, v]) => [title(k), k === "total_payments" ? num(v) : egp(v)])} />
        <Table heading="Revenue by Payment Type" rows={revenue_by_type} columns={[
          col("type", (v) => TYPES[v] || v), col("payments_count"), col("total_revenue", egp),
          col("average_payment", egp), col("minimum_payment", egp), col("maximum_payment", egp),
          ["Share", (r) => <progress value={r.total_revenue} max={payments.total_revenue || 1} />],
        ]} />
      </>
    );
    if (tab === "Staff") return (
      <Table heading="Staff Financial Breakdown" rows={Object.keys(salaries.combined)} columns={[
        ["Statistic", title],
        ...["doctors", "nurses", "combined"].map((g) => [
          title(g), (k) => (k === "staff_count" ? num : egp)(salaries[g][k])]),
      ]} />
    );
    return (
      <>
        <input className="admin-input" placeholder="Search by department name" aria-label="Search departments"
          value={deptSearch} onChange={(e) => setDeptSearch(e.target.value)} />
        <Table heading="Department Performance" rows={filteredDepartments} columns={[
          col("department_name", text, "Department"), col("doctors_count", num, "Doctors"),
          col("total_sessions", num, "Sessions"), col("booked_sessions", num, "Booked"),
          col("unbooked_sessions", num, "Unbooked"), col("paid_bookings", num, "Paid"),
          col("unpaid_bookings", num, "Unpaid"), col("booking_rate", pct),
          col("average_rating", na((v) => `${v.toFixed(2)} / 5`)), col("ratings_count"),
        ]} />
        <input className="admin-input" placeholder="Search by room number or floor" aria-label="Search ICU rooms"
          value={roomSearch} onChange={(e) => setRoomSearch(e.target.value)} />
        <Table heading="ICU Room Performance" rows={filteredRooms} columns={[
          col("room_num", text, "Room"), col("floor", text), col("capacity"), col("busy_beds", num, "Occupied"),
          col("available_beds", num, "Available"), col("nurses_count", num, "Nurses"), col("total_admissions"),
          col("active_admissions", num, "Active"), col("discharged_admissions", num, "Discharged"),
          col("occupancy_percent", pct, "Occupancy"), col("price_per_day", egp),
          col("active_supervising_doctors", num, "Supervising Doctors"),
          col("insured_active_admissions", num, "Insured Active"),
          col("average_completed_stay_days", num, "Avg. Stay (days)"),
        ]} />
      </>
    );
  };

  return (
    <div className="admin-page">
      <PageHeader title="Dashboard Statistics" />
      {error && (
        <section className="admin-card">
          <p className="error-message">⚠ {error}</p>
          <button
            type="button"
            className="admin-btn admin-btn--secondary admin-btn--sm"
            onClick={handleRetry}
          >
            Retry
          </button>
        </section>
      )}
      <div className="admin-tabs">
        {["Overview", "Finance", "Staff", "Reports"].map((t) => (
          <button key={t} type="button" className={`admin-tab${t === tab ? " admin-tab--active" : ""}`}
            onClick={() => setTab(t)}>{t}</button>
        ))}
      </div>
      {stats ? renderTab() : loading && <div className="admin-note">Loading statistics...</div>}
    </div>
  );
}
