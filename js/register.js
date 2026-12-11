/**
 * Register interest page: selected activity lookup, accessible regex form
 * validation, focus management, and local-only confirmation.
 * Personal form values are never persisted to storage or sent to a server.
 */

import { activities, getActivityById } from "./data.js";
import {
  activityUrl,
  formatDate,
  formatPrice,
  formatTimeRange
} from "./utils.js";

/* --------------------------------------------------------------------------
   1. Validation Regular Expressions
   -------------------------------------------------------------------------- */
// Full name: at least two alphabetic words (supports accents, hyphens, and
// apostrophes within a word; rejects digits, symbols, and single-word input).
const FULL_NAME_REGEX =
  /^[A-Za-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u00FF]+(?:['-][A-Za-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u00FF]+)*(?:\s+[A-Za-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u00FF]+(?:['-][A-Za-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u00FF]+)*)+$/;

// Institutional email: standard local part (no leading/trailing/consecutive
// dots) paired with the @alustudent.com domain (case-insensitive).
const INSTITUTIONAL_EMAIL_REGEX =
  /^[A-Za-z0-9](?:[A-Za-z0-9._%+-]*[A-Za-z0-9])?@alustudent\.com$/i;

// Basic email shape check to distinguish a wrong domain from malformed syntax.
const GENERAL_EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Student ID: exactly 8 ASCII digits with no letters, spaces, or punctuation.
const STUDENT_ID_REGEX = /^\d{8}$/;

/* --------------------------------------------------------------------------
   2. DOM References
   -------------------------------------------------------------------------- */
const registrationLayout = document.getElementById("registration-layout");
const notFoundBanner = document.getElementById("activity-not-found");
const backLinks = document.querySelectorAll(".back-link");

const summaryImage = document.getElementById("summary-image");
const summaryCategory = document.getElementById("summary-category");
const summaryTitle = document.getElementById("summary-title");
const summaryOrganizer = document.getElementById("summary-organizer");
const summaryDescription = document.getElementById("summary-description");
const summaryDate = document.getElementById("summary-date");
const summaryTime = document.getElementById("summary-time");
const summaryLocation = document.getElementById("summary-location");
const summaryNoteTitle = document.getElementById("summary-note-title");
const summaryNoteSub = document.getElementById("summary-note-sub");

const form = document.querySelector(".register-form");
const formSummaryError = document.getElementById("form-summary-error");

const fullNameInput = document.getElementById("full-name");
const emailInput = document.getElementById("student-email");
const studentIdInput = document.getElementById("student-id");

const confirmationCard = document.getElementById("confirmation-card");
const confirmationHeading = document.getElementById("confirmation-heading");
const confirmationMessage = document.getElementById("confirmation-message");
const confirmName = document.getElementById("confirm-name");
const confirmEmail = document.getElementById("confirm-email");
const confirmStudentId = document.getElementById("confirm-student-id");

/* --------------------------------------------------------------------------
   3. Selected Activity Wiring (?id=...)
   -------------------------------------------------------------------------- */
let selectedActivity = null;

function resolveSelectedActivity() {
  const params = new URLSearchParams(window.location.search);
  const requestedId = params.get("id");

  if (requestedId === null || requestedId.trim() === "") {
    return {
      activity: getActivityById("pottery") || activities[0] || null,
      notFound: false
    };
  }

  const found = getActivityById(requestedId.trim());
  if (!found) {
    return { activity: null, notFound: true };
  }

  return { activity: found, notFound: false };
}

function setPageDescription(content) {
  const description = document.querySelector('meta[name="description"]');
  if (description) description.content = content;
}

function renderSelectedActivity() {
  const { activity, notFound } = resolveSelectedActivity();

  if (notFound || !activity) {
    if (registrationLayout) registrationLayout.hidden = true;
    if (notFoundBanner) notFoundBanner.hidden = false;
    backLinks.forEach((link) => {
      link.href = "explore.html";
      const label = link.querySelector("span:last-child");
      if (label) label.textContent = "Back to Explore";
    });
    document.title = "Activity not found | ALCHEConnect";
    setPageDescription("Choose an activity from Explore before registering interest.");
    return;
  }

  selectedActivity = activity;
  document.title = `Register for ${activity.title} | ALCHEConnect`;
  setPageDescription(`Register your interest in ${activity.title}. Your details stay on this page.`);

  const detailsHref = activityUrl(activity.id);
  backLinks.forEach((link) => {
    link.href = detailsHref;
  });

  if (summaryImage) {
    summaryImage.src = activity.image;
    summaryImage.alt = activity.imageAlt;
  }
  if (summaryCategory) {
    summaryCategory.textContent = activity.category.toUpperCase();
  }
  if (summaryTitle) {
    summaryTitle.textContent = activity.title;
  }
  if (summaryOrganizer) {
    summaryOrganizer.textContent = `by ${activity.organiser}`;
  }
  if (summaryDescription) {
    summaryDescription.textContent = activity.summary;
  }
  if (summaryDate) {
    summaryDate.textContent = formatDate(activity.date, true);
  }
  if (summaryTime) {
    summaryTime.textContent = formatTimeRange(
      activity.startTime,
      activity.endTime
    );
  }
  if (summaryLocation) {
    summaryLocation.textContent = activity.location;
  }
  if (summaryNoteTitle) {
    const levelText = activity.beginnerFriendly
      ? "All levels welcome"
      : "Some experience helpful";
    summaryNoteTitle.textContent = `${formatPrice(activity.price)} · ${levelText}`;
  }
  if (summaryNoteSub) {
    summaryNoteSub.textContent = activity.beginnerFriendly
      ? "No experience needed. Just bring yourself."
      : "Check the activity details for what to expect.";
  }
}

/* --------------------------------------------------------------------------
   4. Field Validators
   -------------------------------------------------------------------------- */
function normalizeSpaces(value) {
  return value.trim().replace(/\s+/g, " ");
}

function validateFullName(rawValue) {
  const cleaned = normalizeSpaces(rawValue);
  if (!cleaned) {
    return "Error: Enter your full name.";
  }
  if (!cleaned.includes(" ")) {
    return "Error: Enter both your first and last name.";
  }
  if (!FULL_NAME_REGEX.test(cleaned)) {
    return "Error: Use letters, spaces, hyphens, or apostrophes for your full name.";
  }
  return "";
}

function validateInstitutionalEmail(rawValue) {
  const cleaned = rawValue.trim();
  if (!cleaned) {
    return "Error: Enter your institutional email address.";
  }
  if (!GENERAL_EMAIL_REGEX.test(cleaned)) {
    return "Error: Enter a valid email address, e.g. e.adekojo@alustudent.com.";
  }
  const [localPart] = cleaned.split("@");
  if (localPart.includes("..")) {
    return "Error: Email address cannot contain consecutive dots.";
  }
  if (!INSTITUTIONAL_EMAIL_REGEX.test(cleaned)) {
    return "Error: Use your @alustudent.com student email, e.g. e.adekojo@alustudent.com.";
  }
  return "";
}

function validateStudentId(rawValue) {
  const cleaned = rawValue.trim();
  if (!cleaned) {
    return "Error: Enter your 8-digit student ID.";
  }
  if (/[^0-9]/.test(cleaned)) {
    return "Error: Enter 8 digits only, with no letters or spaces.";
  }
  if (!STUDENT_ID_REGEX.test(cleaned)) {
    return "Error: Student ID must be exactly 8 digits (e.g. 20261234).";
  }
  return "";
}

/* --------------------------------------------------------------------------
   5. Accessible Error Display & Form Interaction
   -------------------------------------------------------------------------- */
const fieldConfigs = [
  {
    input: fullNameInput,
    errorEl: document.getElementById("full-name-error"),
    validate: validateFullName
  },
  {
    input: emailInput,
    errorEl: document.getElementById("student-email-error"),
    validate: validateInstitutionalEmail
  },
  {
    input: studentIdInput,
    errorEl: document.getElementById("student-id-error"),
    validate: validateStudentId
  }
];

let hasAttemptedSubmit = false;

function setFieldError(config, errorMessage) {
  const { input, errorEl } = config;
  if (!input) return;

  const wrapper = input.closest(".form-field");
  const isInvalid = Boolean(errorMessage);

  input.setCustomValidity(errorMessage);
  input.setAttribute("aria-invalid", String(isInvalid));

  if (wrapper) {
    wrapper.classList.toggle("is-invalid", isInvalid);
  }
  if (errorEl && errorMessage) {
    errorEl.textContent = errorMessage;
  }
}

function updateFormSummaryError() {
  if (!form || !formSummaryError) return;

  const invalidCount = fieldConfigs.filter(
    ({ input }) => input && input.getAttribute("aria-invalid") === "true"
  ).length;

  form.classList.toggle("has-errors", invalidCount > 0);

  if (invalidCount === 1) {
    formSummaryError.textContent =
      "Please correct the highlighted field below.";
  } else if (invalidCount > 1) {
    formSummaryError.textContent = `Please correct the ${invalidCount} highlighted fields below.`;
  }
}

function validateField(config) {
  if (!config.input) return true;
  const errorMessage = config.validate(config.input.value);
  setFieldError(config, errorMessage);
  updateFormSummaryError();
  return !errorMessage;
}

function showLocalConfirmation(nameValue, emailValue, studentIdValue) {
  if (!form || !confirmationCard) return;

  const cleanName = normalizeSpaces(nameValue);
  const firstName = cleanName.split(" ")[0];
  const cleanEmail = emailValue.trim().toLowerCase();
  const cleanStudentId = studentIdValue.trim();
  const activityName = selectedActivity
    ? selectedActivity.title
    : "this activity";

  if (confirmationMessage) {
    confirmationMessage.textContent = `Thanks, ${firstName}. Your interest in ${activityName} is confirmed on this page.`;
  }
  if (confirmName) {
    confirmName.textContent = cleanName;
  }
  if (confirmEmail) {
    confirmEmail.textContent = cleanEmail;
  }
  if (confirmStudentId) {
    confirmStudentId.textContent = cleanStudentId;
  }

  // Clear form fields in memory; personal details are never persisted.
  form.reset();
  fieldConfigs.forEach((config) => setFieldError(config, ""));
  form.classList.remove("has-errors");
  hasAttemptedSubmit = false;

  form.hidden = true;
  confirmationCard.hidden = false;

  if (confirmationHeading) {
    confirmationHeading.focus();
  }
}

function initFormValidation() {
  if (!form) return;

  // Use custom accessible validation when JavaScript is active while keeping
  // HTML pattern attributes as a no-JS fallback.
  form.noValidate = true;

  fieldConfigs.forEach((config) => {
    if (!config.input) return;

    config.input.addEventListener("blur", () => {
      if (config.input.value.trim().length > 0 || hasAttemptedSubmit) {
        validateField(config);
      }
    });

    config.input.addEventListener("input", () => {
      const wasInvalid =
        config.input.getAttribute("aria-invalid") === "true";
      if (wasInvalid || hasAttemptedSubmit) {
        validateField(config);
      }
    });
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    hasAttemptedSubmit = true;

    let firstInvalidInput = null;

    fieldConfigs.forEach((config) => {
      const isValid = validateField(config);
      if (!isValid && !firstInvalidInput) {
        firstInvalidInput = config.input;
      }
    });

    if (firstInvalidInput) {
      firstInvalidInput.focus();
      return;
    }

    showLocalConfirmation(
      fullNameInput.value,
      emailInput.value,
      studentIdInput.value
    );
  });
}

/* --------------------------------------------------------------------------
   6. Initialise Page
   -------------------------------------------------------------------------- */
renderSelectedActivity();
initFormValidation();
