(() => {
  const { courses, roadmaps, studioModes } = window.MERIDIAN_DATA;

  const state = {
    category: "all",
    search: "",
    level: "all",
    format: "all",
    roadmap: "ai-architect",
    studioMode: "lecture",
    billing: "monthly",
    savedIds: JSON.parse(localStorage.getItem("meridian_saved") || '["agentic-systems"]'),
    theme: localStorage.getItem("meridian_theme") || "dark"
  };

  // DOM helpers
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

  // Elements
  const courseGrid = $("#courseGrid");
  const resultsCount = $("#resultsCount");
  const resetFiltersBtn = $("#resetFiltersBtn");
  const categoryTabs = $("#categoryTabs");
  const tabGlider = $("#tabGlider");
  const catalogSearch = $("#catalogSearch");
  const levelSelect = $("#levelSelect");
  const formatSelect = $("#formatSelect");
  const savedCountEl = $("#savedCount");
  const drawerBody = $("#drawerBody");
  const drawerHours = $("#drawerHours");
  const toastStack = $("#toastStack");

  // =========================================
  // THEME & POINTER GLOW
  // =========================================
  function applyTheme(theme) {
    state.theme = theme;
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("meridian_theme", theme);
  }
  applyTheme(state.theme);

  $("#themeToggle").addEventListener("click", () => {
    applyTheme(state.theme === "dark" ? "light" : "dark");
    showToast(state.theme === "dark" ? "Switched to Midnight Studio" : "Switched to Warm Paper");
  });

  const cursorGlow = $("#cursorGlow");
  if (window.matchMedia("(pointer: fine)").matches) {
    window.addEventListener("pointermove", (e) => {
      cursorGlow.style.opacity = "1";
      cursorGlow.style.left = `${e.clientX}px`;
      cursorGlow.style.top = `${e.clientY}px`;
    });
  }

  // Sticky Header border boost
  const siteHeader = $("#siteHeader");
  window.addEventListener("scroll", () => {
    siteHeader.classList.toggle("scrolled", window.scrollY > 24);
  }, { passive: true });

  // Mobile Menu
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

  // =========================================
  // 3D TILT CARDS
  // =========================================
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

  // =========================================
  // SCROLL REVEALS & COUNTERS
  // =========================================
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  $$(".reveal-up").forEach((el) => revealObserver.observe(el));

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

  // =========================================
  // SLIDING CATEGORY TAB GLIDER
  // =========================================
  function moveGlider(activeTab) {
    if (!activeTab || !tabGlider) return;
    tabGlider.style.width = `${activeTab.offsetWidth}px`;
    tabGlider.style.height = `${activeTab.offsetHeight}px`;
    tabGlider.style.transform = `translate3d(${activeTab.offsetLeft}px, ${activeTab.offsetTop}px, 0)`;
  }

  window.addEventListener("resize", () => {
    moveGlider($(".cat-tab.active", categoryTabs));
  });

  // =========================================
  // COURSE CATALOG RENDERING & FILTERING
  // =========================================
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
                <button
                  class="save-heart ${isSaved ? "saved" : ""}"
                  data-save-id="${c.id}"
                  type="button"
                  aria-label="${isSaved ? "Remove from Learning Path" : "Save to Learning Path"}"
                  title="${isSaved ? "Saved in My Path" : "Save to My Path"}"
                >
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
                <button class="btn-ghost-sm inspect-trigger" data-course-id="${c.id}" type="button">
                  Syllabus →
                </button>
              </div>
            </div>
          </article>
        `;
      })
      .join("");
  }

  // Category tab clicks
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
      renderCourses();
    });
  });

  catalogSearch.addEventListener("input", (e) => {
    state.search = e.target.value;
    renderCourses();
  });

  levelSelect.addEventListener("change", (e) => {
    state.level = e.target.value;
    renderCourses();
  });

  formatSelect.addEventListener("change", (e) => {
    state.format = e.target.value;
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
    renderCourses();
  });

  // Hero Intent Search & Trending Chips
  $("#heroSearchForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const val = $("#heroSearchInput").value.trim();
    state.search = val;
    catalogSearch.value = val;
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

  // =========================================
  // SAVE / LEARNING PATH DRAWER
  // =========================================
  function persistSaved() {
    localStorage.setItem("meridian_saved", JSON.stringify(state.savedIds));
    savedCountEl.textContent = state.savedIds.length;
    renderDrawer();
  }

  function toggleSaveCourse(id) {
    const course = courses.find((c) => c.id === id);
    if (!course) return;
    if (state.savedIds.includes(id)) {
      state.savedIds = state.savedIds.filter((x) => x !== id);
      showToast(`Removed "${course.title}" from My Path`);
    } else {
      state.savedIds.push(id);
      showToast(`Added "${course.title}" to My Path`);
    }
    persistSaved();
    renderCourses();
  }

  function renderDrawer() {
    const savedCourses = courses.filter((c) => state.savedIds.includes(c.id));
    const totalHours = savedCourses.reduce((acc, c) => acc + c.hours, 0);
    drawerHours.textContent = `${totalHours} hrs`;

    if (!savedCourses.length) {
      drawerBody.innerHTML = `
        <div class="empty-state" style="padding:2rem 1rem">
          <p>Your Learning Path is empty. Tap the ♡ icon on any track to build your custom curriculum.</p>
        </div>
      `;
      return;
    }

    drawerBody.innerHTML = savedCourses
      .map(
        (c) => `
        <div class="drawer-item">
          <div>
            <span class="mono-tag">${c.partner}</span>
            <div style="font-weight:700;font-size:0.92rem;margin-top:2px">${c.title}</div>
            <div style="font-size:0.78rem;color:var(--text-muted)">${c.duration} • ${c.format}</div>
          </div>
          <div style="display:flex;gap:0.35rem">
            <button class="btn-ghost-sm inspect-trigger" data-course-id="${c.id}" type="button">Open</button>
            <button class="icon-btn" data-remove-id="${c.id}" type="button" aria-label="Remove course">✕</button>
          </div>
        </div>
      `
      )
      .join("");
  }

  const pathDrawer = $("#pathDrawer");
  function openDrawer() {
    pathDrawer.classList.add("open");
    pathDrawer.setAttribute("aria-hidden", "false");
  }
  function closeDrawer() {
    pathDrawer.classList.remove("open");
    pathDrawer.setAttribute("aria-hidden", "true");
  }

  $("#openDrawerBtn").addEventListener("click", openDrawer);
  $("#closeDrawerBtn").addEventListener("click", closeDrawer);
  pathDrawer.addEventListener("click", (e) => {
    if (e.target === pathDrawer) closeDrawer();
  });

  $("#launchCohortBtn").addEventListener("click", () => {
    closeDrawer();
    if (!state.savedIds.length) {
      showToast("Add at least one course to launch your studio!");
      return;
    }
    $("#studio").scrollIntoView({ behavior: "smooth" });
    showToast("Studio loaded with your saved curriculum");
  });

  // =========================================
  // COURSE SYLLABUS MODAL
  // =========================================
  const courseModal = $("#courseModal");
  const modalBody = $("#modalBody");

  function openCourseModal(id) {
    const c = courses.find((item) => item.id === id);
    if (!c) return;
    const isSaved = state.savedIds.includes(c.id);

    modalBody.innerHTML = `
      <span class="section-kicker">${c.partner} • ${c.format.toUpperCase()}</span>
      <h2 id="modalTitle" style="margin:0 0 0.5rem;font-size:1.7rem;letter-spacing:-0.03em">${c.title}</h2>
      <p style="margin:0 0 1rem;color:var(--text-muted)">Led by <strong>${c.instructor}</strong> • ★ ${c.rating} (${c.learners} learners) • ${c.duration}</p>
      <p style="margin:0 0 1.25rem;font-size:0.95rem">${c.summary}</p>

      <div class="skill-tags" style="margin-bottom:1.25rem">
        ${c.skills.map((s) => `<span class="skill-tag">${s}</span>`).join("")}
      </div>

      <h4 style="margin:0 0 0.4rem;font-size:0.92rem">Interactive Weekly Syllabus</h4>
      <div class="syllabus-list">
        ${c.syllabus
          .map(
            (mod, i) => `
          <div class="syllabus-item ${i === 0 ? "open" : ""}">
            <button class="syllabus-btn" type="button">
              <span><span class="mono-tag" style="margin-right:8px">${mod.week}</span> ${mod.title}</span>
              <span>${i === 0 ? "−" : "+"}</span>
            </button>
            <div class="syllabus-body">${mod.detail}</div>
          </div>
        `
          )
          .join("")}
      </div>

      <div style="display:flex;flex-wrap:wrap;gap:0.75rem">
        <button class="btn-primary" id="modalEnrollBtn" type="button">
          ${isSaved ? "✓ In My Learning Path" : "+ Add to My Learning Path"}
        </button>
        <button class="btn-secondary" id="modalAuditBtn" type="button">Preview in Studio</button>
      </div>
    `;

    $$(".syllabus-btn", modalBody).forEach((btn) => {
      btn.addEventListener("click", () => {
        const parent = btn.closest(".syllabus-item");
        const isOpen = parent.classList.toggle("open");
        btn.lastElementChild.textContent = isOpen ? "−" : "+";
      });
    });

    $("#modalEnrollBtn").addEventListener("click", () => {
      toggleSaveCourse(c.id);
      $("#modalEnrollBtn").textContent = state.savedIds.includes(c.id)
        ? "✓ In My Learning Path"
        : "+ Add to My Learning Path";
    });

    $("#modalAuditBtn").addEventListener("click", () => {
      closeCourseModal();
      $("#studio").scrollIntoView({ behavior: "smooth" });
      showToast(`Previewing "${c.title}" in Meridian Studio`);
    });

    courseModal.classList.add("open");
    courseModal.setAttribute("aria-hidden", "false");
  }

  function closeCourseModal() {
    courseModal.classList.remove("open");
    courseModal.setAttribute("aria-hidden", "true");
  }

  $("#closeModalBtn").addEventListener("click", closeCourseModal);
  courseModal.addEventListener("click", (e) => {
    if (e.target === courseModal) closeCourseModal();
  });

  // Global delegated click handlers for dynamic buttons
  document.addEventListener("click", (e) => {
    const saveBtn = e.target.closest("[data-save-id]");
    if (saveBtn) {
      toggleSaveCourse(saveBtn.dataset.saveId);
      return;
    }

    const removeBtn = e.target.closest("[data-remove-id]");
    if (removeBtn) {
      toggleSaveCourse(removeBtn.dataset.removeId);
      return;
    }

    const inspectBtn = e.target.closest(".inspect-trigger");
    if (inspectBtn) {
      openCourseModal(inspectBtn.dataset.courseId);
    }
  });

  // =========================================
  // CAREER ROADMAPS
  // =========================================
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

    $("#addRoadmapBtn").addEventListener("click", () => {
      let added = 0;
      data.steps.forEach((s) => {
        if (!state.savedIds.includes(s.id)) {
          state.savedIds.push(s.id);
          added++;
        }
      });
      persistSaved();
      renderCourses();
      showToast(added ? `Added ${added} courses from ${data.title}` : "All track courses are already in My Path!");
    });
  }

  $$(".road-pill", $("#roadmapSwitcher")).forEach((pill) => {
    pill.addEventListener("click", () => {
      $$(".road-pill").forEach((p) => p.classList.remove("active"));
      pill.classList.add("active");
      state.roadmap = pill.dataset.roadmap;
      renderRoadmap();
    });
  });

  // =========================================
  // INTERACTIVE STUDIO PREVIEW
  // =========================================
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
        showToast(playing ? "Lecture paused" : "Playing 4K60 interactive stream");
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

  // =========================================
  // PRICING BILLING TOGGLE
  // =========================================
  $$(".bill-btn", $("#billingToggle")).forEach((btn) => {
    btn.addEventListener("click", () => {
      $$(".bill-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      state.billing = btn.dataset.billing;
      $$(".amount").forEach((el) => {
        el.textContent = el.dataset[state.billing];
      });
    });
  });

  // =========================================
  // COMMAND PALETTE (⌘K / Ctrl+K)
  // =========================================
  const cmdModal = $("#cmdModal");
  const cmdInput = $("#cmdInput");
  const cmdResults = $("#cmdResults");

  function renderCmdResults(query = "") {
    const q = query.trim().toLowerCase();
    const matches = courses.filter(
      (c) =>
        !q ||
        c.title.toLowerCase().includes(q) ||
        c.partner.toLowerCase().includes(q) ||
        c.skills.some((s) => s.toLowerCase().includes(q))
    );

    if (!matches.length) {
      cmdResults.innerHTML = `<div style="padding:1.25rem;text-align:center;color:var(--text-muted)">No matching courses</div>`;
      return;
    }

    cmdResults.innerHTML = matches
      .slice(0, 6)
      .map(
        (c) => `
      <button class="cmd-item" data-cmd-id="${c.id}" type="button">
        <div>
          <div style="font-weight:700;font-size:0.92rem">${c.title}</div>
          <div style="font-size:0.78rem;color:var(--text-muted)">${c.partner} • ${c.format}</div>
        </div>
        <span class="mono-tag">${c.level}</span>
      </button>
    `
      )
      .join("");

    $$(".cmd-item", cmdResults).forEach((item) => {
      item.addEventListener("click", () => {
        closeCmd();
        openCourseModal(item.dataset.cmdId);
      });
    });
  }

  function openCmd() {
    cmdModal.classList.add("open");
    cmdModal.setAttribute("aria-hidden", "false");
    cmdInput.value = "";
    renderCmdResults("");
    setTimeout(() => cmdInput.focus(), 40);
  }

  function closeCmd() {
    cmdModal.classList.remove("open");
    cmdModal.setAttribute("aria-hidden", "true");
  }

  $("#cmdTrigger").addEventListener("click", openCmd);
  $("#mobileSearchBtn").addEventListener("click", () => {
    mobileSheet.classList.remove("open");
    openCmd();
  });
  cmdInput.addEventListener("input", (e) => renderCmdResults(e.target.value));
  cmdModal.addEventListener("click", (e) => {
    if (e.target === cmdModal) closeCmd();
  });

  window.addEventListener("keydown", (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      cmdModal.classList.contains("open") ? closeCmd() : openCmd();
    }
    if (e.key === "Escape") {
      closeCmd();
      closeCourseModal();
      closeDrawer();
      closeJoinModal();
    }
  });

  // =========================================
  // JOIN / ONBOARDING MODAL
  // =========================================
  const joinModal = $("#joinModal");
  function openJoinModal() {
    joinModal.classList.add("open");
    joinModal.setAttribute("aria-hidden", "false");
  }
  function closeJoinModal() {
    joinModal.classList.remove("open");
    joinModal.setAttribute("aria-hidden", "true");
  }

  $("#joinBtn").addEventListener("click", openJoinModal);
  $("#mobileJoinBtn").addEventListener("click", () => {
    mobileSheet.classList.remove("open");
    openJoinModal();
  });
  $$(".open-join").forEach((btn) => btn.addEventListener("click", openJoinModal));
  $("#closeJoinBtn").addEventListener("click", closeJoinModal);
  joinModal.addEventListener("click", (e) => {
    if (e.target === joinModal) closeJoinModal();
  });

  $("#joinForm").addEventListener("submit", (e) => {
    e.preventDefault();
    closeJoinModal();
    showToast("Welcome to Meridian Studio! Your 7-day credential pass is active.");
  });

  // =========================================
  // TOAST NOTIFICATIONS
  // =========================================
  function showToast(message) {
    const toast = document.createElement("div");
    toast.className = "toast";
    toast.textContent = message;
    toastStack.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = "0";
      toast.style.transform = "translateY(8px)";
      toast.style.transition = "all 0.25s ease";
      setTimeout(() => toast.remove(), 260);
    }, 2800);
  }

  // Initial Render
  persistSaved();
  renderCourses();
  renderRoadmap();
  renderStudio();
  requestAnimationFrame(() => moveGlider($(".cat-tab.active", categoryTabs)));
})();
