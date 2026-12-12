export function formatDateTime(value) {
  if (!value) return "—";
  const match = String(value).match(/^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})/);
  if (match) {
    return `${match[1]} ${match[2]}`;
  }
  return String(value);
}

export function formatMoney(value) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) {
    return null;
  }
  return Number(value).toFixed(2);
}

export function formatDiscountType(type) {
  if (type === "FIRST_PAYMENT") return "First Payment";
  if (type === "LOYALTY") return "Loyalty";
  return null;
}

export function renderRewardDiscountBadge(percent, discountType) {
  if (percent === null || percent === undefined) {
    return "—";
  }
  if (percent === 0) {
    return <span className="patient-badge patient-badge--slate">0%</span>;
  }
  const typeLabel = formatDiscountType(discountType);
  return (
    <div className="patient-discount-cell">
      <span className="patient-badge patient-badge--purple">{percent}%</span>
      {typeLabel && <span className="patient-discount-type">{typeLabel}</span>}
    </div>
  );
}

export function renderInsuranceBadge(percent) {
  if (percent === null || percent === undefined) {
    return "—";
  }
  if (percent === 0) {
    return <span className="patient-badge patient-badge--slate">0%</span>;
  }
  return <span className="patient-badge patient-badge--blue">{percent}%</span>;
}
