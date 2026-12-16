(function () {
  "use strict";

  const QUESTIONS = [
    {
      id: "light",
      title: "Яке освітлення у місці, де стоятиме рослина?",
      options: [
        {
          label: "Багато прямого сонячного світла",
          weights: { light_sun: 4, light_partial: 1, light_shade: 0 },
        },
        {
          label: "Яскраве розсіяне світло",
          weights: { light_sun: 1, light_partial: 4, light_shade: 1 },
        },
        {
          label: "Напівтінь або тінь",
          weights: { light_sun: 0, light_partial: 1, light_shade: 4 },
        },
      ],
    },
    {
      id: "water",
      title: "Як часто ви готові поливати рослину?",
      options: [
        {
          label: "Рідко, раз на декілька тижнів",
          weights: { water_rare: 4, water_regular: 1, water_frequent: 0 },
        },
        {
          label: "Помірно, приблизно раз на тиждень",
          weights: { water_rare: 1, water_regular: 4, water_frequent: 1 },
        },
        {
          label: "Часто, декілька разів на тиждень",
          weights: { water_rare: 0, water_regular: 1, water_frequent: 4 },
        },
      ],
    },
    {
      id: "experience",
      title: "Який у вас досвід догляду за кімнатними рослинами?",
      options: [
        {
          label: "Я новачок",
          weights: { exp_beginner: 4, exp_intermediate: 1 },
        },
        {
          label: "Маю досвід і готовий до більшого догляду",
          weights: { exp_beginner: 1, exp_intermediate: 4 },
        },
      ],
    },
    {
      id: "pets",
      title: "Чи є вдома коти, собаки або інші домашні улюбленці?",
      options: [
        {
          label: "Так, є домашні тварини",
          weights: { pets_yes: 4, pets_no: 0 },
        },
        {
          label: "Ні, тварин вдома немає",
          weights: { pets_yes: 0, pets_no: 4 },
        },
      ],
    },
    {
      id: "humidity",
      title: "Яка вологість повітря у приміщенні?",
      options: [
        {
          label: "Суха — працює опалення або сухий клімат",
          weights: { humidity_dry: 4, humidity_normal: 1, humidity_humid: 0 },
        },
        {
          label: "Звичайна й відносно стабільна",
          weights: { humidity_dry: 1, humidity_normal: 4, humidity_humid: 1 },
        },
        {
          label: "Волога, наприклад у ванній кімнаті",
          weights: { humidity_dry: 0, humidity_normal: 1, humidity_humid: 4 },
        },
      ],
    },
    {
      id: "size",
      title: "Скільки вільного місця ви готові виділити під горщик?",
      options: [
        {
          label: "Компактна підставка або невелика полиця",
          weights: { size_compact: 4, size_medium: 1, size_large: 0 },
        },
        {
          label: "Середній простір у кімнаті",
          weights: { size_compact: 1, size_medium: 4, size_large: 1 },
        },
        {
          label: "Багато місця для великої рослини",
          weights: { size_compact: 0, size_medium: 1, size_large: 4 },
        },
      ],
    },
    {
      id: "goal",
      title: "Яка головна задача рослини в інтер’єрі?",
      options: [
        {
          label: "Створити декоративний акцент",
          weights: { goal_decor: 4, goal_air: 1, goal_bloom: 0 },
        },
        {
          label: "Покращити відчуття чистоти повітря",
          weights: { goal_decor: 1, goal_air: 4, goal_bloom: 0 },
        },
        {
          label: "Отримувати квітучу рослину",
          weights: { goal_decor: 1, goal_air: 0, goal_bloom: 4 },
        },
      ],
    },
    {
      id: "care",
      title:
        "Чи готові ви періодично обприскувати або протирати листя від пилу?",
      options: [
        {
          label: "Так, люблю високий догляд і вологість",
          weights: { humidity_humid: 4, water_regular: 1, water_rare: 0 },
        },
        {
          label: "Так, можу робити це регулярно й помірно",
          weights: { humidity_humid: 2, water_regular: 4, water_rare: 1 },
        },
        {
          label: "Ні, мінімум догляду і без обприскування",
          weights: { humidity_humid: 0, water_regular: 1, water_rare: 4 },
        },
      ],
    },
  ];

  let plants = [];
  let currentStep = 0;
  let advanceTimer = null;
  const answers = new Array(QUESTIONS.length).fill(null);

  function createElement(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = String(text);
    return element;
  }

  function placeholderDataUri() {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 300"><rect width="480" height="300" fill="#BCD1C7"/><circle cx="240" cy="150" r="84" fill="#E8DEDE"/><path d="M240 211V123" fill="none" stroke="#5C3268" stroke-width="10" stroke-linecap="round"/><path d="M240 153c-52 0-82-32-82-80 52 0 82 32 82 80Z" fill="#5C3268"/><path d="M240 125c0-48 32-78 82-78 0 48-32 78-82 78Z" fill="#5C3268" opacity=".72"/></svg>`;
    return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
  }

  function updateProgress() {
    const total = QUESTIONS.length;
    const progress = ((currentStep + 1) / total) * 100;
    document.getElementById("quiz-progress").style.width = `${progress}%`;
    document.getElementById("progress-label").textContent =
      `Питання ${currentStep + 1} з ${total}`;

    const dots = document.getElementById("progress-dots");
    dots.replaceChildren();
    for (let index = 0; index < total; index += 1) {
      const answered = answers[index] !== null;
      const isPast = index < currentStep;
      const canOpen = answered || isPast;
      const dot = createElement(
        "button",
        `h-2.5 flex-1 rounded-full transition-colors ${index === currentStep ? "bg-[#5C3268] dark:bg-[#C89AD4]" : answered ? "bg-[#5C3268]/55 dark:bg-[#C89AD4]/65" : "bg-white/70 dark:bg-[#1A161B]"}`,
      );
      dot.type = "button";
      dot.disabled = !canOpen;
      dot.setAttribute(
        "aria-label",
        `Питання ${index + 1}${answered ? ", пройдене" : ""}`,
      );
      dot.addEventListener("click", function () {
        if (!canOpen) return;
        if (advanceTimer) window.clearTimeout(advanceTimer);
        currentStep = index;
        renderQuestion();
      });
      dots.appendChild(dot);
    }

    const back = document.getElementById("back-button");
    back.disabled = currentStep === 0;
    back.classList.toggle("opacity-50", currentStep === 0);
  }

  function getOptionDescription(questionId, optionIndex) {
    const descriptions = {
      light: [
        "Пряме сонце без затінення",
        "М’яке світло без опалювальних променів",
        "Мінімум природного світла",
      ],
      water: [
        "Менше частоти та уваги",
        "Стабільний щотижневий догляд",
        "Регулярний догляд частіше разу на тиждень",
      ],
      experience: [
        "Прості та стійкі рослини",
        "Готовність до складнішого догляду",
      ],
      pets: ["Рослина не має бути токсичною", "Без обмежень через тварин"],
      humidity: [
        "Підходить сухе повітря",
        "Зручний середній режим",
        "Потребує частої вологості",
      ],
      size: [
        "Для полиці або підставки",
        "Для звичайної кімнатної зони",
        "Для підлоги або великого кута",
      ],
      goal: [
        "Акцент на листі та формі",
        "Озеленення й відчуття свіжості",
        "Квітучий декоративний акцент",
      ],
      care: [
        "Регулярне обприскування й догляд",
        "Помірний догляд за листям",
        "Практично без обприскування",
      ],
    };
    return (
      descriptions[questionId]?.[optionIndex] ||
      "Варіант, який відповідає вашим умовам"
    );
  }

  function createTileIcon(questionId, optionIndex) {
    const icon = createElement(
      "span",
      "grid h-11 w-11 shrink-0 place-items-center rounded-md bg-[#5C3268]/10 text-[#5C3268] dark:bg-[#E8DEDE]/10 dark:text-[#E8DEDE]",
    );
    const icons = ["circle", "leaf", "spark"];
    const shape = icons[optionIndex % icons.length];
    icon.innerHTML =
      shape === "circle"
        ? '<svg class="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/></svg>'
        : shape === "leaf"
          ? '<svg class="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M20 4C10 4 5 9 5 16c5 0 10-3 15-12Z"/><path d="M5 20c3-5 7-8 13-12"/></svg>'
          : '<svg class="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 3v18M3 12h18M5.5 5.5l13 13M18.5 5.5l-13 13"/></svg>';
    return icon;
  }

  function updateLiveLeader() {
    const leaderBadge = document.getElementById("live-leader");
    if (!plants.length || answers.every((answer) => answer === null)) {
      leaderBadge.textContent = "Поточний фаворит: обирайте варіант";
      return;
    }

    const ranked = calculateScore();
    const leader = ranked[0];
    if (!leader) {
      leaderBadge.textContent = "Поточний фаворит: обирайте варіант";
      return;
    }
    leaderBadge.textContent = `Поточний фаворит: ${leader.plant.name} • ${leader.compatibility}%`;
  }

  function selectOption(optionIndex) {
    answers[currentStep] = optionIndex;
    if (advanceTimer) window.clearTimeout(advanceTimer);
    updateLiveLeader();
    renderQuestion();

    advanceTimer = window.setTimeout(function () {
      if (currentStep === QUESTIONS.length - 1) {
        showResults();
      } else {
        currentStep += 1;
        renderQuestion();
      }
    }, 300);
  }

  function renderQuestion() {
    const question = QUESTIONS[currentStep];
    document.getElementById("question-title").textContent = question.title;
    const options = document.getElementById("question-options");
    options.replaceChildren();

    const gridClass =
      question.options.length === 2
        ? "grid grid-cols-1 gap-3 sm:grid-cols-2"
        : "grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3";
    options.className = gridClass;

    question.options.forEach((option, optionIndex) => {
      const isSelected = answers[currentStep] === optionIndex;
      const tile = createElement(
        "button",
        `relative min-h-28 rounded-lg border-2 p-4 text-left transition-all ${isSelected ? "border-[#5C3268] bg-[#BCD1C7] text-[#1F2421] dark:border-[#C89AD4] dark:bg-[#2D4239] dark:text-[#E8DEDE]" : "border-[#5C3268]/20 bg-white/90 text-[#1F2421] hover:border-[#5C3268] hover:bg-[#E8DEDE]/70 dark:border-[#E8DEDE]/20 dark:bg-[#241E26] dark:text-[#E8DEDE] dark:hover:border-[#C89AD4]"}`,
      );
      tile.type = "button";
      tile.setAttribute("aria-pressed", String(isSelected));
      tile.setAttribute(
        "aria-label",
        `${optionIndex + 1}. ${option.label}. ${getOptionDescription(question.id, optionIndex)}`,
      );

      const top = createElement(
        "div",
        "flex items-start justify-between gap-3",
      );
      const iconAndName = createElement(
        "div",
        "flex min-w-0 items-center gap-3",
      );
      iconAndName.append(createTileIcon(question.id, optionIndex));

      const copy = createElement("div", "min-w-0");
      copy.append(
        createElement(
          "span",
          "block text-sm font-bold sm:text-base",
          option.label,
        ),
        createElement(
          "span",
          "mt-1 block text-xs leading-relaxed text-[#1F2421]/70 dark:text-[#E8DEDE]/70",
          getOptionDescription(question.id, optionIndex),
        ),
      );
      iconAndName.appendChild(copy);

      const keyBadge = createElement(
        "span",
        "grid h-7 w-7 shrink-0 place-items-center rounded-md border border-[#5C3268]/25 text-xs font-bold text-[#5C3268] dark:border-[#E8DEDE]/30 dark:text-[#E8DEDE]",
        String(optionIndex + 1),
      );
      top.append(iconAndName, keyBadge);

      if (isSelected) {
        const check = createElement(
          "span",
          "mt-3 inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#5C3268] text-sm font-bold text-white dark:bg-[#C89AD4] dark:text-[#1F2421]",
          "✓",
        );
        tile.append(top, check);
      } else {
        tile.appendChild(top);
      }

      tile.addEventListener("click", function () {
        selectOption(optionIndex);
      });
      options.appendChild(tile);
    });

    updateProgress();
    updateLiveLeader();
  }

  function calculateScore() {
    let maxScore = 0;

    answers.forEach((answerIndex, questionIndex) => {
      if (answerIndex === null) return;
      const option = QUESTIONS[questionIndex].options[answerIndex];

      Object.entries(option.weights).forEach(([, answerWeight]) => {
        maxScore += 4 * answerWeight;
      });
    });

    const scored = plants.map((plant) => {
      let score = 0;

      answers.forEach((answerIndex, questionIndex) => {
        if (answerIndex === null) return;
        const option = QUESTIONS[questionIndex].options[answerIndex];
        Object.entries(option.weights).forEach(([key, answerWeight]) => {
          score +=
            (plant.weights && Number.isFinite(plant.weights[key])
              ? plant.weights[key]
              : 0) * answerWeight;
        });
      });

      if (answers[3] !== null) {
        const petChoice = QUESTIONS[3].options[answers[3]].label;
        if (petChoice.startsWith("Так") && plant.petFriendly === false) {
          score -= 100;
        }
      }

      return { plant, score };
    });

    scored.sort((a, b) => b.score - a.score);

    return scored.map((item) => {
      const score = Math.max(0, item.score);
      const compatibility =
        maxScore > 0 ? Math.min(99, Math.round((score / maxScore) * 100)) : 0;
      return { ...item, score, compatibility };
    });
  }

  function getReason(plant) {
    const reasons = [];

    if (answers[0] !== null) {
      const lightKey = Object.keys(
        QUESTIONS[0].options[answers[0]].weights,
      ).sort((a, b) => {
        return (
          QUESTIONS[0].options[answers[0]].weights[b] -
          QUESTIONS[0].options[answers[0]].weights[a]
        );
      })[0];
      if (plant.weights && plant.weights[lightKey] >= 3)
        reasons.push("підходить до обраного освітлення");
    }

    if (answers[1] !== null) {
      const option = QUESTIONS[1].options[answers[1]];
      const frequent = Object.entries(option.weights).sort(
        (a, b) => b[1] - a[1],
      )[0][0];
      if (plant.weights && plant.weights[frequent] >= 3)
        reasons.push("відповідає бажаному режиму поливу");
    }

    if (
      answers[3] !== null &&
      QUESTIONS[3].options[answers[3]].label.startsWith("Так")
    ) {
      if (plant.petFriendly === true)
        reasons.push("безпечна для котів і собак");
    }

    if (answers[5] !== null) {
      const sizeKey = Object.keys(
        QUESTIONS[5].options[answers[5]].weights,
      ).sort((a, b) => {
        return (
          QUESTIONS[5].options[answers[5]].weights[b] -
          QUESTIONS[5].options[answers[5]].weights[a]
        );
      })[0];
      if (plant.weights && plant.weights[sizeKey] >= 3)
        reasons.push("погоджується з доступним простором");
    }

    if (answers[6] !== null) {
      const goalKey = Object.keys(
        QUESTIONS[6].options[answers[6]].weights,
      ).sort((a, b) => {
        return (
          QUESTIONS[6].options[answers[6]].weights[b] -
          QUESTIONS[6].options[answers[6]].weights[a]
        );
      })[0];
      if (plant.weights && plant.weights[goalKey] >= 3)
        reasons.push("відповідає головній задачі в інтер’єрі");
    }

    return reasons.length > 0
      ? `Чому підходить саме вам: ${reasons.join(", ")}.`
      : "Чому підходить саме вам: її характеристики добре узгоджуються з кількома вашими відповідями.";
  }

  function createResultCard(result, rank) {
    const plant = result.plant;
    const styles =
      rank === 0
        ? "bg-[#5C3268] text-white dark:bg-[#462450]"
        : rank === 1
          ? "bg-[#BCD1C7] text-[#1F2421] dark:bg-[#22312B] dark:text-[#E8DEDE]"
          : "border border-[#1F2421]/10 bg-white/90 text-[#1F2421] dark:border-white/10 dark:bg-[#241E26] dark:text-[#E8DEDE]";

    const card = createElement(
      "article",
      `flex flex-col overflow-hidden rounded-lg ${styles}`,
    );

    const imgWrap = createElement(
      "div",
      "relative aspect-[4/3] w-full overflow-hidden bg-[#BCD1C7] dark:bg-[#22312B]",
    );
    const img = createElement("img", "h-full w-full object-cover");
    img.setAttribute("width", "400");
    img.setAttribute("height", "300");
    img.setAttribute("decoding", "async");
    img.src = plant.image || "images/zamioculcas.jpg";
    img.alt = String(plant.name || "Кімнатна рослина");
    img.loading = "eager";
    if (rank === 0) img.setAttribute("fetchpriority", "high");
    img.addEventListener("error", function () {
      img.src = placeholderDataUri();
    });
    imgWrap.appendChild(img);

    const body = createElement("div", "flex flex-1 flex-col p-5 sm:p-6");

    const rankLabel =
      rank === 0
        ? "Найкращий збіг"
        : rank === 2
          ? "3-тє місце"
          : `${rank + 1}-ге місце`;
    body.append(
      createElement(
        "p",
        "text-xs font-bold uppercase tracking-[0.16em]",
        rankLabel,
      ),
    );

    const name = createElement(
      "h3",
      `mt-2 font-serif text-xl font-bold ${rank === 0 ? "text-white" : "text-[#5C3268] dark:text-[#E8DEDE]"}`,
      plant.name,
    );
    const latin = createElement(
      "p",
      `mt-1 text-sm italic ${rank === 0 ? "text-[#E8DEDE]/80" : "text-[#1F2421]/70 dark:text-[#E8DEDE]/70"}`,
      plant.latin,
    );

    const percent = createElement(
      "div",
      `mt-4 rounded-md px-3 py-2 text-sm font-bold ${rank === 0 ? "bg-white/10 text-white" : "bg-[#E8DEDE] text-[#5C3268] dark:bg-[#1A161B] dark:text-[#E8DEDE]"}`,
      `${result.compatibility}% сумісності`,
    );

    const reason = createElement(
      "p",
      `mt-4 text-sm leading-relaxed ${rank === 0 ? "text-[#E8DEDE]" : "text-[#1F2421] dark:text-[#E8DEDE]/90"}`,
      getReason(plant),
    );

    const tip = createElement(
      "p",
      `mt-3 text-sm leading-relaxed ${rank === 0 ? "text-[#E8DEDE]/90" : "text-[#1F2421] dark:text-[#E8DEDE]/90"}`,
      `Порада: ${plant.careTip || "Регулярно перевіряйте ґрунт і стан листя."}`,
    );

    const link = createElement(
      "a",
      `inline-flex min-h-11 w-full items-center justify-center rounded-md px-4 py-2.5 text-center text-sm font-semibold leading-none ${rank === 0 ? "bg-[#BCD1C7] text-[#1F2421] hover:bg-[#E8DEDE] dark:bg-[#2D4239] dark:text-[#E8DEDE] dark:hover:bg-[#375146]" : "bg-[#5C3268] text-white hover:bg-[#482552]"}`,
      "Перейти до калькулятора",
    );
    link.href = `calculator.html?plant=${encodeURIComponent(plant.id)}`;
    link.setAttribute("aria-label", `Розрахувати полив для ${plant.name}`);

    const linkContainer = createElement("div", "mt-auto pt-5");
    linkContainer.appendChild(link);
    body.append(name, latin, percent, reason, tip, linkContainer);
    card.append(imgWrap, body);
    return card;
  }

  function showResults() {
    const scored = calculateScore();
    const topThree = scored.slice(0, 3);

    document.getElementById("quiz-question-view").classList.add("hidden");
    const resultView = document.getElementById("quiz-result-view");
    resultView.classList.remove("hidden");

    const grid = document.getElementById("result-grid");
    grid.replaceChildren();
    topThree.forEach((result, index) =>
      grid.appendChild(createResultCard(result, index)),
    );

    document.getElementById("quiz-progress").style.width = "100%";
    document.getElementById("progress-label").textContent = "Результат готовий";
    document.getElementById("progress-dots").replaceChildren();
    document.getElementById("live-leader").textContent =
      `Топ-збіг: ${topThree[0]?.plant.name || "Рослина"} • ${topThree[0]?.compatibility || 0}%`;
  }

  async function init() {
    try {
      plants = await window.PlantCareStore.loadPlants();
      document.getElementById("quiz-loading").classList.add("hidden");
      document.getElementById("quiz-question-view").classList.remove("hidden");
      renderQuestion();

      document
        .getElementById("back-button")
        .addEventListener("click", function () {
          if (currentStep === 0) return;
          if (advanceTimer) window.clearTimeout(advanceTimer);
          currentStep -= 1;
          renderQuestion();
        });

      document.addEventListener("keydown", function (event) {
        if (event.repeat) return;
        if (event.altKey || event.ctrlKey || event.metaKey) return;
        if (
          document
            .getElementById("quiz-question-view")
            .classList.contains("hidden")
        )
          return;

        const optionIndex = Number.parseInt(event.key, 10) - 1;
        const question = QUESTIONS[currentStep];
        if (optionIndex >= 0 && optionIndex < question.options.length) {
          selectOption(optionIndex);
        }
      });

      document
        .getElementById("restart-button")
        .addEventListener("click", function () {
          if (advanceTimer) window.clearTimeout(advanceTimer);
          currentStep = 0;
          for (let i = 0; i < answers.length; i += 1) answers[i] = null;
          document.getElementById("quiz-result-view").classList.add("hidden");
          document
            .getElementById("quiz-question-view")
            .classList.remove("hidden");
          renderQuestion();
        });
    } catch (error) {
      document.getElementById("quiz-loading").classList.add("hidden");
      const errorBox = document.getElementById("quiz-error");
      errorBox.textContent = `Не вдалося завантажити каталог рослин. ${error && error.message ? error.message : "Спробуйте оновити сторінку."}`;
      errorBox.classList.remove("hidden");
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
