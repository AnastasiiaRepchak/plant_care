window.PlantCareValidation = (function () {
  const LETTERS_ONLY_REGEX =
    /^[A-Za-zА-Яа-яІіЇїЄєҐґ][A-Za-zА-Яа-яІіЇїЄєҐґ'’\-\s]{1,49}$/;
  const LATIN_NAME_REGEX = /^[A-Za-z][A-Za-z\-\s]{1,49}$/;
  const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const PHONE_REGEX = /^\+380\d{9}$/;

  function setStatus(inputEl, errorMessage) {
    if (!inputEl) return false;
    const errorEl = document.getElementById(inputEl.id + "-error");

    if (errorMessage) {
      if (errorEl) {
        errorEl.textContent = errorMessage;
        errorEl.classList.remove("hidden");
      }
      inputEl.setAttribute("aria-invalid", "true");
      inputEl.classList.remove("ring-2", "ring-emerald-400");
      inputEl.classList.add("ring-2", "ring-amber-300");
      return false;
    }

    if (errorEl) {
      errorEl.textContent = "";
      errorEl.classList.add("hidden");
    }
    inputEl.removeAttribute("aria-invalid");
    inputEl.classList.remove("ring-2", "ring-amber-300");
    if (inputEl.value.trim().length > 0) {
      inputEl.classList.add("ring-2", "ring-emerald-400");
    } else {
      inputEl.classList.remove("ring-2", "ring-emerald-400");
    }
    return true;
  }

  function validateLetterText(
    inputEl,
    { required = true, label = "Поле", latinOnly = false } = {},
  ) {
    const raw = inputEl.value;
    const trimmed = raw.trim();

    if (!trimmed) {
      return required
        ? setStatus(inputEl, `${label}: поле не може бути порожнім.`)
        : setStatus(inputEl, "");
    }

    if (/^[\-\s'’]/.test(raw)) {
      return setStatus(
        inputEl,
        `${label} має починатися з літери, а не з дефіса чи пробілу.`,
      );
    }

    if (/\d/.test(trimmed)) {
      return setStatus(
        inputEl,
        `${label}: цифри заборонені, введіть тільки літери.`,
      );
    }

    if (latinOnly && /[А-Яа-яІіЇїЄєҐґ]/.test(trimmed)) {
      return setStatus(
        inputEl,
        `${label}: використовуйте тільки латинські літери (A–Z).`,
      );
    }

    const regex = latinOnly ? LATIN_NAME_REGEX : LETTERS_ONLY_REGEX;
    if (!regex.test(trimmed)) {
      return setStatus(
        inputEl,
        latinOnly
          ? `${label}: від 2 до 50 латинських літер.`
          : `${label}: від 2 до 50 літер без спецсимволів.`,
      );
    }

    return setStatus(inputEl, "");
  }

  function validateNumberRange(
    inputEl,
    { min, max, integer = false, label = "Значення" } = {},
  ) {
    const raw = inputEl.value.trim();

    if (!raw) {
      return setStatus(
        inputEl,
        `${label}: вкажіть число від ${min} до ${max}.`,
      );
    }

    if (raw.startsWith("-")) {
      return setStatus(inputEl, `${label} не може бути від’ємним.`);
    }

    if (/^0\d+/.test(raw)) {
      return setStatus(
        inputEl,
        `${label}: число не може починатися з нуля (наприклад, 09).`,
      );
    }

    const num = Number(raw);
    if (!Number.isFinite(num) || (integer && !Number.isInteger(num))) {
      return setStatus(
        inputEl,
        `${label}: введіть коректне ${integer ? "ціле " : ""}число.`,
      );
    }

    if (num < min || num > max) {
      return setStatus(inputEl, `${label} має бути від ${min} до ${max}.`);
    }

    return setStatus(inputEl, "");
  }

  function validateEmail(inputEl) {
    const val = inputEl.value.trim();
    if (!val) {
      return setStatus(inputEl, "Введіть email.");
    }
    if (!EMAIL_REGEX.test(val)) {
      return setStatus(inputEl, "Некоректний email (приклад: name@gmail.com).");
    }
    return setStatus(inputEl, "");
  }

  function validatePhone(inputEl) {
    const val = inputEl.value.trim();
    if (!val) {
      return setStatus(inputEl, "Введіть номер телефону.");
    }
    if (!PHONE_REGEX.test(val)) {
      return setStatus(inputEl, "Формат номера: +380XXXXXXXXX.");
    }
    return setStatus(inputEl, "");
  }

  return {
    setError: setStatus,
    validateLetterText,
    validateNumberRange,
    validateEmail,
    validatePhone,
  };
})();
