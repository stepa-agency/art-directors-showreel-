/*
 * Runtime for the HitBox / HitWave storyboard banners.
 *
 * One banner per brand plays all five Figma storyboard frames in a loop:
 *   1  «Обновите …»            — App Store phone, tap on «Обновить»
 *   2  «Обновление серверов»   — update control, two presses, ⟳ spins
 *   3  «Доступ к серверам…»    — flag + scrolling country list
 *   4  «Доступно для iPhone»   — phone with the server list
 *   5  (same title)            — camera pans down the phone to the home screen
 *
 * Every animated element is driven by the Web Animations API on one timeline,
 * so window.__seek(seconds) renders any frame deterministically
 * (used by scripts/render.js to export MP4 / GIF).
 *
 * URL params: ?capture  — no margins, no autoplay (render mode)
 *             ?t=4.2    — freeze on a given second
 */
(() => {
  const T = 15; // loop length, seconds
  const params = new URLSearchParams(location.search);
  const capture = params.has("capture");
  const ASSETS = new URL("../assets/", document.currentScript.src).href;

  /* ───────── fit to viewport ───────── */
  const fit = () => {
    const m = capture ? 1 : 0.92;
    const s = Math.min(innerWidth / 1100, innerHeight / 314) * m;
    document.documentElement.style.setProperty("--s", s);
  };
  addEventListener("resize", fit);
  fit();

  /* ───────── HitWave background tiles (positions from Figma) ───────── */
  const A = ASSETS + "hitwave/";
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

  /* ───────── timeline helpers ───────── */
  const $ = (role) => document.querySelector(`[data-role="${role}"]`);
  const OUT = "cubic-bezier(0.16, 0.84, 0.24, 1)";
  const IN = "cubic-bezier(0.6, 0, 0.84, 0.24)";
  const INOUT = "cubic-bezier(0.65, 0, 0.35, 1)";
  const SPRING = "cubic-bezier(0.34, 1.56, 0.64, 1)";

  // frames: [[seconds, {transform, opacity}, easingToNext], ...]
  // The state before the first frame / after the last one is held, so the
  // loop is seamless as long as the first and last states match.
  const track = (el, frames) => {
    if (!el) return;
    let cur = {};
    const kf = [];
    frames.forEach(([t, props, easing]) => {
      cur = { ...cur, ...props };
      kf.push({ offset: Math.min(Math.max(t / T, 0), 1), ...cur, easing: easing || "linear" });
    });
    const first = { ...kf[0] };
    kf.unshift({ ...first, offset: 0 });
    kf.push({ ...cur, offset: 1, easing: "linear" });
    // fill every keyframe with every property so interpolation is well defined
    const keys = new Set(kf.flatMap((k) => Object.keys(k)));
    let carry = {};
    kf.forEach((k) => {
      keys.forEach((p) => { if (p !== "offset" && p !== "easing" && !(p in k) && p in carry) k[p] = carry[p]; });
      carry = { ...carry, ...k };
    });
    el.animate(kf, { duration: T * 1000, iterations: Infinity, fill: "both" });
  };

  // Title lines rise in from below and leave upwards.
  const title = (role, tin, tout) => {
    const el = $(role);
    if (!el) return;
    el.querySelectorAll(".line > span").forEach((span, i) => {
      const a = tin + i * 0.08;
      const b = tout + i * 0.05;
      track(span, [
        [a, { transform: "translateY(140%)" }, OUT],
        [a + 0.7, { transform: "translateY(0%)" }],
        [b, { transform: "translateY(0%)" }, IN],
        [b + 0.4, { transform: "translateY(-140%)" }],
      ]);
    });
  };

  // Element pops in with a spring and shrinks away.
  const pop = (el, tin, tout) =>
    track(el, [
      [tin, { transform: "scale(0.6)", opacity: 0 }, SPRING],
      [tin + 0.55, { transform: "scale(1)", opacity: 1 }],
      [tout, { transform: "scale(1)", opacity: 1 }, IN],
      [tout + 0.35, { transform: "scale(0.8)", opacity: 0 }],
    ]);

  const press = (el, times, depth = 0.95) =>
    track(el, [[0, { transform: "scale(1)" }]].concat(
      times.flatMap((t) => [
        [t, { transform: "scale(1)" }, "ease-out"],
        [t + 0.12, { transform: `scale(${depth})` }, "ease-out"],
        [t + 0.35, { transform: "scale(1)" }],
      ])
    ));

  /* ───────── scene timing (seconds on the 15 s loop) ───────── */
  const S1 = [0.15, 2.65];   // «Обновите …»
  const S2 = [3.0, 5.75];    // «Обновление серверов»
  const S3 = [6.05, 8.85];   // «Доступ к серверам по всему миру»
  const S45 = [9.2, 14.3];   // «Доступно для iPhone / iPad» (frames 4 → 5)
  const PAN = [11.6, 12.8];  // camera move frame 4 → frame 5
  const LIST_STEPS = [7.15, 7.95]; // Франция → США → Швеция
  const LIST_MOVE = 0.45;

  // 1 — App Store phone
  title("title1", S1[0], S1[1]);
  const p1 = $("phone1");
  if (p1) {
    const [fx, fy] = (p1.dataset.from || "110,240").split(",").map(Number);
    track(p1, [
      [0, { transform: `translate(${fx}px, ${fy}px)`, opacity: 0 }, OUT],
      [0.95, { transform: "translate(0px, 0px)", opacity: 1 }],
      [S1[1] - 0.05, { transform: "translate(0px, 0px)", opacity: 1 }, IN],
      [S1[1] + 0.4, { transform: `translate(${fx}px, ${fy}px)`, opacity: 0 }],
    ]);
  }
  track($("tap"), [
    [1.35, { transform: "scale(1.4)", opacity: 0 }, "ease-out"],
    [1.55, { transform: "scale(1)", opacity: 1 }, "ease-in-out"],
    [1.7, { transform: "scale(0.82)", opacity: 1 }, "ease-in-out"],
    [1.85, { transform: "scale(1)", opacity: 1 }, "ease-out"],
    [2.25, { transform: "scale(1.7)", opacity: 0 }],
  ]);

  // 2 — update control
  title("title2", S2[0], S2[1]);
  pop($("upd"), S2[0] + 0.3, S2[1]);
  press($("upd-press"), [4.1, 4.9]);
  track($("upd-spin"), [
    [4.15, { transform: "rotate(0deg)" }, INOUT],
    [4.8, { transform: "rotate(360deg)" }],
    [4.95, { transform: "rotate(360deg)" }, INOUT],
    [5.6, { transform: "rotate(720deg)" }],
  ]);

  // 3 — flag + country list
  title("title3", S3[0], S3[1]);
  pop($("flag"), S3[0] + 0.2, S3[1] - 0.05);
  track($("countries"), [
    [S3[0] + 0.2, { transform: "translateX(40px)", opacity: 0 }, OUT],
    [S3[0] + 0.9, { transform: "translateX(0px)", opacity: 1 }],
    [S3[1] - 0.1, { transform: "translateX(0px)", opacity: 1 }, IN],
    [S3[1] + 0.3, { transform: "translateX(40px)", opacity: 0 }],
  ]);
  const lines = $("lines");
  if (lines && lines.dataset.scene3) {
    const base = parseFloat(lines.dataset.opacity);
    const s3 = parseFloat(lines.dataset.scene3);
    track(lines, [
      [S3[0] - 0.3, { opacity: base }, "ease-in-out"],
      [S3[0] + 0.3, { opacity: s3 }],
      [S3[1] - 0.2, { opacity: s3 }, "ease-in-out"],
      [S3[1] + 0.4, { opacity: base }],
    ]);
  }

  // 4 → 5 — phone with the app, camera pans from the server list to the home screen
  title("title45", S45[0], S45[1]);
  const p45 = $("phone45");
  if (p45) {
    const [fx, fy] = (p45.dataset.from || "90,280").split(",").map(Number);
    const [dx, dy, sc, rot] = p45.dataset.frame5.split(",").map(Number);
    const f4 = "translate(0px, 0px) scale(1) rotate(0deg)";
    const f5 = `translate(${dx}px, ${dy}px) scale(${sc}) rotate(${rot}deg)`;
    const f5out = `translate(${dx + fx}px, ${dy + fy}px) scale(${sc}) rotate(${rot}deg)`;
    track(p45, [
      [S45[0] - 0.05, { transform: `translate(${fx}px, ${fy}px) scale(1) rotate(0deg)`, opacity: 0 }, OUT],
      [S45[0] + 0.95, { transform: f4, opacity: 1 }],
      [PAN[0], { transform: f4, opacity: 1 }, INOUT],
      [PAN[1], { transform: f5, opacity: 1 }],
      [S45[1] - 0.05, { transform: f5, opacity: 1 }, IN],
      [S45[1] + 0.45, { transform: f5out, opacity: 0 }],
    ]);
  }
  pop($("cta"), S45[0] + 0.45, S45[1] - 0.1);
  press($("cta-face"), [10.7, 13.4], 0.93);
  track($("cta-ring"), [
    [10.8, { transform: "scale(1)", opacity: 0 }],
    [10.82, { transform: "scale(1)", opacity: 0.6 }, "ease-out"],
    [11.5, { transform: "scale(1.35)", opacity: 0 }],
    [13.5, { transform: "scale(1)", opacity: 0 }],
    [13.52, { transform: "scale(1)", opacity: 0.6 }, "ease-out"],
    [14.2, { transform: "scale(1.35)", opacity: 0 }],
  ]);

  /* ───────── scrolling country list (JS-driven, scene 3) ───────── */
  const NAMES = ["Германия", "Турция", "Франция", "США", "Швеция"];
  const lists = [...document.querySelectorAll("[data-countries]")].map((root) => {
    const flag = document.querySelector(root.dataset.countries);
    const STEP = 78;
    const CENTER = 122.68; // top of the active row in Figma
    const OFFSET = 4; // item index in the centre at rest → Франция
    const items = [];
    for (let j = 0; j < 10; j++) {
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
  const ease = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

  const renderLists = (t) => {
    let s = 0, p = 0;
    for (const st of LIST_STEPS) {
      if (t >= st + LIST_MOVE) s += 1;
      else if (t > st) { p = ease((t - st) / LIST_MOVE); break; }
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
      L.set(NAMES[(2 + s) % NAMES.length], NAMES[(3 + s) % NAMES.length]);
      const ang = p * 180;
      L.cardA.style.transform = `perspective(260px) rotateX(${ang}deg)`;
      L.cardB.style.transform = `perspective(260px) rotateX(${ang - 180}deg)`;
    }
  };

  /* ───────── clock ───────── */
  const wrap = (sec) => ((sec % T) + T) % T;
  window.__seek = (sec) => {
    document.getAnimations().forEach((a) => {
      a.pause();
      a.currentTime = sec * 1000;
    });
    renderLists(wrap(sec));
  };
  window.__loop = T;

  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fixed = params.get("t");
  if (capture || reduced || fixed !== null) {
    window.__seek(fixed !== null ? parseFloat(fixed) : capture ? 0 : 1.8);
    return;
  }
  // Lock every animation to one shared start so CSS, WAAPI and JS stay in sync.
  const t0 = document.timeline.currentTime;
  document.getAnimations().forEach((a) => (a.startTime = t0));
  const tick = (now) => {
    renderLists(wrap((now - t0) / 1000));
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
})();
