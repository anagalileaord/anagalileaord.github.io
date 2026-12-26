(() => {
  const routes = {
    inicio: { view: "view-inicio", theme: "light", footer: "// INICIO", mobileFooter: "01 / INICIO", title: "Galilea — Diseñadora de producto" },
    proyectos: { view: "view-proyectos", theme: "light", footer: "//02", mobileFooter: "//02", title: "Proyectos — Galilea" },
    tacto: { view: "view-tacto", theme: "dark", footer: "//02", mobileFooter: "//02", title: "TACTO — Galilea" },
    "sobre-mi": { view: "view-sobre-mi", theme: "light", footer: "//03", mobileFooter: "//03", title: "Sobre mí — Galilea" },
    contacto: { view: "view-contacto", theme: "light", footer: "//04", mobileFooter: "//04", title: "Contacto — Galilea" },
  };

  const body = document.body;
  const views = document.querySelectorAll(".view");
  const footerIndex = document.getElementById("footerIndex");
  const menuToggle = document.getElementById("menuToggle");
  const menuOverlay = document.getElementById("menuOverlay");
  const menuPanel = menuOverlay.querySelector(".menu-panel");
  const ghostWord = menuOverlay.querySelector(".menu-panel__ghost-word");
  const ghostFilaments = menuOverlay.querySelector(".menu-panel__filaments");
  const heroTitle = document.querySelector(".hero__title");
  const heroFilamentsImg = document.querySelector(".hero__filaments img");
  const navLinks = document.querySelectorAll("[data-nav]");
  const closeTriggers = document.querySelectorAll("[data-close-menu]");
  const projectsRail = document.getElementById("projectsRail");
  const projectCards = document.querySelectorAll(".project-card");
  const projectRows = document.querySelectorAll(".project-list__row");
  const tactoNavLinks = document.querySelectorAll("[data-tacto-target]");
  const tactoSections = document.querySelectorAll("[data-tacto-section]");
  const tactoProgress = document.getElementById("tactoProgress");
  const tactoView = document.getElementById("view-tacto");
  const revealEls = document.querySelectorAll(".reveal");
  const toastEl = document.getElementById("toast");

  let toastTimer = null;

  function getRouteFromHash() {
    const raw = window.location.hash.replace(/^#\/?/, "").trim().toLowerCase();
    return routes[raw] ? raw : "inicio";
  }

  function updateFooterText(routeKey) {
    const cfg = routes[routeKey];
    const isMobile = window.matchMedia("(max-width: 600px)").matches;
    footerIndex.textContent = isMobile ? cfg.mobileFooter : cfg.footer;
  }

  function navigate(routeKey, pushHash = true) {
    const key = routes[routeKey] ? routeKey : "inicio";
    const cfg = routes[key];

    if (pushHash && window.location.hash !== `#${key}`) {
      window.location.hash = `#${key}`;
    }

    views.forEach((el) => {
      const active = el.id === cfg.view;
      el.hidden = !active;
      el.classList.toggle("is-active", active);
    });

    body.dataset.route = key;
    body.classList.toggle("theme-dark", cfg.theme === "dark");
    body.classList.toggle("theme-light", cfg.theme !== "dark");
    document.title = cfg.title;
    updateFooterText(key);

    navLinks.forEach((link) => {
      link.classList.toggle("is-current", link.dataset.nav === key);
    });

    closeMenu();
    window.scrollTo({ top: 0, behavior: "instant" });

    if (key === "tacto") {
      requestAnimationFrame(() => {
        updateTactoScroll();
        triggerVisibleReveals();
      });
    }
  }

  function syncMenuGhost() {
    if (body.dataset.route !== "inicio" || !heroTitle || !heroFilamentsImg || !menuPanel) return;
    const panelStyle = window.getComputedStyle(menuPanel);
    const panelRight = parseFloat(panelStyle.right) || 24;
    const panelTop = parseFloat(panelStyle.top) || 13;
    const panelLeft = window.innerWidth - panelRight - menuPanel.offsetWidth;

    const titleRect = heroTitle.getBoundingClientRect();
    ghostWord.style.left = `${titleRect.left - panelLeft}px`;
    ghostWord.style.top = `${titleRect.top - panelTop}px`;

    const filRect = heroFilamentsImg.getBoundingClientRect();
    ghostFilaments.style.left = `${filRect.left - panelLeft}px`;
    ghostFilaments.style.top = `${filRect.top - panelTop}px`;
    ghostFilaments.style.width = `${filRect.width}px`;
    ghostFilaments.style.height = `${filRect.height}px`;
  }

  function openMenu() {
    syncMenuGhost();
    menuOverlay.classList.add("is-open");
    menuOverlay.setAttribute("aria-hidden", "false");
    menuToggle.setAttribute("aria-expanded", "true");
    body.classList.add("menu-open");
  }

  function closeMenu() {
    menuOverlay.classList.remove("is-open");
    menuOverlay.setAttribute("aria-hidden", "true");
    menuToggle.setAttribute("aria-expanded", "false");
    body.classList.remove("menu-open");
  }

  function showToast(message) {
    toastEl.textContent = message;
    toastEl.classList.add("is-visible");
    toastEl.setAttribute("aria-hidden", "false");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove("is-visible");
      toastEl.setAttribute("aria-hidden", "true");
    }, 2600);
  }

  // Enlaces internos
  document.addEventListener("click", (event) => {
    const soonTrigger = event.target.closest("[data-soon]");
    if (soonTrigger) {
      event.preventDefault();
      showToast(`${soonTrigger.dataset.soon} · Ficha en preparación`);
      return;
    }

    const navTrigger = event.target.closest("[data-nav]");
    if (navTrigger) {
      event.preventDefault();
      navigate(navTrigger.dataset.nav);
    }
  });

  // Abrir / cerrar menú desplegable
  menuToggle.addEventListener("click", () => {
    if (menuOverlay.classList.contains("is-open")) {
      closeMenu();
    } else {
      openMenu();
    }
  });

  closeTriggers.forEach((el) => {
    el.addEventListener("click", closeMenu);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menuOverlay.classList.contains("is-open")) {
      closeMenu();
    }
  });

  // Sincronización hover entre lista de proyectos y galería horizontal
  function highlightProject(index) {
    if (!projectsRail) return;
    projectsRail.classList.add("has-highlight");
    projectCards.forEach((card) => {
      const match = card.dataset.index === String(index);
      card.classList.toggle("is-highlighted", match);
      if (match) {
        const targetLeft = card.offsetLeft - 32;
        projectsRail.scrollTo({ left: Math.max(0, targetLeft), behavior: "smooth" });
      }
    });
  }

  function clearHighlight() {
    if (!projectsRail) return;
    projectsRail.classList.remove("has-highlight");
    projectCards.forEach((card) => card.classList.remove("is-highlighted"));
  }

  projectRows.forEach((row) => {
    row.addEventListener("mouseenter", () => highlightProject(row.dataset.index));
    row.addEventListener("focus", () => highlightProject(row.dataset.index));
    row.addEventListener("mouseleave", clearHighlight);
    row.addEventListener("blur", clearHighlight);
  });

  // Arrastre suave con ratón en la galería horizontal
  if (projectsRail) {
    let isDown = false;
    let moved = false;
    let startX = 0;
    let scrollLeft = 0;

    projectsRail.addEventListener("pointerdown", (e) => {
      if (e.pointerType !== "mouse") return;
      isDown = true;
      moved = false;
      startX = e.pageX;
      scrollLeft = projectsRail.scrollLeft;
    });

    window.addEventListener("pointermove", (e) => {
      if (!isDown) return;
      const walk = e.pageX - startX;
      if (Math.abs(walk) > 6) {
        moved = true;
        projectsRail.classList.add("is-dragging");
      }
      if (moved) {
        projectsRail.scrollLeft = scrollLeft - walk * 1.1;
      }
    });

    window.addEventListener("pointerup", () => {
      isDown = false;
      projectsRail.classList.remove("is-dragging");
    });

    // Evitar click accidental tras arrastrar
    projectsRail.addEventListener(
      "click",
      (e) => {
        if (moved) {
          e.preventDefault();
          e.stopPropagation();
          moved = false;
        }
      },
      true
    );
  }

  // Navegación suave y resaltado por scroll en TACTO
  function setActiveTactoLink(sectionId) {
    document.querySelectorAll(".tacto-nav__link").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.tactoTarget === sectionId);
    });
  }

  function updateTactoScroll() {
    if (body.dataset.route !== "tacto" || !tactoView) return;

    const totalScrollable = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = totalScrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / totalScrollable)) : 0;
    if (tactoProgress) {
      tactoProgress.style.transform = `scaleX(${ratio})`;
    }

    const probeY = window.scrollY + window.innerHeight * 0.34;
    let activeId = tactoSections.length ? tactoSections[0].id : "";
    tactoSections.forEach((sec) => {
      if (sec.offsetTop <= probeY) {
        activeId = sec.id;
      }
    });
    if (activeId) {
      setActiveTactoLink(activeId);
    }
  }

  function triggerVisibleReveals() {
    if (body.dataset.route !== "tacto") return;
    const threshold = window.innerHeight * 0.92;
    revealEls.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < threshold) {
        el.classList.add("is-visible");
      }
    });
  }

  tactoNavLinks.forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const target = document.getElementById(trigger.dataset.tactoTarget);
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  });

  document.querySelectorAll("[data-scroll-top]").forEach((el) => {
    el.addEventListener("click", (e) => {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  });

  window.addEventListener(
    "scroll",
    () => {
      updateTactoScroll();
      triggerVisibleReveals();
    },
    { passive: true }
  );

  window.addEventListener("hashchange", () => navigate(getRouteFromHash(), false));
  window.addEventListener("resize", () => {
    updateFooterText(getRouteFromHash());
    if (menuOverlay.classList.contains("is-open")) {
      syncMenuGhost();
    }
    updateTactoScroll();
  });

  // Carga inicial
  navigate(getRouteFromHash(), false);
})();
