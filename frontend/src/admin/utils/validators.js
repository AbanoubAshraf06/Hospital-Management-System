export function getDate() {
  const date = new Date();
  return date.toLocaleDateString("en-CA");
}

// Value for <input type="datetime-local"> : today's date, at the next full
// hour (plus an optional number of extra hours). Used as the default value.
export function getDateTimeLocal(extraHours = 0) {
  const date = new Date();
  date.setHours(date.getHours() + 1 + extraHours, 0, 0, 0);
  const pad = (n) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function trimFormData(data, fields = null) {
  const trimmed = { ...data };
  if (fields) {
    for (const field of fields) {
      if (field.type !== "password" && typeof trimmed[field.name] === "string") {
        trimmed[field.name] = trimmed[field.name].trim();
      }
    }
    return trimmed;
  }
  for (const key of Object.keys(trimmed)) {
    if (typeof trimmed[key] === "string") {
      trimmed[key] = trimmed[key].trim();
    }
  }
  return trimmed;
}