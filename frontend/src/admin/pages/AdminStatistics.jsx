import PageHeader from "../../components/PageHeader";

export default function AdminStatistics() {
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
