/* Home page: gallery, server address and status, top players, the lively bits. */
(() => {
  "use strict";

  const SERVER = JSON.parse(document.getElementById("site-config")?.textContent ?? "{}").server;
  const STATUS_API = `https://api.mcsrvstat.us/3/${SERVER}`;

  /* ---------- gallery ---------- */

  for (const gallery of document.querySelectorAll("[data-gallery]")) {
    const main = gallery.querySelector("[data-gallery-main]");
    const count = gallery.querySelector("[data-gallery-count]");
    const thumbs = [...gallery.querySelectorAll("[data-src]")];
    if (!main || !thumbs.length) continue;
    const pad = (n) => String(n).padStart(2, "0");
    let index = Math.max(0, thumbs.findIndex((t) => t.getAttribute("aria-pressed") === "true"));
    const show = (next) => {
      index = (next + thumbs.length) % thumbs.length;
      const thumb = thumbs[index];
      const alt = thumb.querySelector("img")?.alt || "";
      main.src = thumb.dataset.src;
      main.alt = alt;
      if (count) count.textContent = `${pad(index + 1)} / ${pad(thumbs.length)}`;
      thumbs.forEach((t, n) => t.setAttribute("aria-pressed", String(n === index)));
    };
    thumbs.forEach((thumb, n) => thumb.addEventListener("click", () => show(n)));
    gallery.querySelector("[data-gallery-prev]")?.addEventListener("click", () => show(index - 1));
    gallery.querySelector("[data-gallery-next]")?.addEventListener("click", () => show(index + 1));
  }

  /* ---------- copying the address ---------- */

  const copyStatus = document.querySelector("[data-copy-status]");
  const toast = document.querySelector("[data-copy-toast]");
  let toastTimer = 0;
  for (const button of document.querySelectorAll("[data-copy]")) {
    const label = button.querySelector("[data-copy-label]");
    const idle = label ? label.textContent : "";
    let timer = 0;
    button.addEventListener("click", async () => {
      let copied = false;
      try {
        await navigator.clipboard.writeText(button.dataset.copy);
        copied = true;
      } catch {
        const text = button.querySelector("[data-copy-text]");
        if (text) window.getSelection().selectAllChildren(text);
      }
      if (label) label.textContent = copied ? "скопійовано" : "Ctrl+C";
      if (copyStatus) copyStatus.textContent = copied ? `Адресу ${button.dataset.copy} скопійовано` : "";
      button.classList.toggle("is-copied", copied);
      if (toast && copied) {
        toast.classList.add("is-shown");
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toast.classList.remove("is-shown"), 3500);
      }
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (label) label.textContent = idle;
        button.classList.remove("is-copied");
      }, 1800);
    });
  }

  /* ---------- server status (public mcsrvstat.us API, works without the site backend) ---------- */

  const servers = [...document.querySelectorAll("[data-server]")];
  if (servers.length) {
    const render = (state, text, count = "", players = []) => {
      for (const server of servers) {
        server.dataset.state = state;
        server.querySelectorAll("[data-online-text]").forEach((el) => (el.textContent = text));
        server.querySelectorAll("[data-online-count]").forEach((el) => (el.textContent = count));
        server.querySelectorAll("[data-players]").forEach((list) => {
          const shown = players.slice(0, 12).map((name) => Object.assign(document.createElement("li"), { textContent: name }));
          if (players.length > 12) shown.push(Object.assign(document.createElement("li"), { textContent: `+${players.length - 12}` }));
          list.replaceChildren(...shown);
          list.hidden = !shown.length;
        });
      }
    };
    let lastRefresh = 0;
    const refresh = async () => {
      lastRefresh = Date.now();
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 6000);
      try {
        const res = await fetch(STATUS_API, { signal: controller.signal });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        if (!data || !data.online) throw new Error("offline");
        const players = data.players || {};
        const names = (players.list || []).map((p) => (typeof p === "string" ? p : p && p.name)).filter(Boolean);
        render("online", "Онлайн", `${players.online || 0}/${players.max || 0}`, names);
      } catch {
        render("offline", "Офлайн");
      } finally {
        clearTimeout(timeout);
      }
    };
    render("checking", "Перевірка…");
    refresh();
    setInterval(() => {
      if (!document.hidden) refresh();
    }, 60_000);
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden && Date.now() - lastRefresh > 30_000) refresh();
    });
  }
})();

/* ---------- the top of the players: their heads as bubbles ---------- */
(() => {
  "use strict";

  const cloud = document.querySelector("[data-top-cloud]");
  if (!cloud) return;
  const section = cloud.closest("section");

  const SHOWN = 20;

  function seeded(text) {
    let a = 2166136261;
    for (const ch of text) a = Math.imul(a ^ ch.codePointAt(0), 16777619);
    return () => {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const shade = (hex, f) =>
    "#" + [1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * f).toString(16).padStart(2, "0")).join("");

  const SKINS = ["#ffdcc4", "#f4c19c", "#dc9f72", "#b0744a", "#7a4b2d"];
  const HAIRS = ["#2e2018", "#5c3b24", "#a0622f", "#e4b450", "#c0502e", "#efe9f6", "#ff7cc2", "#5caaff", "#9d70ff", "#46c486"];
  const EYES = ["#3b6de0", "#5a3a22", "#2f9d52", "#8452e0", "#23202e"];
  const CAPS = ["#ff5fc8", "#4fa3ff", "#ffb21f", "#4fc95b", "#c04ee0"];
  const TOPS = [
    ["HHHHHHHH", "HHHHHHHH", "HSSSSSSH", "SSSSSSSS"],
    ["HHHHHHHH", "HHHHHHHH", "HHHHHHHH", "HSSSSSSH"],
    ["HHHHHHHH", "HHHHHHHH", "HHHSSSSH", "HSSSSSSS"],
    ["HHHHHHHH", "HHHHHHHH", "HHSSSSHH", "HSSSSSSH"],
    ["CCCCCCCC", "CCCCCCCC", "KKKKKKKK", "HSSSSSSH"],
  ];
  const LONG = TOPS[3];
  const MOUTHS = [
    ["SSSMMSSS", "SSSSSSSS"],
    ["SSMSSMSS", "SSSMMSSS"],
    ["SHHMMHHS", "SHHHHHHS"],
  ];

  function face(nick) {
    const random = seeded(nick.toLowerCase());
    const pick = (list) => list[Math.floor(random() * list.length)];
    const skin = pick(SKINS);
    const cap = pick(CAPS);
    const top = pick(TOPS);
    const colors = { S: skin, N: shade(skin, 0.86), M: shade(skin, 0.55), W: "#ffffff", P: "#ff9db5", C: cap, K: shade(cap, 0.72) };
    colors.H = pick(HAIRS);
    colors.E = pick(EYES);
    const rows = [...top, "SWESSEWS", random() < 0.4 ? "SPSNNSPS" : "SSSNNSSS", ...pick(MOUTHS)];
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 8;
    const pen = canvas.getContext("2d");
    rows.forEach((row, y) =>
      [...row].forEach((key, x) => {
        pen.fillStyle = colors[top === LONG && y > 3 && (x === 0 || x === 7) ? "H" : key];
        pen.fillRect(x, y, 1, 1);
      }),
    );
    return canvas.toDataURL();
  }

  const LOCAL = ["localhost", "127.0.0.1", "[::1]"].includes(location.hostname);
  const API = LOCAL ? "" : (JSON.parse(document.getElementById("site-config")?.textContent ?? "{}").api ?? "");
  const NICK = /^[A-Za-z0-9_]{1,16}$/;
  async function fetchTop() {
    const response = await fetch(`${API}/api/top`, {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout?.(10_000),
    });
    if (!response.ok) throw new Error(`The top answered ${response.status}`);
    const data = await response.json();
    if (!Array.isArray(data?.players)) throw new Error("The top has no list of players");
    return data.players
      .filter((p) => typeof p?.nick === "string" && NICK.test(p.nick) && Number.isFinite(p.hours) && p.hours >= 1)
      .map((p) => [p.nick, Math.floor(p.hours)])
      .sort((a, b) => b[1] - a[1])
      .slice(0, SHOWN);
  }

  function touch(dx, dy, a, b, gap) {
    dx = Math.abs(dx) - gap;
    dy = Math.abs(dy) - gap;
    const a2 = a / 2;
    const a3 = (a * 3) / 8;
    const b2 = b / 2;
    const b3 = (b * 3) / 8;
    return (
      (dx < a2 + b2 && dy < a3 + b3) ||
      (dx < a2 + b3 && dy < a3 + b2) ||
      (dx < a3 + b2 && dy < a2 + b3) ||
      (dx < a3 + b3 && dy < a2 + b2)
    );
  }

  const GOLDEN = Math.PI * (3 - Math.sqrt(5));

  function pack(sizes, gap, turn) {
    const n = sizes.length;
    const x = new Float64Array(n);
    const y = new Float64Array(n);
    const free = (i, px, py, upto) => {
      for (let j = 0; j < upto; j++) if (j !== i && touch(x[j] - px, y[j] - py, sizes[j], sizes[i], gap)) return false;
      return true;
    };

    let outer = sizes[0] / 2;
    for (let k = 1; k < n; k++) {
      let best = Infinity;
      let angle = 0;
      for (let t = -3; t <= 3; t++) {
        const a = turn + k * GOLDEN + t * 0.12;
        const cos = Math.cos(a);
        const sin = Math.sin(a);
        let r = outer + sizes[k] + gap;
        for (const step of [8, 1]) {
          while (r > step && free(k, cos * (r - step), sin * (r - step), k)) r -= step;
        }
        if (r < best - 0.5) {
          best = r;
          angle = a;
        }
      }
      x[k] = Math.cos(angle) * best;
      y[k] = Math.sin(angle) * best;
      outer = Math.max(outer, best + sizes[k]);
    }

    for (let round = 0; round < 80; round++) {
      let moved = false;
      for (let i = 1; i < n; i++) {
        const d = Math.hypot(x[i], y[i]);
        for (const t of [0, 0.6, -0.6, 1.2, -1.2]) {
          const a = Math.atan2(-y[i], -x[i]) + t;
          const px = x[i] + Math.cos(a) * 2;
          const py = y[i] + Math.sin(a) * 2;
          if (Math.hypot(px, py) < d - 0.3 && free(i, px, py, n)) {
            x[i] = px;
            y[i] = py;
            moved = true;
            break;
          }
        }
      }
      if (!moved) break;
    }
    return Array.from(sizes, (size, i) => ({ size, x: x[i], y: y[i] }));
  }

  const reach = (spots) =>
    Math.max(
      ...spots.map((s) => {
        const a = s.size / 2;
        const b = (s.size * 3) / 8;
        return Math.max(Math.hypot(Math.abs(s.x) + a, Math.abs(s.y) + b), Math.hypot(Math.abs(s.x) + b, Math.abs(s.y) + a));
      }),
    );

  function roundest(sizes, gap) {
    let best = null;
    for (let t = 0; t < 6; t++) {
      const spots = pack(sizes, gap, -Math.PI / 2 + (2 * Math.PI * t) / 6);
      if (!best || reach(spots) < reach(best) - 0.5) best = spots;
    }
    return best;
  }

  const bounds = (spots) => ({
    left: Math.min(...spots.map((s) => s.x - s.size / 2)),
    right: Math.max(...spots.map((s) => s.x + s.size / 2)),
    top: Math.min(...spots.map((s) => s.y - s.size / 2)),
    bottom: Math.max(...spots.map((s) => s.y + s.size / 2)),
  });

  let heads = [];
  const packs = new Map();
  function arrange(width) {
    const most = heads[0].hours;
    const sizes = (big) => {
      const small = Math.max(3, Math.round(big * 0.3));
      return heads.map((h) => 8 * Math.max(1, Math.round(small + (big - small) * Math.sqrt(h.hours / most))));
    };
    const gap = (big) => Math.max(2, Math.round(big / 2));
    const guess = (big) => 2 * Math.sqrt(sizes(big).reduce((sum, s) => sum + (s + gap(big)) ** 2, 0) / (Math.PI * 0.65));
    let big = width >= 960 ? 16 : width >= 640 ? 12 : 10;
    while (big > 2 && guess(big) > Math.min(width, 720)) big--;
    for (; ; big--) {
      if (!packs.has(big)) packs.set(big, roundest(sizes(big), gap(big)));
      const spots = packs.get(big);
      const box = bounds(spots);
      if ((box.right - box.left <= width && box.bottom - box.top <= 720) || big <= 2) return { spots, box };
    }
  }

  const ROOM = 64;
  let laidFor = 0;
  function lay() {
    const width = cloud.clientWidth;
    if (!width || width === laidFor || !heads.length) return;
    laidFor = width;
    const { spots, box } = arrange(width);
    const shift = Math.min(Math.max(width / 2, -box.left), width - box.right);
    spots.forEach((s, n) => {
      const { li } = heads[n];
      const x = Math.round(s.x - s.size / 2 + shift);
      li.style.left = `${x}px`;
      li.style.top = `${Math.round(s.y - s.size / 2 - box.top + ROOM)}px`;
      li.style.setProperty("--size", `${s.size}px`);
      const middle = x + s.size / 2;
      li.dataset.tip = middle < width / 4 ? "start" : middle > (width * 3) / 4 ? "end" : "";
    });
    cloud.style.height = `${Math.ceil(box.bottom - box.top) + ROOM + 16}px`;
  }

  function show(players) {
    heads = players.map(([nick, hours], n) => {
      const li = document.createElement("li");
      li.className = "top-bubble";
      li.style.setProperty("--delay", `${Math.round(700 * Math.sqrt(n / players.length))}ms`);
      li.style.setProperty("--float", `${(4 + Math.random() * 2.5).toFixed(2)}s`);
      li.style.setProperty("--float-delay", `${(-Math.random() * 6).toFixed(2)}s`);
      const link = document.createElement("a");
      link.className = "top-link";
      link.href = `players/profile/#${encodeURIComponent(nick)}`;
      const head = document.createElement("span");
      head.className = "top-head";
      const img = document.createElement("img");
      img.alt = "";
      img.loading = "lazy";
      img.decoding = "async";
      img.addEventListener("error", () => (img.src = face(nick)), { once: true });
      img.src = `https://mc-heads.net/avatar/${encodeURIComponent(nick)}/8`;
      head.append(img);
      const tip = document.createElement("span");
      tip.className = "top-tip";
      const name = document.createElement("b");
      name.textContent = nick;
      const time = document.createElement("span");
      time.textContent = `${hours.toLocaleString("uk-UA")} год`;
      tip.append(name, " ", time);
      link.append(head, tip);
      li.append(link);
      return { li, hours };
    });
    cloud.append(...heads.map((h) => h.li));
    lay();
    new ResizeObserver(() => requestAnimationFrame(lay)).observe(cloud);

    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!calm && cloud.getBoundingClientRect().top > window.innerHeight) {
      cloud.classList.add("is-waiting");
      const watch = new IntersectionObserver(
        ([entry]) => {
          if (!entry.isIntersecting) return;
          watch.disconnect();
          cloud.classList.replace("is-waiting", "is-popping");
        },
        { rootMargin: "0px 0px -15% 0px" },
      );
      watch.observe(cloud);
    }
  }

  fetchTop().then(
    (players) => {
      if (players.length) show(players);
      else section.hidden = true;
    },
    () => {
      section.querySelector(".top-lead").hidden = true;
      cloud.hidden = true;
      section.querySelector("[data-top-error]").hidden = false;
    },
  );
})();

(() => {
  "use strict";

  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(pointer: fine)").matches;
  const rand = (min, max) => min + Math.random() * (max - min);
  const hero = document.querySelector(".hero");

  let heroInView = true;
  if (hero) new IntersectionObserver(([entry]) => (heroInView = entry.isIntersecting)).observe(hero);

  function replay(el, cls) {
    el.classList.remove(cls);
    void el.offsetWidth;
    el.classList.add(cls);
    const done = (e) => {
      if (e.target !== el) return;
      el.classList.remove(cls);
      el.removeEventListener("animationend", done);
    };
    el.addEventListener("animationend", done);
  }

  function spawn(parent, className, setup) {
    const el = document.createElement("span");
    el.className = className;
    el.setAttribute("aria-hidden", "true");
    setup(el);
    parent.append(el);
    el.addEventListener("animationend", (e) => {
      if (e.target === el) el.remove();
    });
    return el;
  }

  if (calm) return;

  /* ---------- petals from the cherry tree ---------- */

  const petals = document.querySelector("[data-petals]");
  if (petals) {
    const PINKS = ["#ffb8de", "#ff9ad0", "#ffd6ee", "#f78cc6"];
    setInterval(() => {
      if (document.hidden || !heroInView || petals.childElementCount > 12) return;
      spawn(petals, "petal", (p) => {
        p.style.left = `${rand(36, 62).toFixed(1)}%`;
        p.style.top = `${rand(10, 26).toFixed(1)}%`;
        p.style.setProperty("--fall", `${rand(110, 210).toFixed(0)}px`);
        p.style.setProperty("--sway", `${rand(-50, 50).toFixed(0)}px`);
        p.style.setProperty("--t", `${rand(3.5, 6).toFixed(2)}s`);
        p.style.setProperty("--petal", PINKS[Math.floor(Math.random() * PINKS.length)]);
      });
    }, 650);
  }

  /* ---------- the hero leans after the pointer ---------- */

  if (hero && finePointer) {
    let frame = 0;
    let x = 0;
    let y = 0;
    window.addEventListener(
      "pointermove",
      (e) => {
        x = e.clientX / window.innerWidth - 0.5;
        y = e.clientY / window.innerHeight - 0.5;
        if (frame) return;
        frame = requestAnimationFrame(() => {
          frame = 0;
          hero.style.setProperty("--mx", x.toFixed(3));
          hero.style.setProperty("--my", y.toFixed(3));
        });
      },
      { passive: true },
    );
  }

  /* ---------- the letters of the name jump ---------- */

  const title = document.querySelector("[data-wave]");
  if (title) {
    const letters = [...title.querySelectorAll(".ch")];
    letters.forEach((ch) => ch.addEventListener("pointerenter", () => replay(ch, "is-jump")));
    const wave = () => letters.forEach((ch, i) => setTimeout(() => replay(ch, "is-jump"), i * 80));
    setTimeout(wave, 1200);
    setInterval(() => {
      if (!document.hidden) wave();
    }, 9000);
  }

  /* ---------- cards pop in as they come into view ---------- */

  const pop = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const el = entry.target;
        pop.unobserve(el);
        el.classList.add("rv-in");
        const done = (e) => {
          if (e.target !== el) return;
          el.classList.remove("rv", "rv-in");
          el.removeEventListener("animationend", done);
        };
        el.addEventListener("animationend", done);
      }
    },
    { rootMargin: "0px 0px -8% 0px" },
  );
  for (const el of document.querySelectorAll(".section-title, .perk, .gallery-shell, .feature-list > li, .faq-item, .cta-box")) {
    if (el.getBoundingClientRect().top < window.innerHeight) continue;
    const index = [...el.parentElement.children].indexOf(el);
    el.style.setProperty("--rv-delay", `${Math.min(index, 5) * 80}ms`);
    el.classList.add("rv");
    pop.observe(el);
  }

  /* ---------- the photo arrives with a bounce ---------- */

  const photo = document.querySelector("[data-gallery-main]");
  if (photo) photo.addEventListener("load", () => replay(photo, "is-new"));
})();
