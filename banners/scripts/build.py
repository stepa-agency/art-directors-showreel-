#!/usr/bin/env python3
"""Generate the two storyboard banners (HitBox, HitWave) from the Figma layouts.

Each brand's Figma section "v1" is a storyboard of five frames (1100 × 314) for ONE
banner. This script lays all five scenes into a single page; shared/banner.js
plays them in sequence on one 15-second loop.

  HitBox  — file oT8ud9QhK7vQV94Jtw0XrV, section 4313:19923
  HitWave — file PxGgfro1kuLxgKirPoSmtS, section 4156:19255

All coordinates below are taken from those frames.

Run:  python3 banners/scripts/build.py
"""
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def page(title, banner_cls, body):
    return f"""<!DOCTYPE html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<link rel="stylesheet" href="../shared/banner.css">
</head>
<body>
<div class="stage"><div class="frame">
<div class="banner {banner_cls}">
{body}
</div>
</div></div>
<script src="../shared/banner.js"></script>
</body>
</html>
"""


def title(role, lines, style):
    spans = "".join(f'<span class="line"><span>{t}</span></span>' for t in lines)
    return f'<h1 class="title" data-role="{role}" style="{style}">{spans}</h1>'


def phone(role, src, cx, cy, w, h, rot, img_style, extra="", tap=None):
    tap_html = (
        f'<div class="tap" data-role="tap" style="left:{tap[0]}px;top:{tap[1]}px"></div>' if tap else ""
    )
    return (
        f'<div class="phone" data-role="{role}" style="left:{cx}px;top:{cy}px" {extra}>'
        f'<div class="float">'
        f'<div class="rot" style="width:{w}px;height:{h}px;left:{-w / 2:.3f}px;top:{-h / 2:.3f}px;transform:rotate({rot}deg)">'
        f'<img src="{src}" style="{img_style}" alt=""></div>{tap_html}</div></div>'
    )


def cta(left, top):
    return (
        f'<div class="pop" data-role="cta" style="left:{left}px;top:{top}px">'
        f'<div class="abs" data-role="cta-ring" style="inset:0;border-radius:85.838px;'
        f'box-shadow:0 0 0 3px #008bff;opacity:0"></div>'
        f'<div class="cta" data-role="cta-face">Обновить</div></div>'
    )


def update_control(left, top, w, h, face_style, overlay, text_style, icon, icon_size, icon_left):
    return (
        f'<div class="pop" data-role="upd" style="left:{left}px;top:{top}px;width:{w}px;height:{h}px">'
        f'<div data-role="upd-press" style="position:absolute;inset:0;{face_style}">{overlay}'
        f'<span class="abs" style="transform:translateY(-50%);font-family:var(--sf);font-weight:510;'
        f'line-height:1.4;color:#000;white-space:nowrap;{text_style}">Обновить</span>'
        f'<img class="abs" data-role="upd-spin" src="{icon}" style="left:{icon_left}px;top:0;'
        f'width:{icon_size}px;height:{icon_size}px" alt=""></div></div>'
    )


def countries(flag_left, list_left):
    return (
        f'<div class="flag" id="flag" data-role="flag" style="left:{flag_left}px;top:112.24px"></div>'
        f'<div class="countries" data-role="countries" data-countries="#flag" style="left:{list_left}px"></div>'
    )


COVER = "inset:0;width:100%;height:100%;object-fit:cover"

# ───────────────────────── HitBox ─────────────────────────

HB_BG = (
    '<div class="bg"><div class="b1"></div>'
    '<div class="b2" style="background-image:linear-gradient(0.142deg, rgb(0,45,89) 31.416%, '
    'rgb(0,51,102) 46.329%, rgb(30,142,255) 132%, rgb(0,120,239) 146%)"></div>'
    '<div class="b3"></div></div>'
)
HB_LINES = (
    '<div class="lines" data-role="lines" data-opacity="0.08" data-scene3="0.05" style="opacity:0.08">'
    '<div class="drift">'
    '<img class="la" src="../assets/hitbox/bg-lines-a.svg" alt="">'
    '<img class="lb" src="../assets/hitbox/bg-lines-b.svg" alt=""></div></div>'
)
HB_T74 = "font-size:74px;letter-spacing:-1.85px;"

hitbox = page(
    "HitBox — баннер ЛК",
    "hitbox",
    "\n".join([
        HB_BG,
        # frames 4 → 5: phone sits under the line pattern
        phone("phone45", "../assets/hitbox/phones.png", 869.76, -17.23, 2122.643, 1591.982, 21.11, COVER,
              extra='data-from="90,280" data-frame5="-166.62,413.66,0.79262,-0.8"'),
        HB_LINES,
        # frame 1
        title("title1", ["Обновите", "HitBox"], "left:56.61px;top:37px;font-size:110px;letter-spacing:-2.75px"),
        phone("phone1", "../assets/hitbox/phone-appstore.png", 701.84, 488.39, 659.076, 1291.76, 20.75,
              "height:100%;left:-80.66%;top:0;width:261.33%", extra='data-from="110,240"', tap=(80, -226)),
        # frame 2
        title("title2", ["Обновление", "серверов"], "left:48px;top:73px;" + HB_T74),
        update_control(596, 86, 433.125, 140, "background:#ebebf2;border-radius:8.75px", "",
                       "left:39.38px;top:67.63px;font-size:52.5px;letter-spacing:-0.525px",
                       "../assets/hitbox/reload.svg", 140, 293.13),
        # frame 3
        countries(606.92, 722.37),
        title("title3", ["Доступ к", "серверам по", "всему миру"], "left:48px;top:37px;" + HB_T74),
        # frames 4 + 5
        title("title45", ["Доступно для", "iPhone / iPad"], "left:48px;top:35px;" + HB_T74),
        cta(48, 203),
    ]),
)

# ───────────────────────── HitWave ─────────────────────────

HW_T81 = "font-size:81.32px;letter-spacing:-2.033px;line-height:0.92;"

hitwave = page(
    "HitWave — баннер ЛК",
    "hitwave",
    "\n".join([
        '<div class="tiles" data-hitwave-tiles></div>',
        '<div class="shade"></div>',
        # frames 4 → 5
        phone("phone45", "../assets/hitwave/phones.png", 899.76, -17.23, 2122.643, 1591.982, 21.11, COVER,
              extra='data-from="90,280" data-frame5="-189.1,454.74,0.87974,0"'),
        # frame 1
        title("title1", ["Обновите", "HitWave"],
              "left:50px;bottom:73px;font-size:91.32px;letter-spacing:-2.283px;line-height:1.01"),
        phone("phone1", "../assets/hitwave/phone-appstore.png", 701.84, 488.39, 659.076, 1291.76, 20.75,
              "height:100.08%;left:-81%;top:-0.04%;width:262.01%", extra='data-from="110,240"', tap=(82, -226)),
        # frame 2
        update_control(710, 103, 340, 110, "background:#fff;border-radius:60px",
                       '<div class="abs" style="inset:0;background:#38ff522e;border-radius:137.5px"></div>',
                       "left:30.94px;top:53.06px;font-size:41.25px;letter-spacing:-0.4125px",
                       "../assets/hitwave/reload.svg", 110, 230.31),
        title("title2", ["Обновление", "серверов"], "left:50px;bottom:88px;" + HW_T81),
        # frame 3
        title("title3", ["Доступ к", "серверам по", "всему миру"], "left:50px;bottom:52px;" + HW_T81),
        countries(713, 828.45),
        # frames 4 + 5
        title("title45", ["Доступно для", "iPhone / iPad"],
              "left:50px;bottom:140px;font-size:61.32px;letter-spacing:-1.533px;line-height:1.15"),
        cta(48, 197),
    ]),
)

for folder, html in (("hitbox", hitbox), ("hitwave", hitwave)):
    out = ROOT / folder
    out.mkdir(exist_ok=True)
    (out / "index.html").write_text(html, encoding="utf-8")
    print(out / "index.html")
