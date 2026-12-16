(function () {
  "use strict";

  function syncThemeIcons() {
    const sunIcon = document.getElementById("icon-sun");
    const moonIcon = document.getElementById("icon-moon");
    if (!sunIcon || !moonIcon || !window.PlantCareTheme) return;

    const isDark = window.PlantCareTheme.current() === "dark";
    sunIcon.classList.toggle("hidden", isDark);
    moonIcon.classList.toggle("hidden", !isDark);
  }

  document.addEventListener("DOMContentLoaded", function () {
    const themeToggle = document.getElementById("theme-toggle");
    themeToggle?.addEventListener("click", function () {
      window.PlantCareTheme?.toggle();
      syncThemeIcons();
    });
    syncThemeIcons();

    const menuButton = document.getElementById("mobile-menu-btn");
    const mobileMenu = document.getElementById("mobile-menu");
    menuButton?.addEventListener("click", function () {
      if (!mobileMenu) return;
      const isOpen = !mobileMenu.classList.contains("hidden");
      mobileMenu.classList.toggle("hidden", isOpen);
      menuButton.setAttribute("aria-expanded", String(!isOpen));
    });

    const currentFile =
      window.location.pathname.split("/").pop() || "index.html";
    document.querySelectorAll("[data-nav-link]").forEach((link) => {
      const targetFile = link.getAttribute("href")?.split("/").pop();
      const isActive = targetFile === currentFile;
      link.setAttribute("aria-current", isActive ? "page" : "false");
      link.classList.toggle("text-plum", isActive);
      link.classList.toggle("dark:text-plum-light", isActive);
      link.classList.toggle("font-semibold", isActive);
    });
  });
})();
