export default function AdminFormField({ field, idPrefix, value, onChange, onBlur }) {
  const fieldId = `${idPrefix}-${field.name}`;
  return (
    <div className={`admin-field${field.fullWidth ? " admin-field--full" : ""}`}>
      <label className="admin-label" htmlFor={fieldId}>
        {field.label}
      </label>

      {field.type === "select" ? (
        <select
          id={fieldId}
          name={field.name}
          className="admin-select"
          value={value}
          onChange={onChange}
          required={field.required}
        >
          {field.options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      ) : (
        <input
          id={fieldId}
          name={field.name}
          type={field.type}
          className="admin-input"
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          required={field.required}
          maxLength={field.maxLength}
          max={field.max}
          min={field.min}
          step={field.step}
          pattern={field.pattern}
          title={field.title}
          inputMode={field.inputMode}
        />
      )}
    </div>
  );
}