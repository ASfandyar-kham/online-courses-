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
  const { courses, roadmaps, studioModes } = window.MERIDIAN_DATA;
  const state = {
    category: "all",
    search: "",
    level: "all",
    format: "all",
    roadmap: "ai-architect",
    studioMode: "lecture",
    savedIds: JSON.parse(localStorage.getItem("meridian_saved") || '["agentic-systems"]')
  };

  const courseGrid = $("#courseGrid");
  const resultsCount = $("#resultsCount");
  const resetFiltersBtn = $("#resetFiltersBtn");
  const categoryTabs = $("#categoryTabs");
  const tabGlider = $("#tabGlider");
  const catalogSearch = $("#catalogSearch");
  const levelSelect = $("#levelSelect");
  const formatSelect = $("#formatSelect");

  function moveGlider(activeTab) {
    if (!activeTab || !tabGlider) return;
    tabGlider.style.width = `${activeTab.offsetWidth}px`;
    tabGlider.style.transform = `translateX(${activeTab.offsetLeft - 5}px)`;
  }

  window.addEventListener("resize", () => {
    moveGlider($(".cat-tab.active", categoryTabs));
  });

  function getFilteredCourses() {
    const q = state.search.trim().toLowerCase();
    return courses.filter((c) => {
      const matchCat = state.category === "all" || c.category === state.category;
      const matchLevel = state.level === "all" || c.level === state.level;
      const matchFormat = state.format === "all" || c.format === state.format;
      const matchQuery =
        !q ||
        c.title.toLowerCase().includes(q) ||
        c.partner.toLowerCase().includes(q) ||
        c.summary.toLowerCase().includes(q) ||
        c.skills.some((s) => s.toLowerCase().includes(q));
      return matchCat && matchLevel && matchFormat && matchQuery;
    });
  }

  function renderCourses() {
    const filtered = getFilteredCourses();
    resultsCount.textContent = `Showing ${filtered.length} of ${courses.length} university tracks`;

    const hasActiveFilters =
      state.category !== "all" || state.search || state.level !== "all" || state.format !== "all";
    resetFiltersBtn.classList.toggle("hidden", !hasActiveFilters);

    if (!filtered.length) {
      courseGrid.innerHTML = `
        <div class="empty-state">
          <h3>No matching tracks found</h3>
          <p>Try clearing one of your filters or searching another university partner.</p>
        </div>
      `;
      return;
    }

    courseGrid.innerHTML = filtered
      .map((c, idx) => {
        const isSaved = state.savedIds.includes(c.id);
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

  $$(".cat-tab", categoryTabs).forEach((tab) => {
    tab.addEventListener("click", () => {
      $$(".cat-tab", categoryTabs).forEach((t) => {
        t.classList.remove("active");
        t.setAttribute("aria-selected", "false");
      });
      tab.classList.add("active");
      tab.setAttribute("aria-selected", "true");
      moveGlider(tab);
      state.category = tab.dataset.cat;
      let billing = "monthly";
  $$(".bill-btn", $("#billingToggle")).forEach((btn) => {
    btn.addEventListener("click", () => {
      $$(".bill-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      billing = btn.dataset.billing;
      $$(".amount").forEach((el) => {
        el.textContent = el.dataset[billing];
      });
    });
  });

  renderCourses();
    });
  });

  catalogSearch.addEventListener("input", (e) => {
    state.search = e.target.value;
    let billing = "monthly";
  $$(".bill-btn", $("#billingToggle")).forEach((btn) => {
    btn.addEventListener("click", () => {
      $$(".bill-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      billing = btn.dataset.billing;
      $$(".amount").forEach((el) => {
        el.textContent = el.dataset[billing];
      });
    });
  });

  renderCourses();
  });

  levelSelect.addEventListener("change", (e) => {
    state.level = e.target.value;
    let billing = "monthly";
  $$(".bill-btn", $("#billingToggle")).forEach((btn) => {
    btn.addEventListener("click", () => {
      $$(".bill-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      billing = btn.dataset.billing;
      $$(".amount").forEach((el) => {
        el.textContent = el.dataset[billing];
      });
    });
  });

  renderCourses();
  });

  formatSelect.addEventListener("change", (e) => {
    state.format = e.target.value;
    let billing = "monthly";
  $$(".bill-btn", $("#billingToggle")).forEach((btn) => {
    btn.addEventListener("click", () => {
      $$(".bill-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      billing = btn.dataset.billing;
      $$(".amount").forEach((el) => {
        el.textContent = el.dataset[billing];
      });
    });
  });

  renderCourses();
  });

  resetFiltersBtn.addEventListener("click", () => {
    state.category = "all";
    state.search = "";
    state.level = "all";
    state.format = "all";
    catalogSearch.value = "";
    levelSelect.value = "all";
    formatSelect.value = "all";
    const allTab = $('.cat-tab[data-cat="all"]', categoryTabs);
    $$(".cat-tab", categoryTabs).forEach((t) => t.classList.remove("active"));
    allTab.classList.add("active");
    moveGlider(allTab);
    let billing = "monthly";
  $$(".bill-btn", $("#billingToggle")).forEach((btn) => {
    btn.addEventListener("click", () => {
      $$(".bill-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      billing = btn.dataset.billing;
      $$(".amount").forEach((el) => {
        el.textContent = el.dataset[billing];
      });
    });
  });

  renderCourses();
  });

  $("#heroSearchForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const val = $("#heroSearchInput").value.trim();
    state.search = val;
    catalogSearch.value = val;
    let billing = "monthly";
  $$(".bill-btn", $("#billingToggle")).forEach((btn) => {
    btn.addEventListener("click", () => {
      $$(".bill-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      billing = btn.dataset.billing;
      $$(".amount").forEach((el) => {
        el.textContent = el.dataset[billing];
      });
    });
  });

  renderCourses();
    $("#catalog").scrollIntoView({ behavior: "smooth" });
  });

  $$(".intent-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      const cat = chip.dataset.filter;
      const targetTab = $(`.cat-tab[data-cat="${cat}"]`, categoryTabs);
      if (targetTab) targetTab.click();
      $("#catalog").scrollIntoView({ behavior: "smooth" });
    });
  });

  const roadmapContent = $("#roadmapContent");
  function renderRoadmap() {
    const data = roadmaps[state.roadmap];
    roadmapContent.innerHTML = `
      <div class="roadmap-summary">
        <span class="section-kicker">${data.kicker}</span>
        <h3>${data.title}</h3>
        <p>${data.desc}</p>
        <div class="outcome-pills">
          <div class="outcome-box">
            <strong>${data.salary}</strong>
            <span>Median US/EU Comp</span>
          </div>
          <div class="outcome-box">
            <strong>${data.steps.length} Credentials</strong>
            <span>${data.roles}</span>
          </div>
        </div>
        <button class="btn-primary full-width" id="addRoadmapBtn" type="button">Add Full Track to My Path</button>
      </div>
      <div class="roadmap-steps">
        ${data.steps
          .map(
            (s) => `
          <div class="road-step">
            <span class="step-index">${s.step}</span>
            <div>
              <h4>${s.title}</h4>
              <p>${s.meta}</p>
            </div>
            <button class="btn-ghost-sm inspect-trigger" data-course-id="${s.id}" type="button">Inspect →</button>
          </div>
        `
          )
          .join("")}
      </div>
    `;
  }

  $$(".road-pill", $("#roadmapSwitcher")).forEach((pill) => {
    pill.addEventListener("click", () => {
      $$(".road-pill").forEach((p) => p.classList.remove("active"));
      pill.classList.add("active");
      state.roadmap = pill.dataset.roadmap;
      renderRoadmap();
    });
  });

  const studioViewport = $("#studioViewport");
  function renderStudio() {
    const mode = studioModes[state.studioMode];
    studioViewport.innerHTML = `
      <div class="studio-pane">
        <span class="mono-tag">${mode.leftTitle}</span>
        ${mode.leftHtml}
      </div>
      <div class="studio-pane">
        <span class="mono-tag">${mode.rightTitle}</span>
        ${mode.rightHtml}
      </div>
    `;
    const playBtn = $("#studioPlayBtn");
    if (playBtn) {
      playBtn.addEventListener("click", () => {
        const playing = playBtn.textContent.trim() === "❚❚";
        playBtn.textContent = playing ? "▶" : "❚❚";
      });
    }
  }

  $$(".studio-tab", $("#studioTabs")).forEach((tab) => {
    tab.addEventListener("click", () => {
      $$(".studio-tab").forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
      state.studioMode = tab.dataset.mode;
      renderStudio();
    });
  });

  let billing = "monthly";
  $$(".bill-btn", $("#billingToggle")).forEach((btn) => {
    btn.addEventListener("click", () => {
      $$(".bill-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      billing = btn.dataset.billing;
      $$(".amount").forEach((el) => {
        el.textContent = el.dataset[billing];
      });
    });
  });

  renderCourses();
  renderRoadmap();
  renderStudio();
  requestAnimationFrame(() => moveGlider($(".cat-tab.active", categoryTabs)));
})();
