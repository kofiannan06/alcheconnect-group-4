/**
 * About contact form: accessible checks and a local confirmation.
 * Nothing is stored or sent. HTML required/pattern remains the no-JS fallback.
 */

const NAME_PATTERN = /^[\p{L}\p{M}]+(?:[ '\u2019-][\p{L}\p{M}]+)*$/u;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^\+[1-9][0-9\s().-]*$/;

const FIELDS = [
  {
    key: "firstName",
    inputId: "first-name",
    errorId: "first-name-error",
    itemClass: "form-alert__item--first",
    validate(value) {
      return NAME_PATTERN.test(value) ? "" : "Enter your first name.";
    }
  },
  {
    key: "lastName",
    inputId: "last-name",
    errorId: "last-name-error",
    itemClass: "form-alert__item--last",
    validate(value) {
      return NAME_PATTERN.test(value) ? "" : "Enter your last name.";
    }
  },
  {
    key: "email",
    inputId: "email",
    errorId: "email-error",
    itemClass: "form-alert__item--email",
    validate(value) {
      return EMAIL_PATTERN.test(value)
        ? ""
        : "Enter a valid email, e.g. alex@example.com.";
    }
  },
  {
    key: "phone",
    inputId: "phone",
    errorId: "phone-error",
    itemClass: "form-alert__item--phone",
    validate(value) {
      if (value === "") return "";
      const digits = value.replace(/\D/g, "");
      const valid =
        PHONE_PATTERN.test(value) && digits.length >= 7 && digits.length <= 15;
      return valid ? "" : "Include your country code, e.g. +230 5123 4567.";
    }
  },
  {
    key: "message",
    inputId: "message",
    errorId: "message-error",
    itemClass: "form-alert__item--message",
    validate(value) {
      return value === "" ? "Enter a message before sending." : "";
    }
  }
];

document.addEventListener("DOMContentLoaded", () => {
  const form = document.querySelector("form.contact-card");
  const confirmation = document.getElementById("contact-confirmation");
  const confirmationHeading = document.getElementById(
    "contact-confirmation-heading"
  );
  const confirmationMessage = document.getElementById(
    "contact-confirmation-message"
  );
  const anotherButton = document.getElementById("contact-another");

  if (!form || !confirmation) return;

  const formAlert = form.querySelector(".form-alert");
  let hasAttemptedSubmit = false;

  const fields = FIELDS.map((config) => ({
    ...config,
    input: document.getElementById(config.inputId),
    error: document.getElementById(config.errorId),
    item: form.querySelector(`.${config.itemClass}`)
  })).filter((field) => field.input);

  form.noValidate = true;

  function showFieldError(field, message) {
    const invalid = message !== "";
    const wrapper = field.input.closest(".field");

    field.input.setAttribute("aria-invalid", String(invalid));
    if (wrapper) wrapper.classList.toggle("is-invalid", invalid);
    if (field.item) field.item.classList.toggle("is-shown", invalid);
  }

  function validateField(field) {
    const message = field.validate(field.input.value.trim());
    showFieldError(field, message);
    return message === "";
  }

  function updateSummary() {
    const invalidCount = fields.filter(
      (field) => field.input.getAttribute("aria-invalid") === "true"
    ).length;

    form.classList.toggle("has-errors", invalidCount > 0);
    if (formAlert) formAlert.classList.toggle("is-shown", invalidCount > 0);
  }

  function validateAll() {
    let firstInvalid = null;

    fields.forEach((field) => {
      const valid = validateField(field);
      if (!valid && !firstInvalid) firstInvalid = field.input;
    });

    updateSummary();
    return firstInvalid;
  }

  function clearErrors() {
    fields.forEach((field) => showFieldError(field, ""));
    updateSummary();
  }

  function showConfirmation(firstName) {
    if (confirmationMessage) {
      confirmationMessage.textContent = `Thanks, ${firstName}. Your note stays on this page. Nothing has been sent or saved.`;
    }

    form.reset();
    clearErrors();
    hasAttemptedSubmit = false;
    form.hidden = true;
    confirmation.hidden = false;

    if (confirmationHeading) confirmationHeading.focus();
  }

  fields.forEach((field) => {
    field.input.addEventListener("input", () => {
      if (!hasAttemptedSubmit && field.input.getAttribute("aria-invalid") !== "true") {
        return;
      }
      validateField(field);
      updateSummary();
    });
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    hasAttemptedSubmit = true;

    const firstInvalid = validateAll();
    if (firstInvalid) {
      firstInvalid.focus();
      return;
    }

    const firstNameField = fields.find((field) => field.key === "firstName");
    const firstName = firstNameField ? firstNameField.input.value.trim() : "";
    showConfirmation(firstName);
  });

  if (anotherButton) {
    anotherButton.addEventListener("click", () => {
      confirmation.hidden = true;
      form.hidden = false;
      const firstField = fields[0];
      if (firstField) firstField.input.focus();
    });
  }
});
