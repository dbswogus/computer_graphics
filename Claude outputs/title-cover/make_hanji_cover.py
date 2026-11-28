"""데굴데굴 옹기탐험 — 한국 전통풍 표지 v13 (1600x1000, 픽셀 아님).
한지 바탕 · 색동 띠 · 회문 모서리 이중 테두리 · 큰 달 · 수묵 담채 겹산 + 금빛 물결선 · 금선 구름문 · 매화 가지 · 억새.
- 왼쪽: 제목(글자 8개 따로 PNG, 게임에서 흔들림) · 낙관 · 먹색 현판 버튼 자리(136,496 400×64) · 이야기 글 자리
- 앞 언덕 능선 = 3D 옹기가 굴러가는 길. 옹기는 (700,770)에 서 있고, 출발하면 오른쪽 화면 밖으로 굴러 나간다.
실행: python3 make_hanji_cover.py  (Chrome + playwright 필요)"""
import json, base64, io
from PIL import Image
from playwright.sync_api import sync_playwright

W, H = 1600, 1000
INK, RED, GOLD = "#2b231e", "#9c3b2a", "#c4a05a"
SAEK = ["#24395e", "#8aa64a", "#4b5e47", "#8fb9a3", "#b5543c", "#e3c46a"]   # 색동


def cr(pts):
    P = [pts[0]] + pts + [pts[-1]]
    d = f"M{pts[0][0]:.1f},{pts[0][1]:.1f}"
    for i in range(len(pts) - 1):
        p0, p1, p2, p3 = P[i], P[i + 1], P[i + 2], P[i + 3]
        c1 = (p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6)
        c2 = (p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6)
        d += f" C{c1[0]:.1f},{c1[1]:.1f} {c2[0]:.1f},{c2[1]:.1f} {p2[0]:.1f},{p2[1]:.1f}"
    return d


def body(pts):
    return cr(pts) + f" L{pts[-1][0]},{H + 50} L{pts[0][0]},{H + 50} Z"


def sh(pts, dy):
    return [[x, y + dy] for x, y in pts]


# 앞 언덕 능선 = 옹기 길 (게임 TitleRoll.PATH 와 같은 점: x≥700)
FRONT = [[-80, 772], [200, 770], [450, 770], [700, 770], [900, 778], [1100, 796], [1300, 798], [1500, 788], [1760, 796]]
MID2 = [[-80, 700], [160, 640], [360, 690], [560, 650], [780, 700], [980, 660], [1180, 610], [1380, 660], [1600, 620], [1700, 640]]
MID1 = [[-80, 600], [140, 560], [300, 600], [520, 520], [720, 600], [900, 560], [1100, 610], [1260, 540], [1440, 590], [1700, 540]]
FAR = [[-80, 560], [200, 470], [420, 540], [640, 430], [860, 520], [1060, 470], [1300, 520], [1500, 440], [1700, 500]]

defs, out = [], []

# ── 바탕 한지 ─────────────────────────────────────────────────────
defs.append('''
<filter id="paper" x="0" y="0" width="100%" height="100%">
  <feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="3" seed="4" result="n"/>
  <feColorMatrix in="n" type="matrix" values="0 0 0 0 .45  0 0 0 0 .38  0 0 0 0 .3  0 0 0 -1.3 .9"/>
</filter>
<filter id="fiber" x="0" y="0" width="100%" height="100%">
  <feTurbulence type="fractalNoise" baseFrequency=".012 .18" numOctaves="2" seed="9" result="n"/>
  <feColorMatrix in="n" type="matrix" values="0 0 0 0 1  0 0 0 0 .99  0 0 0 0 .96  0 0 0 2.4 -1.5"/>
</filter>
<filter id="mottle" x="0" y="0" width="100%" height="100%">
  <feTurbulence type="fractalNoise" baseFrequency=".004" numOctaves="4" seed="2" result="n"/>
  <feColorMatrix in="n" type="matrix" values="0 0 0 0 .55  0 0 0 0 .45  0 0 0 0 .35  0 0 0 1.1 -.5"/>
</filter>
<filter id="wash" x="-5%" y="-20%" width="110%" height="140%">
  <feTurbulence type="fractalNoise" baseFrequency=".012" numOctaves="4" seed="7" result="n"/>
  <feDisplacementMap in="SourceGraphic" in2="n" scale="26"/>
  <feGaussianBlur stdDeviation="1.4"/>
</filter>
<filter id="soft"><feGaussianBlur stdDeviation="18"/></filter>
<filter id="grain" x="0" y="0" width="100%" height="100%">
  <feTurbulence type="fractalNoise" baseFrequency=".7" numOctaves="2" seed="11" result="n"/>
  <feColorMatrix in="n" type="matrix" values="0 0 0 0 .5  0 0 0 0 .45  0 0 0 0 .4  0 0 0 -1.6 1.05"/>
  <feComposite in2="SourceGraphic" operator="in"/>
</filter>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
  <stop offset="0" stop-color="#efe5d5"/><stop offset=".6" stop-color="#ece0cd"/><stop offset="1" stop-color="#e4d5bd"/>
</linearGradient>
<radialGradient id="moon" cx=".42" cy=".38" r=".7">
  <stop offset="0" stop-color="#fbf8f2"/><stop offset=".8" stop-color="#f4efe6"/><stop offset="1" stop-color="#ece4d7"/>
</radialGradient>
''')
out.append(f'<rect width="{W}" height="{H}" fill="url(#sky)"/>')
out.append(f'<rect width="{W}" height="{H}" filter="url(#mottle)" opacity=".18"/>')

# ── 달 ───────────────────────────────────────────────────────────
MX, MY, MR = 1060, 440, 290
out.append(f'<circle cx="{MX}" cy="{MY}" r="{MR + 40}" fill="#fffaf0" opacity=".35" filter="url(#soft)"/>')
out.append(f'<circle cx="{MX}" cy="{MY}" r="{MR}" fill="url(#moon)" opacity=".95"/>')
out.append(f'<circle cx="{MX}" cy="{MY}" r="{MR}" fill="#fff" filter="url(#grain)" opacity=".25"/>')

# ── 겹산 (수묵 담채) ─────────────────────────────────────────────
def layer(pts, top, bottom, gid, op, y0):
    defs.append(f'<linearGradient id="{gid}" x1="0" y1="{y0}" x2="0" y2="{y0 + 300}" gradientUnits="userSpaceOnUse">'
                f'<stop offset="0" stop-color="{top}"/><stop offset="1" stop-color="{bottom}" stop-opacity=".15"/></linearGradient>')
    out.append(f'<path d="{body(pts)}" fill="url(#{gid})" opacity="{op}" filter="url(#wash)"/>')


layer(FAR, "#bdb3b0", "#e6dccb", "g_far", .75, 430)
layer(MID1, "#a99a91", "#e2d4bf", "g_m1", .8, 520)
layer(MID2, "#b39279", "#ddcbb0", "g_m2", .85, 610)

# 금빛 물결선 (가운데 언덕들 위)
defs.append(f'<clipPath id="cm2"><path d="{body(MID2)}"/></clipPath>')
defs.append(f'<clipPath id="cm1"><path d="{body(MID1)}"/></clipPath>')
for clip, pts, n, op in [("cm1", MID1, 16, .45), ("cm2", MID2, 18, .6)]:
    g = [f'<g clip-path="url(#{clip})" fill="none" stroke="{GOLD}" stroke-width="1.3" opacity="{op}">']
    for i in range(1, n):
        g.append(f'<path d="{cr(sh(pts, i * 9))}"/>')
    g.append('</g>')
    out.append("".join(g))

# 앞 언덕 (옹기 길)
defs.append('<linearGradient id="g_front" x1="0" y1="760" x2="0" y2="1000" gradientUnits="userSpaceOnUse">'
            '<stop offset="0" stop-color="#d9c6a4"/><stop offset=".35" stop-color="#cbb38c"/><stop offset="1" stop-color="#b09670"/></linearGradient>')
out.append(f'<path d="{body(FRONT)}" fill="url(#g_front)"/>')
out.append(f'<path d="{body(FRONT)}" fill="#fff" filter="url(#grain)" opacity=".25"/>')
defs.append(f'<clipPath id="cf"><path d="{body(FRONT)}"/></clipPath>')
g = [f'<g clip-path="url(#cf)" fill="none" stroke="#a8875a" stroke-width="1.1" opacity=".3">']
for i in range(3, 9):
    g.append(f'<path d="{cr(sh(FRONT, i * 11))}"/>')
g.append('</g>')
out.append("".join(g))
defs.append('<linearGradient id="g_mist" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#efe5d5" stop-opacity="0"/><stop offset="1" stop-color="#efe5d5" stop-opacity=".55"/></linearGradient>')
out.append('<rect x="0" y="860" width="1600" height="140" fill="url(#g_mist)"/>')
out.append(f'<path d="{cr(FRONT)}" fill="none" stroke="#8c6f4e" stroke-width="2.4" opacity=".8"/>')
out.append(f'<path d="{cr(sh(FRONT, 5))}" fill="none" stroke="#f4ead6" stroke-width="2" opacity=".7"/>')

# ── 금선 구름문 ─────────────────────────────────────────────────
def line_cloud(x, y, s=1.0, col=GOLD):
    """레퍼런스의 각진 줄 구름: 둥근 끝 막대 세 줄."""
    p = (f"M{x},{y} h{150*s} a{14*s},{14*s} 0 0 1 0,{28*s} h{-60*s} a{12*s},{12*s} 0 0 0 0,{24*s} h{130*s} "
         f"a{14*s},{14*s} 0 0 1 0,{28*s} h{-200*s}")
    return (f'<path d="{p}" fill="none" stroke="{col}" stroke-width="{2.4*s:.1f}" stroke-linecap="round" stroke-linejoin="round"/>'
            f'<path d="M{x + 20*s},{y + 7*s} h{120*s}" fill="none" stroke="{col}" stroke-width="{1.2*s:.1f}" opacity=".7"/>')


def swirl_cloud(x, y, s=1.0, col="#a08060"):
    """소용돌이 구름 + 꼬리."""
    g = [f'<g transform="translate({x},{y}) scale({s})" fill="none" stroke="{col}" stroke-width="2" stroke-linecap="round">']
    for cx, cy, r in [(0, 0, 16), (24, -8, 20), (50, 2, 14)]:
        g.append(f'<path d="M{cx - r},{cy} a{r},{r} 0 1 1 {r},{r} a{r*.6:.1f},{r*.6:.1f} 0 1 1 {r*.2:.1f},{-r*.8:.1f}"/>')
    g.append('<path d="M64,6 C100,14 130,4 160,-10"/><path d="M58,16 C96,26 126,20 150,8"/>')
    g.append('</g>')
    return "".join(g)


out.append(line_cloud(1290, 170, .9))
out.append(line_cloud(690, 300, .7))
out.append(line_cloud(1380, 640, .75))
out.append(swirl_cloud(720, 120, 1.1))
out.append(swirl_cloud(1250, 330, .8))

# ── 매화 가지 (오른쪽 위) ─────────────────────────────────────────
out.append('<path d="M1572,92 C1500,110 1450,96 1400,128 C1370,148 1330,150 1296,170" fill="none" stroke="#4a3a30" stroke-width="7" stroke-linecap="round"/>')
out.append('<path d="M1452,104 C1440,80 1420,70 1398,64" fill="none" stroke="#4a3a30" stroke-width="4" stroke-linecap="round"/>')
out.append('<path d="M1370,146 C1360,172 1366,196 1376,214" fill="none" stroke="#4a3a30" stroke-width="3.5" stroke-linecap="round"/>')
def blossom(x, y, r=13, col="#f6e8e4"):
    g = [f'<g transform="translate({x},{y})">']
    for k in range(5):
        import math
        a = k * 72 * math.pi / 180 - .3
        g.append(f'<circle cx="{math.cos(a)*r*.7:.1f}" cy="{math.sin(a)*r*.7:.1f}" r="{r*.55:.1f}" fill="{col}" stroke="#d9b8ae" stroke-width="1"/>')
    g.append(f'<circle r="{r*.28:.1f}" fill="#e3b85c"/></g>')
    return "".join(g)
for (x, y, r) in [(1400, 62, 14), (1470, 112, 12), (1340, 150, 13), (1376, 216, 11), (1298, 170, 10), (1520, 96, 9)]:
    out.append(blossom(x, y, r))
# 술 장식 (매듭)
out.append('<path d="M1430,108 L1430,170" stroke="#7a5a8a" stroke-width="2"/><rect x="1424" y="170" width="12" height="10" rx="3" fill="#7a5a8a"/>'
           '<path d="M1426,180 L1424,232 M1430,180 L1430,236 M1434,180 L1436,232" stroke="#8c6c9c" stroke-width="1.6"/>')

# ── 억새 (왼쪽 아래) ─────────────────────────────────────────────
import math
g = ['<g fill="none" stroke-linecap="round">']
for i, (bx, h, lean) in enumerate([(90, 200, 40), (120, 230, 70), (150, 180, 90), (185, 210, 55), (215, 160, 100), (245, 190, 70)]):
    tx, ty = bx + lean, 960 - h
    g.append(f'<path d="M{bx},960 Q{bx + lean*.2},{960 - h*.6} {tx},{ty}" stroke="#a98b5a" stroke-width="2.4"/>')
    for k in range(7):                           # 이삭
        t = .62 + k * .055
        px_ = bx + (tx - bx) * t + lean * .1 * (1 - t); py_ = 960 + (ty - 960) * t
        g.append(f'<path d="M{px_:.0f},{py_:.0f} q{12 + k},{-6} {26 + k * 2},{2}" stroke="{GOLD}" stroke-width="2" opacity=".85"/>')
g.append('</g>')
out.append("".join(g))

# ── 색동 띠 (왼쪽 세로 · 위 가로) ─────────────────────────────────
x = 0; i = 0
while x < W:
    w = [210, 260, 180, 240, 200][i % 5]
    out.append(f'<rect x="{x}" y="0" width="{w}" height="24" fill="{SAEK[i % 4]}"/>'); x += w; i += 1
y = 0; i = 1
while y < H:
    h = [150, 110, 170, 130, 160][i % 5]
    out.append(f'<rect x="0" y="{y}" width="34" height="{h}" fill="{SAEK[i % 4]}"/>'); y += h; i += 1
out.append(f'<rect x="0" y="0" width="{W}" height="{H}" fill="#fff" filter="url(#fiber)" opacity=".18"/>')

# ── 이중 테두리 + 회문 모서리 ─────────────────────────────────────
FX0, FY0, FX1, FY1 = 60, 50, 1570, 968
FR = "#8f6c50"
out.append(f'<rect x="{FX0}" y="{FY0}" width="{FX1 - FX0}" height="{FY1 - FY0}" fill="none" stroke="{FR}" stroke-width="2.2"/>')
out.append(f'<rect x="{FX0 + 7}" y="{FY0 + 7}" width="{FX1 - FX0 - 14}" height="{FY1 - FY0 - 14}" fill="none" stroke="{FR}" stroke-width="1"/>')
def fret(x, y, sx, sy):
    u = 7
    pts = [(0, 0), (5, 0), (5, 4), (2, 4), (2, 2), (3, 2)]
    a = " ".join(f"{x + sx*px*u},{y + sy*py*u}" for px, py in pts)
    b = " ".join(f"{x + sx*py*u},{y + sy*px*u}" for px, py in pts)
    return (f'<polyline points="{a}" fill="none" stroke="{FR}" stroke-width="2.2"/>'
            f'<polyline points="{b}" fill="none" stroke="{FR}" stroke-width="2.2"/>')
for (x, y, sx, sy) in [(FX0 + 14, FY0 + 14, 1, 1), (FX1 - 14, FY0 + 14, -1, 1), (FX0 + 14, FY1 - 14, 1, -1), (FX1 - 14, FY1 - 14, -1, -1)]:
    out.append(fret(x, y, sx, sy))

# ── 왼쪽 글 자리: 낙관 · 현판 버튼 · 구분 문양 ────────────────────
SX, SY = 612, 250
out.append(f'<rect x="{SX}" y="{SY}" width="52" height="88" rx="6" fill="{RED}" opacity=".92"/>')
out.append(f'<rect x="{SX + 5}" y="{SY + 5}" width="42" height="78" rx="3" fill="none" stroke="#f2d9c9" stroke-width="1.5" opacity=".8"/>')
out.append(f'<text x="{SX + 26}" y="{SY + 40}" text-anchor="middle" font-family="Noto Serif CJK KR" font-weight="900" font-size="28" fill="#f7e6da">甕</text>')
out.append(f'<text x="{SX + 26}" y="{SY + 74}" text-anchor="middle" font-family="Noto Serif CJK KR" font-weight="900" font-size="28" fill="#f7e6da">器</text>')
# 현판 버튼 (코드가 글자를 씀)
BX, BY, BW, BH = 136, 496, 400, 64
out.append(f'<rect x="{BX + 4}" y="{BY + 6}" width="{BW}" height="{BH}" rx="4" fill="#000" opacity=".18"/>')
out.append(f'<rect x="{BX}" y="{BY}" width="{BW}" height="{BH}" rx="4" fill="#33291f"/>')
out.append(f'<rect x="{BX + 6}" y="{BY + 6}" width="{BW - 12}" height="{BH - 12}" rx="2" fill="none" stroke="{GOLD}" stroke-width="1.6"/>')
for (cx, cy) in [(BX + 12, BY + 12), (BX + BW - 12, BY + 12), (BX + 12, BY + BH - 12), (BX + BW - 12, BY + BH - 12)]:
    out.append(f'<circle cx="{cx}" cy="{cy}" r="2.6" fill="{GOLD}"/>')
# 이야기 아래 구분 문양
out.append(f'<path d="M216,676 H316 M356,676 H456" stroke="{FR}" stroke-width="1.4"/><circle cx="336" cy="676" r="5" fill="none" stroke="{FR}" stroke-width="1.4"/>')

svg = f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}"><defs>{"".join(defs)}</defs>{"".join(out)}</svg>'

# ── 제목 글자 (따로 투명 PNG) ────────────────────────────────────
LETTERS = [  # (글자, 가운데 x, 기준선 y, 크기, 색)
    *[(ch, 336 + (i - 1.5) * 82, 190, 56, RED) for i, ch in enumerate("데굴데굴")],
    *[(ch, 336 + (i - 1.5) * 128, 356, 124, INK) for i, ch in enumerate("옹기탐험")],
]

def letter_svg(ch, x, y, size, col):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}">'
            f'<text x="{x + 3}" y="{y + 4}" text-anchor="middle" font-family="Noto Serif CJK KR" font-weight="900" font-size="{size}" fill="#6b5640" opacity=".22">{ch}</text>'
            f'<text x="{x}" y="{y}" text-anchor="middle" font-family="Noto Serif CJK KR" font-weight="900" font-size="{size}" fill="{col}">{ch}</text></svg>')


with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    pg = b.new_page(viewport={'width': W, 'height': H})
    pg.set_content(f'<html><body style="margin:0">{svg}</body></html>'); pg.wait_for_timeout(300)
    pg.screenshot(path="bg.png")
    letters, prev = [], Image.open("bg.png").convert("RGBA")
    for (ch, x, y, size, col) in LETTERS:
        pg.set_content(f'<html><body style="margin:0;background:transparent">{letter_svg(ch, x, y, size, col)}</body></html>')
        pg.wait_for_timeout(80)
        pg.screenshot(path="l.png", omit_background=True)
        im = Image.open("l.png").convert("RGBA"); bb = im.getbbox()
        crop = im.crop(bb); buf = io.BytesIO(); crop.save(buf, "PNG", optimize=True)
        letters.append({"x": bb[0], "y": bb[1], "src": "data:image/png;base64," + base64.b64encode(buf.getvalue()).decode()})
        prev.alpha_composite(crop, (bb[0], bb[1]))
    b.close()
json.dump(letters, open("logo_letters.json", "w"))
Image.open("bg.png").convert("RGB").save("title-background.jpg", quality=90, optimize=True)
prev.save("cover_with_logo.png")
print("ok", len(letters))
