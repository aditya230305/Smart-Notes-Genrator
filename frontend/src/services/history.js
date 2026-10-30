const STORAGE_KEY = "smart-notes-history";

export function readHistory() {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(stored)
      ? stored.filter((item) => item && typeof item.filename === "string" && typeof item.title === "string" && typeof item.createdAt === "string")
      : [];
  } catch {
    return [];
  }
}

export function saveHistoryEntry(entry) {
  const history = readHistory().filter((item) => item.filename !== entry.filename);
  const updated = [entry, ...history].slice(0, 100);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  return updated;
}

export function removeHistoryEntry(filename) {
  const updated = readHistory().filter((item) => item.filename !== filename);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  return updated;
}
