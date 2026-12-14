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


def page(title, banner_cls, body, bold=False):
    return f"""<!DOCTYPE html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<link rel="stylesheet" href="../shared/banner.css">
{'<link rel="stylesheet" href="../shared/bold.css">' if bold else ""}
</head>
<body>
<div class="stage"><div class="frame">
<div class="banner {banner_cls}">
{body}
</div>
</div></div>
<script src="../shared/core.js"></script>
<script src="../shared/{'bold' if bold else 'banner'}.js"></script>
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


LBL = ("position:absolute;transform:translateY(-50%);font-family:var(--sf);font-weight:510;"
       "font-size:12px;letter-spacing:-0.12px;line-height:1.4;white-space:nowrap;")


def update_hitbox(left, top, k):
    """«Обновить» control exactly as in the app (HitBox file, node 4331:9752).

    Built at the app's native size (99 × 32) and zoomed by k; the keyframes in
    banner.js are the ones from the Figma motion timeline.
    """
    return (
        f'<div class="pop" data-role="upd" style="left:{left}px;top:{top}px;width:{99 * k:.3f}px;height:{32 * k:.3f}px">'
        f'<div class="abs" style="left:0;top:0;width:99px;height:32px;zoom:{k}">'
        '<div class="abs" data-role="ub-frame" style="left:0;top:0;width:99px;height:32px;'
        'background:#ebebf2;border-radius:2px;overflow:hidden">'
        f'<span data-role="ub-l0" style="{LBL}left:9px;top:15.5px;color:#000">Обновить</span>'
        f'<span data-role="ub-l1" style="{LBL}left:9px;top:15.5px;color:#e0eefc;opacity:0;translate:0 4px">Обновление...</span>'
        f'<span data-role="ub-l2" style="{LBL}left:9px;top:15.5px;color:#000;opacity:0;translate:0 4px">Обновлено</span>'
        '<img class="abs" data-role="ub-reload" src="../assets/hitbox/btn-reload.svg" '
        'style="left:67px;top:0;width:32px;height:32px" alt="">'
        '<div class="abs" data-role="ub-squares" style="left:94px;top:0;width:32px;height:32px;opacity:0">'
        '<div class="abs" data-role="ub-sq-l" style="left:11.5px;top:8px;width:9px;height:9px;background:#e0eefc"></div>'
        '<div class="abs" data-role="ub-sq-s" style="left:13.5px;top:19px;width:5px;height:5px;background:#e0eefc"></div>'
        '</div>'
        '<img class="abs" data-role="ub-success" src="../assets/hitbox/btn-success.svg" '
        'style="left:76px;top:0;width:32px;height:32px;opacity:0;translate:18px 0;rotate:-45deg;scale:0.25" alt="">'
        '</div></div></div>'
    )


def update_hitwave(left, top, k):
    """«Обновить» control exactly as in the app (HitWave file, node 4156:24536)."""
    return (
        f'<div class="pop" data-role="upd" style="left:{left - 4 * k:.3f}px;top:{top}px;width:{103 * k:.3f}px;height:{32 * k:.3f}px">'
        f'<div class="abs" style="left:0;top:0;width:103px;height:32px;zoom:{k}">'
        '<div class="abs" data-role="uw-face" style="left:4px;top:0;width:99px;height:32px;'
        'background:#dbffe0;border-radius:40px"></div>'
        f'<span data-role="uw-label" style="{LBL}left:13px;top:16px;color:#000">Обновить</span>'
        '<div class="abs" style="left:71px;top:0;width:32px;height:32px">'
        '<div class="abs" data-role="uw-reload" style="inset:0">'
        '<svg class="abs" data-role="uw-icon" viewBox="0 0 19.5898 18.067" style="left:6.2px;top:6.97px;width:19.59px;height:18.067px;fill:#000">'
        '<path d="M5.33594 6.51367L3.22754 5.11133C2.52571 6.26278 2.12117 7.61476 2.12109 9.0625C2.12112 13.2619 5.52522 16.666 9.72461 16.666C10.6701 16.666 11.574 16.4939 12.4072 16.1797L12.6543 16.835L12.9014 17.4893C11.9127 17.8621 10.8414 18.0664 9.72461 18.0664C4.75202 18.0664 0.720733 14.0351 0.720703 9.0625C0.720785 7.32931 1.21233 5.70998 2.06152 4.33594L0 2.96484L4.40723 2.10254L5.33594 6.51367ZM9.58398 0.00195312C14.5556 -0.0900763 18.6607 3.86532 18.7529 8.83691C18.7851 10.5693 18.3231 12.1966 17.5 13.5859L19.5898 14.9209L15.1992 15.8643L14.1895 11.4717L16.3193 12.832C16.9992 11.6681 17.3793 10.3102 17.3525 8.86328C17.2747 4.66462 13.808 1.32352 9.60938 1.40137C8.66417 1.41893 7.76369 1.60795 6.93652 1.9375L6.67773 1.28711L6.41797 0.637695C7.39958 0.2466 8.46737 0.0226581 9.58398 0.00195312Z"/></svg></div>'
        '<img class="abs" data-role="uw-check" src="../assets/hitwave/btn-check.svg" '
        'style="inset:0;width:32px;height:32px;opacity:0;rotate:-60deg" alt="">'
        '</div></div></div>'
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
              extra='data-from="90,280" data-frame5="-88,430,0.79262,-0.8"'),
        HB_LINES,
        # frame 1
        title("title1", ["Обновите", "HitBox"], "left:56.61px;top:44px;font-size:96px;letter-spacing:-1.9px"),
        phone("phone1", "../assets/hitbox/phone-appstore.png", 701.84, 488.39, 659.076, 1291.76, 20.75,
              "height:100%;left:-80.66%;top:0;width:261.33%", extra='data-from="110,240"', tap=(80, -226)),
        # frame 2
        title("title2", ["Обновление", "серверов"], "left:48px;top:73px;" + HB_T74),
        update_hitbox(646, 90.4, 4.1),
        # frame 3
        countries(606.92, 722.37),
        title("title3", ["Доступ к", "серверам по", "всему миру"], "left:48px;top:37px;" + HB_T74),
        # frames 4 + 5
        title("title45", ["Доступно для", "iPhone / iPad"], "left:48px;top:40px;font-size:66px;letter-spacing:-1.3px;"),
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
              "left:50px;bottom:73px;font-size:76px;letter-spacing:-2.2px;line-height:1.05"),
        phone("phone1", "../assets/hitwave/phone-appstore.png", 701.84, 488.39, 659.076, 1291.76, 20.75,
              "height:100.08%;left:-81%;top:-0.04%;width:262.01%", extra='data-from="110,240"', tap=(82, -226)),
        # frame 2
        update_hitwave(710, 103, 3.4375),
        title("title2", ["Обновление", "серверов"], "left:50px;bottom:88px;" + HW_T81),
        # frame 3
        title("title3", ["Доступ к", "серверам по", "всему миру"], "left:50px;bottom:56px;font-size:64px;letter-spacing:-1.9px;line-height:1.02;"),
        countries(713, 828.45),
        # frames 4 + 5
        title("title45", ["Доступно для", "iPhone / iPad"],
              "left:50px;bottom:140px;font-size:52px;letter-spacing:-1.5px;line-height:1.2"),
        cta(48, 197),
    ]),
)

# ───────────────────────── Bold variants ─────────────────────────
# Same brand assets, a freer edit: kinetic type, hex / tile transitions, the
# real app button as the hero of the middle act. Timeline: shared/bold.js.


def kin(role, text, style, cls=""):
    chars = "".join(
        f'<span class="w"><span class="mask"><span class="ch">{"&nbsp;" if ch == " " else ch}</span></span></span>'
        for ch in text
    )
    return f'<div class="kin {cls}" data-role="{role}" style="{style}">{chars}</div>'


def marquee(role, word, style, cls="outline", n=8):
    return f'<div class="marquee {cls}" data-role="{role}" style="{style}">' + f"<span>{word}</span>" * n + "</div>"


def still_phone(role, src, cx, cy, w, h, rot, extra=""):
    return (
        f'<div class="phone" data-role="{role}" style="left:{cx}px;top:{cy}px" {extra}><div class="float">'
        f'<div class="rot" style="width:{w:.3f}px;height:{h:.3f}px;left:{-w / 2:.3f}px;top:{-h / 2:.3f}px;transform:rotate({rot}deg)">'
        f'<img src="{src}" style="{COVER}" alt=""></div></div></div>'
    )


HEX_SVG = (
    '<svg class="abs" data-role="{role}" viewBox="-110 -110 220 220" style="left:{x}px;top:{y}px;width:{s}px;height:{s}px;'
    'margin:-{h}px 0 0 -{h}px;overflow:visible{extra}"><polygon points="0,-100 86.6,-50 86.6,50 0,100 -86.6,50 -86.6,-50" '
    'fill="none" stroke="{stroke}" stroke-width="{sw}" vector-effect="non-scaling-stroke"/></svg>'
)


def hexo(role, x, y, s, stroke, sw=1.5, extra=""):
    return HEX_SVG.format(role=role, x=x, y=y, s=s, h=s / 2, stroke=stroke, sw=sw, extra=extra)


W = 2122.643
H = 1591.982

hitbox_bold = page(
    "HitBox — смелая версия",
    "hitbox hbb",
    "\n".join([
        '<div class="abs" data-role="cam" style="inset:0">',
        # A — kinetic type on black
        '<div class="layer" data-role="A" style="background:#05060f">',
        marquee("a-m1", "ОБНОВИТЕ", "top:-22px;font-size:120px"),
        marquee("a-m3", "ОБНОВИТЕ", "top:214px;font-size:120px"),
        hexo("a-hex", 550, 157, 420, "#2f6bff", 2),
        kin("a-w1", "Обновите", "left:50%;top:50%;font-size:150px;color:#fff;translate:-50% -54%"),
        kin("a-w2", "HitBox", "left:50%;top:50%;font-size:176px;color:#2f8bff;translate:-50% -54%"),
        "</div>",
        # B — the app button, big
        '<div class="layer" data-role="B">',
        HB_BG,
        HB_LINES.replace('data-role="lines" data-opacity="0.08" data-scene3="0.05" ', 'data-role="b-lines" '),
        hexo("b-hex", 550, 157, 720, "rgba(224,238,252,0.18)", 1.5),
        '<div class="abs" data-role="b-rings" style="inset:0"></div>',
        '<div class="cap" data-role="b-cap" style="left:50%;top:34px;translate:-50% 0">Обновление серверов</div>',
        update_hitbox(343, 89, 4.2),
        '<div class="layer" data-role="b-flash" style="background:#e0eefc;opacity:0"></div>',
        "</div>",
        # C — servers, phone swings in, flag column
        '<div class="layer" data-role="C" style="background:#0a1033">',
        HB_LINES.replace('data-role="lines" data-opacity="0.08" data-scene3="0.05" style="opacity:0.08"',
                         'data-role="c-lines" style="opacity:0.05"'),
        '<div class="abs" data-role="c-chips" style="left:446px;top:0;width:64px;height:314px"></div>',
        still_phone("c-phone", "../assets/hitbox/phones.png", 889.76, -7.23, W, H, 21.11),
        title("c-title", ["Серверы", "по всему", "миру"], "left:48px;top:30px;font-size:74px;letter-spacing:-1.85px;line-height:1"),
        "</div>",
        # D — end card, opened by a hex from the button
        '<div class="layer" data-role="D">',
        HB_BG,
        HB_LINES.replace('data-role="lines" data-opacity="0.08" data-scene3="0.05" ', 'data-role="d-lines" '),
        still_phone("d-phone", "../assets/hitbox/phones.png", 869.76 - 88, -17.23 + 430,
                    W * 0.79262, H * 0.79262, 20.31),
        title("d-title", ["Доступно для", "iPhone / iPad"], "left:48px;top:35px;" + HB_T74),
        cta(48, 203),
        "</div>",
        '<div class="layer" data-role="fade" style="background:#05060f;opacity:0"></div>',
        "</div>",
    ]),
    bold=True,
)

hitwave_bold = page(
    "HitWave — смелая версия",
    "hitwave hwb",
    "\n".join([
        # A — a wall of flipping flag tiles, the name rides a wave
        '<div class="layer" data-role="A">',
        '<div class="grid" data-role="a-grid"></div>',
        kin("a-w1", "ОБНОВИТЕ", "left:50%;top:34px;font-size:34px;color:#fff;translate:-50% 0;letter-spacing:0.28em;"
            "text-shadow:0 2px 18px rgba(0,0,0,0.35)"),
        kin("a-w2", "HitWave", "left:50%;top:92px;font-size:150px;color:#fff;translate:-50% 0;"
            "text-shadow:0 6px 40px rgba(0,0,0,0.35)"),
        "</div>",
        # B — black stage, the app button
        '<div class="layer" data-role="B" style="background:#0c0c0c;opacity:0">',
        '<div class="abs" data-role="b-rings" style="inset:0"></div>',
        title("b-title", ["Обновление", "серверов"], "left:50px;bottom:92px;" + "font-size:58px;letter-spacing:-1.6px;line-height:1"),
        update_hitwave(650, 97, 3.75),
        '<div class="abs" data-role="b-flood" style="left:961.25px;top:157px;width:2600px;height:2600px;margin:-1300px 0 0 -1300px;'
        'border-radius:50%;background:#38ff52;transform:scale(0)"></div>',
        "</div>",
        # C — acid green, phone drops in, flag conveyor
        '<div class="layer" data-role="C" style="background:#38ff52;opacity:0">',
        '<div class="abs" data-role="c-row" style="left:-200px;top:10px;width:2400px;height:86px;rotate:2deg"></div>',
        still_phone("c-phone", "../assets/hitwave/phones.png", 899.76, -17.23, W, H, 21.11),
        title("c-title", ["Серверы", "по всему", "миру"], "left:50px;bottom:34px;font-size:54px;letter-spacing:-1.5px;line-height:1.02", ) .replace('class="title"', 'class="title dark"'),
        "</div>",
        # D — grey end card, tiles rain in
        '<div class="layer" data-role="D" style="background:#afafaf;transform:translateY(-100%)">',
        '<div class="abs" data-role="d-tiles" style="inset:0"></div>',
        '<div class="shade"></div>',
        still_phone("d-phone", "../assets/hitwave/phones.png", 899.76 - 189.1, -17.23 + 454.74,
                    W * 0.87974, H * 0.87974, 21.11),
        title("d-title", ["Доступно для", "iPhone / iPad"],
              "left:50px;bottom:140px;font-size:61.32px;letter-spacing:-1.533px;line-height:1.15"),
        cta(48, 197),
        "</div>",
    ]),
    bold=True,
)

for folder, html in (("hitbox", hitbox), ("hitwave", hitwave), ("hitbox-bold", hitbox_bold), ("hitwave-bold", hitwave_bold)):
    out = ROOT / folder
    out.mkdir(exist_ok=True)
    (out / "index.html").write_text(html, encoding="utf-8")
    print(out / "index.html")
