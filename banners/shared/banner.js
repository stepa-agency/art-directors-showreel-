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
  const T = 19.1; // loop length, seconds
  const params = new URLSearchParams(location.search);
  const capture = params.has("capture");
  document.documentElement.style.setProperty("--loop", `${T}s`);

  /* ───────── fit to viewport ───────── */
  const fit = () => {
    const m = capture ? 1 : 0.92;
    const s = Math.min(innerWidth / 1100, innerHeight / 314) * m;
    document.documentElement.style.setProperty("--s", s);
  };
  addEventListener("resize", fit);
  fit();

  /* ───────── HitWave background tiles (positions from Figma) ───────── */
  const TILE = BN.TILE;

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

  const flagSvg = BN.flagSvg;

  /* ───────── timeline helpers ───────── */
  const $ = (role) => document.querySelector(`[data-role="${role}"]`);
  const OUT = "cubic-bezier(0.16, 0.84, 0.24, 1)";
  const IN = "cubic-bezier(0.6, 0, 0.84, 0.24)";
  const INOUT = "cubic-bezier(0.65, 0, 0.35, 1)";
  const SPRING = "cubic-bezier(0.34, 1.56, 0.64, 1)";
  const bz = (a, b, c, d) => `cubic-bezier(${a}, ${b}, ${c}, ${d})`;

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

  /* ───────── scene timing (seconds on the loop) ─────────
   * Storyboard order (Figma, Dec 2026): 1 «Обновите …» → 2 countries → 3 «Обновление
   * конфигурации» (the app button) → 4 «Выше скорость» → 5–6 «Доступно для iPhone / iPad». */
  const S1 = [0.15, 2.65];   // «Обновите …»
  const SC = [3.0, 5.8];     // «Доступ к локациям по всему миру»
  const SU = [6.15, 9.85];   // «Обновление конфигурации» — the app button (1.3×, short loading)
  const SS = [10.2, 12.95];  // «Выше скорость»
  const S45 = [13.3, 18.4];  // «Доступно для iPhone / iPad» (frames 5 → 6)
  const PAN = [S45[0] + 2.4, S45[0] + 3.6]; // camera move frame 5 → frame 6
  const LIST_STEPS = [SC[0] + 1.1, SC[0] + 1.9]; // Франция → США → Швеция
  const LIST_MOVE = 0.45;
  const PRESS = SU[0] + 1.0; // the tap on «Обновить»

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

  // 2 — flag + country list
  title("titleC", SC[0], SC[1]);
  pop($("flag"), SC[0] + 0.2, SC[1] - 0.05);
  track($("countries"), [
    [SC[0] + 0.2, { transform: "translateX(40px)", opacity: 0 }, OUT],
    [SC[0] + 0.9, { transform: "translateX(0px)", opacity: 1 }],
    [SC[1] - 0.1, { transform: "translateX(0px)", opacity: 1 }, IN],
    [SC[1] + 0.3, { transform: "translateX(40px)", opacity: 0 }],
  ]);
  const lines = $("lines");
  if (lines && lines.dataset.scene3) {
    const base = parseFloat(lines.dataset.opacity);
    const dim = parseFloat(lines.dataset.scene3);
    track(lines, [
      [SC[0] - 0.3, { opacity: base }, "ease-in-out"],
      [SC[0] + 0.3, { opacity: dim }],
      [SC[1] - 0.2, { opacity: dim }, "ease-in-out"],
      [SC[1] + 0.4, { opacity: base }],
    ]);
  }

  // 3 — update control: the app's own motion (Figma motion timelines:
  // HitBox «Button — Light» 4331:9679, HitWave 4156:24524): 1.3× faster, two loader
  // hops / spins instead of four, success held until the scene leaves.
  title("titleU", SU[0], SU[1]);
  pop($("upd"), SU[0] + 0.3, SU[1]);
  BN.appButton(track, $, PRESS, 1.3);

  // 4 — «Выше скорость»
  title("titleS", SS[0], SS[1]);
  // HitBox: icon + value column (the column itself is JS-driven, see renderSpeed)
  track($("speed"), [
    [SS[0] + 0.1, { opacity: 0 }, "ease-out"],
    [SS[0] + 0.4, { opacity: 1 }],
    [SS[1], { opacity: 1 }, IN],
    [SS[1] + 0.35, { opacity: 0 }],
  ]);
  track($("sp-icon"), [
    [SS[0] + 0.1, { transform: "scale(0.6) rotate(-20deg)" }, SPRING],
    [SS[0] + 0.65, { transform: "scale(1) rotate(0deg)" }],
    [SS[0] + 1.75, { transform: "scale(1) rotate(0deg)" }, "ease-out"],
    [SS[0] + 1.85, { transform: "scale(1.08) rotate(0deg)" }, SPRING],
    [SS[0] + 2.2, { transform: "scale(1) rotate(0deg)" }],
  ]);
  // HitWave: the dial rises, the needle slams to the top and the arc fills behind it
  const dial = $("dial");
  if (dial) {
    const L = parseFloat(dial.dataset.arcLength);
    const A0 = -123, SWEEP = 246;
    const dash = (deg) => L * (1 - Math.min(1, (deg - A0) / SWEEP)); // arc full once the needle tops out
    track(dial, [
      [SS[0] + 0.1, { transform: "translateY(330px)" }, bz(0.2, 1.2, 0.4, 1)],
      [SS[0] + 0.85, { transform: "translateY(0px)" }],
      [SS[1] - 0.05, { transform: "translateY(0px)" }, IN],
      [SS[1] + 0.4, { transform: "translateY(340px)" }],
    ]);
    // [time, needle angle, easing to next]
    const sweep = [
      [SS[0] + 0.55, A0, bz(0.5, 0, 0.1, 1)],
      [SS[0] + 1.2, 128, "ease-in-out"],
      [SS[0] + 1.4, 112, "ease-in-out"],
      [SS[0] + 1.58, 121, "ease-in-out"],
      [SS[0] + 1.74, 116, "ease-in-out"],
      [SS[0] + 1.88, 118],
    ];
    track($("needle"), sweep.map(([t, d, e]) => [t, { transform: `rotate(${d}deg)` }, e]));
    for (const role of ["arc", "arc-glow"])
      track($(role), sweep.map(([t, d, e]) => [t, { strokeDashoffset: `${dash(d).toFixed(2)}px` }, e]));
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
  press($("cta-face"), [S45[0] + 1.5, S45[0] + 4.2], 0.93);
  track($("cta-ring"), [
    [S45[0] + 1.6, { transform: "scale(1)", opacity: 0 }],
    [S45[0] + 1.62, { transform: "scale(1)", opacity: 0.6 }, "ease-out"],
    [S45[0] + 2.3, { transform: "scale(1.35)", opacity: 0 }],
    [S45[0] + 4.3, { transform: "scale(1)", opacity: 0 }],
    [S45[0] + 4.32, { transform: "scale(1)", opacity: 0.6 }, "ease-out"],
    [S45[0] + 5.0, { transform: "scale(1.35)", opacity: 0 }],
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

  /* ───────── speed column with motion blur (JS-driven, HitBox scene 4) ───────── */
  // cubic-bezier(x1, y1, x2, y2) as a function of x ∈ [0, 1]
  const bezier = (x1, y1, x2, y2) => (x) => {
    let lo = 0, hi = 1, t = x;
    for (let i = 0; i < 24; i++) {
      t = (lo + hi) / 2;
      const xt = 3 * (1 - t) * (1 - t) * t * x1 + 3 * (1 - t) * t * t * x2 + t * t * t;
      if (xt < x) lo = t; else hi = t;
    }
    return 3 * (1 - t) * (1 - t) * t * y1 + 3 * (1 - t) * t * t * y2 + t * t * t;
  };
  const col = $("sp-col");
  const blurK = $("mblur-k");
  const SP_VALUES = [];
  for (let v = 0; v <= 150; v += 10) SP_VALUES.push(v);
  SP_VALUES.push(160, 240, 320, 400);
  const SP_END = SP_VALUES.indexOf(240);
  const SP_STEP = 90, SP_TOP = 119;      // row pitch and the active row's top (Figma)
  const RUSH = [SS[0] + 0.45, SS[0] + 1.8]; // from «0» to «240», faster than you can read
  const rush = bezier(0.55, 0, 0.12, 1);
  const spRows = col ? SP_VALUES.map((v) => {
    const el = document.createElement("div");
    el.className = "sp-num";
    el.textContent = v;
    col.appendChild(el);
    return el;
  }) : [];
  const spPos = (t) => {
    if (t <= RUSH[0]) return 0;
    if (t < RUSH[1]) return SP_END * rush((t - RUSH[0]) / (RUSH[1] - RUSH[0]));
    const u = t - RUSH[1]; // tiny spring-back after the stop
    return SP_END + 0.12 * Math.exp(-u * 9) * Math.sin(u * 22);
  };
  const renderSpeed = (t) => {
    if (!col) return;
    const pos = spPos(t);
    const v = (spPos(t + 1 / 120) - spPos(t - 1 / 120)) * 60; // rows per second
    const blur = Math.min(26, Math.abs(v) * SP_STEP / 30 * 0.45); // ≈ half a frame of travel
    blurK.setAttribute("stdDeviation", `0 ${blur.toFixed(2)}`);
    spRows.forEach((el, i) => {
      const d = i - pos;
      el.style.transform = `translateY(${(SP_TOP + d * SP_STEP).toFixed(2)}px)`;
      el.style.opacity = (0.2 + 0.8 * Math.max(0, 1 - Math.abs(d))).toFixed(3);
      el.style.visibility = Math.abs(d) > 3 ? "hidden" : "visible";
    });
  };

  /* ───────── clock ───────── */
  const wrap = (sec) => ((sec % T) + T) % T;
  window.__seek = (sec) => {
    document.getAnimations().forEach((a) => {
      a.pause();
      a.currentTime = sec * 1000;
    });
    renderLists(wrap(sec));
    renderSpeed(wrap(sec));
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
    renderSpeed(wrap((now - t0) / 1000));
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
})();
