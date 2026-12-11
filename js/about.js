document.addEventListener("DOMContentLoaded", function () {
    const form = document.getElementById("contact_us_form");

    form.addEventListener("submit", function (event) {
        event.preventDefault();

        const fname = document.getElementById("fname").value.trim();
        const email = document.getElementById("email").value.trim();
        const phone = document.getElementById("phone").value.trim();
        const comment = document.getElementById("comment").value.trim();

        // Regular expressions
        const nameRegex = /^[A-Za-z]+(?:[ '-][A-Za-z]+)*$/;
        const emailRegex = /^[a-z0-9._+-]+@[a-z0-9.-]+\.[a-z]{2,}$/;
        const phoneRegex = /^\+?[0-9]{7,15}$/;

        // Full Name validation
        if (!nameRegex.test(fname)) {
            alert("Please enter a valid full name.");
            return;
        }

        // Email validation
        if (!emailRegex.test(email)) {
            alert("Please enter a valid email address.");
            return;
        }

        // Phone Number validation
        if (!phoneRegex.test(phone)) {
            alert("Please enter a valid phone number (7-15 digits).");
            return;
        }

        // Comments validation
        if (comment === "") {
            alert("Please enter your comments.");
            return;
        }

        alert("Form submitted successfully! Thank you for contacting us!");

        form.submit();
    });
});