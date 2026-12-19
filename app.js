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
})();
