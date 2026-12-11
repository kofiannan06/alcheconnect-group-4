/**
 * Explore page search, filtering, sorting, safe highlighting, text
 * normalisation, and custom UI controls.
 * Renders cards from js/data.js using document.createElement (no innerHTML).
 */

import { activities } from "./data.js";

/* --------------------------------------------------------------------------
   1. Data & State
   -------------------------------------------------------------------------- */
const browseActivities = activities.filter((activity) => !activity.featured);
const featuredActivity = activities.find((activity) => activity.featured);

// Match the two activities shown as saved in the Figma Explore layout
// until localStorage shortlist persistence is wired in its own issue.
const initialShortlistIds = new Set(["pottery", "sunrise-social-run"]);

const sortLabels = {
  recommended: "Sort: Recommended",
  "closing-soon": "Sort: Closing soon",
  soonest: "Sort: Soonest date",
  "a-z": "Sort: A–Z"
};

const state = {
  query: "",
  tab: "all",
  sort: "recommended",
  categories: [],
  commitments: [],
  interests: [],
  freeOnly: false,
  beginnerOnly: false
};

/* --------------------------------------------------------------------------
   2. DOM References
   -------------------------------------------------------------------------- */
const searchForm = document.querySelector(".search-form");
const searchInput = document.getElementById("activity-search");
const presetLinks = document.querySelectorAll(".popular-searches__link");
const featuredSection = document.getElementById("featured-section");
const featuredContainer = document.getElementById("featured-container");

const tabButtons = Array.from(document.querySelectorAll(".tab-btn"));
const interestCheckboxes = Array.from(
  document.querySelectorAll('input[name="interest"]')
);
const clearInterestsBtn = document.getElementById("clear-interests");
const filterForm = document.querySelector(".filter-form");
const filterSidebar = document.getElementById("filter-sidebar");
const filterBackdrop = document.querySelector(".filter-backdrop");
const mobileFilterBtn = document.getElementById("mobile-filter-btn");
const mobileFilterLabel = document.querySelector(".mobile-filter-btn__label");
const filterCloseBtn = document.querySelector(".filter-close-btn");
const filterDoneBtn = document.querySelector(".filter-done-btn");

const sortDropdown = document.querySelector(".sort-dropdown");
const sortTrigger = document.getElementById("sort-trigger");
const sortTriggerLabel = document.querySelector(".sort-trigger__label");
const sortMenu = document.getElementById("sort-menu");
const sortOptions = Array.from(document.querySelectorAll(".sort-option"));

const resultsCount = document.getElementById("results-count");
const activityGrid = document.getElementById("activity-grid");
const resultsEnd = document.querySelector(".results-end");

/* --------------------------------------------------------------------------
   3. Formatting Helpers
   -------------------------------------------------------------------------- */
const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec"
];

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function formatShortDate(isoDate) {
  const parts = isoDate.split("-");
  const monthIndex = Number(parts[1]) - 1;
  const day = Number(parts[2]);
  return `${day} ${MONTHS[monthIndex] || ""}`.trim();
}

function formatWeekdayDate(isoDate) {
  const [year, month, day] = isoDate.split("-").map(Number);
  const dateObj = new Date(year, month - 1, day);
  const weekday = WEEKDAYS[dateObj.getDay()] || "";
  return `${weekday}, ${formatShortDate(isoDate)}`;
}

function parseClockTime(hhmm) {
  const [hourStr, minuteStr] = hhmm.split(":");
  const hour24 = Number(hourStr);
  const minute = Number(minuteStr);
  const period = hour24 >= 12 ? "PM" : "AM";
  const hour12 = hour24 % 12 || 12;
  const clock =
    minute > 0 ? `${hour12}:${String(minute).padStart(2, "0")}` : `${hour12}`;
  return { clock, period };
}

function formatTimeRange(startTime, endTime) {
  const start = parseClockTime(startTime);
  const end = parseClockTime(endTime);
  if (start.period === end.period) {
    return `${start.clock}–${end.clock} ${end.period}`;
  }
  return `${start.clock} ${start.period}–${end.clock} ${end.period}`;
}

function formatSchedule(activity) {
  return `${formatShortDate(activity.date)} · ${formatTimeRange(
    activity.startTime,
    activity.endTime
  )}`;
}

function formatPrice(price) {
  return price === 0 ? "Free" : `$${price}`;
}

function getCardBadge(activity) {
  if (activity.registrationDeadline) {
    return {
      text: `Closes ${formatShortDate(activity.registrationDeadline)}`,
      warm: true
    };
  }
  if (activity.badge) {
    return { text: activity.badge, warm: false };
  }
  return null;
}

/* --------------------------------------------------------------------------
   4. Text Normalisation, Safe Regex Search & Highlighting
   -------------------------------------------------------------------------- */
/**
 * Normalise display and searchable text by collapsing repeated whitespace,
 * tabs, and line breaks into a single space, removing stray spaces before
 * standard punctuation, and trimming the ends.
 */
function normalizeText(value) {
  if (typeof value !== "string") return "";
  return value
    .replace(/\s+/g, " ")
    .replace(/\s+([,.;:!?])/g, "$1")
    .trim();
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function getSearchTerms(rawQuery) {
  const normalized = normalizeText(rawQuery);
  if (!normalized) return [];

  const seen = new Set();
  const uniqueTerms = [];

  for (const word of normalized.split(" ")) {
    const lower = word.toLowerCase();
    if (!seen.has(lower)) {
      seen.add(lower);
      uniqueTerms.push(word);
    }
  }

  // Match longer search terms before shorter prefixes when highlighting.
  return uniqueTerms.sort((a, b) => b.length - a.length);
}

function buildSearchRegexes(rawQuery) {
  const words = normalizeText(rawQuery).split(" ").filter(Boolean);
  return words.map((word) => new RegExp(escapeRegExp(word), "i"));
}

function buildHighlightRegex(rawQuery) {
  const terms = getSearchTerms(rawQuery);
  if (terms.length === 0) return null;
  const pattern = terms.map((term) => escapeRegExp(term)).join("|");
  return new RegExp(pattern, "gi");
}

/**
 * Safely render text with matched terms wrapped in <mark class="search-highlight">.
 * Builds Text nodes and <mark> elements via DOM APIs only (never innerHTML),
 * so HTML or script characters in user input can never execute.
 */
function createHighlightedFragment(text, highlightRegex) {
  const fragment = document.createDocumentFragment();
  if (!text) return fragment;

  if (!highlightRegex) {
    fragment.append(document.createTextNode(text));
    return fragment;
  }

  highlightRegex.lastIndex = 0;
  let lastIndex = 0;
  let match = highlightRegex.exec(text);

  while (match !== null) {
    const matchText = match[0];
    const matchStart = match.index;

    if (matchText.length === 0) {
      highlightRegex.lastIndex += 1;
      match = highlightRegex.exec(text);
      continue;
    }

    if (matchStart > lastIndex) {
      fragment.append(
        document.createTextNode(text.slice(lastIndex, matchStart))
      );
    }

    const mark = document.createElement("mark");
    mark.className = "search-highlight";
    mark.textContent = matchText;
    fragment.append(mark);

    lastIndex = matchStart + matchText.length;
    match = highlightRegex.exec(text);
  }

  if (lastIndex < text.length) {
    fragment.append(document.createTextNode(text.slice(lastIndex)));
  }

  return fragment;
}

function matchesSearch(activity, regexes) {
  if (regexes.length === 0) {
    return true;
  }

  const searchableText = normalizeText(
    [
      activity.title,
      activity.summary,
      activity.description,
      activity.category,
      activity.organiser,
      activity.location,
      activity.badge || ""
    ].join(" ")
  );

  // Every search word must match somewhere, regardless of word order or case.
  return regexes.every((regex) => regex.test(searchableText));
}

/* --------------------------------------------------------------------------
   5. Filtering & Sorting Pipeline
   -------------------------------------------------------------------------- */
function getFilteredActivities() {
  const searchRegexes = buildSearchRegexes(state.query);
  // While the featured banner is hidden during a search, include the featured
  // event in the searchable pool so users can still find it by keyword.
  const sourceList =
    searchRegexes.length > 0 ? activities : browseActivities;

  return sourceList.filter((activity) => {
  // Discovery tab filter
if (state.tab === "for-you") {
  if (state.interests.length > 0) {
    const activityCategory = activity.category.toLowerCase();

    const matchesInterest = state.interests.some(
      (interest) => interest.toLowerCase() === activityCategory
    );

    if (!matchesInterest) {
      return false;
    }
  } else if (!activity.recommended) {
    // If no interests are selected, use the existing editorial recommendations.
    return false;
  }
}

    // Category checkboxes (OR within selected categories, case-insensitive)
    if (state.categories.length > 0) {
      const activityCategory = activity.category.toLowerCase();
      const matchedCategory = state.categories.some(
        (selected) => selected.toLowerCase() === activityCategory
      );
      if (!matchedCategory) {
        return false;
      }
    }

    // Commitment checkboxes
    if (state.commitments.length > 0) {
      if (!state.commitments.includes(activity.commitment)) {
        return false;
      }
    }

    // Cost checkbox
    if (state.freeOnly && activity.price !== 0) {
      return false;
    }

    // Experience checkbox
    if (state.beginnerOnly && !activity.beginnerFriendly) {
      return false;
    }

    // Safe regex search
    return matchesSearch(activity, searchRegexes);
  });
}

function sortActivities(list) {
  // Always sort a copy so the shared data array keeps its original order.
  const copy = [...list];

  if (state.sort === "closing-soon") {
    return copy.sort((a, b) => {
      if (a.registrationDeadline && b.registrationDeadline) {
        return a.registrationDeadline.localeCompare(b.registrationDeadline);
      }
      if (a.registrationDeadline) return -1;
      if (b.registrationDeadline) return 1;
      return a.date.localeCompare(b.date);
    });
  }

  if (state.sort === "soonest") {
    return copy.sort((a, b) => {
      const dateCompare = a.date.localeCompare(b.date);
      if (dateCompare !== 0) return dateCompare;
      return a.startTime.localeCompare(b.startTime);
    });
  }

  if (state.sort === "a-z") {
    return copy.sort((a, b) => a.title.localeCompare(b.title));
  }

  // Default: "recommended" keeps featured/recommended picks prioritized,
  // preserving catalogue order for items with the same priority.
  return copy.sort((a, b) => {
    if (a.recommended === b.recommended) return 0;
    return a.recommended ? -1 : 1;
  });
}

/* --------------------------------------------------------------------------
   6. DOM Creation Helpers (document.createElement only)
   -------------------------------------------------------------------------- */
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

function createFeaturedCard(activity) {
  const article = createEl("article", "featured-card");
  article.dataset.activityId = activity.id;

  const story = createEl("div", "featured-story");

  const kicker = createEl("p", "featured-kicker");
  kicker.append(
    createIcon("assets/images/icons/spark-lime.svg", 16, 16),
    createEl("span", "", "THE CAMPUS EDIT  /  FEATURED THIS WEEK")
  );
  story.append(kicker);

  const heading = createEl("h2", "featured-title");
  heading.id = "featured-heading";
  heading.append(
    createEl("span", "", "A little curiosity."),
    createEl("span", "", "A whole new circle.")
  );
  story.append(heading);

  story.append(
    createEl("p", "featured-description", normalizeText(activity.summary))
  );

  const meta = createEl("p", "featured-meta");
  const metaText = `${formatWeekdayDate(activity.date)}  ·  ${formatTimeRange(
    activity.startTime,
    activity.endTime
  )}  ·  ${normalizeText(activity.location)}`;
  meta.append(
    createIcon("assets/images/icons/clock.svg", 16, 16),
    createEl("span", "", metaText)
  );
  story.append(meta);

  const actions = createEl("div", "featured-actions");
  const cta = createEl("a", "featured-cta");
  cta.href = `activity.html?id=${encodeURIComponent(activity.id)}`;
  cta.append(
    createIcon("assets/images/icons/arrow-dark.svg", 18, 18),
    createEl("span", "", "Explore the event")
  );

  const entryLabel =
    activity.price === 0 ? "Free entry" : formatPrice(activity.price);
  actions.append(cta, createEl("span", "featured-price", entryLabel));
  story.append(actions);

  const media = createEl("div", "featured-media");
  const photo = document.createElement("img");
  photo.src = activity.image;
  photo.alt = activity.imageAlt;
  media.append(photo);

  article.append(story, media);
  return article;
}

function renderFeaturedBanner() {
  if (!featuredSection || !featuredContainer || !featuredActivity) return;
  featuredContainer.replaceChildren(createFeaturedCard(featuredActivity));
}

function updateFeaturedVisibility() {
  if (!featuredSection) return;
  const isSearching = state.query.trim().length > 0;
  featuredSection.hidden = isSearching || !featuredActivity;
}

function createActivityCard(activity, highlightRegex = null) {
  const card = createEl("article", "activity-card");
  card.dataset.activityId = activity.id;

  const cleanTitle = normalizeText(activity.title);
  const cleanCategory = normalizeText(activity.category);
  const cleanOrganiser = normalizeText(activity.organiser);
  const cleanSummary = normalizeText(activity.summary);
  const cleanLocation = normalizeText(activity.location);

  // Card image banner
  const media = createEl("div", "card-media");

  const photo = createEl("img", "card-image");
  photo.src = activity.image;
  photo.alt = normalizeText(activity.imageAlt);
  media.append(photo);

  const badgeInfo = getCardBadge(activity);
  if (badgeInfo) {
    const badgeClass = badgeInfo.warm
      ? "card-badge card-badge--warm"
      : "card-badge";
    const badgeEl = createEl("span", badgeClass);
    const badgeText = normalizeText(badgeInfo.text);
    if (!badgeInfo.warm && highlightRegex) {
      badgeEl.append(createHighlightedFragment(badgeText, highlightRegex));
    } else {
      badgeEl.textContent = badgeText;
    }
    media.append(badgeEl);
  }

  const isSaved = initialShortlistIds.has(activity.id);
  const shortlistBtn = createEl("button", "shortlist-btn");
  shortlistBtn.type = "button";
  shortlistBtn.setAttribute("aria-pressed", String(isSaved));
  shortlistBtn.setAttribute(
    "aria-label",
    isSaved
      ? `${cleanTitle} saved to shortlist`
      : `Save ${cleanTitle} to shortlist`
  );
  shortlistBtn.append(
    createIcon(
      isSaved
        ? "assets/images/icons/check.svg"
        : "assets/images/icons/bookmark.svg",
      17,
      17
    )
  );
  media.append(shortlistBtn);

  // Card body
  const body = createEl("div", "card-body");

  const categoryEl = createEl("p", "card-category");
  categoryEl.append(
    createHighlightedFragment(cleanCategory.toUpperCase(), highlightRegex)
  );
  body.append(categoryEl);

  const titleHeading = createEl("h3", "card-title");
  const titleLink = createEl("a");
  titleLink.href = `activity.html?id=${encodeURIComponent(activity.id)}`;
  titleLink.append(createHighlightedFragment(cleanTitle, highlightRegex));
  titleHeading.append(titleLink);
  body.append(titleHeading);

  const organizerEl = createEl("p", "card-organizer");
  organizerEl.append(
    document.createTextNode("by "),
    createHighlightedFragment(cleanOrganiser, highlightRegex)
  );
  body.append(organizerEl);

  const descriptionEl = createEl("p", "card-description");
  descriptionEl.append(createHighlightedFragment(cleanSummary, highlightRegex));
  body.append(descriptionEl);
// Explain why this activity appears in the For you section.
if (state.tab === "for-you") {
  const reasonText =
    state.interests.length > 0
      ? `Because you're interested in ${cleanCategory}.`
      : "Recommended by ALCHEConnect.";

  const reasonEl = createEl(
    "p",
    "card-recommendation-reason",
    reasonText
  );

  body.append(reasonEl);
}
  // Schedule & location list
  const metaList = createEl("ul", "card-meta");

  const dateItem = createEl("li", "card-meta__item");
  dateItem.append(
    createIcon("assets/images/icons/calendar.svg", 14, 14),
    createEl("span", "", formatSchedule(activity))
  );

  const locationItem = createEl("li", "card-meta__item");
  const locationSpan = createEl("span");
  locationSpan.append(createHighlightedFragment(cleanLocation, highlightRegex));
  locationItem.append(
    createIcon("assets/images/icons/pin.svg", 14, 14),
    locationSpan
  );

  metaList.append(dateItem, locationItem);
  body.append(metaList);

  // Footer with price & register link
  const footer = createEl("div", "card-footer");
  footer.append(createEl("span", "card-price", formatPrice(activity.price)));

  const cta = createEl("a", "card-cta");
  cta.href = `register.html?id=${encodeURIComponent(activity.id)}`;
  cta.append(
    createEl("span", "", "Register interest"),
    createIcon("assets/images/icons/arrow-brand.svg", 14, 14)
  );
  footer.append(cta);

  body.append(footer);
  card.append(media, body);
  return card;
}

function createEmptyState() {
  const wrapper = createEl("div", "empty-state");
  wrapper.setAttribute("role", "status");

  const iconBox = createEl("div", "empty-state__icon");
  iconBox.setAttribute("aria-hidden", "true");
  iconBox.append(createIcon("assets/images/icons/search.svg", 20, 20));

  const title = createEl(
    "h3",
    "empty-state__title",
    "No matching activities found"
  );

  const trimmedQuery = normalizeText(state.query);
  const message = trimmedQuery
    ? `We could not find any activities matching "${trimmedQuery}" with your current filters. Try another keyword or clear your filters.`
    : "No activities match your current filters. Try clearing one or more filters to see more campus activities.";

  const text = createEl("p", "empty-state__text", message);

  const resetBtn = createEl(
    "button",
    "empty-state__reset-btn",
    "Clear search and filters"
  );
  resetBtn.type = "button";
  resetBtn.addEventListener("click", resetAllControls);

  wrapper.append(iconBox, title, text, resetBtn);
  return wrapper;
}

/* --------------------------------------------------------------------------
   7. Render Cycle
   -------------------------------------------------------------------------- */
function hasActiveFiltersOrSearch() {
  return (
    state.query.trim().length > 0 ||
    state.tab !== "all" ||
    state.categories.length > 0 ||
    state.commitments.length > 0 ||
    state.freeOnly ||
    state.beginnerOnly
  );
}

function getActiveSidebarFilterCount() {
  return (
    state.categories.length +
    state.commitments.length +
    (state.freeOnly ? 1 : 0) +
    (state.beginnerOnly ? 1 : 0)
  );
}

function updateResultsCount(count) {
  if (!resultsCount) return;

  if (count === 0) {
    resultsCount.textContent = "No activities match your current view";
    return;
  }

  if (!hasActiveFiltersOrSearch()) {
    resultsCount.textContent = `${count} activities to make your own`;
    return;
  }

  resultsCount.textContent =
    count === 1 ? "1 activity found" : `${count} activities found`;
}

function updateMobileFilterBadge() {
  if (!mobileFilterLabel) return;
  const count = getActiveSidebarFilterCount();
  mobileFilterLabel.textContent = count > 0 ? `Filters (${count})` : "Filters";
}

function renderActivities() {
  if (!activityGrid) return;

  const filtered = getFilteredActivities();
  const sorted = sortActivities(filtered);
  const highlightRegex = buildHighlightRegex(state.query);

  const fragment = document.createDocumentFragment();

  if (sorted.length === 0) {
    fragment.append(createEmptyState());
    if (resultsEnd) resultsEnd.hidden = true;
  } else {
    sorted.forEach((activity) => {
      fragment.append(createActivityCard(activity, highlightRegex));
    });
    if (resultsEnd) resultsEnd.hidden = false;
  }

  activityGrid.replaceChildren(fragment);
  updateFeaturedVisibility();
  updateResultsCount(sorted.length);
  updateMobileFilterBadge();
}

/* --------------------------------------------------------------------------
   8. Custom Sort Dropdown (JS Show / Hide & Keyboard Support)
   -------------------------------------------------------------------------- */
function openSortMenu() {
  if (!sortMenu || !sortTrigger) return;
  sortMenu.hidden = false;
  sortTrigger.setAttribute("aria-expanded", "true");
}

function closeSortMenu({ returnFocus = false } = {}) {
  if (!sortMenu || !sortTrigger) return;
  if (sortMenu.hidden) return;
  sortMenu.hidden = true;
  sortTrigger.setAttribute("aria-expanded", "false");
  if (returnFocus) {
    sortTrigger.focus();
  }
}

function selectSortValue(value, { closeAfter = true } = {}) {
  if (!sortLabels[value]) return;
  state.sort = value;

  if (sortTriggerLabel) {
    sortTriggerLabel.textContent = sortLabels[value];
  }

  sortOptions.forEach((optionBtn) => {
    const isSelected = optionBtn.dataset.sort === value;
    optionBtn.classList.toggle("is-selected", isSelected);
    optionBtn.setAttribute("aria-selected", String(isSelected));
  });

  if (closeAfter) {
    closeSortMenu({ returnFocus: true });
  }
  renderActivities();
}

function initSortDropdown() {
  if (!sortTrigger || !sortMenu) return;

  sortTrigger.addEventListener("click", () => {
    const isOpen = sortTrigger.getAttribute("aria-expanded") === "true";
    if (isOpen) {
      closeSortMenu();
    } else {
      openSortMenu();
      const selectedOption = sortOptions.find(
        (btn) => btn.dataset.sort === state.sort
      );
      if (selectedOption) selectedOption.focus();
    }
  });

  sortTrigger.addEventListener("keydown", (event) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      openSortMenu();
      const target =
        event.key === "ArrowDown"
          ? sortOptions[0]
          : sortOptions[sortOptions.length - 1];
      if (target) target.focus();
    }
  });

  sortOptions.forEach((optionBtn, index) => {
    optionBtn.addEventListener("click", () => {
      selectSortValue(optionBtn.dataset.sort);
    });

    optionBtn.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeSortMenu({ returnFocus: true });
      } else if (event.key === "ArrowDown") {
        event.preventDefault();
        sortOptions[(index + 1) % sortOptions.length].focus();
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        sortOptions[
          (index - 1 + sortOptions.length) % sortOptions.length
        ].focus();
      } else if (event.key === "Home") {
        event.preventDefault();
        sortOptions[0].focus();
      } else if (event.key === "End") {
        event.preventDefault();
        sortOptions[sortOptions.length - 1].focus();
      }
    });
  });

  document.addEventListener("click", (event) => {
    if (sortDropdown && !sortDropdown.contains(event.target)) {
      closeSortMenu();
    }
  });
}

/* --------------------------------------------------------------------------
   9. Mobile Filter Drawer (JS Show / Hide)
   -------------------------------------------------------------------------- */
function openFilterDrawer() {
  if (!filterSidebar || !filterBackdrop || !mobileFilterBtn) return;
  filterSidebar.classList.add("is-open");
  filterBackdrop.hidden = false;
  mobileFilterBtn.setAttribute("aria-expanded", "true");
  document.body.style.overflow = "hidden";
  if (filterCloseBtn) {
    filterCloseBtn.focus();
  }
}

function closeFilterDrawer({ returnFocus = false } = {}) {
  if (!filterSidebar || !filterBackdrop || !mobileFilterBtn) return;
  if (!filterSidebar.classList.contains("is-open")) return;
  filterSidebar.classList.remove("is-open");
  filterBackdrop.hidden = true;
  mobileFilterBtn.setAttribute("aria-expanded", "false");
  document.body.style.overflow = "";
  if (returnFocus) {
    mobileFilterBtn.focus();
  }
}

function initMobileFilterDrawer() {
  if (!mobileFilterBtn || !filterSidebar) return;

  mobileFilterBtn.addEventListener("click", () => {
    const isOpen = filterSidebar.classList.contains("is-open");
    if (isOpen) {
      closeFilterDrawer();
    } else {
      closeSortMenu();
      openFilterDrawer();
    }
  });

  if (filterCloseBtn) {
    filterCloseBtn.addEventListener("click", () => {
      closeFilterDrawer({ returnFocus: true });
    });
  }

  if (filterDoneBtn) {
    filterDoneBtn.addEventListener("click", () => {
      closeFilterDrawer({ returnFocus: true });
    });
  }

  if (filterBackdrop) {
    filterBackdrop.addEventListener("click", () => {
      closeFilterDrawer({ returnFocus: true });
    });
  }

  // Reset mobile drawer state if the window widens back to desktop.
  window.addEventListener("resize", () => {
    if (window.innerWidth > 900) {
      closeFilterDrawer();
    }
  });
}

/* --------------------------------------------------------------------------
   10. Search, Tabs, Sidebar Filters & Reset Wiring
   -------------------------------------------------------------------------- */
function syncInterestsFromPicker() {
  state.interests = interestCheckboxes
    .filter((checkbox) => checkbox.checked)
    .map((checkbox) => checkbox.value);
}

function clearInterestSelection() {
  interestCheckboxes.forEach((checkbox) => {
    checkbox.checked = false;
  });

  state.interests = [];
}  
 function syncFiltersFromForm() {
  if (!filterForm) return;
  const formData = new FormData(filterForm);
  state.categories = formData.getAll("category");
  state.commitments = formData.getAll("commitment");
  state.freeOnly = formData.getAll("cost").includes("free");
  state.beginnerOnly = formData.getAll("experience").includes("beginner");
}

function setActiveTab(tabName) {
  state.tab = tabName;
  tabButtons.forEach((btn) => {
    const isActive = btn.dataset.tab === tabName;
    btn.classList.toggle("tab-btn--active", isActive);
    btn.setAttribute("aria-selected", String(isActive));
  });
}

function resetAllControls() {
  state.query = "";
  if (searchInput) {
    searchInput.value = "";
  }
  if (filterForm) {
    filterForm.reset();
  }
  syncFiltersFromForm();
  clearInterestSelection();
  setActiveTab("all");
  selectSortValue("recommended", { closeAfter: false });
  closeSortMenu();
  renderActivities();
}

function applyPreset(presetName) {
  if (filterForm) {
    filterForm.reset();
  }
  state.query = "";
  if (searchInput) {
    searchInput.value = "";
  }
  clearInterestSelection();
  setActiveTab("all");

  if (presetName === "creative") {
    const artsBox = filterForm?.querySelector(
      'input[name="category"][value="Arts & culture"]'
    );
    if (artsBox) artsBox.checked = true;
  } else if (presetName === "volunteering") {
    state.query = "volunteer";
    if (searchInput) searchInput.value = "volunteer";
  } else if (presetName === "beginners") {
    const beginnerBox = filterForm?.querySelector(
      'input[name="experience"][value="beginner"]'
    );
    if (beginnerBox) beginnerBox.checked = true;
  }

  syncFiltersFromForm();
  renderActivities();
}

function applyInitialUrlParams() {
  const params = new URLSearchParams(window.location.search);

  const initialQuery = params.get("q");
  if (initialQuery && searchInput) {
    state.query = initialQuery;
    searchInput.value = initialQuery;
  }

  const initialCategories = params
    .getAll("category")
    .map((value) => normalizeText(value).toLowerCase())
    .filter(Boolean);

  if (initialCategories.length > 0 && filterForm) {
    const categoryCheckboxes = filterForm.querySelectorAll(
      'input[name="category"]'
    );
    categoryCheckboxes.forEach((checkbox) => {
      const boxValue = normalizeText(checkbox.value).toLowerCase();
      if (initialCategories.includes(boxValue)) {
        checkbox.checked = true;
      }
    });
    syncFiltersFromForm();
  }
}

function initExploreControls() {
  applyInitialUrlParams();
// Interest-based recommendations
interestCheckboxes.forEach((checkbox) => {
  checkbox.addEventListener("change", () => {
    syncInterestsFromPicker();

    // Selecting an interest automatically opens the For you tab.
    setActiveTab("for-you");
    renderActivities();
  });
});

if (clearInterestsBtn) {
  clearInterestsBtn.addEventListener("click", () => {
    clearInterestSelection();
    renderActivities();
  });
}
  // Live search input + form submit
  if (searchInput) {
    searchInput.addEventListener("input", () => {
      state.query = searchInput.value;
      renderActivities();
    });
  }

  if (searchForm) {
    searchForm.addEventListener("submit", (event) => {
      event.preventDefault();
      if (searchInput) {
        state.query = searchInput.value;
      }
      renderActivities();
      const resultsSection = document.getElementById("activity-results");
      if (resultsSection) {
        resultsSection.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  }

  // Popular search inspiration links
  presetLinks.forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      applyPreset(link.dataset.preset);
      const resultsSection = document.getElementById("activity-results");
      if (resultsSection) {
        resultsSection.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  });

  // Discovery tabs
  tabButtons.forEach((btn, index) => {
    btn.addEventListener("click", () => {
      setActiveTab(btn.dataset.tab || "all");
      renderActivities();
    });

    btn.addEventListener("keydown", (event) => {
      if (event.key === "ArrowRight") {
        event.preventDefault();
        const next = tabButtons[(index + 1) % tabButtons.length];
        next.focus();
        setActiveTab(next.dataset.tab || "all");
        renderActivities();
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        const prev =
          tabButtons[(index - 1 + tabButtons.length) % tabButtons.length];
        prev.focus();
        setActiveTab(prev.dataset.tab || "all");
        renderActivities();
      }
    });
  });

  // Sidebar checkboxes + reset
  if (filterForm) {
    filterForm.addEventListener("change", () => {
      syncFiltersFromForm();
      renderActivities();
    });

    filterForm.addEventListener("reset", () => {
      // Wait for browser reset to clear checkbox states before syncing.
      window.setTimeout(() => {
        state.query = "";
        if (searchInput) searchInput.value = "";
        setActiveTab("all");
        selectSortValue("recommended", { closeAfter: false });
        syncFiltersFromForm();
        renderActivities();
      }, 0);
    });
  }

  // Global Escape key closes open sort menu or mobile filter drawer
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeSortMenu({ returnFocus: true });
      closeFilterDrawer({ returnFocus: true });
    }
  });
}

/* --------------------------------------------------------------------------
   11. Initialise Page
   -------------------------------------------------------------------------- */
renderFeaturedBanner();
initSortDropdown();
initMobileFilterDrawer();
initExploreControls();
renderActivities();
