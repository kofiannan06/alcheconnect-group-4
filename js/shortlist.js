/** Shared shortlist: persist valid activity IDs only, never form values. */
import { getActivityById } from "./data.js";

export const SHORTLIST_STORAGE_KEY = "alcheconnect.savedActivityIds.v1";
const listeners = new Set();
let readMessage = "";

export function getSavedActivityIds() {
  try {
    const stored = window.localStorage.getItem(SHORTLIST_STORAGE_KEY);
    const value = stored === null ? [] : JSON.parse(stored);
    if (!Array.isArray(value)) throw new TypeError("Expected an array of IDs");
    readMessage = "";
    return [...new Set(value.filter((id) =>
      typeof id === "string" && getActivityById(id)
    ))];
  } catch (error) {
    readMessage = error instanceof SyntaxError || error instanceof TypeError
      ? "Your saved list could not be read. You can start a new shortlist."
      : "Your browser could not load saved activities. Allow site storage and try again.";
    return [];
  }
}

export function getShortlistReadMessage() {
  return readMessage;
}

function notifyListeners() {
  for (const listener of listeners) listener();
}

export function setActivitySaved(id, saved) {
  if (!getActivityById(id)) {
    return { ok: false, message: "This activity is no longer available." };
  }
  const ids = getSavedActivityIds();
  const next = saved ? [...new Set([...ids, id])] : ids.filter((value) => value !== id);
  try {
    // A failed write leaves the UI unchanged instead of pretending it was saved.
    window.localStorage.setItem(SHORTLIST_STORAGE_KEY, JSON.stringify(next));
    readMessage = "";
  } catch {
    return {
      ok: false,
      message: "Your browser could not save this change. Allow site storage and try again."
    };
  }
  notifyListeners();
  return { ok: true, saved, ids: next };
}

export function subscribeToShortlist(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

// Keep already-open pages and the browser's back/forward cache in sync.
window.addEventListener("storage", (event) => {
  if (event.key === SHORTLIST_STORAGE_KEY || event.key === null) notifyListeners();
});
window.addEventListener("pageshow", () => notifyListeners());
