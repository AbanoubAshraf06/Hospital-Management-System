export default function PageHeader({ title, subtitle, action, prefix = "admin" }) {
  return (
    <header className={`${prefix}-page-header`}>
      <div>
        <h1 className={`${prefix}-page-title`}>{title}</h1>
        {subtitle && <p className={`${prefix}-page-subtitle`}>{subtitle}</p>}
      </div>
      {action && <div className={`${prefix}-actions`}>{action}</div>}
    </header>
  );
}
