export function formatSessionDateTime(value) {
  if (!value) return "—";
  const match = String(value).match(/^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})/);
  if (match) {
    return `${match[1]} ${match[2]}`;
  }
  return String(value);
}

export function toDateTimeLocalInput(value) {
  if (!value) return "";
  const match = String(value).match(/^(\d{4}-\d{2}-\d{2}T\d{2}:\d{2})/);
  return match ? match[1] : "";
}

export function formatDiscountType(type) {
  if (type === "FIRST_PAYMENT") return "First Payment";
  if (type === "LOYALTY") return "Loyalty";
  return null;
}

export function formatMoney(value) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) {
    return null;
  }
  return Number(value).toFixed(2);
}

export function renderRewardDiscountBadge(percent, discountType) {
  if (percent === null || percent === undefined) {
    return "—";
  }
  if (percent === 0) {
    return <span className="admin-badge admin-badge--slate">0%</span>;
  }
  const typeLabel = formatDiscountType(discountType);
  return (
    <div className="admin-discount-cell">
      <span className="admin-badge admin-badge--purple">{percent}%</span>
      {typeLabel && <span className="admin-discount-type">{typeLabel}</span>}
    </div>
  );
}

export function renderInsuranceBadge(percent) {
  if (percent === null || percent === undefined) {
    return "—";
  }
  if (percent === 0) {
    return <span className="admin-badge admin-badge--slate">0%</span>;
  }
  return <span className="admin-badge admin-badge--blue">{percent}%</span>;
}