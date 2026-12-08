/** #11: saved activities, count and empty state. #15: calendar downloads. */
import { getActivityById } from "./data.js";
import { createActivityCard } from "./cards.js";
import { downloadActivityCalendar } from "./calendar.js";
import { getSavedActivityIds, getShortlistReadMessage, setActivitySaved, subscribeToShortlist } from "./shortlist.js";

const list = document.getElementById("saved-list");
const template = document.getElementById("saved-card-template");
const count = document.querySelector(".shortlist-count");
const empty = document.querySelector(".empty-state");
const continueExploring = document.querySelector(".continue-exploring");
const status = document.getElementById("shortlist-status");
const calendarNote = document.getElementById("calendar-time-note");

function renderShortlist() {
  const saved = getSavedActivityIds().map(getActivityById);
  list.replaceChildren(...saved.map((activity) => createActivityCard(template, activity)));
  count.textContent = String(saved.length);
  count.setAttribute("aria-label", saved.length + (saved.length === 1 ? " saved activity" : " saved activities"));
  list.hidden = saved.length === 0;
  continueExploring.hidden = saved.length === 0;
  empty.hidden = saved.length !== 0;
  calendarNote.hidden = saved.length === 0;
  return saved.length;
}

renderShortlist();
status.textContent = getShortlistReadMessage();
subscribeToShortlist(renderShortlist);

list.addEventListener("click", (event) => {
  const calendar = event.target.closest("[data-calendar-activity]");
  if (calendar) {
    try {
      const title = downloadActivityCalendar(calendar.dataset.calendarActivity);
      status.textContent = "Calendar download started for " + title + ".";
    } catch (error) {
      status.textContent = error.message;
    }
    return;
  }
  const button = event.target.closest("[data-remove-activity]");
  if (!button) return;
  const activity = getActivityById(button.dataset.removeActivity);
  if (!activity) return;
  const buttons = [...list.querySelectorAll("[data-remove-activity]")];
  const removedIndex = buttons.indexOf(button);
  const result = setActivitySaved(activity.id, false);
  if (!result.ok) {
    status.textContent = result.message;
    return;
  }
  status.textContent = activity.title + " removed. " + result.ids.length +
    (result.ids.length === 1 ? " activity remains." : " activities remain.");
  // Re-rendering removes the clicked button, so place keyboard focus sensibly.
  const remaining = list.querySelectorAll("[data-remove-activity]");
  const next = remaining[Math.min(removedIndex, remaining.length - 1)];
  (next || empty.querySelector("a")).focus({ preventScroll: true });
});
