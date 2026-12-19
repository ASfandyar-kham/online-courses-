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
  const { courses } = window.MERIDIAN_DATA;
  const courseGrid = $("#courseGrid");
  const resultsCount = $("#resultsCount");
  const savedIds = JSON.parse(localStorage.getItem("meridian_saved") || '["agentic-systems"]');

  function renderCourses() {
    resultsCount.textContent = `Showing ${courses.length} university tracks`;
    courseGrid.innerHTML = courses
      .map((c, idx) => {
        const isSaved = savedIds.includes(c.id);
        return `
          <article class="course-card" style="animation-delay:${idx * 0.045}s">
            <div class="course-art" style="background:${c.gradient}">
              <span class="course-shape" style="width:110px;height:110px;right:-22px;top:-24px;background:${c.shapeA};opacity:0.35"></span>
              <span class="course-shape" style="width:74px;height:74px;left:18%;bottom:-24px;background:${c.shapeB};opacity:0.4"></span>
              <div class="course-art-top">
                <span class="format-pill">${c.format} • ${c.level}</span>
                <button class="save-heart ${isSaved ? "saved" : ""}" data-save-id="${c.id}" type="button" aria-label="Save course">
                  ${isSaved ? "♥" : "♡"}
                </button>
              </div>
              <div class="course-art-partner">${c.partner}</div>
            </div>
            <h3 class="course-title">${c.title}</h3>
            <p class="course-desc">${c.summary}</p>
            <div class="skill-tags">
              ${c.skills.slice(0, 3).map((s) => `<span class="skill-tag">${s}</span>`).join("")}
            </div>
            <div class="course-foot">
              <div class="course-stats">
                <span class="star-rating">★ ${c.rating.toFixed(1)}</span>
                <span>(${c.learners})</span>
                <span>• ${c.duration}</span>
              </div>
              <div class="card-actions">
                <button class="btn-ghost-sm inspect-trigger" data-course-id="${c.id}" type="button">Syllabus →</button>
              </div>
            </div>
          </article>
        `;
      })
      .join("");
  }

  renderCourses();
})();
