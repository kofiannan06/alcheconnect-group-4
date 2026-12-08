/** Populate existing card templates with safe text nodes, never user HTML. */
import { activityUrl, formatDate, formatPrice, formatTimeRange } from "./utils.js";

export function createActivityCard(template, activity) {
  const card = template.content.firstElementChild.cloneNode(true);
  card.dataset.activityId = activity.id;

  const fields = {
    title: activity.title,
    category: activity.category,
    organiser: "by " + activity.organiser,
    summary: activity.summary,
    schedule: formatDate(activity.date) + " · " +
      formatTimeRange(activity.startTime, activity.endTime),
    location: activity.location,
    price: formatPrice(activity.price)
  };
  for (const [field, value] of Object.entries(fields)) {
    const element = card.querySelector("[data-card-" + field + "]");
    if (element) element.textContent = value;
  }

  const image = card.querySelector("[data-card-image]");
  image.src = activity.image;
  image.alt = activity.imageAlt;
  for (const link of card.querySelectorAll("[data-card-title], [data-card-details]")) {
    link.href = activityUrl(activity.id);
  }
  const details = card.querySelector("[data-card-details]");
  details.setAttribute("aria-label", "View details for " + activity.title);

  const badge = card.querySelector("[data-card-badge]");
  if (badge) {
    badge.hidden = !activity.registrationDeadline && !activity.badge;
    badge.textContent = activity.registrationDeadline
      ? "Closes " + formatDate(activity.registrationDeadline)
      : activity.badge || "";
    badge.classList.toggle("card-badge--warm", Boolean(activity.registrationDeadline));
  }

  const remove = card.querySelector("[data-remove-activity]");
  if (remove) {
    remove.dataset.removeActivity = activity.id;
    remove.setAttribute("aria-label", "Remove " + activity.title + " from My activities");
  }
  const calendar = card.querySelector("[data-calendar-activity]");
  if (calendar) {
    calendar.dataset.calendarActivity = activity.id;
    calendar.setAttribute("aria-label", "Add " + activity.title + " to calendar");
  }
  return card;
}
