/* Bold variants of the HitBox / HitWave banners — one 15 s loop each.
 *
 * HitBox  — kinetic type on black → hex iris → the real app button, big, with
 *           hex shock-rings on every loader hop → whip pan to the phone with a
 *           running flag column → hex opens the end card from the CTA.
 * HitWave — a wall of flag tiles flips in, the name rides a wave → tiles flip to
 *           black → the real app button with green ripples on every spin →
 *           green flood from the checkmark → phone drops on acid green with a
 *           flag conveyor → grey end card, tiles rain in.
 *
 * Same contract as banner.js: window.__seek(sec), window.__loop, ?capture, ?t=.
 */
(() => {
  const T = 15;
  const params = new URLSearchParams(location.search);
  const capture = params.has("capture");
  document.documentElement.style.setProperty("--loop", `${T}s`);

  const fit = () => {
    const m = capture ? 1 : 0.92;
    const s = Math.min(innerWidth / 1100, innerHeight / 314) * m;
    document.documentElement.style.setProperty("--s", s);
  };
  addEventListener("resize", fit);
  fit();

  /* ───────── helpers ───────── */
  const $ = (role) => document.querySelector(`[data-role="${role}"]`);
  const bz = (a, b, c, d) => `cubic-bezier(${a}, ${b}, ${c}, ${d})`;
  const OUT = bz(0.16, 0.84, 0.24, 1);
  const IN = bz(0.6, 0, 0.84, 0.24);
  const INOUT = bz(0.65, 0, 0.35, 1);
  const EXPO = bz(0.87, 0, 0.13, 1);
  const SPRING = bz(0.34, 1.56, 0.64, 1);
  const BOUNCE = bz(0.3, 1.35, 0.5, 1);

  const track = (el, frames) => {
    if (!el) return;
    let cur = {};
    const kf = [];
    frames.forEach(([t, props, easing]) => {
      cur = { ...cur, ...props };
      kf.push({ offset: Math.min(Math.max(t / T, 0), 1), ...cur, easing: easing || "linear" });
    });
    kf.unshift({ ...kf[0], offset: 0 });
    kf.push({ ...cur, offset: 1, easing: "linear" });
    const keys = new Set(kf.flatMap((k) => Object.keys(k)));
    let carry = {};
    kf.forEach((k) => {
      keys.forEach((p) => { if (p !== "offset" && p !== "easing" && !(p in k) && p in carry) k[p] = carry[p]; });
      carry = { ...carry, ...k };
    });
    el.animate(kf, { duration: T * 1000, iterations: Infinity, fill: "both" });
  };

  const title = (role, tin, tout) => {
    const el = $(role);
    if (!el) return;
    el.querySelectorAll(".line > span").forEach((span, i) => {
      const a = tin + i * 0.08;
      const fr = [[a, { transform: "translateY(140%)" }, OUT], [a + 0.7, { transform: "translateY(0%)" }]];
      if (tout != null) {
        const b = tout + i * 0.05;
        fr.push([b, { transform: "translateY(0%)" }, IN], [b + 0.4, { transform: "translateY(-140%)" }]);
      }
      track(span, fr);
    });
  };

  const pop = (el, tin, tout) => {
    const fr = [
      [tin, { transform: "scale(0.6)", opacity: 0 }, SPRING],
      [tin + 0.55, { transform: "scale(1)", opacity: 1 }],
    ];
    if (tout != null) fr.push([tout, { transform: "scale(1)", opacity: 1 }, IN], [tout + 0.35, { transform: "scale(0.8)", opacity: 0 }]);
    track(el, fr);
  };

  const press = (el, times, depth = 0.95) =>
    track(el, [[0, { transform: "scale(1)" }]].concat(
      times.flatMap((t) => [
        [t, { transform: "scale(1)" }, "ease-out"],
        [t + 0.12, { transform: `scale(${depth})` }, "ease-out"],
        [t + 0.35, { transform: "scale(1)" }],
      ])
    ));

  const ctaPulse = (t) =>
    track($("cta-ring"), [
      [t, { transform: "scale(1)", opacity: 0 }],
      [t + 0.02, { transform: "scale(1)", opacity: 0.6 }, "ease-out"],
      [t + 0.7, { transform: "scale(1.35)", opacity: 0 }],
    ]);

  // characters of a .kin line: rise in from their masks, optionally leave
  const chars = (role, tin, step, dur, ease, tout, outStep = 0.02, outTo = "-110%") => {
    const el = $(role);
    if (!el) return;
    el.querySelectorAll(".ch").forEach((ch, i) => {
      el.querySelectorAll(".w")[i].style.setProperty("--i", i);
      const a = tin + i * step;
      const fr = [[a, { transform: "translateY(110%)" }, ease], [a + dur, { transform: "translateY(0%)" }]];
      if (tout != null) {
        const b = tout + i * outStep;
        fr.push([b, { transform: "translateY(0%)" }, IN], [b + 0.3, { transform: `translateY(${outTo})` }]);
      }
      track(ch, fr);
    });
  };

  const hexClip = (cx, cy, r) => {
    const pts = [];
    for (let k = 0; k < 6; k++) {
      const a = (Math.PI / 180) * (-90 + k * 60);
      pts.push(`${(cx + r * Math.cos(a)).toFixed(2)}px ${(cy + r * Math.sin(a)).toFixed(2)}px`);
    }
    return `polygon(${pts.join(", ")})`;
  };

  const flagChip = (name, cls = "chip") => {
    const d = document.createElement("div");
    d.className = cls;
    d.innerHTML = BN.flagSvg(name);
    return d;
  };
  const NAMES = ["Германия", "Турция", "Франция", "США", "Швеция"];

  const banner = document.querySelector(".banner");

  /* ═════════════════════════ HitBox ═════════════════════════ */
  if (banner.classList.contains("hbb")) {
    // A — kinetic type
    track($("a-m1"), [[0, { transform: "translateX(-40px)", opacity: 0 }], [0.35, { opacity: 1 }], [3.2, { transform: "translateX(-520px)" }]]);
    track($("a-m3"), [[0, { transform: "translateX(-760px)", opacity: 0 }], [0.35, { opacity: 1 }], [3.2, { transform: "translateX(-280px)" }]]);
    chars("a-w1", 0.15, 0.035, 0.5, OUT, 1.3, 0.02);
    chars("a-w2", 1.5, 0.045, 0.55, SPRING);
    track($("a-hex"), [
      [1.45, { transform: "scale(0.2) rotate(-60deg)", opacity: 0 }, SPRING],
      [2.15, { transform: "scale(1) rotate(0deg)", opacity: 1 }],
      [2.6, { transform: "scale(1.06) rotate(8deg)", opacity: 1 }],
    ]);
    // the slam shakes the camera
    const shake = [[1.55, 0, 0], [1.6, -9, 5], [1.65, 8, -6], [1.7, -6, 4], [1.76, 4, -2], [1.83, -2, 1], [1.9, 0, 0]];
    track($("cam"), shake.map(([t, x, y]) => [t, { transform: `translate(${x}px, ${y}px)` }]));

    // B — hex iris opens onto the app button
    track($("B"), [
      [2.6, { clipPath: hexClip(550, 157, 0) }, EXPO],
      [3.2, { clipPath: hexClip(550, 157, 780) }],
    ]);
    track($("b-hex"), [
      [2.6, { transform: "rotate(-30deg) scale(0.6)" }, OUT],
      [3.6, { transform: "rotate(0deg) scale(1)" }],
      [8.4, { transform: "rotate(40deg) scale(1.08)" }],
    ]);
    track($("b-cap"), [
      [3.25, { transform: "translateY(14px)", opacity: 0 }, OUT],
      [3.85, { transform: "translateY(0px)", opacity: 1 }],
    ]);
    const PRESS = 4.0;
    pop($("upd"), 3.05);
    BN.appButton(track, $, PRESS);
    // a hex shock-ring for the press, each loader hop and the success
    const D = 6.965031, base = PRESS - 1.5678;
    const rings = $("b-rings");
    const beats = [[PRESS + 0.1, 551, 0.9], ...[30.19, 41.676, 53.162, 64.648].map((p) => [base + (p / 100) * D, 494, 0.6]),
      [base + 0.70391 * D, 545, 1.6]];
    beats.forEach(([t, x, k]) => {
      const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.setAttribute("viewBox", "-110 -110 220 220");
      svg.setAttribute("class", "ring");
      svg.style.cssText = `left:${x}px;top:156px;width:260px;height:260px;margin:-130px 0 0 -130px;overflow:visible;opacity:0`;
      svg.innerHTML = `<polygon points="0,-100 86.6,-50 86.6,50 0,100 -86.6,50 -86.6,-50" fill="none" stroke="#e0eefc" stroke-width="2" vector-effect="non-scaling-stroke"/>`;
      rings.appendChild(svg);
      track(svg, [
        [t, { transform: "scale(0.55) rotate(0deg)", opacity: 0 }],
        [t + 0.03, { transform: "scale(0.6) rotate(0deg)", opacity: 0.75 }, OUT],
        [t + 1.1, { transform: `scale(${2.4 * k}) rotate(30deg)`, opacity: 0 }],
      ]);
    });
    const tOK = base + 0.70391 * D;
    track($("b-flash"), [[tOK, { opacity: 0 }, "ease-out"], [tOK + 0.06, { opacity: 0.18 }, "ease-out"], [tOK + 0.5, { opacity: 0 }]]);

    // whip pan B → C
    track($("B"), [[8.2, { transform: "translateX(0px)" }, EXPO], [8.8, { transform: "translateX(-1100px)" }]]);
    track($("C"), [[8.2, { transform: "translateX(1100px)" }, EXPO], [8.8, { transform: "translateX(0px)" }]]);

    // C — phone swings in, flags stream up
    title("c-title", 8.6);
    track($("c-phone"), [
      [8.45, { transform: "perspective(1400px) translate(260px, 120px) rotateY(-70deg) rotate(16deg)", opacity: 0 }, OUT],
      [9.6, { transform: "perspective(1400px) translate(0px, 0px) rotateY(0deg) rotate(0deg)", opacity: 1 }],
      [11.8, { transform: "perspective(1400px) translate(-30px, -14px) rotateY(0deg) rotate(-1.5deg)", opacity: 1 }],
    ]);
    const col = $("c-chips");
    for (let j = 0; j < 12; j++) {
      const c = flagChip(NAMES[j % NAMES.length]);
      c.style.top = `${40 + j * 88}px`;
      col.appendChild(c);
    }
    track(col, [[8.6, { transform: "translateY(120px)", opacity: 0 }, OUT], [9.3, { opacity: 1 }], [11.8, { transform: "translateY(-470px)" }]]);

    // D — hex grows out of the CTA spot
    track($("D"), [
      [11.55, { clipPath: hexClip(155, 237, 0) }, EXPO],
      [12.25, { clipPath: hexClip(155, 237, 1280) }],
    ]);
    track($("d-phone"), [
      [11.85, { transform: "translate(60px, 300px) rotate(10deg)", opacity: 0 }, OUT],
      [12.95, { transform: "translate(0px, 0px) rotate(0deg)", opacity: 1 }],
    ]);
    title("d-title", 12.0, 14.35);
    pop($("cta"), 12.35, 14.3);
    press($("cta-face"), [13.25], 0.93);
    ctaPulse(13.35);
    track($("fade"), [[14.55, { opacity: 0 }, "ease-in"], [15, { opacity: 1 }]]);
  }

  /* ═════════════════════════ HitWave ═════════════════════════ */
  if (banner.classList.contains("hwb")) {
    // A — tile wall
    const grid = $("a-grid");
    const KEYS = ["cz", "ee", "de", "fr", "uk", "nl"];
    const COLS = 11, ROWS = 3, S = 92, GAP = 8;
    for (let r = 0; r < ROWS; r++)
      for (let c = 0; c < COLS; c++) {
        const cell = document.createElement("div");
        cell.className = "cell";
        cell.style.cssText = `left:${4 + c * (S + GAP)}px;top:${11 + r * (S + GAP)}px;width:${S}px;height:${S}px;` +
          `--d:${-(c * 0.1 + r * 0.06).toFixed(2)}s`;
        const k = KEYS[(c * 2 + r * 3) % KEYS.length];
        cell.innerHTML = `<div class="face front">${BN.TILE[k]()}</div><div class="face back"></div>`;
        cell.querySelectorAll(".front > *").forEach((n) => { if (n.tagName === "IMG") { n.style.width = "100%"; n.style.height = "100%"; } });
        grid.appendChild(cell);
        const a = 0.12 + c * 0.045 + r * 0.08;
        const b = 2.85 + c * 0.03 + r * 0.05;
        track(cell, [
          [a, { transform: "rotateY(180deg)" }, bz(0.34, 1.4, 0.64, 1)],
          [a + 0.6, { transform: "rotateY(0deg)" }],
          [b, { transform: "rotateY(0deg)" }, IN],
          [b + 0.45, { transform: "rotateY(-180deg)" }],
        ]);
      }
    chars("a-w1", 0.55, 0.03, 0.5, OUT, 2.75, 0.015);
    chars("a-w2", 0.8, 0.05, 0.6, SPRING, 2.7, 0.03, "120%");

    // B — black stage + the app button
    track($("B"), [[3.25, { opacity: 0 }, "ease-out"], [3.45, { opacity: 1 }], [8.5, { opacity: 1 }], [8.52, { opacity: 0 }]]);
    title("b-title", 3.5);
    const PRESS = 4.5;
    pop($("upd"), 3.6);
    BN.appButton(track, $, PRESS);
    const D = 9.143517, base = PRESS - 1.5678;
    const CX = 961.25, CY = 157;
    const rings = $("b-rings");
    [17.146, 28.083, 39.019, 49.956].forEach((p, i) => {
      const t = base + (p / 100) * D + 0.05;
      for (let echo = 0; echo < 2; echo++) {
        const ring = document.createElement("div");
        ring.className = "ring";
        ring.style.cssText = `left:${CX}px;top:${CY}px;width:130px;height:130px;margin:-65px 0 0 -65px;border-radius:50%;` +
          `border:${i === 0 ? 3 : 2}px solid #38ff52;opacity:0`;
        rings.appendChild(ring);
        const t0 = t + echo * 0.16;
        track(ring, [
          [t0, { transform: "scale(0.9)", opacity: 0 }],
          [t0 + 0.03, { transform: "scale(0.95)", opacity: 0.9 - echo * 0.35 }, OUT],
          [t0 + 1.2, { transform: `scale(${4.2 - echo})`, opacity: 0 }],
        ]);
      }
    });
    const tOK = base + 0.54625 * D; // checkmark fully in
    track($("b-flood"), [[tOK + 0.05, { transform: "scale(0)" }, bz(0.7, 0, 0.3, 1)], [8.5, { transform: "scale(1)" }]]);

    // C — acid green
    track($("C"), [[8.48, { opacity: 0 }], [8.5, { opacity: 1 }], [12.3, { opacity: 1 }], [12.32, { opacity: 0 }]]);
    track($("c-phone"), [
      [8.55, { transform: "translate(40px, -460px) rotate(-16deg)", opacity: 1 }, BOUNCE],
      [9.5, { transform: "translate(0px, 0px) rotate(0deg)", opacity: 1 }],
      [12.3, { transform: "translate(-20px, 6px) rotate(-1deg)", opacity: 1 }],
    ]);
    const row = $("c-row");
    for (let j = 0; j < 22; j++) {
      const c = flagChip(NAMES[j % NAMES.length]);
      c.style.left = `${j * 108}px`;
      row.appendChild(c);
    }
    track(row, [[8.5, { transform: "translateX(260px)" }], [12.3, { transform: "translateX(-500px)" }]]);
    title("c-title", 8.75);

    // D — grey end card drops down, storyboard tiles rain in
    track($("D"), [
      [11.7, { transform: "translateY(-100%)", opacity: 1 }, BOUNCE],
      [12.3, { transform: "translateY(0%)", opacity: 1 }],
      [14.55, { opacity: 1 }, "ease-in"],
      [15, { opacity: 0 }],
    ]);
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
    const dt = $("d-tiles");
    TILES.forEach(([f, x, y, s, r, dx, dy, rot, d], i) => {
      const wrap = document.createElement("div");
      wrap.className = "abs";
      wrap.style.cssText = "inset:0";
      wrap.innerHTML = `<div class="tile" style="left:${x}px;top:${y}px;width:${s}px;height:${s}px;border-radius:${r}px;` +
        `--dx:${dx}px;--dy:${dy}px;--rot:${rot}deg;--d:${d}s">${BN.TILE[f]()}</div>`;
      dt.appendChild(wrap);
      const t = 11.95 + i * 0.07;
      track(wrap, [
        [t, { transform: `translateY(-700px) rotate(${i % 2 ? 14 : -14}deg)` }, BOUNCE],
        [t + 0.8, { transform: "translateY(0px) rotate(0deg)" }],
      ]);
    });
    track($("d-phone"), [
      [12.15, { transform: "translate(40px, 300px) rotate(8deg)", opacity: 0 }, OUT],
      [13.1, { transform: "translate(0px, 0px) rotate(0deg)", opacity: 1 }],
    ]);
    title("d-title", 12.3);
    pop($("cta"), 12.6);
    press($("cta-face"), [13.45], 0.93);
    ctaPulse(13.55);
  }

  /* ───────── clock ───────── */
  window.__seek = (sec) => {
    document.getAnimations().forEach((a) => {
      a.pause();
      a.currentTime = sec * 1000;
    });
  };
  window.__loop = T;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fixed = params.get("t");
  if (capture || reduced || fixed !== null) {
    window.__seek(fixed !== null ? parseFloat(fixed) : capture ? 0 : 13.6);
    return;
  }
  const t0 = document.timeline.currentTime;
  document.getAnimations().forEach((a) => (a.startTime = t0));
})();
