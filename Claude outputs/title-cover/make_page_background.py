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


OL = "#6e5a45"
G0, G1, G2, G3 = "#c6dd8e", "#d4e7a0", "#adc873", "#98b862"
KEEP = []
def free(x, y, m=4):
    return True
# 바둑판 풀밭 (Sprout Lands 느낌의 아주 옅은 체크)
for y in range(H):
    for x in range(W):
        chk = ((x // 20) + (y // 20)) % 2
        px(x, y, "#cbe196" if chk else "#c3da8a")
TUFT = ["g.g", ".g."]
for _ in range(220):
    x, y = rnd.randrange(W), rnd.randrange(H)
    sprite(TUFT, x, y, {'g': G2})
for _ in range(50):
    x, y = rnd.randrange(W), rnd.randrange(H)
    px(x, y, "#f3f0b8"); px(x + 1, y, "#f3f0b8")
MINI = ["..ooo..", ".obbbo.", "objjjbo", "ojhjjjo", "ojjjjjo", ".ojjjo.", "..ooo.."]
PAL_J = {'o': OL, 'b': "#8f5530", 'j': "#c48450", 'h': "#ecc08e"}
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



# 가장자리만 꾸밈 (가운데는 카드 자리로 비움)
for (x, y, r, f) in [(392, 30, 10, "#ffd27a"), (8, 140, 9, "#ffd27a"), (393, 150, 10, "#f29c9c")]:
    tree(x, y, r, f)
for x in range(6, W, 34):
    if 100 < x < 290:
        continue
    bush(x, 246, 20, rnd.choice(["#f29c9c", "#c9a6e8", "#ffd27a"]))
for (x, y, c) in [(24, 64, "#f29c9c"), (380, 70, "#ffffff"), (14, 190, "#c9a6e8"), (386, 200, "#ffffff"), (30, 230, "#f29c9c"), (370, 232, "#c9a6e8")]:
    flower(x, y, c)
out = im.resize((W * S, H * S), Image.NEAREST)
out.convert("RGB").save("page-background.jpg", quality=92, subsampling=0)
print("ok")
