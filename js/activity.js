/** #10: details by ID. #11: save/remove. #15: calendar download. */
import { activities, getActivityById } from "./data.js";
import { createActivityCard } from "./cards.js";
import { downloadActivityCalendar } from "./calendar.js";
import { formatDate, formatDuration, formatPrice, formatTimeRange, registrationUrl } from "./utils.js";
import { getSavedActivityIds, getShortlistReadMessage, setActivitySaved, subscribeToShortlist } from "./shortlist.js";

const activity = getActivityById(new URLSearchParams(window.location.search).get("id"));
const content = document.getElementById("activity-content");
const related = document.querySelector(".related-activities");
const mobileAction = document.querySelector(".mobile-action");
const loading = document.getElementById("activity-loading");
const notFound = document.getElementById("activity-not-found");

if (!activity) {
  loading.hidden = true;
  notFound.hidden = false;
  document.body.classList.add("activity-unavailable");
  document.title = "Activity not found | ALCHEConnect";
  document.querySelector('meta[name="description"]').content =
    "Choose an activity from Explore to see its details.";
  notFound.querySelector("h1").focus({ preventScroll: true });
} else {
  const duration = formatDuration(activity.startTime, activity.endTime);
  const fields = {
    title: activity.title,
    category: activity.category,
    summary: activity.summary,
    organiser: "by " + activity.organiser,
    description: activity.description,
    price: formatPrice(activity.price),
    date: formatDate(activity.date, true),
    shortDate: formatDate(activity.date),
    time: formatTimeRange(activity.startTime, activity.endTime) +
      (duration ? " · " + duration : ""),
    location: activity.location
  };
  for (const [field, value] of Object.entries(fields)) {
    for (const element of document.querySelectorAll('[data-activity-field="' + field + '"]')) {
      element.textContent = value;
    }
  }

  const photo = document.querySelector("[data-activity-image]");
  photo.src = activity.image;
  photo.alt = activity.imageAlt;
  document.querySelector(".experience-note").hidden = !activity.beginnerFriendly;
  const deadline = document.querySelector(".deadline-notice");
  deadline.hidden = !activity.registrationDeadline;
  deadline.textContent = activity.registrationDeadline
    ? "Register interest by " + formatDate(activity.registrationDeadline, true) : "";

  for (const [field, values] of [
    ["expectations", activity.expectations],
    ["preparation", activity.preparation]
  ]) {
    const list = document.querySelector('[data-activity-list="' + field + '"]');
    list.replaceChildren(...values.map((value) => {
      const item = document.createElement("li");
      item.textContent = value;
      return item;
    }));
    list.closest(".about-subsection").hidden = values.length === 0;
  }

  for (const link of document.querySelectorAll("[data-register-activity]")) {
    link.href = registrationUrl(activity.id);
    link.setAttribute("aria-label", "Register interest in " + activity.title);
  }
  const others = activities.filter((item) => item.id !== activity.id && !item.featured);
  const suggestions = [
    ...others.filter((item) => item.category === activity.category),
    ...others.filter((item) => item.category !== activity.category)
  ].slice(0, 3);
  const template = document.getElementById("suggestion-template");
  document.querySelector(".suggestion-grid").replaceChildren(
    ...suggestions.map((item) => createActivityCard(template, item))
  );

  const saveButton = document.getElementById("save-activity");
  const status = document.getElementById("activity-status");
  function updateSaveButton() {
    const saved = getSavedActivityIds().includes(activity.id);
    saveButton.setAttribute("aria-pressed", String(saved));
    saveButton.textContent = saved ? "Saved to My activities" : "Save to My activities";
    saveButton.setAttribute("aria-label",
      (saved ? "Remove " : "Save ") + activity.title +
      (saved ? " from My activities" : " to My activities"));
  }
  updateSaveButton();
  status.textContent = getShortlistReadMessage();
  subscribeToShortlist(updateSaveButton);
  saveButton.addEventListener("click", () => {
    const saved = getSavedActivityIds().includes(activity.id);
    const result = setActivitySaved(activity.id, !saved);
    status.textContent = result.ok
      ? activity.title + (result.saved ? " saved to My activities." : " removed from My activities.")
      : result.message;
  });
  document.getElementById("download-calendar").addEventListener("click", () => {
    try {
      const title = downloadActivityCalendar(activity.id);
      status.textContent = "Calendar download started for " + title + ".";
    } catch (error) {
      status.textContent = error.message;
    }
  });

  document.title = activity.title + " | ALCHEConnect";
  document.querySelector('meta[name="description"]').content = activity.summary;
  loading.hidden = true;
  content.hidden = false;
  related.hidden = suggestions.length === 0;
  mobileAction.hidden = false;
}
