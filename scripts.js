const mobile = window.matchMedia("(max-width: 720px)");

const navLinks = [...document.querySelectorAll(".nav a")];
if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navLinks.forEach((link) =>
          link.setAttribute(
            "aria-current",
            String(link.getAttribute("href") === `#${entry.target.id}`),
          ),
        );
      });
    },
    { rootMargin: "-40% 0px -55% 0px" },
  );
  document.querySelectorAll("main section[id]").forEach((section) => observer.observe(section));
}

const year = document.querySelector("[data-year]");
if (year) year.textContent = new Date().getFullYear();

const tabList = document.querySelector('[role="tablist"]');
if (tabList) {
  const tabs = [...tabList.querySelectorAll('[role="tab"]')];
  const indicator = tabList.querySelector(".tab-indicator");

  const placeIndicator = () => {
    const tab = tabList.querySelector('[aria-selected="true"]');
    if (!tab || !indicator) return;
    const style = getComputedStyle(tab);
    const insetTop = Math.max((parseFloat(style.paddingTop) || 0) - 3, 0);
    const insetBottom = Math.max((parseFloat(style.paddingBottom) || 0) - 3, 0);
    const paddingRight = parseFloat(style.paddingRight) || 0;
    indicator.style.setProperty("--y", `${tab.offsetTop + insetTop}px`);
    indicator.style.setProperty("--h", `${tab.offsetHeight - insetTop - insetBottom}px`);
    indicator.style.setProperty("--x", `${tab.offsetLeft}px`);
    indicator.style.setProperty("--w", `${tab.offsetWidth - paddingRight}px`);
  };

  const select = (tab, focus = false) => {
    tabs.forEach((t) => {
      const active = t === tab;
      t.setAttribute("aria-selected", String(active));
      t.tabIndex = active ? 0 : -1;
      const panel = document.getElementById(t.getAttribute("aria-controls"));
      panel.hidden = !active;
      if (active) {
        panel.classList.remove("is-entering");
        void panel.offsetWidth;
        panel.classList.add("is-entering");
      }
    });
    placeIndicator();
    if (focus) tab.focus();
  };

  const keySteps = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };
  tabs.forEach((tab, i) => {
    tab.addEventListener("click", () => select(tab));
    tab.addEventListener("keydown", (event) => {
      const step = keySteps[event.key];
      let next = null;
      if (step) next = tabs[(i + step + tabs.length) % tabs.length];
      else if (event.key === "Home") next = tabs[0];
      else if (event.key === "End") next = tabs[tabs.length - 1];
      if (next) {
        event.preventDefault();
        select(next, true);
      }
    });
  });

  const updateOrientation = () => {
    tabList.setAttribute("aria-orientation", mobile.matches ? "horizontal" : "vertical");
  };
  updateOrientation();
  mobile.addEventListener("change", updateOrientation);

  placeIndicator();
  setTimeout(() => tabList.classList.add("is-ready"), 50);
  window.addEventListener("resize", placeIndicator);
  document.fonts?.ready.then(placeIndicator);
}

const menuToggle = document.querySelector(".menu-toggle");
if (menuToggle) {
  const header = menuToggle.closest(".header");
  const links = document.getElementById(menuToggle.getAttribute("aria-controls"));
  const isOpen = () => menuToggle.getAttribute("aria-expanded") === "true";
  const closeMenu = () => menuToggle.setAttribute("aria-expanded", "false");

  menuToggle.addEventListener("click", () => {
    menuToggle.setAttribute("aria-expanded", String(!isOpen()));
  });
  links.addEventListener("click", (event) => {
    if (mobile.matches && event.target.closest("a")) {
      closeMenu();
      menuToggle.focus({ preventScroll: true });
    }
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && isOpen()) {
      closeMenu();
      menuToggle.focus();
    }
  });
  document.addEventListener("click", (event) => {
    if (!header.contains(event.target)) closeMenu();
  });
  mobile.addEventListener("change", closeMenu);
  header.classList.add("menu-ready");
}
