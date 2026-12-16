(function () {
  "use strict";

  const plantsUrl = "data/plants.json";
  const customPlantsKey = "plantcare_custom_plants";
  const schedulesKey = "plantcare_schedules";
  let cachedPlants = null;

  function getCustomPlants() {
    try {
      const value = window.localStorage.getItem(customPlantsKey);
      const plants = value ? JSON.parse(value) : [];
      if (!Array.isArray(plants)) return [];
      return plants.map((plant) => ({
        ...plant,
        image:
          plant.image && !plant.image.endsWith(".webp")
            ? plant.image
            : "images/zamioculcas.jpg",
      }));
    } catch (error) {
      console.warn(
        "PlantCare: не вдалося прочитати користувацькі рослини.",
        error,
      );
      return [];
    }
  }

  async function loadPlants(forceReload = false) {
    if (!forceReload && cachedPlants) return cachedPlants;

    let basePlants;
    try {
      const response = await fetch(plantsUrl);
      if (!response.ok) {
        throw new Error(`HTTP ${response.status} ${response.statusText}`);
      }
      basePlants = await response.json();
      if (!Array.isArray(basePlants)) {
        throw new TypeError("Файл plants.json має містити масив рослин");
      }
    } catch (error) {
      throw new Error(
        `Не вдалося завантажити каталог рослин: ${error.message}`,
      );
    }

    cachedPlants = basePlants;
    return cachedPlants;
  }

  function generateId(name) {
    const translit = (name || "plant")
      .toLowerCase()
      .replace(/а/g, "a")
      .replace(/б/g, "b")
      .replace(/в/g, "v")
      .replace(/г/g, "h")
      .replace(/ґ/g, "g")
      .replace(/д/g, "d")
      .replace(/е/g, "e")
      .replace(/є/g, "ye")
      .replace(/ж/g, "zh")
      .replace(/з/g, "z")
      .replace(/и/g, "y")
      .replace(/і/g, "i")
      .replace(/ї/g, "yi")
      .replace(/й/g, "y")
      .replace(/к/g, "k")
      .replace(/л/g, "l")
      .replace(/м/g, "m")
      .replace(/н/g, "n")
      .replace(/о/g, "o")
      .replace(/п/g, "p")
      .replace(/р/g, "r")
      .replace(/с/g, "s")
      .replace(/т/g, "t")
      .replace(/у/g, "u")
      .replace(/ф/g, "f")
      .replace(/х/g, "kh")
      .replace(/ц/g, "ts")
      .replace(/ч/g, "ch")
      .replace(/ш/g, "sh")
      .replace(/щ/g, "shch")
      .replace(/ь/g, "")
      .replace(/ю/g, "yu")
      .replace(/я/g, "ya")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

    return `custom-${translit || "plant"}-${Date.now().toString(36)}`;
  }

  function createWeights(plantData) {
    const weights = {};
    const keys = [
      "light_sun",
      "light_partial",
      "light_shade",
      "water_rare",
      "water_regular",
      "water_frequent",
      "exp_beginner",
      "exp_intermediate",
      "pets_yes",
      "pets_no",
      "humidity_dry",
      "humidity_normal",
      "humidity_humid",
      "size_compact",
      "size_medium",
      "size_large",
      "goal_decor",
      "goal_air",
      "goal_bloom",
    ];

    keys.forEach((key) => {
      weights[key] = Number.isFinite(
        plantData.weights && plantData.weights[key],
      )
        ? Math.max(0, Math.min(4, plantData.weights[key]))
        : 1;
    });

    return weights;
  }

  function addCustomPlant(plantData) {
    const plants = getCustomPlants();
    const plant = {
      ...plantData,
      id: generateId(plantData.name),
      image: plantData.image || "images/zamioculcas.jpg",
      isCustom: true,
      weights: createWeights(plantData),
    };

    plants.push(plant);
    window.localStorage.setItem(customPlantsKey, JSON.stringify(plants));
    cachedPlants = null;
    return plant;
  }

  function removeCustomPlant(id) {
    const plants = getCustomPlants().filter((plant) => plant.id !== id);
    window.localStorage.setItem(customPlantsKey, JSON.stringify(plants));
    cachedPlants = null;
  }

  function getSchedules() {
    try {
      const value = window.localStorage.getItem(schedulesKey);
      const schedules = value ? JSON.parse(value) : [];
      return Array.isArray(schedules) ? schedules : [];
    } catch (error) {
      console.warn("PlantCare: не вдалося прочитати графіки поливу.", error);
      return [];
    }
  }

  function saveSchedule(scheduleObj) {
    if (!scheduleObj || typeof scheduleObj !== "object") {
      throw new TypeError("Для збереження графіка потрібні дані.");
    }

    const schedules = getSchedules();
    const matchIndex = schedules.findIndex(
      (schedule) =>
        (scheduleObj.id && schedule.id === scheduleObj.id) ||
        (schedule.plantId === scheduleObj.plantId &&
          Number(schedule.potCm) === Number(scheduleObj.potCm)),
    );
    const existing = matchIndex >= 0 ? schedules[matchIndex] : null;
    const schedule = {
      id:
        scheduleObj.id ||
        (existing && existing.id) ||
        `schedule-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
      plantId: scheduleObj.plantId,
      plantName: scheduleObj.plantName,
      image: scheduleObj.image || "",
      potCm: Number(scheduleObj.potCm),
      season: scheduleObj.season,
      waterMl: Number(scheduleObj.waterMl),
      intervalDays: Number(scheduleObj.intervalDays),
      nextDateFormatted: scheduleObj.nextDateFormatted,
      createdAt: (existing && existing.createdAt) || scheduleObj.createdAt || new Date().toISOString(),
    };

    if (matchIndex >= 0) {
      schedules[matchIndex] = schedule;
    } else {
      schedules.push(schedule);
    }

    window.localStorage.setItem(schedulesKey, JSON.stringify(schedules));
    return schedule;
  }

  function removeSchedule(id) {
    const schedules = getSchedules().filter((schedule) => schedule.id !== id);
    window.localStorage.setItem(schedulesKey, JSON.stringify(schedules));
  }

  window.PlantCareStore = Object.freeze({
    loadPlants,
    getCustomPlants,
    addCustomPlant,
    removeCustomPlant,
    getSchedules,
    saveSchedule,
    removeSchedule,
  });
})();
