(function () {
  "use strict";

  const storageKey = "plantcare_theme";

  function getInitialTheme() {
    try {
      const savedTheme = window.localStorage.getItem(storageKey);
      if (savedTheme === "dark" || savedTheme === "light") return savedTheme;
    } catch (error) {
      // Local storage can be unavailable in privacy modes.
    }

    return window.matchMedia &&
      window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  }

  function applyTheme(theme) {
    const isDark = theme === "dark";
    document.documentElement.classList.toggle("dark", isDark);

    try {
      window.localStorage.setItem(storageKey, isDark ? "dark" : "light");
    } catch (error) {
      // The visual theme still works when storage is unavailable.
    }
  }

  function toggle() {
    const nextTheme = document.documentElement.classList.contains("dark")
      ? "light"
      : "dark";
    applyTheme(nextTheme);
    return nextTheme;
  }

  function current() {
    return document.documentElement.classList.contains("dark")
      ? "dark"
      : "light";
  }

  applyTheme(getInitialTheme());

  window.PlantCareTheme = Object.freeze({ toggle, current });
})();
