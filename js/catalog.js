(function () {
  "use strict";

  let plants = [];

  const lightLabels = {
    sun: "Пряме сонячне світло",
    partial: "Розсіяне світло",
    shade: "Напівтінь",
  };

  function escapeText(value, fallback = "Не вказано") {
    if (value === null || value === undefined || value === "") return fallback;
    return String(value);
  }

  function createPlaceholderSvg() {
    const svg = `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 300">
        <rect width="480" height="300" fill="#BCD1C7"/>
        <circle cx="240" cy="150" r="84" fill="#E8DEDE"/>
        <path d="M240 211V123" fill="none" stroke="#5C3268" stroke-width="10" stroke-linecap="round"/>
        <path d="M240 153c-52 0-82-32-82-80 52 0 82 32 82 80Z" fill="#5C3268"/>
        <path d="M240 125c0-48 32-78 82-78 0 48-32 78-82 78Z" fill="#5C3268" opacity=".72"/>
      </svg>`;
    return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
  }

  function setText(element, value, fallback) {
    element.textContent = escapeText(value, fallback);
  }

  function createElement(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = escapeText(text);
    return element;
  }

  function makeButton(className, text, ariaLabel) {
    const button = createElement("button", className, text);
    button.type = "button";
    if (ariaLabel) button.setAttribute("aria-label", ariaLabel);
    return button;
  }

  function applyImageFallback(image, plantName) {
    image.alt = escapeText(plantName, "Кімнатна рослина");
    image.addEventListener(
      "error",
      function handleError() {
        if (image.dataset.fallbackApplied) return;
        image.dataset.fallbackApplied = "true";
        image.src = createPlaceholderSvg();
      },
      { once: false },
    );
  }

  function createPlantCard(plant, index) {
    const article = createElement(
      "article",
      "overflow-hidden rounded-lg border border-[#1F2421]/10 bg-white/85 shadow-sm dark:border-white/10 dark:bg-[#241E26]",
    );

    const imageWrap = createElement(
      "div",
      "relative h-52 overflow-hidden bg-[#BCD1C7] dark:bg-[#22312B]",
    );
    const image = createElement("img", "h-full w-full object-cover");
    image.setAttribute("width", "400");
    image.setAttribute("height", "300");
    image.setAttribute("decoding", "async");
    image.loading = index < 3 ? "eager" : "lazy";
    if (index === 0) image.setAttribute("fetchpriority", "high");
    image.src = escapeText(plant.image, createPlaceholderSvg());
    applyImageFallback(image, plant.name);
    imageWrap.appendChild(image);

    const petBadge = createElement(
      "span",
      "absolute right-3 top-3 rounded-md px-2.5 py-1 text-xs font-bold",
      plant.petFriendly ? "Безпечна для тварин" : "Не для тварин",
    );
    petBadge.className += plant.petFriendly
      ? " bg-[#BCD1C7] text-[#1F2421] dark:bg-[#22312B] dark:text-[#E8DEDE]"
      : " bg-[#E8DEDE] text-[#1F2421] dark:text-[#1F2421]";
    imageWrap.appendChild(petBadge);

    const body = createElement("div", "p-5 sm:p-6");
    const name = createElement(
      "h3",
      "font-serif text-xl font-bold text-[#5C3268] dark:text-[#E8DEDE]",
      plant.name,
    );
    const latin = createElement(
      "p",
      "mt-1 text-sm italic text-[#1F2421]/70 dark:text-[#E8DEDE]/70",
      plant.latin,
    );
    const description = createElement(
      "p",
      "mt-4 text-sm leading-relaxed text-[#1F2421] dark:text-[#E8DEDE]/90 sm:text-base",
      plant.shortDesc,
    );

    const care = createElement(
      "div",
      "mt-5 grid grid-cols-2 gap-2 rounded-lg bg-[#5C3268] p-3 text-white dark:bg-[#462450]",
    );
    const difficulty = createElement("div", "min-w-0");
    setText(
      createElement("p", "text-xs text-[#E8DEDE]/75", "Складність"),
      "",
      "Складність",
    );
    const difficultyValue = createElement(
      "p",
      "mt-1 text-sm font-semibold text-white",
      plant.difficultyLabel,
    );
    difficulty.append(
      createElement("p", "text-xs text-[#E8DEDE]/75", "Складність"),
      difficultyValue,
    );

    const watering = createElement(
      "div",
      "min-w-0 border-l border-white/20 pl-3",
    );
    watering.append(
      createElement("p", "text-xs text-[#E8DEDE]/75", "Полив"),
      createElement(
        "p",
        "mt-1 text-sm font-semibold text-white",
        `${escapeText(plant.wateringDays, "—")} днів`,
      ),
    );

    care.append(difficulty, watering);

    const actions = createElement(
      "div",
      "mt-5 grid grid-cols-1 gap-2 sm:grid-cols-2",
    );
    const passportButton = makeButton(
      "inline-flex min-h-11 items-center justify-center rounded-md bg-[#5C3268] px-3 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#482552] focus:outline-none focus:ring-2 focus:ring-[#5C3268]/40",
      "Паспорт догляду",
      `Відкрити паспорт догляду для ${escapeText(plant.name, "рослини")}`,
    );
    passportButton.dataset.plantId = escapeText(plant.id);

    const wateringButton = makeButton(
      "inline-flex min-h-11 items-center justify-center rounded-md bg-[#BCD1C7] px-3 py-2 text-sm font-semibold text-[#1F2421] transition-colors hover:bg-[#E8DEDE] focus:outline-none focus:ring-2 focus:ring-[#5C3268]/40 dark:bg-[#2D4239] dark:text-[#E8DEDE] dark:hover:bg-[#375146]",
      "Полив",
      `Розрахувати полив для ${escapeText(plant.name, "рослини")}`,
    );
    wateringButton.addEventListener("click", function () {
      window.location.href = `calculator.html?plant=${encodeURIComponent(plant.id)}`;
    });

    actions.append(passportButton, wateringButton);
    body.append(name, latin, description, care, actions);
    article.append(imageWrap, body);

    passportButton.addEventListener("click", function () {
      openModal(plant);
    });

    return article;
  }

  function renderPlants(filteredPlants) {
    const grid = document.getElementById("plants-grid");
    const emptyState = document.getElementById("empty-state");
    const count = document.getElementById("plants-count");

    grid.replaceChildren();
    setText(count, `Знайдено: ${filteredPlants.length}`, "Знайдено: 0");

    if (filteredPlants.length === 0) {
      emptyState.classList.remove("hidden");
      return;
    }

    emptyState.classList.add("hidden");
    filteredPlants.forEach((plant, index) =>
      grid.appendChild(createPlantCard(plant, index)),
    );
  }

  function applyFilters() {
    const search = document
      .getElementById("plant-search")
      .value.trim()
      .toLowerCase();
    const light = document.getElementById("light-filter").value;
    const difficulty = document.getElementById("difficulty-filter").value;
    const petsOnly = document.getElementById("pets-filter").checked;

    const filtered = plants.filter((plant) => {
      const nameMatch = escapeText(plant.name).toLowerCase().includes(search);
      const latinMatch = escapeText(plant.latin).toLowerCase().includes(search);
      const matchesSearch = !search || nameMatch || latinMatch;
      const matchesLight = light === "all" || plant.light === light;
      const matchesDifficulty =
        difficulty === "all" || plant.difficulty === difficulty;
      const matchesPets = !petsOnly || plant.petFriendly === true;
      return matchesSearch && matchesLight && matchesDifficulty && matchesPets;
    });

    renderPlants(filtered);
  }

  function resetFilters() {
    document.getElementById("plant-search").value = "";
    document.getElementById("light-filter").value = "all";
    document.getElementById("difficulty-filter").value = "all";
    document.getElementById("pets-filter").checked = false;

    const url = new URL(window.location.href);
    url.searchParams.delete("search");
    window.history.replaceState(
      {},
      "",
      `${url.pathname}${url.search}${url.hash}`,
    );
    applyFilters();
  }

  function openModal(plant) {
    const modal = document.getElementById("plant-modal");
    const title = document.getElementById("modal-title");
    const latin = document.getElementById("modal-latin");
    const fields = document.querySelectorAll("[data-modal-field]");

    setText(title, plant.name);
    setText(latin, plant.latin);

    const values = {
      light: escapeText(plant.lightLabel || lightLabels[plant.light]),
      watering: `${escapeText(plant.wateringDays, "—")} днів`,
      volume: `${escapeText(plant.baseWaterMl, "—")} мл`,
      misting: plant.misting ? "Так" : "Ні",
      pets: plant.petFriendly ? "Так, безпечна" : "Ні, не безпечна",
      temperature: plant.temperature || "—",
      soil: plant.soil || "—",
      repotting: plant.repotting || "—",
      description: plant.shortDesc,
      tip: plant.careTip,
    };

    fields.forEach((field) => {
      const key = field.dataset.modalField;
      setText(field, values[key]);
    });

    const calculatorLink = document.getElementById("modal-calculator-link");
    calculatorLink.href = `calculator.html?plant=${encodeURIComponent(plant.id)}`;

    modal.classList.remove("hidden");
    modal.classList.add("flex");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("overflow-hidden");
    document.getElementById("modal-close").focus();
  }

  function closeModal() {
    const modal = document.getElementById("plant-modal");
    if (modal.classList.contains("hidden")) return;
    modal.classList.add("hidden");
    modal.classList.remove("flex");
    modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("overflow-hidden");
  }

  function showError(error) {
    const grid = document.getElementById("plants-grid");
    const emptyState = document.getElementById("empty-state");
    grid.replaceChildren();
    emptyState.classList.add("hidden");

    const message = document.getElementById("catalog-error");
    message.textContent = `Не вдалося завантажити каталог рослин. ${error && error.message ? error.message : "Спробуйте оновити сторінку."}`;
    message.classList.remove("hidden");
  }

  async function init() {
    const searchInput = document.getElementById("plant-search");
    const lightFilter = document.getElementById("light-filter");
    const difficultyFilter = document.getElementById("difficulty-filter");
    const petsFilter = document.getElementById("pets-filter");

    const urlSearch = new URL(window.location.href).searchParams.get("search");
    if (urlSearch) searchInput.value = urlSearch;

    searchInput.addEventListener("input", applyFilters);
    lightFilter.addEventListener("change", applyFilters);
    difficultyFilter.addEventListener("change", applyFilters);
    petsFilter.addEventListener("change", applyFilters);

    document
      .getElementById("reset-filters")
      .addEventListener("click", resetFilters);
    document
      .getElementById("empty-reset")
      .addEventListener("click", resetFilters);

    const modal = document.getElementById("plant-modal");
    document
      .getElementById("modal-close")
      .addEventListener("click", closeModal);
    modal.addEventListener("click", function (event) {
      if (event.target === modal) closeModal();
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") closeModal();
    });

    try {
      plants = await window.PlantCareStore.loadPlants();
      document.getElementById("catalog-loading").classList.add("hidden");
      applyFilters();
    } catch (error) {
      document.getElementById("catalog-loading").classList.add("hidden");
      showError(error);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
