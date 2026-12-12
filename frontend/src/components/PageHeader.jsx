export default function PageHeader({ title, subtitle, action }) {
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
