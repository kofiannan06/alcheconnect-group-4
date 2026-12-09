
// Find the mobile menu button and navigation on this page
const menuToggle = document.querySelector(
  ".menu-toggle, .mobile-menu-btn"
);

const navLinks = document.querySelector(
  ".nav-links, .primary-nav"
);

// Only run if both elements exist
if (menuToggle && navLinks) {

  // Close the navigation menu
  function closeMenu() {
    navLinks.classList.remove("is-open");

    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute(
      "aria-label",
      "Open navigation menu"
    );
  }

  // Open and close the menu when the button is clicked
  menuToggle.addEventListener("click", function () {
    const isOpen = navLinks.classList.toggle("is-open");

    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.setAttribute(
      "aria-label",
      isOpen ? "Close navigation menu" : "Open navigation menu"
    );
  });

  // Close the menu when a navigation link is clicked
  navLinks.querySelectorAll("a").forEach(function (link) {
    link.addEventListener("click", closeMenu);
  });

  // Close the menu when clicking outside it
  document.addEventListener("click", function (event) {
    if (
      !menuToggle.contains(event.target) &&
      !navLinks.contains(event.target)
    ) {
      closeMenu();
    }
  });

  // Close the menu when Escape is pressed
  document.addEventListener("keydown", function (event) {
    if (
      event.key === "Escape" &&
      navLinks.classList.contains("is-open")
    ) {
      closeMenu();
      menuToggle.focus();
    }
  });

  // Close the menu when switching back to desktop
  window.addEventListener("resize", function () {
    if (window.innerWidth > 768) {
      closeMenu();
    }
  });

}
