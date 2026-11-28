"""다른 화면 공통 배경 — 표지(레트로 픽셀 전시실)와 같은 어두운 바탕 + 두꺼운 계단 나무 액자 + 양피지 판.
400x250 저해상도 → 4배 확대(1600x1000). 결과: page-background.jpg"""
import random
from PIL import Image, ImageDraw
S, W, H = 4, 400, 250
rnd = random.Random(3)
im = Image.new("RGB", (W, H)); d = ImageDraw.Draw(im)
hx = lambda c: tuple(int(c.lstrip('#')[i:i + 2], 16) for i in (0, 2, 4))
def px(x, y, c):
    if 0 <= x < W and 0 <= y < H: im.putpixel((x, y), hx(c))
def rect(x0, y0, x1, y1, c): d.rectangle([x0, y0, x1, y1], fill=c)
K, BG0 = "#1a120d", "#231a14"
rect(0, 0, W, H, BG0)
for _ in range(90): px(rnd.randrange(W), rnd.randrange(H), rnd.choice(["#3a2c22", "#33271e", "#4a382a"]))
# 판 (양피지)
X0, Y0, X1, Y1 = 6, 6, 393, 245
for y in range(Y0, Y1 + 1):
    for x in range(X0, X1 + 1):
        n = rnd.random()
        c = "#e2cb9d" if n < .86 else ("#dbc293" if n < .97 else "#e8d4aa")
        px(x, y, c)
# 가장자리 쪽 살짝 어둡게 (낡은 종이)
for y in range(Y0, Y1 + 1):
    for x in range(X0, X1 + 1):
        e = min(x - X0, X1 - x, y - Y0, Y1 - y)
        if e < 4:
            o = im.getpixel((x, y)); im.putpixel((x, y), tuple(int(v * (.9 + e * .025)) for v in o))
# 두꺼운 계단 나무 액자 (표지와 같은 구성)
for t, c in [(5, K), (4, "#5a4232"), (2, "#3e2d22"), (1, K)]:
    rect(X0 - t, Y0 - t, X1 + t, Y0 - 1, c); rect(X0 - t, Y1 + 1, X1 + t, Y1 + t, c)
    rect(X0 - t, Y0 - t, X0 - 1, Y1 + t, c); rect(X1 + 1, Y0 - t, X1 + t, Y1 + t, c)
rect(X0 - 4, Y0 - 4, X1 + 4, Y0 - 4, "#7a5a44")
for (cx, cy, sx, sy) in [(X0 - 5, Y0 - 5, 1, 1), (X1 + 5, Y0 - 5, -1, 1), (X0 - 5, Y1 + 5, 1, -1), (X1 + 5, Y1 + 5, -1, -1)]:
    for k in range(3):
        for j in range(3 - k): px(cx + sx * k, cy + sy * j, BG0)
# 모서리 쇠 장식 + 못
for (cx, cy, sx, sy) in [(X0, Y0, 1, 1), (X1, Y0, -1, 1), (X0, Y1, 1, -1), (X1, Y1, -1, -1)]:
    for k in range(7):
        px(cx + sx * k, cy, "#8a7a62"); px(cx, cy + sy * k, "#8a7a62")
        px(cx + sx * k, cy + sy, "#5e5242"); px(cx + sx, cy + sy * k, "#5e5242")
    px(cx + sx * 3, cy + sy * 3, K)
im.resize((W * S, H * S), Image.NEAREST).save("page-background.jpg", quality=92, subsampling=0)
print("ok")
