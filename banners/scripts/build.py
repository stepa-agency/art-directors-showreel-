#!/usr/bin/env python3
"""Generate the 10 banner pages (HitBox ×5, HitWave ×5) from the Figma layouts.

All geometry below is taken from the Figma frames (1100 × 314):
  HitBox  — file oT8ud9QhK7vQV94Jtw0XrV, section 4313:19923
  HitWave — file PxGgfro1kuLxgKirPoSmtS, section 4156:19255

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


def title(lines, style):
    spans = "".join(
        f'<span class="line"><span style="--i:{i}">{t}</span></span>' for i, t in enumerate(lines)
    )
    return f'<h1 class="title" style="{style}">{spans}</h1>'


def phone(src, cx, cy, w, h, rot, img_style, from_xy=(110, 240), tap=None):
    tap_html = f'<div class="tap" style="left:{tap[0]}px;top:{tap[1]}px"></div>' if tap else ""
    return (
        f'<div class="phone" style="left:{cx}px;top:{cy}px;--from-x:{from_xy[0]}px;--from-y:{from_xy[1]}px">'
        f'<div class="float">'
        f'<div class="rot" style="width:{w}px;height:{h}px;left:{-w / 2:.3f}px;top:{-h / 2:.3f}px;transform:rotate({rot}deg)">'
        f'<img src="{src}" style="{img_style}" alt=""></div>{tap_html}</div></div>'
    )


def cta(left, top):
    return f'<div class="pop" style="left:{left}px;top:{top}px;--delay:0.15s"><div class="cta">Обновить</div></div>'


COVER = "inset:0;width:100%;height:100%;object-fit:cover"

# ───────────────────────── HitBox ─────────────────────────

HB_BG = (
    '<div class="bg"><div class="b1"></div>'
    '<div class="b2" style="background-image:linear-gradient(0.142deg, rgb(0,45,89) 31.416%, '
    'rgb(0,51,102) 46.329%, rgb(30,142,255) 132%, rgb(0,120,239) 146%)"></div>'
    '<div class="b3"></div></div>'
)


def hb_lines(opacity=0.08, alt=False):
    a, b = ("bg-lines-a-alt.svg", "bg-lines-b-alt.svg") if alt else ("bg-lines-a.svg", "bg-lines-b.svg")
    return (
        f'<div class="lines" style="opacity:{opacity}">'
        f'<img class="la" src="../assets/hitbox/{a}" alt=""><img class="lb" src="../assets/hitbox/{b}" alt=""></div>'
    )


HB_T74 = "font-size:74px;letter-spacing:-1.85px;"

hitbox = {
    "01-update-app": page(
        "HitBox — Обновите HitBox",
        "hitbox",
        "\n".join([
            HB_BG,
            hb_lines(),
            title(["Обновите", "HitBox"], "left:56.61px;top:37px;font-size:110px;letter-spacing:-2.75px"),
            phone("../assets/hitbox/phone-appstore.png", 701.84, 488.39, 659.076, 1291.76, 20.75,
                  "height:100%;left:-80.66%;top:0;width:261.33%", tap=(80, -226)),
        ]),
    ),
    "02-update-servers": page(
        "HitBox — Обновление серверов",
        "hitbox",
        "\n".join([
            HB_BG,
            hb_lines(),
            title(["Обновление", "серверов"], "left:48px;top:73px;" + HB_T74),
            '<div class="pop" style="left:596px;top:86px;width:433.125px;height:140px">'
            '<div class="press" style="position:absolute;inset:0;background:#ebebf2;border-radius:8.75px">'
            '<span class="abs" style="left:39.38px;top:67.63px;transform:translateY(-50%);font-family:var(--sf);'
            'font-weight:510;font-size:52.5px;letter-spacing:-0.525px;line-height:1.4;color:#000;white-space:nowrap">Обновить</span>'
            '<img class="abs spin" src="../assets/hitbox/reload.svg" style="left:293.13px;top:0;width:140px;height:140px" alt="">'
            '</div></div>',
        ]),
    ),
    "03-servers-worldwide": page(
        "HitBox — Доступ к серверам по всему миру",
        "hitbox",
        "\n".join([
            HB_BG,
            hb_lines(0.05, alt=True),
            '<div class="flag" id="flag" style="left:606.92px;top:112.24px"></div>',
            '<div class="countries" data-countries="#flag" style="left:722.37px"></div>',
            title(["Доступ к", "серверам по", "всему миру"], "left:48px;top:37px;" + HB_T74),
        ]),
    ),
    "04-iphone-ipad-servers": page(
        "HitBox — Доступно для iPhone / iPad",
        "hitbox",
        "\n".join([
            HB_BG,
            phone("../assets/hitbox/phones.png", 869.76, -17.23, 2122.643, 1591.982, 21.11, COVER,
                  from_xy=(90, 280)),
            hb_lines(),
            title(["Доступно для", "iPhone / iPad"], "left:48px;top:35px;" + HB_T74),
            cta(48, 203),
        ]),
    ),
    "05-iphone-ipad-home": page(
        "HitBox — Доступно для iPhone / iPad (главный экран)",
        "hitbox",
        "\n".join([
            HB_BG,
            phone("../assets/hitbox/phones.png", 703.14, 396.43, 1682.465, 1261.849, 20.31, COVER,
                  from_xy=(90, 280)),
            hb_lines(),
            title(["Доступно для", "iPhone / iPad"], "left:48px;top:35px;" + HB_T74),
            cta(48, 203),
        ]),
    ),
}

# ───────────────────────── HitWave ─────────────────────────

HW_BG = '<div class="tiles" data-hitwave-tiles></div>\n<div class="shade"></div>'

hitwave = {
    "01-update-app": page(
        "HitWave — Обновите HitWave",
        "hitwave",
        "\n".join([
            HW_BG,
            title(["Обновите", "HitWave"],
                  "left:50px;bottom:73px;font-size:91.32px;letter-spacing:-2.283px;line-height:1.01"),
            phone("../assets/hitwave/phone-appstore.png", 701.84, 488.39, 659.076, 1291.76, 20.75,
                  "height:100.08%;left:-81%;top:-0.04%;width:262.01%", tap=(82, -226)),
        ]),
    ),
    "02-update-servers": page(
        "HitWave — Обновление серверов",
        "hitwave",
        "\n".join([
            HW_BG,
            '<div class="pop" style="left:710px;top:103px;width:340px;height:110px">'
            '<div class="press" style="position:absolute;inset:0;background:#fff;border-radius:60px">'
            '<div class="abs" style="inset:0;background:#38ff522e;border-radius:137.5px"></div>'
            '<span class="abs" style="left:30.94px;top:53.06px;transform:translateY(-50%);font-family:var(--sf);'
            'font-weight:510;font-size:41.25px;letter-spacing:-0.4125px;line-height:1.4;color:#000;white-space:nowrap">Обновить</span>'
            '<img class="abs spin" src="../assets/hitwave/reload.svg" style="left:230.31px;top:0;width:110px;height:110px" alt="">'
            '</div></div>',
            title(["Обновление", "серверов"],
                  "left:50px;bottom:88px;font-size:81.32px;letter-spacing:-2.033px;line-height:0.92"),
        ]),
    ),
    "03-servers-worldwide": page(
        "HitWave — Доступ к серверам по всему миру",
        "hitwave",
        "\n".join([
            HW_BG,
            title(["Доступ к", "серверам по", "всему миру"],
                  "left:50px;bottom:52px;font-size:81.32px;letter-spacing:-2.033px;line-height:0.92"),
            '<div class="flag" id="flag" style="left:713px;top:112.24px"></div>',
            '<div class="countries" data-countries="#flag" style="left:828.45px"></div>',
        ]),
    ),
    "04-iphone-ipad-servers": page(
        "HitWave — Доступно для iPhone / iPad",
        "hitwave",
        "\n".join([
            HW_BG,
            phone("../assets/hitwave/phones.png", 899.76, -17.23, 2122.643, 1591.982, 21.11, COVER,
                  from_xy=(90, 280)),
            title(["Доступно для", "iPhone / iPad"],
                  "left:50px;bottom:140px;font-size:61.32px;letter-spacing:-1.533px;line-height:1.15"),
            cta(48, 197),
        ]),
    ),
    "05-iphone-ipad-home": page(
        "HitWave — Доступно для iPhone / iPad (главный экран)",
        "hitwave",
        "\n".join([
            HW_BG,
            phone("../assets/hitwave/phones.png", 710.66, 437.51, 1867.373, 1400.529, 21.11, COVER,
                  from_xy=(90, 280)),
            title(["Доступно для", "iPhone / iPad"],
                  "left:50px;bottom:140px;font-size:61.32px;letter-spacing:-1.533px;line-height:1.15"),
            cta(48, 197),
        ]),
    ),
}

for folder, pages in (("hitbox", hitbox), ("hitwave", hitwave)):
    out = ROOT / folder
    out.mkdir(exist_ok=True)
    for name, html in pages.items():
        (out / f"{name}.html").write_text(html, encoding="utf-8")
        print(out / f"{name}.html")
