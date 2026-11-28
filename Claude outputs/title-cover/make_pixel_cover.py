"""데굴데굴 옹기탐험 — 아늑한 픽셀 타이틀 v7 (Meow Bistro 풍).
400x250 저해상도에 찍고 4배 최근접 확대 → 1600x1000.
- 왼쪽 위: 둥글둥글한 세이지색 픽셀 로고(둥근모꼴을 부드럽게 굴린 글자) + 크림 테두리
- 오른쪽: 잘라 본 작은 박물관(선반의 옹기 친구들, 침대에서 자는 옹기, 빈 '내자리' 전시대)
- 아래: 흙길. 3D 옹기는 길 왼쪽(최종 220,850)에서 박물관 문 앞(1232,850)까지 굴러간다."""
import math, random
from PIL import Image, ImageDraw, ImageFont, ImageFilter

S, W, H = 4, 400, 250
rnd = random.Random(21)
im = Image.new("RGB", (W, H))
d = ImageDraw.Draw(im)


def hx(c):
    c = c.lstrip('#'); return tuple(int(c[i:i + 2], 16) for i in (0, 2, 4))


def px(x, y, c):
    x, y = int(x), int(y)
    if 0 <= x < W and 0 <= y < H:
        im.putpixel((x, y), hx(c))


def rect(x0, y0, x1, y1, c):
    d.rectangle([x0, y0, x1, y1], fill=c)


def rrect(x0, y0, x1, y1, c, r=2):
    d.rounded_rectangle([x0, y0, x1, y1], radius=r, fill=c)


def sprite(rows, x, y, pal, k=1):
    for j, row in enumerate(rows):
        for i, ch in enumerate(row):
            if ch != '.':
                for a in range(k):
                    for b in range(k):
                        px(x + i * k + a, y + j * k + b, pal[ch])


def disk(cx, cy, r, c, sy=1.0):
    for y in range(-int(r * sy) - 1, int(r * sy) + 2):
        for x in range(-int(r) - 1, int(r) + 2):
            if (x / r) ** 2 + (y / (r * sy)) ** 2 <= 1:
                px(cx + x, cy + y, c)


OL = "#6e5a45"      # 부드러운 외곽선
G0, G1, G2, G3 = "#c6dd8e", "#d4e7a0", "#adc873", "#98b862"

# ── 풀밭 바탕 ─────────────────────────────────────────────────────
for y in range(H):
    for x in range(W):
        n = (math.sin(x * .09 + y * .05) + math.sin(x * .031 - y * .07) * .8)
        px(x, y, G1 if n > 1.15 else G0)
# 풀 잎 무늬
TUFT = ["g.g", ".g."]
for _ in range(260):
    x, y = rnd.randrange(W), rnd.randrange(H)
    sprite(TUFT, x, y, {'g': G2})
for _ in range(60):
    x, y = rnd.randrange(W), rnd.randrange(H)
    px(x, y, "#f3f0b8"); px(x + 1, y, "#f3f0b8")

KEEP = []   # 소품을 놓지 않을 영역 (로고·글·버튼·길·옹기 출발점·박물관)


def free(x, y, m=4):
    return all(not (a - m <= x <= b + m and c - m <= y <= e + m) for a, c, b, e in KEEP)


# ── 흙길 ──────────────────────────────────────────────────────────
RY0, RY1 = 200, 222
for x in range(W):
    wob = int(1.2 * math.sin(x * .12))
    for y in range(RY0 + wob, RY1 + 1 - wob):
        c = "#ead6a8"
        if y in (RY0 + wob, RY1 - wob):
            c = "#d7bf8c"
        px(x, y, c)
for _ in range(70):
    x, y = rnd.randrange(W), rnd.randrange(RY0 + 3, RY1 - 2)
    rect(x, y, x + 2, y + 1, "#dcc496")
KEEP += [(0, RY0 - 4, W, RY1 + 4)]

# ── 박물관 (잘라 본 방) ────────────────────────────────────────────
MX0, MY0, MX1, MY1 = 236, 40, 380, 178
DOORX = 308                                   # 문 가운데 (최종 1232)
# 문 앞 길
for y in range(MY1, RY0 + 2):
    for x in range(DOORX - 8, DOORX + 9):
        px(x, y, "#ead6a8" if abs(x - DOORX) < 8 else "#d7bf8c")
for k in range(3):
    disk(DOORX - 3 + k * 4 % 7, MY1 + 5 + k * 6, 1.6, "#dcc496")
# 그림자
rect(MX0 + 3, MY0 + 4, MX1 + 3, MY1 + 4, G3)
# 바깥 나무 벽
rrect(MX0, MY0, MX1, MY1, OL, 3)
rrect(MX0 + 1, MY0 + 1, MX1 - 1, MY1 - 1, "#b88758", 3)
for y in range(MY0 + 3, MY1 - 2, 4):
    rect(MX0 + 1, y, MX0 + 3, y, "#9e7046"); rect(MX1 - 3, y, MX1 - 1, y, "#9e7046")
rect(MX0 + 2, MY0 + 1, MX1 - 2, MY0 + 2, "#d3a473")
# 안쪽 바닥 (나무 마루)
FX0, FY0, FX1, FY1 = MX0 + 5, MY0 + 5, MX1 - 5, MY1 - 5
rect(FX0, FY0, FX1, FY1, "#efd5a6")
for y in range(FY0 + 22, FY1, 6):
    rect(FX0, y, FX1, y, "#dcbb88")
    off = (y // 6) % 2 * 12
    for x in range(FX0 + off, FX1, 24):
        rect(x, y - 5, x, y, "#dcbb88")
# 뒷벽 (크림 벽 + 선반)
rect(FX0, FY0, FX1, FY0 + 20, "#f7ecd2")
rect(FX0, FY0 + 20, FX1, FY0 + 21, "#d9c49a")
for x in range(FX0 + 6, FX1 - 4, 10):
    px(x, FY0 + 3, "#efe0bd")
SH_Y = FY0 + 15
rect(FX0 + 30, SH_Y, FX1 - 24, SH_Y + 2, "#a8784c"); rect(FX0 + 30, SH_Y + 3, FX1 - 24, SH_Y + 3, "#8a5f3c")

MINI = ["..ooo..", ".obbbo.", "objjjbo", "ojhjjjo", "ojjjjjo", ".ojjjo.", "..ooo.."]
MINI2 = [".ooooo.", ".obbbo.", "ojjjjjo", "ojhjjjo", "ojjjjjo", "ojjjjjo", ".ooooo."]
PAL_J = {'o': OL, 'b': "#8f5530", 'j': "#c48450", 'h': "#ecc08e"}
for i, x in enumerate(range(FX0 + 34, FX1 - 36, 17)):
    sprite(MINI if i % 2 == 0 else MINI2, x, SH_Y - 14, {**PAL_J, 'j': ["#c48450", "#b57a4c", "#cf9763"][i % 3]}, 2)
# 벽 시계 · 액자
disk(FX1 - 12, FY0 + 9, 5, OL); disk(FX1 - 12, FY0 + 9, 4, "#fffaf0")
px(FX1 - 12, FY0 + 7, OL); px(FX1 - 12, FY0 + 8, OL); px(FX1 - 11, FY0 + 9, OL)
rect(FX0 + 8, FY0 + 4, FX0 + 22, FY0 + 14, OL); rect(FX0 + 9, FY0 + 5, FX0 + 21, FY0 + 13, "#bfe0f0")
rect(FX0 + 9, FY0 + 10, FX0 + 21, FY0 + 13, "#a5cf8c"); disk(FX0 + 18, FY0 + 7, 1.5, "#ffe58a")

# 침대에서 자는 옹기
BX0, BY0 = FX0 + 6, FY0 + 28
rrect(BX0, BY0, BX0 + 26, BY0 + 42, OL, 3)
rrect(BX0 + 1, BY0 + 1, BX0 + 25, BY0 + 41, "#c79563", 3)
rect(BX0 + 3, BY0 + 3, BX0 + 23, BY0 + 39, "#fbf3e3")
rect(BX0 + 3, BY0 + 20, BX0 + 23, BY0 + 39, "#9fd3c7")
for y in range(BY0 + 23, BY0 + 39, 4):
    rect(BX0 + 3, y, BX0 + 23, y, "#8cc4b8")
SLEEP = [".ooooooo.", "obbbbbbbo", "ojjjjjjjo", "ojhjjjjjo", "ojeejjeeo", "opjjjjjpo", "ojjjjjjjo"]
sprite(SLEEP, BX0 + 4, BY0 + 6, {**PAL_J, 'e': "#4a2a18", 'p': "#f2a0a0"}, 2)
ZZ = ["zzz", "..z", ".z.", "zzz"]
sprite(ZZ, BX0 + 26, BY0 + 2, {'z': "#8a6a50"}, 2)
sprite(["zz", ".z", "zz"], BX0 + 34, BY0 - 4, {'z': "#8a6a50"})

# 가운데 러그 + 빈 전시대 ('내자리')
RX0, RY0r, RX1, RY1r = FX0 + 40, FY0 + 40, FX1 - 34, FY0 + 82
rrect(RX0, RY0r, RX1, RY1r, "#93c6dd", 4)
rrect(RX0 + 2, RY0r + 2, RX1 - 2, RY1r - 2, "#b3d9ea", 3)
for x in range(RX0 + 5, RX1 - 3, 5):
    for y in range(RY0r + 5, RY1r - 3, 5):
        if (x + y) % 10 == 0:
            px(x, y, "#93c6dd")
PX, PY = (RX0 + RX1) // 2, (RY0r + RY1r) // 2
rrect(PX - 11, PY - 8, PX + 11, PY + 10, OL, 3)
rrect(PX - 10, PY - 7, PX + 10, PY + 9, "#fbf3e3", 3)
rect(PX - 10, PY + 5, PX + 10, PY + 9, "#e7d7b8")
disk(PX, PY - 1, 6, "#f29c8c", .55); disk(PX, PY - 2, 4.5, "#f7b8aa", .5)
rect(PX - 6, PY + 11, PX + 6, PY + 16, OL); rect(PX - 5, PY + 12, PX + 5, PY + 15, "#fff4d0")
for sx, sy in [(PX - 15, PY - 10), (PX + 14, PY - 12), (PX + 16, PY + 6)]:
    for dx, dy in ((0, 0), (1, 0), (-1, 0), (0, 1), (0, -1)):
        px(sx + dx, sy + dy, "#fff6b0")

# 오른쪽: 화분 · 의자 · 옹기 친구
POT = [".lll.", "l.l.l", ".lll.", "ooooo", ".ppp.", ".ppp."]
sprite(POT, FX1 - 10, FY0 + 26, {'l': "#7bb36a", 'o': OL, 'p': "#d98f62"})
sprite(POT, FX0 + 4, FY1 - 10, {'l': "#7bb36a", 'o': OL, 'p': "#d98f62"})
CHAIR = ["oooo.", "obbo.", "obbo.", "obbbo", "obbbo", "o..o.", "o..o."]
sprite(CHAIR, FX1 - 16, FY1 - 22, {'o': OL, 'b': "#c79563"}, 2)
FRIEND = ["..ooooo..", ".obbbbbo.", "ojjjjjjjo", "ojhjjjjjo", "ojejjjejo", "opjjrjjpo", "ojjjjjjjo", ".ojjjjjo.", "..ooooo.."]
sprite(FRIEND, FX1 - 44, FY1 - 26, {**PAL_J, 'e': "#4a2a18", 'p': "#f2a0a0", 'r': "#d8504a", 'j': "#cf9763"}, 2)
sprite(FRIEND, FX0 + 16, FY1 - 24, {**PAL_J, 'e': "#4a2a18", 'p': "#f2a0a0", 'r': "#d8504a"}, 2)

# 문
rect(DOORX - 7, MY1 - 6, DOORX + 7, MY1, OL)
rect(DOORX - 6, MY1 - 5, DOORX + 6, MY1, "#9e6b43")
rect(DOORX, MY1 - 5, DOORX, MY1, "#7d5233"); px(DOORX + 3, MY1 - 2, "#ffe58a")
# 지붕 간판 (박물관)
rrect(DOORX - 38, MY0 - 10, DOORX + 38, MY0 + 4, OL, 3)
rrect(DOORX - 37, MY0 - 9, DOORX + 37, MY0 + 3, "#fbf3e3", 3)
fnt = ImageFont.truetype("dgm.otf", 12)
tm = Image.new("L", (80, 16), 0)
ImageDraw.Draw(tm).text((0, 0), "옹기박물관", font=fnt, fill=255)
bb = tm.getbbox()
for y in range(bb[1], bb[3]):
    for x in range(bb[0], bb[2]):
        if tm.getpixel((x, y)) > 140:
            px(DOORX - (bb[2] - bb[0]) // 2 + x - bb[0], MY0 - 7 + y - bb[1], "#8a5f3c")
KEEP += [(MX0, MY0 - 10, MX1 + 3, MY1 + 4), (DOORX - 10, MY1, DOORX + 10, RY0)]

# ── 로고 ─────────────────────────────────────────────────────────
def round_glyphs(s, k, native=16, soft=.36, bold=False):
    """둥근모꼴 글자를 고해상도로 키운 뒤 흐리고 다시 잘라 모서리를 둥글게 → 저해상도 픽셀 마스크."""
    f = ImageFont.truetype("dgm.otf", native)
    bb = f.getbbox(s)
    m = Image.new("L", (bb[2] + 4, bb[3] + 4), 0)
    ImageDraw.Draw(m).text((2, 2), s, font=f, fill=255)
    m = m.point(lambda v: 255 if v > 128 else 0).filter(ImageFilter.MaxFilter(3)) if bold else m.point(lambda v: 255 if v > 128 else 0)
    U = 8
    big = m.resize((m.width * k * U, m.height * k * U), Image.NEAREST)
    big = big.filter(ImageFilter.GaussianBlur(U * k * .42))
    big = big.point(lambda v: 255 if v > 255 * soft else 0)
    small = big.resize((m.width * k, m.height * k), Image.BOX).point(lambda v: 255 if v > 110 else 0)
    return {(x, y) for y in range(small.height) for x in range(small.width) if small.getpixel((x, y))}, small.width, small.height


def grow(pts, r):
    out = set()
    for (x, y) in pts:
        for dx in range(-r, r + 1):
            for dy in range(-r, r + 1):
                if dx * dx + dy * dy <= r * r + r:
                    out.add((x + dx, y + dy))
    return out


LETTERS = []   # 움직이는 로고 글자 조각: (저해상도 x, y, RGBA 이미지)


def logo(s, k, cx, top, fill, shade, hi, bounce=None, bold=False):
    """로고를 배경에 굽지 않고 글자 하나하나를 따로 만든다(게임에서 위아래로 살랑살랑 움직임)."""
    pts, w, h = round_glyphs(s, k, bold=bold)
    ox = cx - w // 2
    f = ImageFont.truetype("dgm.otf", 16)
    edges = [2 * k + round(f.getlength(s[:i]) * k) for i in range(len(s) + 1)]
    ys = [y for _, y in pts]
    y_lo = max(ys) - (max(ys) - min(ys)) * .3
    for i in range(len(s)):
        mine = {(x, y) for (x, y) in pts if (edges[i] - k <= x < edges[i + 1] - k) or (i == len(s) - 1 and x >= edges[i] - k)}
        ring = grow(mine, 3)
        xs = [x for x, _ in ring]; yy = [y for _, y in ring]
        x0, y0 = min(xs), min(yy)
        spr = Image.new("RGBA", (max(xs) - x0 + 1, max(yy) - y0 + 4), (0, 0, 0, 0))
        put = lambda x, y, c: spr.putpixel((x - x0, y - y0), hx(c) + (255,))
        for (x, y) in ring:
            put(x, y + 3, G3)                       # 그림자
        for (x, y) in ring:
            put(x, y, "#fbf6d9")                    # 크림 테두리
        for (x, y) in mine:
            c = fill
            if y > y_lo or (x, y + 2) not in mine:
                c = shade
            if (x, y - 1) not in mine:
                c = hi
            put(x, y, c)
        LETTERS.append((ox + x0, top + y0, spr))
    return ox, ox + w


LCX = 122
l1 = logo("데굴데굴", 2, LCX, 10, "#f2a28f", "#e0866f", "#fbc9b8")
l2 = logo("옹기탐험", 3, LCX, 48, "#8fc497", "#77ad82", "#b6dcb2")
KEEP += [(l2[0] - 6, 6, l2[1] + 6, 108)]
# 로고 장식: 작은 하트 · 잎 · 옹기 얼굴 (Meow 의 고양이 얼굴처럼)
HEART = [".rr.rr.", "rwrrrrr", "rrrrrrr", ".rrrrr.", "..rrr..", "...r..."]
sprite(HEART, l1[1] + 6, 12, {'r': "#f29c9c", 'w': "#ffffff"}, 1)
sprite(HEART, l2[0] - 12, 50, {'r': "#f29c9c", 'w': "#ffffff"}, 1)
LEAF = ["ll.", "lll", ".l."]
for (x, y) in [(l2[1] + 4, 52), (l2[0] - 10, 96), (l1[0] - 12, 24), (12, 112)]:
    sprite(LEAF, x, y, {'l': "#8dbb6a"})
FACE = [".o.....o.", "ooo...ooo", "ojjjjjjjo", "ojejjjejo", "opjjrjjpo", "ojjjjjjjo", ".ooooooo."]
sprite(FRIEND, l1[1] + 2, 26, {**PAL_J, 'e': "#4a2a18", 'p': "#f2a0a0", 'r': "#d8504a"}, 2)

# 부제 알약판 (코드가 '내 자리로 돌아가는 길'을 이 위에 쓴다: 최종 (488,444))
PL0, PL1, PY0p, PY1p = LCX - 58, LCX + 58, 112, 126
rrect(PL0, PY0p + 1, PL1, PY1p + 1, G3, 6)
rrect(PL0, PY0p, PL1, PY1p, "#fbf6d9", 6)
rrect(PL0 + 2, PY0p + 2, PL1 - 2, PY1p - 2, "#fffbe9", 5)
sprite([".oo.", "oojo", "ojjo", ".oo."], PL0 + 6, PY0p + 5, {'o': OL, 'j': "#c48450"})
KEEP += [(PL0 - 4, PY0p - 4, PL1 + 4, 182)]   # 알약판 · 이야기 · 버튼 · 안내 자리

# ── 소품 ─────────────────────────────────────────────────────────
def tree(x, base, r=11, fruit="#f29c9c"):
    rect(x - 2, base - 7, x + 2, base, OL); rect(x - 1, base - 7, x + 1, base, "#a8784c")
    rect(x - 4, base, x + 4, base + 1, G3)
    cy = base - 7 - r + 2
    disk(x, cy, r + 1, OL)
    disk(x, cy, r, "#7fb487")
    disk(x - 2, cy - 2, r - 3, "#95c79a")
    disk(x - 4, cy - 4, r - 7, "#acd8ac")
    for fx, fy in [(-5, 1), (4, -3), (1, 4), (6, 3)]:
        disk(x + fx, cy + fy, 1.6, fruit); px(x + fx - 1, cy + fy - 1, "#ffffff")


def bush(x, y, w=12, berry="#f29c9c"):
    n = max(1, w // 9)
    for i in range(n):
        disk(x + i * 9, y, 6.5, OL)
    for i in range(n):
        disk(x + i * 9, y, 5.5, "#86bb8a"); disk(x + i * 9 - 2, y - 2, 3, "#9fcf9f")
        for (bx, by) in [(-2, 2), (2, -1), (3, 3)]:
            px(x + i * 9 + bx, y + by, berry)


def flower(x, y, c):
    sprite([".c.", "cyc", ".c.", ".g."], x - 1, y - 2, {'c': c, 'y': "#f7e08a", 'g': "#6fa35e"})


def stump(x, y):
    disk(x, y + 3, 7, OL, .5); rect(x - 6, y - 2, x + 6, y + 3, OL)
    rect(x - 5, y - 1, x + 5, y + 3, "#a8784c"); disk(x, y - 2, 6, OL, .45); disk(x, y - 2, 5, "#e6c18c", .4)
    px(x - 1, y - 2, "#c9a06b"); px(x + 1, y - 2, "#c9a06b")


def mush(x, y, c="#e58f9a"):
    sprite([".ooo.", "occco", "cwccw", ".oso.", "..s.."], x - 2, y - 4, {'o': OL, 'c': c, 'w': "#ffffff", 's': "#f6ead0"})


def sign(x, y):
    rect(x - 1, y, x + 1, y + 10, OL); rect(x, y, x, y + 10, "#a8784c")
    rrect(x - 10, y - 12, x + 10, y + 2, OL, 2); rrect(x - 9, y - 11, x + 9, y + 1, "#d9b07c", 2)
    sprite(MINI, x - 3, y - 9, PAL_J)


def rock(x, y):
    disk(x, y, 7, OL, .7); disk(x, y, 6, "#a9b0aa", .65); disk(x - 2, y - 2, 3, "#c6ccc6", .6)


def chest(x, y):
    rrect(x - 8, y - 6, x + 8, y + 5, OL, 2); rect(x - 7, y - 5, x + 7, y + 4, "#d9a55e")
    rect(x - 7, y - 1, x + 7, y - 1, OL); rect(x - 1, y - 2, x + 1, y + 1, "#ffe58a")


tree(14, 40, 12); tree(212, 30, 9, "#ffd27a"); tree(392, 70, 11); tree(18, 172, 10, "#ffd27a"); tree(392, 190, 9)
stump(196, 166); mush(204, 116); mush(210, 120, "#c9a6e8"); rock(390, 120); chest(218, 178)
sign(226, 150)
for (x, y, c) in [(30, 120, "#f29c9c"), (40, 140, "#ffffff"), (196, 92, "#c9a6e8"), (222, 102, "#8cc4e8"),
                  (14, 92, "#ffffff"), (386, 30, "#f29c9c"), (226, 40, "#ffffff"), (12, 238, "#f29c9c"), (380, 160, "#c9a6e8")]:
    flower(x, y, c)
# 길 아래 덤불 줄
for x in range(6, W, 34):
    if 280 <= x <= 330:
        continue
    bush(x, 236, 20, rnd.choice(["#f29c9c", "#c9a6e8", "#ffd27a"]))
# 길 위 (박물관 왼쪽) 덤불 · 꽃 · 울타리
bush(188, 192, 20); bush(232, 192, 10)
for x in range(4, 60, 14):
    flower(x + 4, 192, rnd.choice(["#f29c9c", "#ffffff", "#c9a6e8"]))

# 움직이는 글자 조각 내보내기 (4배 확대 PNG + 최종 좌표)
import json, base64, io
letters = []
for (x, y, spr) in LETTERS:
    buf = io.BytesIO(); spr.resize((spr.width * S, spr.height * S), Image.NEAREST).save(buf, "PNG", optimize=True)
    letters.append({"x": x * S, "y": y * S, "src": "data:image/png;base64," + base64.b64encode(buf.getvalue()).decode()})
json.dump(letters, open("logo_letters.json", "w"))
# 미리보기용: 글자를 얹은 그림
prev = im.copy().convert("RGBA")
for (x, y, spr) in LETTERS:
    prev.alpha_composite(spr, (x, y))
prev.resize((W * S, H * S), Image.NEAREST).save("cover_with_logo.png")
out = im.resize((W * S, H * S), Image.NEAREST)
out.save("cover.png")
out.convert("RGB").save("title-background.jpg", quality=95, subsampling=0)
print("ok", l1, l2)
