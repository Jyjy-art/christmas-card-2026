(() => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const intro = document.getElementById("intro");
  const skipIntroButton = document.getElementById("skip-intro");
  const header = document.querySelector(".site-header");
  const nameDialog = document.getElementById("name-dialog");
  const nameForm = document.getElementById("name-form");
  const nameInput = document.getElementById("name-input");
  const giftDialog = document.getElementById("gift-dialog");
  const giftBox = document.getElementById("gift-box");
  const giftTitle = document.getElementById("gift-title");
  const giftMessage = document.getElementById("gift-message");
  const toast = document.getElementById("name-toast");

  const defaultName = "朋友";
  let currentName = defaultName;

  function readStoredName() {
    try {
      return localStorage.getItem("christmas-recipient-name")?.trim() || defaultName;
    } catch {
      return defaultName;
    }
  }

  function storeName(name) {
    try {
      localStorage.setItem("christmas-recipient-name", name);
    } catch {}
  }

  function updatePersonalName(name, announce = false) {
    currentName = name || defaultName;
    document.querySelectorAll("[data-personal-name]").forEach((element) => {
      element.textContent = currentName;
    });
    document.title = `Merry Christmas, ${currentName}`;

    if (announce) {
      toast.textContent = `已把这份祝福写给 ${currentName}`;
      toast.classList.add("is-visible");
      window.clearTimeout(updatePersonalName.toastTimer);
      updatePersonalName.toastTimer = window.setTimeout(() => {
        toast.classList.remove("is-visible");
      }, 2100);
    }
  }

  updatePersonalName(readStoredName());

  let introFinished = false;

  function finishIntro() {
    if (introFinished) return;
    introFinished = true;
    intro?.classList.add("is-leaving");
    document.body.classList.remove("intro-active");
    window.setTimeout(() => {
      if (intro) intro.hidden = true;
    }, 950);
  }

  if (reduceMotion.matches) {
    finishIntro();
  } else {
    window.setTimeout(finishIntro, 4300);
  }

  skipIntroButton?.addEventListener("click", finishIntro);

  function openNameDialog() {
    if (!nameDialog) return;
    nameInput.value = currentName === defaultName ? "" : currentName;
    if (typeof nameDialog.showModal === "function") {
      nameDialog.showModal();
      window.setTimeout(() => {
        nameInput.focus();
        nameInput.select();
      }, 100);
    } else {
      nameDialog.setAttribute("open", "");
      nameInput.focus();
    }
  }

  function closeNameDialog() {
    if (!nameDialog) return;
    if (typeof nameDialog.close === "function") {
      nameDialog.close();
    } else {
      nameDialog.removeAttribute("open");
    }
  }

  document.querySelectorAll("[data-open-name]").forEach((button) => {
    button.addEventListener("click", openNameDialog);
  });

  document.querySelectorAll("[data-close-dialog]").forEach((button) => {
    button.addEventListener("click", closeNameDialog);
  });

  nameForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    const nextName = nameInput.value.trim().slice(0, 20) || defaultName;
    storeName(nextName);
    updatePersonalName(nextName, true);
    closeNameDialog();
  });

  nameDialog?.addEventListener("click", (event) => {
    if (event.target === nameDialog) closeNameDialog();
  });

  const headerObserverTarget = document.getElementById("letter");
  const headerObserver = new IntersectionObserver(
    ([entry]) => {
      header?.classList.toggle("is-scrolled", !entry.isIntersecting);
    },
    { rootMargin: "-82px 0px 0px 0px", threshold: 0 },
  );
  if (headerObserverTarget) headerObserver.observe(headerObserverTarget);

  const targetDateCache = { value: 0, finalYear: 0, isChristmasDay: false };

  function resolveChristmasTarget(now) {
    const currentYear = now.getFullYear();
    const christmasStart = new Date(currentYear, 11, 25, 0, 0, 0, 0);
    const christmasEnd = new Date(currentYear, 11, 25, 23, 59, 59, 999);

    if (now >= christmasStart && now <= christmasEnd) {
      targetDateCache.isChristmasDay = true;
      targetDateCache.finalYear = currentYear;
      return christmasStart;
    }

    targetDateCache.isChristmasDay = false;
    if (now < christmasStart) {
      targetDateCache.finalYear = currentYear;
      return christmasStart;
    }

    targetDateCache.finalYear = currentYear + 1;
    return new Date(currentYear + 1, 11, 25, 0, 0, 0, 0);
  }

  function updateCountdown() {
    const now = new Date();
    const target = resolveChristmasTarget(now);
    const distance = targetDateCache.isChristmasDay ? 0 : Math.max(0, target.getTime() - now.getTime());
    const days = Math.floor(distance / 86_400_000);
    const hours = Math.floor((distance % 86_400_000) / 3_600_000);
    const minutes = Math.floor((distance % 3_600_000) / 60_000);
    const seconds = Math.floor((distance % 60_000) / 1_000);

    document.getElementById("countdown-days").textContent = String(days).padStart(2, "0");
    document.getElementById("countdown-hours").textContent = String(hours).padStart(2, "0");
    document.getElementById("countdown-minutes").textContent = String(minutes).padStart(2, "0");
    document.getElementById("countdown-seconds").textContent = String(seconds).padStart(2, "0");
    document.getElementById("countdown-label").textContent = targetDateCache.isChristmasDay
      ? "今天就是圣诞"
      : `距离 ${targetDateCache.finalYear} 圣诞`;
  }

  updateCountdown();
  window.setInterval(updateCountdown, 1_000);

  document.querySelectorAll("[data-wish-card]").forEach((card) => {
    card.addEventListener("click", () => {
      const willOpen = !card.classList.contains("is-open");
      document.querySelectorAll("[data-wish-card]").forEach((item) => item.classList.remove("is-open"));
      card.classList.toggle("is-open", willOpen);
    });
  });

  const giftMessages = [
    "愿你的生活像刚拆开的礼物，总有小小的惊喜藏在下一页。",
    "愿你想念的人恰好也在想你，喜欢的事恰好也在靠近你。",
    "愿这个冬天不缺温暖，不缺好运，也不缺一个懂你的人。",
    "愿所有努力都有结果，所有等待都有回音，所有热爱都被温柔回应。",
    "愿你在忙碌的世界里，始终留一点时间给真正喜欢的自己。",
    "愿今后的每一个普通日子，都有值得纪念的小小闪光。",
    "愿雪落在屋顶，星光落在你眼里，好心情落在你每天醒来的清晨。",
  ];
  let lastGiftIndex = -1;

  function pickGiftMessage() {
    let index = Math.floor(Math.random() * giftMessages.length);
    if (giftMessages.length > 1 && index === lastGiftIndex) {
      index = (index + 1 + Math.floor(Math.random() * (giftMessages.length - 1))) % giftMessages.length;
    }
    lastGiftIndex = index;
    return giftMessages[index];
  }

  function showGiftDialog() {
    giftTitle.textContent = `亲爱的${currentName}，`;
    giftMessage.textContent = pickGiftMessage();
    if (typeof giftDialog.showModal === "function") {
      giftDialog.showModal();
    } else {
      giftDialog.setAttribute("open", "");
    }
  }

  function openGift() {
    giftBox.classList.add("is-opening");
    window.setTimeout(() => {
      giftBox.classList.remove("is-opening");
      showGiftDialog();
    }, reduceMotion.matches ? 20 : 680);
  }

  giftBox?.addEventListener("click", openGift);
  document.getElementById("open-gift")?.addEventListener("click", openGift);

  document.getElementById("another-gift")?.addEventListener("click", () => {
    giftTitle.textContent = `亲爱的${currentName}，`;
    giftMessage.textContent = pickGiftMessage();
  });

  function closeGiftDialog() {
    if (typeof giftDialog.close === "function") {
      giftDialog.close();
    } else {
      giftDialog.removeAttribute("open");
    }
  }

  document.querySelector("[data-close-gift]")?.addEventListener("click", closeGiftDialog);
  giftDialog?.addEventListener("click", (event) => {
    if (event.target === giftDialog) closeGiftDialog();
  });

  const revealElements = document.querySelectorAll(".letter-card, .letter-intro, .wish-heading, .wish-card, .gift-copy, .gift-box");
  revealElements.forEach((element) => element.classList.add("reveal"));

  if ("IntersectionObserver" in window && !reduceMotion.matches) {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        });
      },
      { threshold: 0.14 },
    );
    revealElements.forEach((element) => revealObserver.observe(element));
  } else {
    revealElements.forEach((element) => element.classList.add("is-visible"));
  }

  const canvas = document.getElementById("snow-canvas");
  const context = canvas?.getContext("2d");
  let flakes = [];
  let animationFrame = 0;

  function resizeSnow() {
    if (!canvas || !context) return;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(window.innerWidth * ratio);
    canvas.height = Math.floor(window.innerHeight * ratio);
    canvas.style.width = `${window.innerWidth}px`;
    canvas.style.height = `${window.innerHeight}px`;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    createFlakes();
  }

  function createFlakes() {
    const count = window.innerWidth < 700 ? 34 : 72;
    flakes = Array.from({ length: count }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      radius: 0.6 + Math.random() * 2.2,
      speed: 0.18 + Math.random() * 0.55,
      drift: -0.22 + Math.random() * 0.44,
      alpha: 0.16 + Math.random() * 0.52,
      phase: Math.random() * Math.PI * 2,
    }));
  }

  function drawSnow(time = 0) {
    if (!context) return;
    context.clearRect(0, 0, window.innerWidth, window.innerHeight);
    context.fillStyle = "#f5fbf6";

    flakes.forEach((flake) => {
      context.globalAlpha = flake.alpha;
      context.beginPath();
      context.arc(
        flake.x + Math.sin(time * 0.00045 + flake.phase) * 9,
        flake.y,
        flake.radius,
        0,
        Math.PI * 2,
      );
      context.fill();

      flake.y += flake.speed;
      flake.x += flake.drift;

      if (flake.y > window.innerHeight + 6) {
        flake.y = -6;
        flake.x = Math.random() * window.innerWidth;
      }
      if (flake.x < -8) flake.x = window.innerWidth + 8;
      if (flake.x > window.innerWidth + 8) flake.x = -8;
    });

    context.globalAlpha = 1;
    animationFrame = window.requestAnimationFrame(drawSnow);
  }

  if (canvas && context) {
    resizeSnow();
    if (reduceMotion.matches) {
      drawSnow();
      window.cancelAnimationFrame(animationFrame);
    } else {
      drawSnow();
      window.addEventListener("resize", resizeSnow, { passive: true });
    }
  }

  window.addEventListener("storage", (event) => {
    if (event.key === "christmas-recipient-name") {
      updatePersonalName(event.newValue?.trim() || defaultName);
    }
  });
})();
