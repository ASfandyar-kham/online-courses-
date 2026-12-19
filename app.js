(() => {
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

  let currentTheme = localStorage.getItem("meridian_theme") || "dark";

  function applyTheme(theme) {
    currentTheme = theme;
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("meridian_theme", theme);
  }
  applyTheme(currentTheme);

  $("#themeToggle").addEventListener("click", () => {
    applyTheme(currentTheme === "dark" ? "light" : "dark");
  });

  const cursorGlow = $("#cursorGlow");
  if (window.matchMedia("(pointer: fine)").matches) {
    window.addEventListener("pointermove", (e) => {
      cursorGlow.style.opacity = "1";
      cursorGlow.style.left = `${e.clientX}px`;
      cursorGlow.style.top = `${e.clientY}px`;
    });
  }

  const siteHeader = $("#siteHeader");
  window.addEventListener("scroll", () => {
    siteHeader.classList.toggle("scrolled", window.scrollY > 24);
  }, { passive: true });

  const mobileMenuBtn = $("#mobileMenuBtn");
  const mobileSheet = $("#mobileSheet");
  mobileMenuBtn.addEventListener("click", () => {
    const open = mobileSheet.classList.toggle("open");
    mobileMenuBtn.classList.toggle("open", open);
    mobileMenuBtn.setAttribute("aria-expanded", String(open));
    mobileSheet.setAttribute("aria-hidden", String(!open));
  });

  $$(".mobile-link").forEach((link) => {
    link.addEventListener("click", () => {
      mobileSheet.classList.remove("open");
      mobileMenuBtn.classList.remove("open");
    });
  });

  function bindTiltCards() {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    $$(".tilt-card").forEach((card) => {
      card.addEventListener("pointermove", (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `rotateX(${(-y * 6).toFixed(2)}deg) rotateY(${(x * 6).toFixed(2)}deg) translateY(-2px)`;
      });
      card.addEventListener("pointerleave", () => {
        card.style.transform = "";
      });
    });
  }
  bindTiltCards();

  function animateCounters() {
    $$(".metric-val").forEach((el) => {
      const target = parseFloat(el.dataset.count);
      const decimals = parseInt(el.dataset.decimals || "0", 10);
      const start = performance.now();
      const duration = 1100;

      function tick(now) {
        const p = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = (target * eased).toFixed(decimals);
        if (p < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    });
  }
  animateCounters();
})();
