/*
 * Runtime for the HitBox / HitWave animated banners.
 *
 *  - scales the 1100 × 314 banner to fit the viewport;
 *  - builds the HitWave flag-tile background;
 *  - drives the scrolling country list on the "Доступ к серверам" banners;
 *  - exposes window.__seek(seconds) so every frame can be rendered
 *    deterministically (used by scripts/render.mjs to export MP4 / GIF).
 *
 * URL params: ?capture  — no margins, no autoplay (render mode)
 *             ?t=2.4    — freeze on a given second
 */
(() => {
  const LOOP = 6; // seconds, must match --T in banner.css
  const params = new URLSearchParams(location.search);
  const capture = params.has("capture");

  /* ───────── fit to viewport ───────── */
  const fit = () => {
    const m = capture ? 1 : 0.92;
    const s = Math.min(innerWidth / 1100, innerHeight / 314) * m;
    document.documentElement.style.setProperty("--s", s);
  };
  addEventListener("resize", fit);
  fit();

  /* ───────── HitWave background tiles (positions from Figma) ───────── */
  const A = "../assets/hitwave/";
  const g = (a, b) => `linear-gradient(to bottom, ${a}, ${b})`;
  const band = (inset, bg) => `<div style="inset:${inset};background:${bg}"></div>`;
  const triband = (top, mid, bot) =>
    band("26.56% 0", mid) + band("67.19% 0 0 0", bot) + band("0 0 67.19% 0", top);

  const TILE = {
    cz: () =>
      band("40.01% 0 0 0", g("#16b225", "#14a121")) +
      band("0 0 50% 0", g("#1acf2a", "#18bd27")) +
      `<img src="${A}cz.svg" style="inset:0;width:100%;height:100%" alt="">`,
    ee: () => triband(g("#149d20", "#118b1c"), g("#10b51f", "#10801a"), g("#1acf2a", "#18bd27")),
    de: () => triband(g("#12911e", "#10801a"), g("#16b225", "#14a121"), g("#1ad22b", "#18c127")),
    nl: () => triband(g("#16b225", "#14a121"), g("#1acf2a", "#18bd27"), g("#149d20", "#118b1c")),
    fr: () =>
      `<div style="inset:0;transform:rotate(90deg)">${triband(
        g("#16b225", "#14a121"), g("#1acf2a", "#18bd27"), g("#149d20", "#118b1c")
      )}</div>`,
    uk: () => {
      const full = (f) => `<img src="${A}${f}" style="inset:0;width:100%;height:100%" alt="">`;
      const q = (f, pos, rot) =>
        `<img src="${A}${f}" style="${pos};width:50%;height:50%;transform:rotate(${rot}deg)" alt="">`;
      return (
        full("uk-base.svg") + full("uk-cross-outline.svg") + full("uk-cross.svg") +
        q("uk-diag-1.svg", "left:0;top:0", 0) +
        q("uk-diag-2.svg", "left:50%;top:50%", 180) +
        q("uk-diag-3.svg", "left:0;top:50%", -90) +
        q("uk-diag-4.svg", "left:50%;top:0", 90)
      );
    },
  };

  // [flag, x, y, size, radius, dx, dy, rot, delay]
  const TILES = [
    ["cz", 452.51, -127.26, 454.791, 61.046, 14, 18, 2, -0.6],
    ["ee", 46.39, 149.12, 503.628, 73.255, -12, -16, -1.5, -2.1],
    ["de", 145.85, -185.86, 363.223, 48.837, 10, 14, -2, -3.4],
    ["fr", 631.9, 228.46, 454.791, 61.046, -16, -12, 1.5, -1.2],
    ["cz", -325.04, 180.78, 454.791, 61.046, 12, -14, -1, -4.2],
    ["ee", 860.02, -26.4, 503.628, 73.255, -10, 16, 2, -2.8],
    ["uk", 329.84, 319.34, 445.634, 59.917, 14, -10, -1.5, -0.2],
    ["nl", -257.99, -269, 503.628, 67.715, 10, 12, 1, -5.1],
    ["nl", 1085.82, 256.64, 363.223, 48.837, -12, -14, -2, -3.8],
  ];

  document.querySelectorAll("[data-hitwave-tiles]").forEach((root) => {
    root.innerHTML = TILES.map(
      ([f, x, y, s, r, dx, dy, rot, d]) =>
        `<div class="tile" style="left:${x}px;top:${y}px;width:${s}px;height:${s}px;border-radius:${r}px;` +
        `--dx:${dx}px;--dy:${dy}px;--rot:${rot}deg;--d:${d}s">${TILE[f]()}</div>`
    ).join("");
  });

  /* ───────── country flags (square, clipped by the rounded tile) ───────── */
  const FLAGS = {
    Германия: `<rect width="100" height="33.4" fill="#000"/><rect y="33.3" width="100" height="33.4" fill="#d80027"/><rect y="66.6" width="100" height="33.4" fill="#ffda44"/>`,
    Турция: `<rect width="100" height="100" fill="#d80027"/><circle cx="42" cy="50" r="22" fill="#eee"/><circle cx="47.5" cy="50" r="17.6" fill="#d80027"/><polygon fill="#eee" points="72,40 74.4,47.2 82,47.2 75.8,51.6 78.2,58.8 72,54.4 65.8,58.8 68.2,51.6 62,47.2 69.6,47.2"/>`,
    Франция: `<rect width="100" height="100" fill="#eee"/><rect width="32.81" height="100" fill="#026"/><rect x="67.19" width="32.81" height="100" fill="#d80027"/>`,
    США: (() => {
      let s = `<rect width="100" height="100" fill="#eee"/>`;
      for (let i = 0; i < 7; i++) s += `<rect y="${i * 15.385}" width="100" height="7.69" fill="#d80027"/>`;
      s += `<rect width="50" height="53.85" fill="#026"/>`;
      for (let r = 0; r < 5; r++)
        for (let c = 0; c < 4; c++)
          s += `<circle cx="${8 + c * 11.3 + (r % 2) * 5.6}" cy="${7 + r * 10}" r="2.2" fill="#eee"/>`;
      return s;
    })(),
    Швеция: `<rect width="100" height="100" fill="#0052b4"/><rect x="28" width="18" height="100" fill="#ffda44"/><rect y="41" width="100" height="18" fill="#ffda44"/>`,
  };
  const flagSvg = (name) =>
    `<svg viewBox="0 0 100 100" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">${FLAGS[name]}</svg>`;

  /* ───────── scrolling country list ───────── */
  const NAMES = ["Германия", "Турция", "Франция", "США", "Швеция"];
  const lists = [...document.querySelectorAll("[data-countries]")].map((root) => {
    const flag = document.querySelector(root.dataset.countries);
    const STEP = 78;
    const CENTER = 122.68; // top of the active row in Figma
    const N = 14;
    const OFFSET = 4; // item index that sits in the centre at t=0 → Франция
    const items = [];
    for (let j = 0; j < N; j++) {
      const p = document.createElement("p");
      p.className = "item";
      p.textContent = NAMES[(j + 2 - OFFSET + NAMES.length * 4) % NAMES.length];
      root.appendChild(p);
      items.push(p);
    }
    flag.innerHTML = `<div class="card a"></div><div class="card b"></div>`;
    const [cardA, cardB] = flag.querySelectorAll(".card");
    let shownA = null, shownB = null;
    return { STEP, CENTER, OFFSET, items, cardA, cardB,
      set(a, b) {
        if (a !== shownA) { cardA.innerHTML = flagSvg(a); shownA = a; }
        if (b !== shownB) { cardB.innerHTML = flagSvg(b); shownB = b; }
      } };
  });

  // Five steps (Франция → США → Швеция → Германия → Турция → Франция) between intro and outro.
  const STEPS = [1.5, 2.25, 3.0, 3.75, 4.5];
  const MOVE = 0.45;
  const ease = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

  const renderLists = (t) => {
    let s = 0, p = 0;
    for (const st of STEPS) {
      if (t >= st + MOVE) s += 1;
      else if (t > st) { p = ease((t - st) / MOVE); break; }
      else break;
    }
    const scroll = s + p;
    for (const L of lists) {
      L.items.forEach((el, j) => {
        const d = j - L.OFFSET - scroll;
        const op = 0.3 + 0.7 * Math.max(0, 1 - Math.abs(d));
        el.style.transform = `translateY(${L.CENTER + d * L.STEP}px)`;
        el.style.opacity = op.toFixed(3);
      });
      const cur = NAMES[(2 + s) % NAMES.length];
      const next = NAMES[(3 + s) % NAMES.length];
      L.set(cur, next);
      const ang = p * 180;
      L.cardA.style.transform = `perspective(260px) rotateX(${ang}deg)`;
      L.cardB.style.transform = `perspective(260px) rotateX(${ang - 180}deg)`;
    }
  };

  /* ───────── clock ───────── */
  const seek = (sec) => {
    const t = ((sec % LOOP) + LOOP) % LOOP;
    document.getAnimations().forEach((a) => {
      a.pause();
      a.currentTime = sec * 1000;
    });
    renderLists(t);
  };
  window.__seek = seek;
  window.__loop = LOOP;

  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fixed = params.get("t");
  if (capture || reduced || fixed !== null) {
    seek(fixed !== null ? parseFloat(fixed) : capture ? 0 : 2.4);
    return;
  }
  // Lock every CSS animation to one shared start so CSS and JS stay in sync.
  const t0 = document.timeline.currentTime;
  document.getAnimations().forEach((a) => (a.startTime = t0));
  const tick = (now) => {
    renderLists((((now - t0) / 1000) % LOOP + LOOP) % LOOP);
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
})();
