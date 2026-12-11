
document.addEventListener("DOMContentLoaded", function () {

    const form = document.querySelector(".contact-card");

    if (!form) {
        return;
    }

    // Form fields
    const firstName = document.getElementById("first-name");
    const lastName = document.getElementById("last-name");
    const email = document.getElementById("email");
    const phone = document.getElementById("phone");
    const message = document.getElementById("message");

    // Error messages
    const formAlert = form.querySelector(".form-alert");

    const errors = {
        firstName: document.getElementById("first-name-error"),
        lastName: document.getElementById("last-name-error"),
        email: document.getElementById("email-error"),
        phone: document.getElementById("phone-error"),
        message: document.getElementById("message-error")
    };

    // Error list items
    const alertItems = {
        firstName: form.querySelector(".form-alert__item--first"),
        lastName: form.querySelector(".form-alert__item--last"),
        email: form.querySelector(".form-alert__item--email"),
        phone: form.querySelector(".form-alert__item--phone"),
        message: form.querySelector(".form-alert__item--message")
    };

    // Regular expressions
    const nameRegex = /^[\p{L}\p{M}]+(?:[ '\u2019-][\p{L}\p{M}]+)*$/u;

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    const phoneRegex = /^\+[1-9][0-9\s().-]*$/;

    // Validate individual fields
    function validateField() {

        const first = firstName.value.trim();
        const last = lastName.value.trim();
        const mail = email.value.trim();
        const tel = phone.value.trim();
        const msg = message.value.trim();

        const phoneDigits = tel.replace(/\D/g, "");

        const invalid = {
            firstName: !nameRegex.test(first),
            lastName: !nameRegex.test(last),
            email: !emailRegex.test(mail),
            phone: tel !== "" &&
                (!phoneRegex.test(tel) ||
                 phoneDigits.length < 7 ||
                 phoneDigits.length > 15),
            message: msg === ""
        };

        return invalid;
    }

    // Display validation errors
    function displayErrors(invalid) {

        let hasErrors = false;
        let firstInvalidField = null;

        const fields = {
            firstName: firstName,
            lastName: lastName,
            email: email,
            phone: phone,
            message: message
        };

        for (const key in invalid) {

            const field = fields[key];
            const isInvalid = invalid[key];

            errors[key].style.display = isInvalid ? "block" : "none";

            alertItems[key].style.display = isInvalid ? "list-item" : "none";

            field.setAttribute("aria-invalid", isInvalid ? "true" : "false");

            if (isInvalid) {
                hasErrors = true;

                if (!firstInvalidField) {
                    firstInvalidField = field;
                }
            }
        }

        formAlert.style.display = hasErrors ? "block" : "none";

        if (firstInvalidField) {
            firstInvalidField.focus();
        }

        return hasErrors;
    }

    // Form submission
    form.addEventListener("submit", function (event) {

        event.preventDefault();

        const invalid = validateField();

        const hasErrors = displayErrors(invalid);

        if (hasErrors) {
            return;
        }

        alert("All fields are valid! Your message is ready to be submitted.");

    });

});
