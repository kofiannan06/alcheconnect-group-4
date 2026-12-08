/** Add details links and shortlist behaviour to static or dynamically rendered cards. */
import { activities, getActivityById } from "./data.js";
import { activityUrl, registrationUrl } from "./utils.js";
import { getSavedActivityIds, getShortlistReadMessage, setActivitySaved, subscribeToShortlist } from "./shortlist.js";

const grid = document.querySelector(".activity-grid");
const featuredActivity = activities.find((activity) => activity.featured);
const status = document.createElement("p");
status.className = "sr-only";
status.setAttribute("role", "status");
status.setAttribute("aria-live", "polite");
grid.before(status);

function showStatus(message, error = false) {
  status.textContent = message;
  status.className = error ? "shortlist-status" : "sr-only";
}

function syncCards() {
  const saved = new Set(getSavedActivityIds());
  for (const card of grid.querySelectorAll(".activity-card")) {
    // Issue #8 supplies IDs. The merged static UI can be identified by its title.
    const title = card.querySelector(".card-title");
    const activity = getActivityById(card.dataset.activityId) ||
      activities.find((item) => item.title === title?.textContent.replace(/\s+/g, " ").trim());
    if (!activity) continue;
    card.dataset.activityId = activity.id;
    const titleLink = title?.querySelector("a");
    if (titleLink) titleLink.href = activityUrl(activity.id);
    const register = card.querySelector(".card-cta");
    if (register) register.href = registrationUrl(activity.id);
    const button = card.querySelector(".shortlist-btn");
    if (!button) continue;
    const isSaved = saved.has(activity.id);
    button.dataset.saveActivity = activity.id;
    button.setAttribute("aria-pressed", String(isSaved));
    button.setAttribute("aria-label", (isSaved ? "Remove " : "Save ") +
      activity.title + (isSaved ? " from My activities" : " to My activities"));
    const icon = button.querySelector("img");
    if (icon) icon.src = "assets/images/icons/" + (isSaved ? "check.svg" : "bookmark.svg");
  }
  const featuredLink = document.querySelector(".featured-cta");
  if (featuredLink && featuredActivity) featuredLink.href = activityUrl(featuredActivity.id);
}

syncCards();
const readMessage = getShortlistReadMessage();
if (readMessage) showStatus(readMessage, true);
subscribeToShortlist(syncCards);
grid.addEventListener("click", (event) => {
  const button = event.target.closest("[data-save-activity]");
  if (!button) return;
  const activity = getActivityById(button.dataset.saveActivity);
  if (!activity) return;
  const result = setActivitySaved(activity.id, !getSavedActivityIds().includes(activity.id));
  showStatus(result.ok
    ? activity.title + (result.saved ? " saved to My activities." : " removed from My activities.")
    : result.message, !result.ok);
});

// Filtering in issue #8 replaces the cards; delegation and this observer keep
// every new bookmark connected without changing the search controller.
new MutationObserver(syncCards).observe(grid, { childList: true });
