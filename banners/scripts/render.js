#!/usr/bin/env node
/*
 * Export each brand's storyboard banner to MP4 (2200 × 628, 30 fps)
 * and GIF (1100 × 314, 25 fps). Frames are rendered deterministically
 * through window.__seek(t).
 *
 *   node banners/scripts/render.js                  # all four banners
 *   node banners/scripts/render.js hitbox,hitwave   # only these
 *
 * Needs Playwright (Chromium) and ffmpeg.
 */
const { chromium } = require("playwright");
const { execFileSync } = require("child_process");
const fs = require("fs");
const os = require("os");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const FPS = 30;
const filter = process.argv[2] || "";

// no argument: all pages; otherwise a comma-separated list of exact names, e.g. "hitbox,hitwave"
const ALL = ["hitbox", "hitwave", "hitbox-bold", "hitwave-bold"];
const pages = filter ? ALL.filter((p) => filter.split(",").includes(p)) : ALL;

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1100, height: 314 }, deviceScaleFactor: 2 });
  for (const name of pages) {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "banner-"));
    await page.goto("file://" + path.join(ROOT, name, "index.html") + "?capture");
    await page.evaluate(() => document.fonts.ready);
    await page.waitForLoadState("networkidle");
    const loop = await page.evaluate(() => window.__loop);
    const frames = Math.round(loop * FPS);
    for (let i = 0; i < frames; i++) {
      await page.evaluate((t) => window.__seek(t), i / FPS);
      await page.screenshot({ path: path.join(tmp, `f${String(i).padStart(4, "0")}.png`) });
    }
    const outDir = path.join(ROOT, "export");
    fs.mkdirSync(outDir, { recursive: true });
    const base = path.join(outDir, name);
    const input = ["-y", "-loglevel", "error", "-framerate", String(FPS), "-i", path.join(tmp, "f%04d.png")];
    execFileSync("ffmpeg", [...input, "-c:v", "libx264", "-preset", "slow", "-crf", "16",
      "-pix_fmt", "yuv420p", "-movflags", "+faststart", `${base}.mp4`]);
    execFileSync("ffmpeg", [...input, "-vf",
      "fps=25,scale=1100:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=256:stats_mode=full[p];[b][p]paletteuse=dither=sierra2_4a",
      "-loop", "0", `${base}.gif`]);
    fs.rmSync(tmp, { recursive: true, force: true });
    console.log(`✓ ${name}  (${frames} frames)`);
  }
  await browser.close();
})();
