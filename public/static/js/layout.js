/* Every page: theme, menus, back to top, reveal on scroll, footer year, pixel bursts on click. */
(() => {
  "use strict";

  const root = document.documentElement;
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* ---------- Theme ---------- */

  const themeMeta = document.querySelector('meta[name="theme-color"]');
  const systemDark = window.matchMedia("(prefers-color-scheme: dark)");
  const toggles = [...document.querySelectorAll("[data-theme-toggle]")];

  const storage = {
    get(key) {
      try {
        return localStorage.getItem(key);
      } catch {
        return null;
      }
    },
    set(key, value) {
      try {
        localStorage.setItem(key, value);
      } catch {
      }
    },
  };

  function applyTheme(isDark) {
    if (isDark) {
      root.setAttribute("data-theme", "dark");
    } else {
      root.removeAttribute("data-theme");
    }
    if (themeMeta && themeMeta.dataset.light) {
      themeMeta.content = isDark ? themeMeta.dataset.dark : themeMeta.dataset.light;
    }
    toggles.forEach((button) => button.setAttribute("aria-pressed", String(isDark)));
  }
  applyTheme(root.getAttribute("data-theme") === "dark");

  toggles.forEach((button) =>
    button.addEventListener("click", () => {
      const isDark = root.getAttribute("data-theme") !== "dark";
      applyTheme(isDark);
      storage.set("theme", isDark ? "dark" : "light");
    }),
  );

  systemDark.addEventListener("change", (e) => {
    if (!storage.get("theme")) applyTheme(e.matches);
  });

  window.addEventListener("storage", (e) => {
    if (e.key === "theme" || e.key === null) {
      applyTheme(e.newValue ? e.newValue === "dark" : systemDark.matches);
    }
  });

  /* ---------- Back to top ---------- */

  const backToTopBtn = document.getElementById("back-to-top");

  if (backToTopBtn) {
    let ticking = false;
    const onScroll = () => {
      backToTopBtn.classList.toggle("visible", window.scrollY > 300);
      ticking = false;
    };
    window.addEventListener(
      "scroll",
      () => {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(onScroll);
        }
      },
      { passive: true },
    );
    onScroll();
    backToTopBtn.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
  }

  /* ---------- The menu at hand ---------- */

  const desktop = window.matchMedia("(min-width: 801px)");
  const header = document.querySelector(".top");
  const headerRow = header?.querySelector(".top-in");

  if (header && headerRow) {
    let ticking = false;
    const update = () => {
      ticking = false;
      const floating = desktop.matches && window.scrollY > 24;
      if (floating === header.classList.contains("is-floating")) return;
      if (floating) header.style.setProperty("--bar-h", `${headerRow.offsetHeight}px`);
      header.classList.toggle("is-floating", floating);
    };
    window.addEventListener(
      "scroll",
      () => {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(update);
        }
      },
      { passive: true },
    );
    desktop.addEventListener("change", update);
    update();
  }

  /* ---------- The dock of a phone ---------- */

  const dock = document.querySelector(".dock");
  const pages = document.getElementById("dock-menu");
  const burger = dock?.querySelector(".dock-burger");

  if (dock && pages && burger) {
    const shown = (open) => {
      burger.setAttribute("aria-expanded", String(open));
      dock.classList.toggle("is-menu-open", open);
    };
    let close;
    if (typeof pages.showPopover === "function") {
      pages.addEventListener("toggle", (e) => shown(e.newState === "open"));
      close = () => pages.hidePopover();
    } else {
      burger.removeAttribute("popovertarget");
      close = () => {
        pages.classList.remove("is-open");
        shown(false);
      };
      burger.addEventListener("click", () => {
        const open = !pages.classList.contains("is-open");
        pages.classList.toggle("is-open", open);
        shown(open);
      });
      document.addEventListener("click", (e) => {
        if (pages.classList.contains("is-open") && !pages.contains(e.target) && !burger.contains(e.target)) close();
      });
      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && pages.classList.contains("is-open")) {
          close();
          burger.focus();
        }
      });
    }
    desktop.addEventListener("change", () => {
      if (desktop.matches) close();
    });
  }

  /* ---------- Reveal on scroll ---------- */

  const revealItems = document.querySelectorAll("[data-reveal]");

  if (revealItems.length) {
    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          });
        },
        { rootMargin: "0px 0px -8% 0px" },
      );
      revealItems.forEach((el) => observer.observe(el));
    } else {
      revealItems.forEach((el) => el.classList.add("is-visible"));
    }
  }

  /* ---------- Footer year ---------- */

  document.querySelectorAll("[data-current-year]").forEach((el) => {
    el.textContent = String(new Date().getFullYear());
  });

  /* ---------- Pixel bursts on click ---------- */

  const art = window.notkaArt;
  if (art) {
    const layer = document.createElement("div");
    layer.className = "fx-layer";
    layer.setAttribute("aria-hidden", "true");
    document.body.append(layer);
    const bits = [art.pixelSvg(art.ART.heart), art.pixelSvg(art.ART.sparkle)];
    const tones = ["#ff5fc8", "#ffb21f", "#4fa3ff", "#4fc95b", "#c04ee0"];
    const rand = (min, max) => min + Math.random() * (max - min);
    const perClick = 4;

    window.addEventListener("click", (e) => {
      if (!e.detail || calm.matches) return;
      if (e.target instanceof Element && e.target.closest("input, textarea, select, [contenteditable], canvas")) return;
      const turn = rand(0, Math.PI * 2);
      for (let n = 0; n < perClick; n++) {
        const angle = turn + (n / perClick) * Math.PI * 2 + rand(-0.4, 0.4);
        const distance = rand(26, 54);
        const bit = document.createElement("span");
        bit.className = "fx-bit";
        bit.style.left = `${e.clientX}px`;
        bit.style.top = `${e.clientY}px`;
        bit.style.color = tones[Math.floor(Math.random() * tones.length)];
        bit.style.setProperty("--dx", `${(Math.cos(angle) * distance).toFixed(1)}px`);
        bit.style.setProperty("--dy", `${(Math.sin(angle) * distance).toFixed(1)}px`);
        bit.append(bits[n % 2].cloneNode(true));
        bit.addEventListener("animationend", () => bit.remove());
        setTimeout(() => bit.remove(), 1200);
        layer.append(bit);
      }
    });
  }
})();

/* ---------- Console banner ---------- */
(() => {
  const banner = [
    "",
    "  %c-=%c  01001110 01010100  00100000  01010011 01001001 01010100 01000101  %c=-",
    "",
    "  %c███╗   ██╗████████╗    ███████╗██╗████████╗███████╗",
    "  ████╗  ██║╚══██╔══╝    ██╔════╝██║╚══██╔══╝██╔════╝",
    "  ██╔██╗ ██║   ██║       ███████╗██║   ██║   █████╗  ",
    "  ██║╚██╗██║   ██║       ╚════██║██║   ██║   ██╔══╝  ",
    "  ██║ ╚████║   ██║       ███████║██║   ██║   ███████╗",
    "  ╚═╝  ╚═══╝   ╚═╝       ╚══════╝╚═╝   ╚═╝   ╚══════╝",
    "",
    "  %c-=%c  01001110 01010100  00100000  01010011 01001001 01010100 01000101  %c=-",
    "",
  ].join("\n");

  const warning = [
    "%c⚠️  Увага!",
    "%cВи знаходитесь у режимі розробника.",
    "Будь ласка, не вставляйте сюди код,",
    "якщо ви не розумієте, що робите.",
    "",
    "Виконання стороннього коду тут може",
    "призвести до компрометації ваших даних",
    "та безпеки вашого акаунту.",
  ].join("\n");

  const binStyle = "color: #a855f7; font-size: 11px; font-family: monospace;";
  const dashStyle = "color: #6b21a8; font-size: 11px; font-family: monospace;";
  const artStyle =
    "color: #c084fc; font-size: 14px; font-weight: bold; font-family: monospace;";
  const titleStyle = "color: #ef4444; font-size: 16px; font-weight: bold; font-family: system-ui;";
  const textStyle = "color: #94a3b8; font-size: 13px; font-family: system-ui; line-height: 1.6;";

  console.log(banner, dashStyle, binStyle, dashStyle, artStyle, dashStyle, binStyle, dashStyle);
  console.log(warning, titleStyle, textStyle);
  const { server } = JSON.parse(document.getElementById("site-config")?.textContent ?? "{}");
  console.log(
    `%cNoTka © ${new Date().getFullYear()}${server ? ` | ${server}` : ""}`,
    "color: #6b7280; font-size: 11px; font-family: system-ui;",
  );
})();
