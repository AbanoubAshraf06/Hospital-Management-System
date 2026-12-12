export default function Modal({ open, title, onClose, children, prefix = "admin" }) {
  if (!open) return null;
  return (
    <div className={`${prefix}-modal-backdrop`} onClick={onClose}>
      <div className={`${prefix}-modal`} onClick={(e) => e.stopPropagation()}>
        <div className={`${prefix}-modal-header`}>
          <h3 className={`${prefix}-card-title`}>{title}</h3>
          <button
            type="button"
            className={`${prefix}-modal-close`}
            onClick={onClose}
            aria-label="Close"
          >
            &times;
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}