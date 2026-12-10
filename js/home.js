/**
 * Home page dynamic data wiring and category links.
 * Populates hero stats, featured activity link, category cards, and starter
 * activity cards from js/data.js using document.createElement (no innerHTML).
 */

import { activities, categories, getActivityById } from "./data.js";
import {
  activityUrl,
  formatDate,
  formatPrice,
  formatTimeRange,
  parseActivityDate
} from "./utils.js";

/* --------------------------------------------------------------------------
   1. Configuration & Helpers
   -------------------------------------------------------------------------- */
const STARTER_ACTIVITY_IDS = [
  "pottery",
  "sunrise-social-run",
  "good-neighbour-project"
];

const CATEGORY_ICONS = {
  "Arts & culture": "assets/images/icons/spark-lime.svg",
  Community: "assets/images/icons/bookmark-brand.svg",
  Technology: "assets/images/icons/arrow-brand.svg",
  "Sports & wellbeing": "assets/images/icons/clock.svg"
};

const DEFAULT_CATEGORY_ICON = "assets/images/icons/spark-lime.svg";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function createEl(tag, className, text) {
  const element = document.createElement(tag);
  if (className) {
    element.className = className;
  }
  if (text !== undefined) {
    element.textContent = text;
  }
  return element;
}

function createIcon(src, width, height) {
  const img = document.createElement("img");
  img.src = src;
  img.width = width;
  img.height = height;
  img.alt = "";
  return img;
}

function formatFeaturedSchedule(activity) {
  const parsed = parseActivityDate(activity.date);
  let dateLabel = formatDate(activity.date);

  if (parsed) {
    const dateObj = new Date(parsed.year, parsed.month - 1, parsed.day);
    const weekday = WEEKDAYS[dateObj.getDay()] || "";
    dateLabel = weekday ? `${weekday}, ${dateLabel}` : dateLabel;
  }

  const timeLabel = formatTimeRange(activity.startTime, activity.endTime);
  return `${dateLabel} · ${timeLabel} · ${activity.location}`;
}

function formatActivityCount(count) {
  return count === 1 ? "1 activity" : `${count} activities`;
}

function categoryExploreUrl(categoryName) {
  return `explore.html?category=${encodeURIComponent(categoryName)}`;
}

/* --------------------------------------------------------------------------
   2. Hero Stats & Featured Activity
   -------------------------------------------------------------------------- */
function renderHeroStats() {
  const activitiesStat = document.querySelector('[data-stat="activities"]');
  const categoriesStat = document.querySelector('[data-stat="categories"]');
  const priceStat = document.querySelector('[data-stat="price"]');

  if (activitiesStat) {
    activitiesStat.textContent = String(activities.length);
  }

  if (categoriesStat) {
    categoriesStat.textContent = String(categories.length);
  }

  if (priceStat && activities.length > 0) {
    const allFree = activities.every((activity) => activity.price === 0);
    if (allFree) {
      priceStat.textContent = "Free";
    } else {
      const minPrice = Math.min(...activities.map((activity) => activity.price));
      priceStat.textContent = minPrice === 0 ? "Free+" : `From $${minPrice}`;
    }
  }
}

function renderFeaturedHero() {
  const heroContainer = document.getElementById("featured-hero-card");
  const featured = activities.find((activity) => activity.featured);
  if (!heroContainer || !featured) return;

  const photo = createEl("img");
  photo.src = featured.image;
  photo.alt = featured.imageAlt;

  const caption = createEl("a", "image-caption");
  caption.href = activityUrl(featured.id);

  caption.append(
    createEl("span", "caption-label", "Featured activity"),
    createEl("h2", "", featured.title)
  );

  const meta = createEl("p");
  meta.append(
    createIcon("assets/images/icons/calendar.svg", 16, 16),
    document.createTextNode(formatFeaturedSchedule(featured))
  );
  caption.append(meta);

  heroContainer.replaceChildren(photo, caption);
}

/* --------------------------------------------------------------------------
   3. Category Cards (Link Directly to Filtered Explore Views)
   -------------------------------------------------------------------------- */
function createCategoryCard(categoryName, count) {
  const card = createEl("a", "category-card");
  card.href = categoryExploreUrl(categoryName);

  const iconWrap = createEl("span", "category-icon");
  iconWrap.append(
    createIcon(CATEGORY_ICONS[categoryName] || DEFAULT_CATEGORY_ICON, 20, 20)
  );

  const arrow = createEl("span", "category-arrow", "↗");
  arrow.setAttribute("aria-hidden", "true");

  card.append(
    iconWrap,
    createEl("span", "category-name", categoryName),
    createEl("span", "category-count", formatActivityCount(count)),
    arrow
  );

  return card;
}

function renderCategoryCards() {
  const categoryGrid = document.getElementById("home-category-grid");
  if (!categoryGrid) return;

  const fragment = document.createDocumentFragment();

  categories.forEach((categoryName) => {
    const count = activities.filter(
      (activity) => activity.category === categoryName
    ).length;
    fragment.append(createCategoryCard(categoryName, count));
  });

  categoryGrid.replaceChildren(fragment);
}

/* --------------------------------------------------------------------------
   4. Starter Activity Cards
   -------------------------------------------------------------------------- */
function getStarterActivities() {
  const selected = STARTER_ACTIVITY_IDS.map((id) => getActivityById(id)).filter(
    Boolean
  );

  if (selected.length > 0) {
    return selected;
  }

  return activities.filter((activity) => !activity.featured).slice(0, 3);
}

function createStarterActivityCard(activity) {
  const article = createEl("article", "activity-card");
  article.dataset.activityId = activity.id;

  const image = createEl("img", "activity-image");
  image.src = activity.image;
  image.alt = activity.imageAlt;

  const info = createEl("div", "activity-info");
  info.append(
    createEl("p", "activity-category", activity.category),
    createEl("h3", "", activity.title),
    createEl("p", "activity-description", activity.summary)
  );

  const detailsList = createEl("ul", "activity-details");

  const scheduleItem = createEl("li");
  scheduleItem.append(
    createIcon("assets/images/icons/calendar.svg", 17, 17),
    createEl(
      "span",
      "",
      `${formatDate(activity.date)} · ${formatTimeRange(
        activity.startTime,
        activity.endTime
      )}`
    )
  );

  const locationItem = createEl("li");
  locationItem.append(
    createIcon("assets/images/icons/pin.svg", 17, 17),
    createEl("span", "", activity.location)
  );

  detailsList.append(scheduleItem, locationItem);
  info.append(detailsList);

  const footer = createEl("div", "card-footer");
  footer.append(createEl("span", "activity-price", formatPrice(activity.price)));

  const detailsLink = createEl("a", "details-link");
  detailsLink.href = activityUrl(activity.id);
  const arrow = createEl("span", "", "→");
  arrow.setAttribute("aria-hidden", "true");
  detailsLink.append(document.createTextNode("View details "), arrow);
  footer.append(detailsLink);

  info.append(footer);
  article.append(image, info);
  return article;
}

function renderStarterActivities() {
  const activityGrid = document.getElementById("home-activity-grid");
  if (!activityGrid) return;

  const fragment = document.createDocumentFragment();
  getStarterActivities().forEach((activity) => {
    fragment.append(createStarterActivityCard(activity));
  });

  activityGrid.replaceChildren(fragment);
}

/* --------------------------------------------------------------------------
   5. Initialise Home Page
   -------------------------------------------------------------------------- */
renderHeroStats();
renderFeaturedHero();
renderCategoryCards();
renderStarterActivities();
