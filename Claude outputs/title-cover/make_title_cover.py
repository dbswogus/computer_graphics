"""데굴데굴 옹기탐험 — 귀여운 게임 타이틀 v5 (1600x1000).
파스텔 하늘·몽글몽글 언덕·웃는 해·구름, 둥근 폰트(제주돌담) 로고, 도착점에서 기다리는 옹기 친구들.
옹기 시작점 (300,590) → 오른쪽 언덕 '내 자리' 받침 (1380,598) 이 TitleRoll.PATH."""
import math, random, base64

W, H = 1600, 1000
rnd = random.Random(3)
BROWN, DEEP = "#6b3f25", "#4a2a18"
CORAL, BUTTER, CREAM, PINK = "#ff8a6b", "#ffd66b", "#fff6e6", "#ffb3b8"
defs, out = [], []
FONT_D = base64.b64encode(open('doldam.otf', 'rb').read()).decode()
FONT_G = base64.b64encode(open('gulim.otf', 'rb').read()).decode()


def cr(pts):
    P = [pts[0]] + pts + [pts[-1]]
    d = f"M{pts[0][0]:.1f},{pts[0][1]:.1f}"
    for i in range(len(pts) - 1):
        p0, p1, p2, p3 = P[i], P[i + 1], P[i + 2], P[i + 3]
        c1 = (p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6)
        c2 = (p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6)
        d += f" C{c1[0]:.1f},{c1[1]:.1f} {c2[0]:.1f},{c2[1]:.1f} {p2[0]:.1f},{p2[1]:.1f}"
    return d


def sample(pts, n=24):
    P = [pts[0]] + pts + [pts[-1]]
    s = []
    for i in range(len(pts) - 1):
        p0, p1, p2, p3 = P[i], P[i + 1], P[i + 2], P[i + 3]
        for k in range(n):
            t = k / n
            s.append(tuple(.5 * (2 * p1[j] + (p2[j] - p0[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t * t
                                 + (3 * p1[j] - p0[j] - 3 * p2[j] + p3[j]) * t ** 3) for j in (0, 1)))
    s.append(tuple(pts[-1]))
    return s


def hill(ridge, top, bottom, gid, rim="#ffffff", rim_op=.55, outline=None):
    body = cr(ridge) + f" L{ridge[-1][0]},{H + 60} L{ridge[0][0]},{H + 60} Z"
    y0 = min(p[1] for p in ridge)
    defs.append(f'<linearGradient id="{gid}" x1="0" y1="{y0}" x2="0" y2="{H}" gradientUnits="userSpaceOnUse">'
                f'<stop offset="0" stop-color="{top}"/><stop offset="1" stop-color="{bottom}"/></linearGradient>')
    g = [f'<path d="{body}" fill="url(#{gid})"/>']
    g.append(f'<path d="{cr([[x, y + 9] for x, y in ridge])}" fill="none" stroke="{rim}" stroke-width="7" stroke-linecap="round" opacity="{rim_op}"/>')
    if outline:
        g.append(f'<path d="{cr(ridge)}" fill="none" stroke="{outline}" stroke-width="5" stroke-linecap="round"/>')
    return "\n".join(g)


def cloud(x, y, s, op=1.0):
    parts = [(-60, 10, 34), (-22, -14, 44), (26, -4, 38), (62, 14, 28), (0, 18, 36)]
    g = [f'<g transform="translate({x},{y}) scale({s})" opacity="{op}">']
    g.append(f'<rect x="-92" y="12" width="182" height="40" rx="20" fill="#e9c8c8" opacity=".35" transform="translate(6,10)"/>')
    for cx, cy, r in parts:
        g.append(f'<circle cx="{cx + 6}" cy="{cy + 10}" r="{r}" fill="#f1cfc8" opacity=".35"/>')
    for cx, cy, r in parts:
        g.append(f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="#ffffff"/>')
    g.append('<rect x="-92" y="12" width="182" height="40" rx="20" fill="#ffffff"/>')
    g.append('<ellipse cx="-30" cy="-26" rx="16" ry="7" fill="#fff" opacity=".9"/>')
    g.append('</g>')
    return "\n".join(g)


def sparkle(x, y, r, col="#ffffff", op=1.0):
    return (f'<path d="M{x},{y - r} Q{x + r * .18},{y - r * .18} {x + r},{y} Q{x + r * .18},{y + r * .18} {x},{y + r} '
            f'Q{x - r * .18},{y + r * .18} {x - r},{y} Q{x - r * .18},{y - r * .18} {x},{y - r} Z" fill="{col}" opacity="{op}"/>')


def flower(x, y, s, col):
    g = [f'<g transform="translate({x},{y}) scale({s})">']
    g.append('<path d="M0,0 L0,16" stroke="#5aa86a" stroke-width="3" stroke-linecap="round"/>')
    for k in range(5):
        a = k * 72 * math.pi / 180
        g.append(f'<circle cx="{math.cos(a) * 7:.1f}" cy="{math.sin(a) * 7 - 2:.1f}" r="6" fill="{col}"/>')
    g.append('<circle cx="0" cy="-2" r="4.5" fill="#ffd66b"/></g>')
    return "".join(g)


def tuft(x, y, s=1.0, col="#6fbf7d"):
    return (f'<path transform="translate({x},{y}) scale({s})" d="M-10,0 Q-8,-12 -4,-16 Q-3,-6 0,0 Q2,-14 6,-18 Q5,-6 10,0 Z" fill="{col}"/>')


jid = [0]


def jar_friend(cx, base, s=1.0, mood="smile", wave=False, tone=("#c98652", "#8f5530"), tilt=0):
    """귀여운 옹기 친구: 둥근 몸통 + 눈 + 볼터치 + 입."""
    jid[0] += 1
    gid = f"jf{jid[0]}"
    defs.append(f'<radialGradient id="{gid}" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="{tone[0]}"/><stop offset="1" stop-color="{tone[1]}"/></radialGradient>')
    w, h = 76 * s, 82 * s
    t = base - h
    g = [f'<g transform="rotate({tilt} {cx} {base})">']
    g.append(f'<ellipse cx="{cx}" cy="{base + 2}" rx="{w * .45}" ry="{6 * s}" fill="#3d6b45" opacity=".25"/>')
    body = (f"M{cx - w * .26},{t + 6 * s} C{cx - w * .62},{t + h * .12} {cx - w * .6},{t + h * .78} {cx - w * .3},{base} "
            f"L{cx + w * .3},{base} C{cx + w * .6},{t + h * .78} {cx + w * .62},{t + h * .12} {cx + w * .26},{t + 6 * s} Z")
    if wave:
        g.append(f'<path d="M{cx + w * .48},{t + h * .5} q{14 * s},{-10 * s} {20 * s},{-30 * s}" stroke="{DEEP}" stroke-width="{11 * s}" stroke-linecap="round" fill="none"/>')
        g.append(f'<path d="M{cx + w * .48},{t + h * .5} q{14 * s},{-10 * s} {20 * s},{-30 * s}" stroke="{tone[0]}" stroke-width="{6 * s}" stroke-linecap="round" fill="none"/>')
    g.append(f'<path d="{body}" fill="url(#{gid})" stroke="{DEEP}" stroke-width="{4 * s}" stroke-linejoin="round"/>')
    g.append(f'<rect x="{cx - w * .3}" y="{t}" width="{w * .6}" height="{12 * s}" rx="{6 * s}" fill="{tone[1]}" stroke="{DEEP}" stroke-width="{4 * s}"/>')
    g.append(f'<path d="M{cx - w * .36},{t + h * .3} Q{cx - w * .44},{t + h * .5} {cx - w * .32},{t + h * .7}" stroke="#ffe7c8" stroke-width="{4 * s}" fill="none" stroke-linecap="round" opacity=".6"/>')
    ey = t + h * .48
    for dx in (-.17, .17):
        if mood == "happy":
            g.append(f'<path d="M{cx + w * dx - 6 * s},{ey + 2 * s} q{6 * s},{-9 * s} {12 * s},0" stroke="{DEEP}" stroke-width="{3.6 * s}" fill="none" stroke-linecap="round"/>')
        else:
            g.append(f'<ellipse cx="{cx + w * dx}" cy="{ey}" rx="{5 * s}" ry="{6.5 * s}" fill="{DEEP}"/>')
            g.append(f'<circle cx="{cx + w * dx + 1.6 * s}" cy="{ey - 2.4 * s}" r="{1.9 * s}" fill="#fff"/>')
        g.append(f'<ellipse cx="{cx + w * dx * 1.55}" cy="{ey + 11 * s}" rx="{7 * s}" ry="{4 * s}" fill="{PINK}" opacity=".85"/>')
    g.append(f'<path d="M{cx - 6 * s},{ey + 10 * s} q{6 * s},{7 * s} {12 * s},0" stroke="{DEEP}" stroke-width="{3.2 * s}" fill="{CORAL}" stroke-linecap="round" stroke-linejoin="round"/>')
    g.append('</g>')
    return "\n".join(g)


# ── 1) 하늘 ───────────────────────────────────────────────────────
defs.append('<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffc9b9"/>'
            '<stop offset=".45" stop-color="#ffe2cf"/><stop offset=".8" stop-color="#fff2df"/></linearGradient>')
out.append(f'<rect width="{W}" height="{H}" fill="url(#sky)"/>')
# 하늘 점무늬 (은은한 물방울 무늬)
for y in range(40, 560, 56):
    for x in range((y // 56) % 2 * 28 + 20, W, 56):
        out.append(f'<circle cx="{x}" cy="{y}" r="3.2" fill="#ffffff" opacity=".35"/>')

# 해 (웃는 얼굴)
SX, SY = 1330, 150
out.append(f'<circle cx="{SX}" cy="{SY}" r="120" fill="#fff0b3" opacity=".55"/>')
for k in range(12):
    a = k * 30 * math.pi / 180
    x1, y1 = SX + math.cos(a) * 84, SY + math.sin(a) * 84
    x2, y2 = SX + math.cos(a) * 104, SY + math.sin(a) * 104
    out.append(f'<line x1="{x1:.0f}" y1="{y1:.0f}" x2="{x2:.0f}" y2="{y2:.0f}" stroke="{BUTTER}" stroke-width="10" stroke-linecap="round"/>')
out.append(f'<circle cx="{SX}" cy="{SY}" r="70" fill="{BUTTER}" stroke="#f0a84a" stroke-width="5"/>')
out.append(f'<path d="M{SX - 26},{SY - 4} q8,-10 16,0 M{SX + 10},{SY - 4} q8,-10 16,0" stroke="{DEEP}" stroke-width="5" fill="none" stroke-linecap="round"/>')
out.append(f'<path d="M{SX - 12},{SY + 14} q12,14 24,0" stroke="{DEEP}" stroke-width="5" fill="none" stroke-linecap="round"/>')
out.append(f'<ellipse cx="{SX - 38}" cy="{SY + 14}" rx="10" ry="6" fill="{CORAL}" opacity=".55"/><ellipse cx="{SX + 38}" cy="{SY + 14}" rx="10" ry="6" fill="{CORAL}" opacity=".55"/>')

# 구름
out.append(cloud(230, 170, 1.0))
out.append(cloud(1500, 330, .75, .95))
out.append(cloud(360, 400, .55, .9))
out.append(cloud(1120, 70, .5, .85))
for x, y, r in [(150, 300, 10), (520, 70, 8), (1190, 300, 9), (1560, 90, 7), (90, 90, 6), (690, 520, 6)]:
    out.append(sparkle(x, y, r, "#ffffff", .95))

# ── 2) 언덕 겹 ────────────────────────────────────────────────────
FAR = [[-40, 600], [160, 520], [380, 560], [600, 500], [820, 560], [1040, 520], [1240, 470], [1440, 520], [1640, 480]]
MID = [[-40, 660], [200, 600], [430, 650], [660, 610], [900, 660], [1120, 620], [1340, 560], [1560, 600], [1640, 590]]
out.append(hill(FAR, "#cfd6f5", "#e8e6f7", "hf", "#ffffff", .6))
out.append(hill(MID, "#b9e5c4", "#d9f0d4", "hm", "#ffffff", .65))
for x in [140, 520, 980, 1180]:
    y = min(MID, key=lambda p: abs(p[0] - x))[1]
    out.append(f'<g transform="translate({x},{y - 4})"><ellipse cx="0" cy="0" rx="24" ry="20" fill="#8fd09c"/><ellipse cx="-16" cy="6" rx="16" ry="14" fill="#9fd8aa"/><ellipse cx="18" cy="6" rx="15" ry="12" fill="#86c893"/></g>')

# ── 3) 앞 언덕 (옹기가 굴러갈 길) ─────────────────────────────────
FRONT = [[-40, 640], [120, 602], [250, 589], [330, 590], [420, 618], [520, 694], [610, 748], [700, 766], [800, 752],
         [900, 716], [1000, 676], [1100, 640], [1200, 612], [1300, 600], [1380, 598], [1460, 602], [1560, 626], [1640, 650]]
out.append(hill(FRONT, "#9edaa5", "#cfeec6", "hfront", "#e9ffe4", .9, outline="#5aa86a"))
# 길 (크림색 둥근 점선)
route = sample(FRONT[2:15], 30)
d = "M" + " L".join(f"{x:.1f},{y + 22:.1f}" for x, y in route)
out.append(f'<path d="{d}" fill="none" stroke="#fffaf0" stroke-width="9" stroke-dasharray="0.1 22" stroke-linecap="round"/>')
# 풀 · 꽃
FS = sample(FRONT, 20)
for i in range(6, len(FS) - 6, 23):
    x, y = FS[i]
    if 1300 < x < 1470:
        continue
    out.append(tuft(x + rnd.uniform(-8, 8), y + rnd.uniform(40, 120), rnd.uniform(.9, 1.3)))
for (x, y, s, c) in [(110, 700, 1.1, PINK), (190, 760, .9, "#ffffff"), (470, 800, 1.0, CORAL), (960, 790, 1.1, PINK),
                     (1080, 720, .9, "#ffffff"), (1240, 700, 1.0, BUTTER), (1530, 720, 1.1, PINK), (60, 880, 1.0, "#ffffff"),
                     (1450, 900, 1.0, CORAL), (360, 920, 1.0, PINK), (1180, 940, .9, "#ffffff")]:
    out.append(flower(x, y, s, c))
for x, y in [(240, 840), (580, 880), (1010, 870), (1330, 820), (1560, 860), (130, 960), (760, 980)]:
    out.append(tuft(x, y, 1.2, "#7fc98c"))

# ── 4) 도착점: '내 자리' 방석 받침 + 깃발 + 친구들 ───────────────────
NX, NB = 1380, 598
out.append(f'<ellipse cx="{NX}" cy="{NB + 4}" rx="84" ry="18" fill="#3d6b45" opacity=".22"/>')
out.append(f'<ellipse cx="{NX}" cy="{NB}" rx="78" ry="16" fill="{CORAL}" stroke="{DEEP}" stroke-width="4"/>')
out.append(f'<ellipse cx="{NX}" cy="{NB - 4}" rx="62" ry="9" fill="#ffb09a"/>')
for dx in (-78, 78):
    out.append(f'<circle cx="{NX + dx}" cy="{NB}" r="6" fill="{BUTTER}" stroke="{DEEP}" stroke-width="3"/>')
# 깃발
out.append(f'<line x1="{NX + 96}" y1="{NB + 4}" x2="{NX + 96}" y2="{NB - 150}" stroke="{DEEP}" stroke-width="6" stroke-linecap="round"/>')
out.append(f'<path d="M{NX + 99},{NB - 150} L{NX + 196},{NB - 126} L{NX + 99},{NB - 98} Z" fill="{CORAL}" stroke="{DEEP}" stroke-width="4" stroke-linejoin="round"/>')
out.append(f'<text x="{NX + 136}" y="{NB - 117}" text-anchor="middle" font-family="D" font-size="17" fill="#fff">내 자리</text>')
out.append(f'<circle cx="{NX + 96}" cy="{NB - 156}" r="8" fill="{BUTTER}" stroke="{DEEP}" stroke-width="3"/>')
for x, y, r in [(NX - 60, NB - 150, 14), (NX - 110, NB - 96, 9), (NX + 40, NB - 190, 8)]:
    out.append(sparkle(x, y, r, "#fff7c9"))
# 친구들
out.append(jar_friend(1500, 616, 1.0, "happy", wave=True, tilt=-4))
out.append(jar_friend(1258, 607, .78, "smile", tone=("#d79a63", "#9a5f37"), tilt=5))
# 하트 말풍선
out.append(f'<path d="M1238,498 c0,-14 18,-18 22,-4 c4,-14 22,-10 22,4 c0,14 -22,26 -22,26 c0,0 -22,-12 -22,-26 Z" fill="{CORAL}" stroke="{DEEP}" stroke-width="3.5"/>')

# ── 5) 로고 ───────────────────────────────────────────────────────
def logo(txt, cx, y, size, gap, fill, rot, bounce, stroke=DEEP, sw=14, depth=9, shine=True):
    g = []
    n = len(txt)
    for i, ch in enumerate(txt):
        x = cx + (i - (n - 1) / 2) * gap
        yy = y + bounce[i]
        base = f'font-family="D" font-size="{size}" text-anchor="middle"'
        g.append(f'<g transform="rotate({rot[i]} {x:.0f} {yy:.0f})">')
        g.append(f'<text x="{x:.0f}" y="{yy + depth:.0f}" {base} fill="{stroke}" stroke="{stroke}" stroke-width="{sw}" stroke-linejoin="round">{ch}</text>')
        g.append(f'<text x="{x:.0f}" y="{yy:.0f}" {base} fill="{fill}" stroke="{stroke}" stroke-width="{sw}" stroke-linejoin="round" paint-order="stroke">{ch}</text>')
        if shine:
            g.append(f'<text x="{x:.0f}" y="{yy:.0f}" {base} fill="#ffffff" opacity=".45" clip-path="url(#shine)">{ch}</text>')
        g.append('</g>')
    return "\n".join(g)


# 로고 위쪽 절반에 하이라이트를 주는 클립
defs.append('<clipPath id="shine"><rect x="0" y="0" width="1600" height="232"/><rect x="0" y="0" width="1600" height="118"/></clipPath>')
# 로고 뒤 몽글한 크림 구름판
blob = [(800, 230, 330, 120), (560, 250, 140, 100), (1040, 250, 140, 100), (680, 160, 150, 90), (920, 160, 150, 90)]
for cx, cy, rx, ry in blob:
    out.append(f'<ellipse cx="{cx + 8}" cy="{cy + 14}" rx="{rx}" ry="{ry}" fill="#e9b7a4" opacity=".45"/>')
for cx, cy, rx, ry in blob:
    out.append(f'<ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry}" fill="{CREAM}"/>')
out.append(logo("데굴데굴", 800, 158, 62, 72, CORAL, [-7, 5, -5, 7], [0, -8, 4, -6], stroke="#5a3420", sw=10, depth=5))
out.append(logo("옹기탐험", 800, 300, 136, 142, "#ffc46b", [-4, 3, -3, 4], [4, -5, 3, -3], stroke="#5a3420", sw=15, depth=8))
# 장식: 로고 옆 반짝이 · 작은 하트
for x, y, r in [(470, 160, 18), (1130, 140, 14), (1150, 300, 10), (452, 300, 9)]:
    out.append(sparkle(x, y, r, BUTTER))
    out.append(f'<path d="M{x},{y - r} Q{x + r * .18},{y - r * .18} {x + r},{y} Q{x + r * .18},{y + r * .18} {x},{y + r} Q{x - r * .18},{y + r * .18} {x - r},{y} Q{x - r * .18},{y - r * .18} {x},{y - r} Z" fill="none" stroke="{DEEP}" stroke-width="3"/>')

# 아래쪽 버튼·안내 자리 밝게
defs.append('<radialGradient id="foot" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fffbef" stop-opacity=".85"/><stop offset="1" stop-color="#fffbef" stop-opacity="0"/></radialGradient>')
out.append('<ellipse cx="800" cy="905" rx="330" ry="95" fill="url(#foot)"/>')
# 이야기 문구 자리 밝게
out.append('<ellipse cx="800" cy="460" rx="300" ry="70" fill="url(#foot)" opacity=".8"/>')

svg = f'''<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">
<defs>
  <style>@font-face{{font-family:D;src:url(data:font/otf;base64,{FONT_D})}}@font-face{{font-family:G;src:url(data:font/otf;base64,{FONT_G})}}</style>
  {''.join(defs)}
</defs>
{chr(10).join(out)}
</svg>'''
open('cover.html', 'w').write('<!doctype html><html><head><meta charset="utf-8"><style>html,body{margin:0}</style></head><body>' + svg + '</body></html>')
print('ok')
