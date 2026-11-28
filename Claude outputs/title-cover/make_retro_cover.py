"""데굴데굴 옹기탐험 — 레트로 픽셀 타이틀 v12.
따뜻하고 옛날 느낌의 '개관 전 옹기전시실'을 위에서 내려다본 방(계단 테두리 액자) + 어두운 바탕.
400x250 저해상도에 찍고 4배 최근접 확대 → 1600x1000.
- 왼쪽: 로고(글자 8개 따로, 게임에서 흔들림) · 못 박힌 나무판 버튼 자리 · 이야기 글 자리
- 오른쪽: 전시실. 옹기는 왼쪽 문으로 들어와(최종 760,824) 출발하면 오른쪽 문(1568~)으로 굴러 들어간다."""
import math, random, json, base64, io
from PIL import Image, ImageDraw, ImageFont

S, W, H = 4, 400, 250
rnd = random.Random(12)
im = Image.new("RGB", (W, H))
d = ImageDraw.Draw(im)


def hx(c):
    c = c.lstrip('#'); return tuple(int(c[i:i + 2], 16) for i in (0, 2, 4))


def px(x, y, c):
    x, y = int(x), int(y)
    if 0 <= x < W and 0 <= y < H:
        im.putpixel((x, y), hx(c))


def blend(x, y, c, a):
    x, y = int(x), int(y)
    if 0 <= x < W and 0 <= y < H:
        o = im.getpixel((x, y)); n = hx(c)
        im.putpixel((x, y), tuple(int(o[i] * (1 - a) + n[i] * a) for i in range(3)))


def rect(x0, y0, x1, y1, c):
    d.rectangle([x0, y0, x1, y1], fill=c)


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


def text12(s, x, y, col, center=True):
    f = ImageFont.truetype("dgm.otf", 12)
    m = Image.new("L", (12 * len(s) + 8, 16), 0)
    ImageDraw.Draw(m).text((0, 0), s, font=f, fill=255)
    bb = m.getbbox()
    ox = x - (bb[2] - bb[0]) // 2 if center else x
    for yy in range(bb[1], bb[3]):
        for xx in range(bb[0], bb[2]):
            if m.getpixel((xx, yy)) > 140:
                px(ox + xx - bb[0], y + yy - bb[1], col)


SMALL_TEXT = []   # (저해상도 가운데 x, 위 y, 글자, 색): 확대 후 2배 픽셀(4배의 절반 크기)로 찍음
def text_small(s_, cx, y, col):
    SMALL_TEXT.append((cx, y, s_, col))


# 색 (기존 게임: 먹 #344638, 초록 #466744, 크림 #f5efdf, 주황 #c57c4b 와 맞춘 따뜻한 옛날 톤)
K = "#1a120d"          # 가장 진한 외곽
BG0, BG1 = "#231a14", "#2b2019"
WOOD0, WOOD1, WOOD2, WOODL = "#94602f", "#8a5729", "#6b4120", "#ad7440"
WALL0, WALL1 = "#3f5141", "#36463a"
CREAM, CREAM2 = "#efdcb4", "#d8bf91"
ORANGE, ORANGE2 = "#d98a45", "#b36a2f"
GREEN, GREEN2 = "#5f7d53", "#4b6644"
JAR = {'o': K, 'b': "#5a3420", 'j': "#7a4a2a", 'J': "#5e3820", 'h': "#b07a4c", 'r': "#3a2416"}

# ── 바탕: 어두운 갈색 + 먼지 ─────────────────────────────────────
for y in range(H):
    for x in range(W):
        px(x, y, BG1 if (x // 8 + y // 8) % 2 == 0 and (x * 7 + y * 3) % 5 == 0 else BG0)
for _ in range(90):
    x, y = rnd.randrange(W), rnd.randrange(H)
    px(x, y, rnd.choice(["#3a2c22", "#33271e", "#4a382a"]))

# ── 방 액자 (계단 테두리) ─────────────────────────────────────────
RX0, RY0, RX1, RY1 = 168, 14, 392, 238
def frame(x0, y0, x1, y1):
    """레퍼런스처럼 두꺼운 계단 액자: 진한 바깥 → 밝은 나무 테 → 어두운 안쪽 홈."""
    layers = [(10, K), (8, "#5a4232"), (6, "#3e2d22"), (3, K)]
    for t, c in layers:
        rect(x0 - t, y0 - t, x1 + t, y1 + t, c)
    for (cx, cy, sx, sy) in [(x0 - 10, y0 - 10, 1, 1), (x1 + 10, y0 - 10, -1, 1), (x0 - 10, y1 + 10, 1, -1), (x1 + 10, y1 + 10, -1, -1)]:
        for k in range(3):                                   # 모서리를 계단으로 깎기
            for j in range(3 - k):
                px(cx + sx * k, cy + sy * j, BG0)
    rect(x0 - 8, y0 - 8, x1 + 8, y0 - 8, "#7a5a44")        # 윗면 빛
frame(RX0, RY0, RX1, RY1)

# 뒷벽
WT, WB = RY0, RY0 + 52                 # 벽 위·아래
rect(RX0, WT, RX1, WB, WALL0)
for x in range(RX0 + 3, RX1, 7):
    rect(x, WT, x, WB - 13, WALL1)
rect(RX0, WT, RX1, WT + 2, "#2c3a2f")
rect(RX0, WB - 12, RX1, WB, WOOD2)     # 징두리 판벽
for x in range(RX0 + 2, RX1, 9):
    rect(x, WB - 10, x + 6, WB - 2, "#7a4b25")
rect(RX0, WB - 12, RX1, WB - 12, WOODL)
# 마루
FY0 = WB + 1
for y in range(FY0, RY1 + 1):
    row = (y - FY0) // 6
    c = WOOD0 if row % 2 == 0 else WOOD1
    rect(RX0, y, RX1, y, c)
    if (y - FY0) % 6 == 5:
        rect(RX0, y, RX1, y, WOOD2)
for row in range((RY1 - FY0) // 6 + 1):
    off = (row * 17) % 40
    for x in range(RX0 + off, RX1, 40):
        rect(x, FY0 + row * 6, x, FY0 + row * 6 + 4, WOOD2)
for _ in range(40):                    # 나뭇결 점
    x, y = rnd.randrange(RX0, RX1), rnd.randrange(FY0, RY1)
    px(x, y, "#a06a36")
rect(RX0, FY0, RX1, FY0 + 1, "#4a2e18")  # 벽 아래 그림자

# ── 벽 장식 ──────────────────────────────────────────────────────
def mini_jar(x, y, k=1, tone=None):
    rows = ["..ooo..", ".obbbo.", "ojjjjjo", "ojhjjjo", "ojjjjJo", ".oJJJo.", "..ooo.."]
    sprite(rows, x, y, {**JAR, **(tone or {})}, k)
def tall_jar(x, y):
    rows = [".ooo.", "obbbo", ".ojo.", "ojjjo", "ohjjo", "ojjJo", "ojjJo", ".oJo."]
    sprite(rows, x, y, JAR)
def big_jar(cx, base, w, h, lid=False):
    t = base - h
    for y in range(t, base + 1):
        q = (y - t) / h
        hw = w * .5 * math.sqrt(max(0, 1 - ((q - .42) / .62) ** 2)) if q > .1 else w * .3
        hw = max(hw, w * .3)
        for x in range(int(cx - hw), int(cx + hw) + 1):
            edge = x in (int(cx - hw), int(cx + hw)) or y == base
            c = K if edge else ("#a87450" if x < cx - hw * .45 and .2 < q < .7 else ("#5a3520" if x > cx + hw * .5 or q > .8 else "#7a4a2a"))
            px(x, y, c)
    rect(int(cx - w * .32), t - 1, int(cx + w * .32), t, K)
    if lid:
        rect(int(cx - w * .36), t - 3, int(cx + w * .36), t - 1, K)
        rect(int(cx - w * .34), t - 2, int(cx + w * .34), t - 2, "#5a3520")
        px(cx, t - 4, K)
    for k in range(3):                                      # 지두문
        y = t + int(h * .5)
        px(cx - 4 + k * 4, y, "#c8925e"); px(cx - 3 + k * 4, y + 1, "#c8925e")

# 선반 두 칸
for sy in (WT + 18, WT + 35):
    rect(RX0 + 8, sy, RX0 + 72, sy + 2, WOODL); rect(RX0 + 8, sy + 3, RX0 + 72, sy + 3, WOOD2)
    for i, x in enumerate(range(RX0 + 16, RX0 + 70, 14)):
        big_jar(x, sy - 1, [11, 9, 12, 10][i % 4], [13, 15, 12, 14][i % 4], lid=(i % 2 == 0))
# 액자(옛 사진: 옹기 굽는 가마)
rect(RX0 + 80, WT + 7, RX0 + 104, WT + 25, K); rect(RX0 + 81, WT + 8, RX0 + 103, WT + 24, "#c9a86e")
rect(RX0 + 83, WT + 10, RX0 + 101, WT + 22, "#b99456")
sprite(["..oooooooo....", ".oooooooooo...", "oooooooooooo..", "ooo.rr.ooooooo", "ooorrrrooooooo"], RX0 + 85, WT + 15, {'o': "#6b4a2a", 'r': "#d98a45"})
rect(RX0 + 97, WT + 11, RX0 + 98, WT + 14, "#6b4a2a"); px(RX0 + 98, WT + 10, "#9a8a7a")
# 시계
disk(RX0 + 118, WT + 16, 6, K); disk(RX0 + 118, WT + 16, 5, CREAM)
rect(RX0 + 118, WT + 12, RX0 + 118, WT + 16, K); rect(RX0 + 118, WT + 16, RX0 + 121, WT + 16, K)
# 전시실 명패
rect(RX0 + 140, WT + 10, RX0 + 164, WT + 20, K); rect(RX0 + 141, WT + 11, RX0 + 163, WT + 19, "#c9a86e")
text_small("전시실", RX0 + 152, WT + 12, "#3b2a1f")
# 오른쪽 유리 진열장 (벽에 붙어 마루로 내려옴)
CX0, CX1 = RX1 - 42, RX1 - 6
rect(CX0, WT + 4, CX1, WB + 14, K)
rect(CX0 + 1, WT + 5, CX1 - 1, WB + 13, "#6b4120")
for i, sy in enumerate([WT + 8, WT + 24, WT + 40]):
    rect(CX0 + 3, sy, CX1 - 3, sy + 13, "#4c6b6a")       # 유리 안쪽 (어두운 청록)
    rect(CX0 + 3, sy + 13, CX1 - 3, sy + 13, WOODL)
    for j, x in enumerate(range(CX0 + 9, CX1 - 4, 10)):
        big_jar(x, sy + 12, 7, 9)
    for y in range(sy, sy + 13):                          # 유리 반사
        px(CX0 + 4 + (y - sy) // 2, y, "#7fa3a0")
rect(CX0 + 1, WB + 4, CX1 - 1, WB + 13, "#7a4b25")
rect(CX0 + 16, WB + 7, CX0 + 20, WB + 8, "#e0b070")

# ── 마루 위 ──────────────────────────────────────────────────────
def floor_shadow(x0, y0, x1, y1, a=.35):
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            blend(x, y, "#3a2414", a)
# 장독대 (돌단 + 큰 독)
SX0, SY0, SX1, SY1 = RX0 + 8, FY0 + 8, RX0 + 64, FY0 + 40
floor_shadow(SX0 + 2, SY1 - 2, SX1 + 3, SY1 + 3)
rect(SX0, SY0 + 14, SX1, SY1, "#7d756a"); rect(SX0, SY0 + 14, SX1, SY0 + 15, "#a39a8b")
for x in range(SX0 + 3, SX1, 9):
    rect(x, SY0 + 18, x + 5, SY0 + 21, "#8c8475"); rect(x + 4, SY0 + 25, x + 9, SY0 + 28, "#6b6458")
big_jar(SX0 + 12, SY0 + 22, 18, 22, lid=True)
big_jar(SX0 + 30, SY0 + 22, 15, 18)
big_jar(SX0 + 46, SY0 + 22, 16, 20, lid=True)
big_jar(SX0 + 21, SY0 + 30, 12, 13)
big_jar(SX0 + 40, SY0 + 30, 11, 11)

# 러그 (게임 초록과 맞춘 세이지)
GX0, GY0, GX1, GY1 = RX0 + 80, FY0 + 44, RX0 + 168, FY0 + 92
rect(GX0, GY0, GX1, GY1, GREEN2)
rect(GX0 + 2, GY0 + 2, GX1 - 2, GY1 - 2, GREEN)
rect(GX0 + 5, GY0 + 5, GX1 - 5, GY1 - 5, GREEN2)
rect(GX0 + 6, GY0 + 6, GX1 - 6, GY1 - 6, "#6b8a5d")
for x in range(GX0 + 10, GX1 - 8, 8):
    px(x, GY0 + 8, CREAM2); px(x + 4, GY1 - 8, CREAM2)
for x in range(GX0, GX1 + 1, 3):                            # 술
    px(x, GY0 - 1, CREAM2); px(x, GY1 + 1, CREAM2)
# 러그 위 작은 탁자 + 기록장
TX0, TY0 = GX0 + 30, GY0 + 14
floor_shadow(TX0 + 2, TY0 + 18, TX0 + 30, TY0 + 21)
rect(TX0, TY0, TX0 + 28, TY0 + 14, K); rect(TX0 + 1, TY0 + 1, TX0 + 27, TY0 + 13, "#b07a45")
rect(TX0 + 1, TY0 + 11, TX0 + 27, TY0 + 13, "#8a5a30")
rect(TX0 + 2, TY0 + 14, TX0 + 3, TY0 + 19, K); rect(TX0 + 25, TY0 + 14, TX0 + 26, TY0 + 19, K)
rect(TX0 + 5, TY0 + 3, TX0 + 15, TY0 + 9, "#efe2c4"); rect(TX0 + 10, TY0 + 3, TX0 + 10, TY0 + 9, "#b9a27a")
for y in (TY0 + 5, TY0 + 7):
    rect(TX0 + 6, y, TX0 + 9, y, "#9a8662"); rect(TX0 + 11, y, TX0 + 14, y, "#9a8662")
mini_jar(TX0 + 18, TY0 + 3)

# 물레 (오른쪽)
WX, WY = RX1 - 28, FY0 + 66
floor_shadow(WX - 12, WY + 10, WX + 14, WY + 13)
rect(WX - 11, WY - 2, WX + 11, WY + 10, K); rect(WX - 10, WY - 1, WX + 10, WY + 9, "#7a4b25")
disk(WX, WY - 4, 9, K, .45); disk(WX, WY - 4, 8, "#8f8a80", .4); disk(WX, WY - 5, 4, "#b3a993", .4)
big_jar(WX, WY - 6, 8, 8)
# 화분
def plant(x, y):
    sprite([".l.l.", "lllll", ".lLl.", "l.L.l", ".ooo.", ".ppp.", "..p.."], x, y, {'l': "#6f9a55", 'L': "#4f7a3f", 'o': K, 'p': "#a8683a"}, 2)
plant(RX0 + 4, RY1 - 22)
plant(RX1 - 16, FY0 + 74)
# 나무 상자
rect(RX0 + 70, FY0 + 6, RX0 + 86, FY0 + 20, K); rect(RX0 + 71, FY0 + 7, RX0 + 85, FY0 + 19, "#a06c38")
rect(RX0 + 71, FY0 + 12, RX0 + 85, FY0 + 13, "#7a4b25"); rect(RX0 + 77, FY0 + 7, RX0 + 78, FY0 + 19, "#7a4b25")
# 따뜻한 등불 빛 (오른쪽 위 진열장 앞, 단상 쪽)
for (lx, ly, r, a) in [(CX0 + 18, WB + 26, 30, .10), (RX0 + 150, RY1 - 26, 26, .10)]:
    for y in range(ly - r, ly + r):
        for x in range(lx - r * 2, lx + r * 2):
            dd = ((x - lx) / (r * 2)) ** 2 + ((y - ly) / r) ** 2
            if dd < 1 and FY0 < y <= RY1 and RX0 <= x <= RX1:
                blend(x, y, "#ffcf86", a * (1 - dd))

# ── 왼쪽 문 + 문 앞 발판 (옹기가 들어오는 곳) ─────────────────────
DY0, DY1 = RY1 - 46, RY1 - 18           # 문 높이 (마루 쪽)
rect(RX0 - 7, DY0, RX0, DY1, "#2a1a10")
for y in range(DY0, DY1 + 1):           # 문지방 마루 이어지게
    rect(RX0 - 6, y, RX0 + 1, y, WOOD1 if (y // 6) % 2 else WOOD0)
rect(RX0 - 7, DY0 - 2, RX0 + 1, DY0 - 1, K)
rect(RX0 - 7, DY1 + 1, RX0 + 1, DY1 + 2, K)
rect(RX0 - 26, DY1 - 6, RX0 - 8, DY1 + 1, "#5a4030")     # 발판
for x in range(RX0 - 25, RX0 - 8, 2):
    px(x, DY1 - 5, "#7a5a40")

# ── 오른쪽 문 (옹기가 굴러 들어가는 곳: 최종 x 1568부터 가려짐) ─────────
RDY0, RDY1 = RY1 - 48, RY1 - 16
# 문 너머 다음 방(따뜻한 불빛이 도는 마루) — 액자 테두리를 뚫고 보이게
for y in range(RDY0, RDY1 + 1):
    for x in range(RX1 + 1, RX1 + 11):
        t = (x - RX1) / 10
        base = "#7a4b25" if ((y - RDY0) // 5) % 2 else "#6b4120"
        px(x, y, base); blend(x, y, "#ffcf86", .35 * (1 - t))
# 문설주 (위·아래로 튀어나온 나무 기둥)
for (y0, y1) in [(RDY0 - 5, RDY0 - 1), (RDY1 + 1, RDY1 + 5)]:
    rect(RX1 - 6, y0, RX1 + 10, y1, K)
    rect(RX1 - 5, y0 + 1, RX1 + 9, y1 - 1, "#8a5729")
    rect(RX1 - 5, y0 + 1, RX1 + 9, y0 + 1, "#a8703c")
# 활짝 열린 문짝 (벽을 따라 위로 젖혀 둠)
rect(RX1 - 6, RDY0 - 30, RX1 - 1, RDY0 - 5, K)
rect(RX1 - 5, RDY0 - 29, RX1 - 2, RDY0 - 6, "#94602f")
rect(RX1 - 5, RDY0 - 19, RX1 - 2, RDY0 - 18, "#6b4120")
px(RX1 - 4, RDY0 - 10, "#e0b070")
# 문 앞 바닥으로 번지는 불빛
for y in range(RDY0, RDY1 + 1):
    for x in range(RX1 - 40, RX1 + 1):
        t = (RX1 - x) / 40
        dy = abs(y - (RDY0 + RDY1) / 2) / ((RDY1 - RDY0) / 2)
        blend(x, y, "#ffcf86", .22 * (1 - t) * (1 - dy * dy))
# 문 옆 안내판 "전시실 ▶"
SGX, SGY = RX1 - 64, RDY0 - 24
rect(SGX + 22, SGY + 14, SGX + 24, RDY0 + 2, K)
floor_shadow(SGX + 16, RDY0 + 2, SGX + 30, RDY0 + 4)
rect(SGX + 8, SGY + 4, SGX + 38, SGY + 14, K); rect(SGX + 9, SGY + 5, SGX + 37, SGY + 13, "#c9a86e")
text_small("전시실", SGX + 21, SGY + 6, "#3b2a1f")
sprite(["x.", "xx", "x."], SGX + 33, SGY + 8, {'x': "#a8462f"})
# 문까지 이어지는 바닥 자국(옹기가 다니던 길)
for x in range(RX0 + 60, RX1 - 6, 10):
    blend(x, 210, "#5a3518", .25); blend(x + 1, 210, "#5a3518", .25)

# ── 왼쪽: 버튼 나무판 (코드가 글자를 씀: 최종 136,496 400×64) ──────────
BX0, BY0, BX1, BY1 = 34, 124, 133, 139
rect(BX0 - 1, BY0 + 2, BX1 + 2, BY1 + 3, "#0d0907")                  # 그림자
rect(BX0 - 1, BY0 - 1, BX1 + 1, BY1 + 1, K)
for y in range(BY0, BY1 + 1):
    rect(BX0, y, BX1, y, "#8a5729" if y < BY0 + 8 else "#7a4b25")
rect(BX0, BY0, BX1, BY0, "#a8703c")
for x in range(BX0 + 7, BX1, 23):
    rect(x, BY0 + 4, x + 9, BY0 + 4, "#8a5729"); rect(x + 12, BY0 + 11, x + 19, BY0 + 11, "#84522a")
for (nx, ny) in [(BX0 + 3, BY0 + 3), (BX1 - 3, BY0 + 3), (BX0 + 3, BY1 - 3), (BX1 - 3, BY1 - 3)]:
    px(nx, ny, "#2a1d15"); px(nx - 1, ny, "#6b5a48")                  # 못
# 버튼 아래 장식 줄
for x in range(46, 122, 6):
    rect(x, 168, x + 2, 168, "#4a382a")

# ── 로고 글자 (따로 내보냄) ──────────────────────────────────────
LETTERS = []
def glyph_pts(ch, k):
    f = ImageFont.truetype("dgm.otf", 16)
    m = Image.new("L", (20, 20), 0)
    ImageDraw.Draw(m).text((1, 1), ch, font=f, fill=255)
    base = {(x, y) for y in range(20) for x in range(20) if m.getpixel((x, y)) > 128}
    return {(x * k + a, y * k + b) for (x, y) in base for a in range(k) for b in range(k)}
def logo(s, k, cx, top, fill, shade, hi):
    f = ImageFont.truetype("dgm.otf", 16)
    adv = [round(f.getlength(s[:i]) * k) for i in range(len(s) + 1)]
    ox = cx - adv[-1] // 2
    for i, ch in enumerate(s):
        pts = glyph_pts(ch, k)
        if not pts:
            continue
        ys = [y for _, y in pts]; y_mid = (min(ys) + max(ys)) / 2
        ring = set()
        for (x, y) in pts:
            for dx in (-2, -1, 0, 1, 2):
                for dy in (-2, -1, 0, 1, 2):
                    if abs(dx) + abs(dy) <= 3:
                        ring.add((x + dx, y + dy))
        xs = [x for x, _ in ring]; yy = [y for _, y in ring]
        x0, y0 = min(xs), min(yy)
        spr = Image.new("RGBA", (max(xs) - x0 + 1, max(yy) - y0 + 4), (0, 0, 0, 0))
        put = lambda x, y, c: spr.putpixel((x - x0, y - y0), hx(c) + (255,))
        for (x, y) in ring:
            put(x, y + 3, "#0d0907")
        for (x, y) in ring:
            put(x, y, K)
        for (x, y) in pts:
            c = fill if y < y_mid else shade
            if (x, y - 1) not in pts:
                c = hi
            put(x, y, c)
        LETTERS.append((ox + adv[i] + x0, top + y0, spr))
logo("데굴데굴", 2, 84, 24, ORANGE, ORANGE2, "#f2b276")
logo("옹기탐험", 2, 84, 62, CREAM, CREAM2, "#fff6e0")
# 로고 양옆 작은 옹기

def stamp_small(img):
    f = ImageFont.truetype("dgm.otf", 12)
    for (cx, y, s_, col) in SMALL_TEXT:
        m = Image.new("L", (14 * len(s_), 16), 0)
        ImageDraw.Draw(m).text((0, 0), s_, font=f, fill=255)
        bb = m.getbbox(); m = m.crop(bb).point(lambda v: 255 if v > 140 else 0)
        m = m.resize((m.width * 2, m.height * 2), Image.NEAREST)
        layer = Image.new(img.mode, m.size, hx(col) + ((255,) if img.mode == "RGBA" else ()))
        img.paste(layer, (cx * S - m.width // 2, y * S), m)

# ── 내보내기 ─────────────────────────────────────────────────────
letters = []
for (x, y, spr) in LETTERS:
    buf = io.BytesIO(); spr.resize((spr.width * S, spr.height * S), Image.NEAREST).save(buf, "PNG", optimize=True)
    letters.append({"x": x * S, "y": y * S, "src": "data:image/png;base64," + base64.b64encode(buf.getvalue()).decode()})
json.dump(letters, open("logo_letters.json", "w"))
prev = im.copy().convert("RGBA")
for (x, y, spr) in LETTERS:
    prev.alpha_composite(spr, (x, y))
prev = prev.resize((W * S, H * S), Image.NEAREST); stamp_small(prev); prev.save("cover_with_logo.png")
out = im.resize((W * S, H * S), Image.NEAREST)
stamp_small(out)
out.convert("RGB").save("title-background.jpg", quality=95, subsampling=0)
print("ok", len(letters))
