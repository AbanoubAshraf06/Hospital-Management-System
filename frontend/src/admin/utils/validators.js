export function getDate() {
  const date = new Date();
  return date.toLocaleDateString("en-CA");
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