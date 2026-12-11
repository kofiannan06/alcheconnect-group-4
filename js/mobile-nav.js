/**
 * Shared accessible mobile navigation behaviour for ALCHEConnect.
 * Supports both button-controlled nav drawers (Home, Explore, My Activities,
 * Register) and the native <details class="mobile-menu"> on Activity details.
 */
(() => {
  const DESKTOP_QUERY = "(min-width: 769px)";
  const desktopMedia = window.matchMedia(DESKTOP_QUERY);

  function onDesktopChange(callback) {
    if (typeof desktopMedia.addEventListener === "function") {
      desktopMedia.addEventListener("change", (event) => {
        if (event.matches) callback();
      });
    } else {
      window.addEventListener("resize", () => {
        if (window.innerWidth > 768) callback();
      });
    }
  }

  /* ------------------------------------------------------------------------
     1. Button-Controlled Mobile Navigation (Home, Explore, Saved, Register)
     ------------------------------------------------------------------------ */
  const menuToggle = document.querySelector(".menu-toggle, .mobile-menu-btn");
  const controlledId = menuToggle?.getAttribute("aria-controls");
  const navMenu =
    (controlledId && document.getElementById(controlledId)) ||
    document.querySelector(".site-header .nav-links, .site-header .primary-nav");

  if (menuToggle && navMenu) {
    function setMenuOpen(open, { returnFocus = false } = {}) {
      const wasOpen = navMenu.classList.contains("is-open");
      navMenu.classList.toggle("is-open", open);
      menuToggle.setAttribute("aria-expanded", String(open));
      menuToggle.setAttribute(
        "aria-label",
        open ? "Close navigation menu" : "Open navigation menu"
      );

      if (!open && wasOpen && returnFocus) {
        menuToggle.focus();
      }
    }

    // Ensure initial ARIA state matches closed menu
    menuToggle.setAttribute("aria-expanded", "false");

    menuToggle.addEventListener("click", () => {
      const nextOpen = !navMenu.classList.contains("is-open");
      setMenuOpen(nextOpen);
    });

    navMenu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setMenuOpen(false));
    });

    document.addEventListener("click", (event) => {
      if (!navMenu.classList.contains("is-open")) return;
      if (
        !menuToggle.contains(event.target) &&
        !navMenu.contains(event.target)
      ) {
        setMenuOpen(false);
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && navMenu.classList.contains("is-open")) {
        event.preventDefault();
        setMenuOpen(false, { returnFocus: true });
      }
    });

    onDesktopChange(() => setMenuOpen(false));
  }

  /* ------------------------------------------------------------------------
     2. Native <details class="mobile-menu"> Enhancement (Activity Details)
     ------------------------------------------------------------------------ */
  const detailsMenu = document.querySelector("details.mobile-menu");
  if (detailsMenu) {
    const summary = detailsMenu.querySelector("summary");

    function closeDetails({ returnFocus = false } = {}) {
      if (!detailsMenu.open) return;
      detailsMenu.open = false;
      if (returnFocus && summary) {
        summary.focus();
      }
    }

    detailsMenu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => closeDetails());
    });

    document.addEventListener("click", (event) => {
      if (detailsMenu.open && !detailsMenu.contains(event.target)) {
        closeDetails();
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && detailsMenu.open) {
        event.preventDefault();
        closeDetails({ returnFocus: true });
      }
    });

    onDesktopChange(() => closeDetails());
  }
})();
