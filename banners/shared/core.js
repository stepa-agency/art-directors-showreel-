/* Shared pieces of the HitBox / HitWave banners: flag tiles, country flags and
 * the in-app «Обновить» button motion (keyframes from the Figma motion timelines).
 * Loaded before banner.js / bold.js. */
(() => {
  const ASSETS = new URL("../assets/", document.currentScript.src).href;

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


  // The app's «Обновить» button, keyframe for keyframe. `press` is the banner time
  // of the tap (1.5678 s into both Figma timelines). Elements are found by
  // data-role: ub-* (HitBox, node 4331:9752) or uw-* (HitWave, node 4156:24536).
  // `speed` > 1 plays the app timeline faster (same keyframes and curves, compressed).
  // For the banner the loading phase is also shortened: the stretch between two
  // identical loader states is cut out (CUT, % of the Figma timeline), and the
  // success state is held HOLD seconds longer before the button starts to reset.
  const appButton = (track, $, press, speed = 1) => {
  const bz = (a, b, c, d) => `cubic-bezier(${a}, ${b}, ${c}, ${d})`;
  const E1 = bz(0.649, 0.004, 0.413, 0.994), E2 = bz(0.64, 0, 0.33, 1), E3 = bz(0.5, 0, 0.5, 1),
    E4 = bz(0.64, 0, 0.3, 1.07), E5 = bz(0.64, 0, 0.308, 1.262), E6 = bz(0.637, 0, 0.3, 1.075),
    QA = bz(0.22, 1, 0.36, 1), QB = bz(0.48, 0, 0.78, 0.42), QC = bz(0.15, 0.62, 0.25, 1),
    QD = bz(0.22, 0, 0.22, 1), QE = bz(0.22, 0.72, 0.3, 1);
  // stops: [percent of the Figma timeline, value, easing to the next stop]
  const hitbox = !!$("ub-frame");
  //            two of four loader hops      two of four spins
  const CUT = hitbox ? [41.676, 64.648] : [39.019, 49.956];
  const RESET = hitbox ? 90.419 : 65.267; // where the button starts going back
  const HOLD = 2;
  const fig = (role, D, prop, stops, fmt = (v) => v) => {
    const el = $(role);
    if (!el) return;
    const c0 = (CUT[0] / 100) * D, c1 = (CUT[1] / 100) * D;
    const warp = (pc) => {
      let s = (pc / 100) * D;
      if (s >= c1) s -= c1 - c0;
      if (pc >= RESET) s += HOLD;
      return press + (s - 1.5678) / speed;
    };
    const kept = stops.filter(([pc]) => pc <= CUT[0] || pc >= CUT[1]);
    track(el, kept.map(([pc, v, e]) => [warp(pc), { [prop]: fmt(v) }, e]));
  };
  const px = (v) => `${v}px`, deg = (v) => `${v}deg`, ty = (v) => `0px ${v}px`, tx = (v) => `${v}px 0px`;

  if ($("ub-frame")) {
    const D = 6.965031;
    const T6 = [25.38, 30.19, 68.668, 73.223, 90.419, 95.229];
    const six = (vals) => T6.map((t, i) => [t, vals[i], i % 2 === 0 ? E2 : undefined]);
    fig("ub-frame", D, "scale", [[22.509, 1, E1], [23.916, 0.96, E1], [25.38, 1]]);
    fig("ub-frame", D, "width", six([99, 126, 126, 108, 108, 99]), px);
    fig("ub-frame", D, "backgroundColor", six(["#ebebf2", "#000", "#000", "#e0eefc", "#e0eefc", "#ebebf2"]));
    fig("ub-frame", D, "translate", six([0, -27, -27, -9, -9, 0]), tx);
    fig("ub-l0", D, "opacity", [[25.38, 1, E3], [26.351, 0], [91.137, 0, E3], [93.291, 1]]);
    fig("ub-l0", D, "translate", [[25.38, 0, E2], [27.318, -4, E2], [90.419, 4, E2], [93.291, 0]], ty);
    fig("ub-l1", D, "opacity", [[27.279, 0, E3], [30.19, 1], [68.668, 1, E3], [70.142, 0]]);
    fig("ub-l1", D, "translate", [[27.279, 4, E2], [30.19, 0], [68.668, 0, E2], [71.577, -4]], ty);
    fig("ub-l2", D, "opacity", [[70.142, 0, E3], [73.223, 1], [90.419, 1, E3], [91.855, 0]]);
    fig("ub-l2", D, "translate", [[70.142, 4, E2], [73.223, 0], [90.419, 0, E2], [93.291, -4]], ty);
    fig("ub-reload", D, "opacity", [[25.38, 1, E3], [28.252, 0], [91.855, 0, E3], [96.41, 1]]);
    fig("ub-reload", D, "rotate", [[22.509, 0, E4], [32.559, 360, E4], [91.855, 540, E4], [99.061, 720]], deg);
    fig("ub-reload", D, "translate", [[25.38, 0, E2], [30.19, 27, E2], [90.419, 9, E2], [95.229, 0]], tx);
    fig("ub-squares", D, "opacity", [[26.816, 0, E3], [30.19, 1], [68.668, 1, E3], [69.96, 0]]);
    fig("ub-squares", D, "translate", [[68.668, 0, E2], [73.223, -18]], tx);
    // swapping squares: four hops
    const TS = [30.19, 34.21, 40.297, 41.676, 45.696, 51.783, 53.162, 57.182, 63.269, 64.648, 68.668];
    const ES = [E4, QA, undefined];
    const hop = (big, small) => TS.map((t, i) => [t, i % 3 === 1 ? small : big, ES[i % 3]]);
    const TY = [30.19, 34.21, 37.254, 40.297, 41.676, 45.696, 48.74, 51.783, 53.162, 57.182, 60.226, 63.269, 64.648, 68.668];
    const EY = [QB, QC, QD, undefined];
    const yTrack = (vals) => TY.map((t, i) => [t, vals[i], i === 12 ? QE : EY[i % 4]]);
    for (const [role, big, small, dx, ys] of [
      ["ub-sq-l", 9, 4, 2.5, [0, 6, 8.12, 7, 7, 6, -1.12, 0, 0, 6, 8.12, 7, 7, 6]],
      ["ub-sq-s", 5, 4, 0.5, [0, -5, -12.33, -11, -11, -5, 1.33, 0, 0, -5, -12.33, -11, -11, -5]],
    ]) {
      fig(role, D, "width", hop(big, small), px);
      fig(role, D, "height", hop(big, small), px);
      fig(role, D, "marginLeft", hop(0, dx), px);
      fig(role, D, "translate", yTrack(ys), ty);
    }
    fig("ub-success", D, "opacity", [[68.668, 0, E3], [70.391, 1], [91.855, 1, E3], [92.826, 0]]);
    fig("ub-success", D, "rotate", [[68.668, -45, E5], [73.223, 0]], deg);
    fig("ub-success", D, "scale", [[68.668, 0.25, E5], [73.223, 1]]);
    fig("ub-success", D, "translate", [[68.668, 18, E2], [73.223, 0], [90.419, 0, E2], [95.229, -9]], tx);
  }

  if ($("uw-face")) {
    const D = 9.143517;
    fig("uw-face", D, "height", [[17.146, 32, E1], [18.218, 30], [19.333, 32]], px);
    fig("uw-face", D, "width", [[17.146, 99, E1], [18.218, 97], [19.333, 99, E2], [22.997, 32], [65.267, 32, E2], [68.931, 99]], px);
    fig("uw-face", D, "translate", [[17.146, "0px 0px", E1], [18.218, "1px 1px"], [19.333, "0px 0px", E2], [22.997, "67px 0px"], [65.267, "67px 0px", E2], [68.931, "0px 0px"]]);
    fig("uw-face", D, "backgroundColor", [[17.146, "#dbffe0", E3], [19.333, "#b8ffc2", E2], [22.997, "#000", undefined], [65.267, "#000", E2], [68.931, "#b8ffc2"]]);
    fig("uw-label", D, "opacity", [[19.333, 1, E3], [20.073, 0], [69.831, 0, E3], [71.404, 1]]);
    fig("uw-reload", D, "rotate", [[17.146, 0, E6], [24.801, 360], [28.083, 360, E4], [35.738, 720], [39.019, 720, E4],
      [46.675, 1080], [49.956, 1080, E4], [57.612, 1440, E3], [64.197, 1260, E4], [71.85, 1440]], deg);
    fig("uw-reload", D, "opacity", [[51.155, 1, E3], [54.625, 0], [66.361, 0, E3], [69.831, 1]]);
    fig("uw-icon", D, "fill", [[19.333, "#000", E3], [21.52, "#b8ffc2"], [66.361, "#b8ffc2", E3], [68.548, "#000"]]);
    fig("uw-check", D, "opacity", [[51.155, 0, E3], [54.625, 1], [66.361, 1, E3], [67.101, 0]]);
    fig("uw-check", D, "rotate", [[51.155, -60, E5], [54.625, 0]], deg);
  }
  };

  window.BN = { ASSETS, TILE, FLAGS, flagSvg, appButton };
})();
