document.addEventListener("DOMContentLoaded", () => {
  const V = window.PlantCareValidation;
  const form = document.getElementById("add-plant-form");
  const listContainer = document.getElementById("custom-plants-list");
  const emptyState = document.getElementById("empty-custom-state");
  const schedulesContainer = document.getElementById("saved-schedules-list");
  const emptySchedulesState = document.getElementById("empty-schedules-state");

  const statTotal = document.getElementById("stat-total");
  const statWater = document.getElementById("stat-water");
  const statMisting = document.getElementById("stat-misting");

  const nameInput = document.getElementById("plant-name");
  const latinInput = document.getElementById("plant-latin");
  const lightSelect = document.getElementById("plant-light");
  const difficultySelect = document.getElementById("plant-difficulty");
  const daysInput = document.getElementById("plant-days");
  const waterInput = document.getElementById("plant-water");
  const petCheckbox = document.getElementById("plant-pet");
  const mistingCheckbox = document.getElementById("plant-misting");
  const tipInput = document.getElementById("plant-tip");

  const lightLabels = {
    sun: "Яскраве сонце",
    partial: "Півтінь / розсіяне світло",
    shade: "Тінь / півтінь",
  };

  const difficultyLabels = {
    easy: "Для новачків",
    medium: "Середній рівень",
    hard: "Потребує уваги",
  };

  function showToast(message) {
    const existing = document.getElementById("plantcare-toast");
    if (existing) existing.remove();

    const toast = document.createElement("div");
    toast.id = "plantcare-toast";
    toast.setAttribute("role", "status");
    toast.className =
      "fixed bottom-5 right-5 z-50 flex items-center gap-3 px-4 py-3 rounded-2xl bg-[#BCD1C7] text-[#1F2421] dark:bg-[#22312B] dark:text-[#E8DEDE] border-2 border-[#5C3268] dark:border-[#C89AD4] shadow-xl text-sm font-medium transition-opacity duration-300";

    const icon = document.createElement("span");
    icon.className =
      "w-6 h-6 rounded-full bg-[#5C3268] text-white flex items-center justify-center shrink-0 text-xs font-bold";
    icon.textContent = "✓";

    const text = document.createElement("span");
    text.textContent = message;

    const closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.setAttribute("aria-label", "Закрити повідомлення");
    closeBtn.className =
      "ml-2 text-base font-bold opacity-70 hover:opacity-100";
    closeBtn.textContent = "×";
    closeBtn.addEventListener("click", () => toast.remove());

    toast.append(icon, text, closeBtn);
    document.body.appendChild(toast);

    setTimeout(() => {
      toast.classList.add("opacity-0");
      setTimeout(() => toast.remove(), 300);
    }, 3500);
  }

  // Динамічна валідація при кожному натисканні клавіші (input)
  const checkName = () =>
    V.validateLetterText(nameInput, { required: true, label: "Назва рослини" });
  const checkLatin = () =>
    V.validateLetterText(latinInput, {
      required: false,
      label: "Латинська назва",
      latinOnly: true,
    });
  const checkDays = () =>
    V.validateNumberRange(daysInput, {
      min: 1,
      max: 45,
      integer: true,
      label: "Інтервал поливу",
    });
  const checkWater = () =>
    V.validateNumberRange(waterInput, {
      min: 30,
      max: 3000,
      integer: false,
      label: "Об’єм води",
    });

  if (nameInput) nameInput.addEventListener("input", checkName);
  if (latinInput) latinInput.addEventListener("input", checkLatin);
  if (daysInput) daysInput.addEventListener("input", checkDays);
  if (waterInput) waterInput.addEventListener("input", checkWater);

  function validateAll() {
    const r1 = checkName();
    const r2 = checkLatin();
    const r3 = checkDays();
    const r4 = checkWater();
    return r1 && r2 && r3 && r4;
  }

  function renderStatsAndList() {
    const customPlants = window.PlantCareStore.getCustomPlants();
    const schedules = window.PlantCareStore.getSchedules();

    if (statTotal) statTotal.textContent = String(customPlants.length + schedules.length);

    const customWeeklyWater = customPlants.reduce((acc, p) => {
      const days = Math.max(1, Number(p.wateringDays) || 7);
      const ml = Number(p.baseWaterMl) || 200;
      return acc + (ml * 7) / days;
    }, 0);
    const scheduledWeeklyWater = schedules.reduce((acc, schedule) => {
      const days = Math.max(1, Number(schedule.intervalDays) || 1);
      const ml = Number(schedule.waterMl) || 0;
      return acc + (ml * 7) / days;
    }, 0);
    const weeklyWater = customWeeklyWater + scheduledWeeklyWater;
    if (statWater) statWater.textContent = `${Math.round(weeklyWater)} мл`;

    const mistingCount = customPlants.filter((p) => Boolean(p.misting)).length;
    if (statMisting) statMisting.textContent = String(mistingCount);

    renderSchedules(schedules);
    if (!listContainer || !emptyState) return;
    listContainer.innerHTML = "";

    if (customPlants.length === 0) {
      emptyState.classList.remove("hidden");
      return;
    }
    emptyState.classList.add("hidden");

    customPlants.forEach((plant) => {
      const card = document.createElement("article");
      card.className =
        "rounded-2xl bg-white/90 dark:bg-[#241E26] border border-[#5C3268]/20 dark:border-[#BCD1C7]/20 p-5 flex flex-col justify-between shadow-sm";

      const top = document.createElement("div");

      const badges = document.createElement("div");
      badges.className = "flex flex-wrap items-center gap-2 mb-3";

      const customBadge = document.createElement("span");
      customBadge.className =
        "px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#5C3268] text-white dark:bg-[#C89AD4] dark:text-[#161218]";
      customBadge.textContent = "Моя рослина";
      badges.appendChild(customBadge);

      const diffBadge = document.createElement("span");
      diffBadge.className =
        "px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#BCD1C7] text-[#1F2421] dark:bg-[#22312B] dark:text-[#E8DEDE]";
      diffBadge.textContent = plant.difficultyLabel || "Для новачків";
      badges.appendChild(diffBadge);

      if (plant.petFriendly) {
        const petBadge = document.createElement("span");
        petBadge.className =
          "px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#BCD1C7]/70 text-[#1F2421] dark:bg-[#22312B] dark:text-[#BCD1C7]";
        petBadge.textContent = "Pet-friendly";
        badges.appendChild(petBadge);
      }

      const title = document.createElement("h3");
      title.className =
        "font-serif text-xl font-bold text-[#5C3268] dark:text-[#E8DEDE]";
      title.textContent = plant.name;

      const latin = document.createElement("p");
      latin.className =
        "text-xs italic text-[#1F2421]/70 dark:text-[#E8DEDE]/70 mt-0.5";
      latin.textContent = plant.latin || "Домашня колекція";

      const meta = document.createElement("p");
      meta.className = "mt-3 text-sm text-[#1F2421] dark:text-[#E8DEDE]/90";
      meta.textContent = `${plant.lightLabel} • Полив раз на ${plant.wateringDays} дн. (${plant.baseWaterMl} мл)`;

      const tip = document.createElement("p");
      tip.className = "mt-2 text-xs text-[#1F2421]/80 dark:text-[#E8DEDE]/80";
      tip.textContent =
        plant.careTip ||
        "Регулярно перевіряйте вологість верхнього шару ґрунту.";

      top.append(badges, title, latin, meta, tip);

      const actions = document.createElement("div");
      actions.className =
        "mt-5 pt-3 border-t border-[#5C3268]/15 dark:border-[#BCD1C7]/15 flex items-center justify-between gap-2";

      const calcLink = document.createElement("a");
      calcLink.href = `calculator.html?plant=${encodeURIComponent(plant.id)}`;
      calcLink.className =
        "px-3.5 py-2 rounded-xl bg-[#BCD1C7] hover:opacity-90 text-[#1F2421] text-xs font-semibold transition dark:bg-[#2D4239] dark:text-[#E8DEDE] dark:hover:bg-[#375146]";
      calcLink.textContent = "Розрахувати полив";

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className =
        "px-3 py-2 rounded-xl text-xs font-semibold text-red-700 dark:text-red-400 hover:bg-red-500/10 transition";
      delBtn.textContent = "Видалити";
      delBtn.addEventListener("click", () => {
        window.PlantCareStore.removeCustomPlant(plant.id);
        renderStatsAndList();
        showToast("Рослину видалено з вашого підвіконня.");
      });

      actions.append(calcLink, delBtn);
      card.append(top, actions);
      listContainer.appendChild(card);
    });
  }

  function renderSchedules(schedules) {
    if (!schedulesContainer || !emptySchedulesState) return;
    schedulesContainer.replaceChildren();

    if (schedules.length === 0) {
      emptySchedulesState.classList.remove("hidden");
      return;
    }
    emptySchedulesState.classList.add("hidden");

    schedules.forEach((schedule) => {
      const card = document.createElement("article");
      card.className =
        "rounded-2xl bg-white/80 dark:bg-[#241E26] border border-[#5C3268]/15 dark:border-[#BCD1C7]/20 p-5 shadow-sm";

      const title = document.createElement("h3");
      title.className =
        "font-serif text-xl font-bold text-[#5C3268] dark:text-[#E8DEDE]";
      title.textContent = schedule.plantName || "Рослина";

      const details = document.createElement("dl");
      details.className =
        "mt-3 grid grid-cols-2 gap-x-4 gap-y-3 text-sm text-[#1F2421] dark:text-[#E8DEDE]/90";
      [
        ["Діаметр горщика", `${schedule.potCm} см`],
        ["Об’єм води", `${schedule.waterMl} мл`],
        ["Інтервал поливу", `${schedule.intervalDays} днів`],
        ["Наступний полив", schedule.nextDateFormatted || "Не вказано"],
      ].forEach(([label, value]) => {
        const group = document.createElement("div");
        const term = document.createElement("dt");
        term.className = "text-xs text-[#1F2421]/65 dark:text-[#E8DEDE]/65";
        term.textContent = label;
        const description = document.createElement("dd");
        description.className = "mt-0.5 font-semibold";
        description.textContent = value;
        group.append(term, description);
        details.appendChild(group);
      });

      const actions = document.createElement("div");
      actions.className =
        "mt-4 border-t border-[#5C3268]/15 pt-3 dark:border-[#BCD1C7]/15";
      const removeButton = document.createElement("button");
      removeButton.type = "button";
      removeButton.className =
        "rounded-xl px-3 py-2 text-xs font-semibold text-red-700 transition hover:bg-red-500/10 dark:text-red-400";
      removeButton.textContent = "Видалити";
      removeButton.addEventListener("click", () => {
        window.PlantCareStore.removeSchedule(schedule.id);
        renderStatsAndList();
        showToast("Графік поливу видалено.");
      });
      actions.appendChild(removeButton);
      card.append(title, details, actions);
      schedulesContainer.appendChild(card);
    });
  }

  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!validateAll()) return;

      const submitBtn = document.getElementById("submit-plant-btn");
      const originalText = submitBtn ? submitBtn.textContent : "";
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Збереження...";
      }

      setTimeout(() => {
        const lightKey = lightSelect.value;
        const diffKey = difficultySelect.value;

        window.PlantCareStore.addCustomPlant({
          name: nameInput.value.trim(),
          latin: latinInput.value.trim() || "Кімнатна рослина",
          light: lightKey,
          lightLabel: lightLabels[lightKey] || "Розсіяне світло",
          difficulty: diffKey,
          difficultyLabel: difficultyLabels[diffKey] || "Для новачків",
          petFriendly: petCheckbox.checked,
          wateringDays: Number(daysInput.value),
          baseWaterMl: Number(waterInput.value),
          misting: mistingCheckbox.checked,
          shortDesc:
            tipInput.value.trim() ||
            "Додано користувачем у власну домашню колекцію.",
          careTip:
            tipInput.value.trim() ||
            "Поливайте після просихання верхнього шару ґрунту.",
        });

        form.reset();
        daysInput.value = "7";
        waterInput.value = "250";
        renderStatsAndList();
        showToast(
          "Все збережено! Рослина з’явилася на підвіконні та в каталозі.",
        );

        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = originalText;
        }
      }, 500);
    });
  }

  window.addEventListener("storage", (event) => {
    if (
      event.key === "plantcare_schedules" ||
      event.key === "plantcare_custom_plants"
    ) {
      renderStatsAndList();
    }
  });

  renderStatsAndList();
});
