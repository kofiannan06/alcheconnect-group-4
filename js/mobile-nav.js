// Select the menu button and navigation links
const menuToggle = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".nav-links");

// Check that both elements exist
if (menuToggle && navLinks) {

  // Open and close the mobile menu
  menuToggle.addEventListener("click", function () {

    // Check whether the menu is currently open
    const isOpen = navLinks.classList.toggle("is-open");

    // Update the accessibility state
    menuToggle.setAttribute("aria-expanded", isOpen);

    // Update the button's accessible name
    menuToggle.setAttribute(
      "aria-label",
      isOpen ? "Close navigation menu" : "Open navigation menu"
    );
  });

  // Close the menu when a navigation link is clicked
  navLinks.querySelectorAll("a").forEach(function (link) {

    link.addEventListener("click", function () {
      navLinks.classList.remove("is-open");

      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.setAttribute("aria-label", "Open navigation menu");
    });

  });

  // Close the menu when Escape is pressed
  document.addEventListener("keydown", function (event) {

    if (event.key === "Escape" && navLinks.classList.contains("is-open")) {

      navLinks.classList.remove("is-open");

      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.setAttribute("aria-label", "Open navigation menu");

      menuToggle.focus();
    }

  });

  // Close the mobile menu when returning to desktop width
  window.addEventListener("resize", function () {

    if (window.innerWidth > 768) {
      navLinks.classList.remove("is-open");

      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.setAttribute("aria-label", "Open navigation menu");
    }

  });

}