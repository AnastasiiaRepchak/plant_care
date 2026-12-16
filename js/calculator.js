(function () {
  'use strict';

  let plants = [];
  let lastSchedule = null;

  function getLocalToday() {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  function parseLocalDate(dateStr) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr || '')) return null;
    const [year, month, day] = dateStr.split('-').map(Number);
    const date = new Date(year, month - 1, day);
    if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) return null;
    return date;
  }

  function formatUkrainianDate(date) {
    const months = [
      'січня', 'лютого', 'березня', 'квітня', 'травня', 'червня',
      'липня', 'серпня', 'вересня', 'жовтня', 'листопада', 'грудня'
    ];
    return `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()} р.`;
  }

  function setText(id, value) {
    const element = document.getElementById(id);
    if (element) element.textContent = value;
  }

  function getSelectedSeason() {
    const checked = document.querySelector('input[name="season"]:checked');
    return checked ? checked.value : 'spring-summer';
  }

  function validateDiameter() {
    const input = document.getElementById('pot-diameter');
    const error = document.getElementById('diameter-error');
    const rawValue = input.value.trim();
    const diameter = Number(rawValue);

    const invalid = rawValue === '' || !Number.isFinite(diameter) || diameter < 10 || diameter > 40;
    error.classList.toggle('hidden', !invalid);
    input.setAttribute('aria-invalid', String(invalid));

    if (!invalid) {
      document.getElementById('pot-range').value = String(diameter);
    }

    return invalid ? null : diameter;
  }

  function validateDate() {
    const input = document.getElementById('last-watered');
    const error = document.getElementById('date-error');
    const date = parseLocalDate(input.value);
    const invalid = date === null;

    error.classList.toggle('hidden', !invalid);
    input.setAttribute('aria-invalid', String(invalid));
    return invalid ? null : date;
  }

  function clearResult() {
    setText('water-volume', '—');
    setText('watering-interval', '—');
    setText('next-water-date', '—');
    setText('remaining-days', 'Перевірте дані');
  }

  function updateCalculation() {
    const diameter = validateDiameter();
    const lastWatered = validateDate();
    const plantSelect = document.getElementById('plant-select');
    const plant = plants.find((item) => item.id === plantSelect.value);

    if (!diameter || !lastWatered || !plant) {
      clearResult();
      setText('misting-result', plant ? (plant.misting ? 'Потрібне 2–3 рази на тиждень' : 'Не потребує обприскування') : '—');
      setText('care-tip', plant && plant.careTip ? plant.careTip : 'Оберіть рослину для отримання поради');
      lastSchedule = null;
      return;
    }

    const season = getSelectedSeason();
    const springSummer = season === 'spring-summer';
    const waterFactor = springSummer ? 1.0 : 0.75;
    const daysFactor = springSummer ? 1.0 : 1.35;

    const potFactor = Math.pow(diameter / 16, 1.6);
    const waterMl = Math.round((plant.baseWaterMl * potFactor * waterFactor) / 10) * 10;
    const intervalDays = Math.max(2, Math.round(plant.wateringDays * daysFactor * (diameter > 24 ? 1.15 : 1.0)));

    const [year, month, day] = document.getElementById('last-watered').value.split('-').map(Number);
    const next = new Date(year, month - 1, day + intervalDays);

    const today = new Date();
    const todayLocal = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const remainingMs = next.getTime() - todayLocal.getTime();
    const remainingDays = Math.ceil(remainingMs / 86400000);

    setText('water-volume', `${waterMl} мл`);
    setText('watering-interval', `${intervalDays} днів`);
    setText('next-water-date', formatUkrainianDate(next));

    if (remainingDays > 0) {
      setText('remaining-days', `Залишилось ${remainingDays} ${remainingDays === 1 ? 'день' : remainingDays < 5 ? 'дні' : 'днів'}`);
    } else if (remainingDays === 0) {
      setText('remaining-days', 'Полив сьогодні');
    } else {
      setText('remaining-days', `Термін минув на ${Math.abs(remainingDays)} ${Math.abs(remainingDays) === 1 ? 'день' : 'днів'}`);
    }

    setText('misting-result', plant.misting ? 'Потрібне 2–3 рази на тиждень' : 'Не потребує обприскування');
    setText('care-tip', plant.careTip || 'Регулярно перевіряйте ґрунт і стан листя');

    lastSchedule = {
      plantId: plant.id,
      plantName: plant.name,
      potDiameter: diameter,
      season,
      lastWatered: document.getElementById('last-watered').value,
      waterMl,
      intervalDays,
      nextWaterDate: formatUkrainianDate(next),
      misting: plant.misting,
      careTip: plant.careTip || ''
    };
  }

  function saveSchedule() {
    const status = document.getElementById('save-status');
    if (!lastSchedule) {
      status.textContent = 'Спочатку перевірте коректність усіх полів.';
      status.classList.remove('hidden');
      return;
    }

    try {
      window.PlantCareStore.saveSchedule({
        plantId: lastSchedule.plantId,
        plantName: lastSchedule.plantName,
        image: (plants.find((plant) => plant.id === lastSchedule.plantId) || {}).image || '',
        potCm: lastSchedule.potDiameter,
        season: lastSchedule.season,
        waterMl: lastSchedule.waterMl,
        intervalDays: lastSchedule.intervalDays,
        nextDateFormatted: lastSchedule.nextWaterDate,
      });
      status.textContent = 'Графік збережено у "Мої рослини"! ';
      const link = document.createElement('a');
      link.href = 'my-plants.html';
      link.textContent = 'Переглянути';
      link.className = 'underline underline-offset-2';
      status.appendChild(link);
      status.classList.remove('hidden');
      renderSavedSchedules();
      showToast('Графік збережено у "Мої рослини"!');
    } catch (error) {
      status.textContent = 'Не вдалося зберегти графік у цьому браузері.';
      status.classList.remove('hidden');
    }
  }

  function showToast(message) {
    const existing = document.getElementById('plantcare-toast');
    if (existing) existing.remove();

    const toast = document.createElement('div');
    toast.id = 'plantcare-toast';
    toast.setAttribute('role', 'status');
    toast.className = 'fixed bottom-5 right-5 z-50 flex items-center gap-3 rounded-2xl border-2 border-[#5C3268] bg-[#BCD1C7] px-4 py-3 text-sm font-medium text-[#1F2421] shadow-xl dark:border-[#C89AD4] dark:bg-[#22312B] dark:text-[#E8DEDE]';

    const text = document.createElement('span');
    text.textContent = message;
    const link = document.createElement('a');
    link.href = 'my-plants.html';
    link.textContent = 'Мої рослини';
    link.className = 'font-bold underline underline-offset-2';
    toast.append(text, link);
    document.body.appendChild(toast);
    window.setTimeout(() => toast.remove(), 4000);
  }

  function renderSavedSchedules() {
    const list = document.getElementById('calculator-schedules-list');
    if (!list) return;
    list.replaceChildren();

    const schedules = window.PlantCareStore.getSchedules();
    if (!schedules.length) {
      const empty = document.createElement('p');
      empty.className = 'text-sm text-[#E8DEDE]/75';
      empty.textContent = 'Збережених графіків ще немає.';
      list.appendChild(empty);
      return;
    }

    schedules.forEach((schedule) => {
      const item = document.createElement('p');
      item.className = 'rounded-lg bg-[#E8DEDE]/10 px-3 py-2 text-sm text-[#E8DEDE]';
      item.textContent = `${schedule.plantName} — ${schedule.potCm} см, ${schedule.waterMl} мл кожні ${schedule.intervalDays} дн.`;
      list.appendChild(item);
    });
  }

  async function init() {
    const loading = document.getElementById('calculator-loading');
    const errorBox = document.getElementById('calculator-error');

    try {
      plants = await window.PlantCareStore.loadPlants();
      const select = document.getElementById('plant-select');

      plants.forEach((plant) => {
        const option = document.createElement('option');
        option.value = plant.id;
        option.textContent = `${plant.name}${plant.latin ? ` — ${plant.latin}` : ''}`;
        select.appendChild(option);
      });

      if (plants.length) select.value = plants[0].id;
      const requestedId = new URL(window.location.href).searchParams.get('plant');
      if (requestedId && plants.some((plant) => plant.id === requestedId)) {
        select.value = requestedId;
      }

      document.getElementById('last-watered').value = getLocalToday();
      loading.classList.add('hidden');

      select.addEventListener('change', updateCalculation);

      const diameterInput = document.getElementById('pot-diameter');
      const rangeInput = document.getElementById('pot-range');
      diameterInput.addEventListener('input', updateCalculation);
      diameterInput.addEventListener('change', updateCalculation);
      rangeInput.addEventListener('input', function () {
        diameterInput.value = rangeInput.value;
        updateCalculation();
      });

      document.querySelectorAll('input[name="season"]').forEach((radio) => {
        radio.addEventListener('change', updateCalculation);
      });

      const dateInput = document.getElementById('last-watered');
      dateInput.addEventListener('input', updateCalculation);
      dateInput.addEventListener('change', updateCalculation);

      document.getElementById('save-schedule').addEventListener('click', saveSchedule);
      window.addEventListener('storage', (event) => {
        if (event.key === 'plantcare_schedules') renderSavedSchedules();
      });

      renderSavedSchedules();
      updateCalculation();
    } catch (error) {
      loading.classList.add('hidden');
      errorBox.textContent = `Не вдалося завантажити рослини для калькулятора. ${error && error.message ? error.message : 'Спробуйте оновити сторінку.'}`;
      errorBox.classList.remove('hidden');
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
