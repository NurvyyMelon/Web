"""
16-Bit Harvest Moon: Friends of Mineral Town / Stardew Valley Asset Compiler.
Menghasilkan peta desa 16-bit organik (576x336), pohon berlapis 5-tone,
serta 9-slice UI frame kayu ek & perkamen RPG klasik dalam format PNG tajam.
"""
import math
import os
import random
from PIL import Image, ImageDraw

OUT_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "assets")
os.makedirs(OUT_DIR, exist_ok=True)

# === PALET 16-BIT HANGAT HARVEST MOON / STARDEW VALLEY (HUE-SHIFTED) ===
INK = (44, 24, 20, 255)        # Warm plum-espresso outline (bukan hitam dingin!)
INK_DARK = (32, 18, 16, 255)

G0 = (168, 214, 92, 255)       # Sunlit yellow-green highlight
G1 = (126, 190, 74, 255)       # Bright sunlit meadow
G2 = (94, 164, 64, 255)        # Lush mid grass
G3 = (64, 128, 56, 255)        # Shaded cool grass
G4 = (42, 88, 54, 255)         # Deep canopy teal-green shadow

D0 = (236, 206, 152, 255)      # Sunlit sand/dirt highlight
D1 = (209, 168, 114, 255)      # Warm ochre earth
D2 = (173, 126, 78, 255)       # Earth border
D3 = (128, 86, 52, 255)        # Deep earth edge

S0 = (235, 227, 210, 255)      # Warm limestone highlight
S1 = (212, 202, 184, 255)      # Flagstone light
S2 = (186, 175, 158, 255)      # Flagstone mid
S3 = (152, 141, 127, 255)      # Flagstone bevel shadow
S4 = (114, 103, 95, 255)       # Mortar line

W0 = (236, 184, 112, 255)      # Sunlit honey wood
W1 = (202, 138, 70, 255)       # Warm oak
W2 = (158, 98, 46, 255)        # Cedar mid
W3 = (112, 63, 30, 255)        # Walnut shadow
W4 = (68, 36, 20, 255)         # Deep timber

R0 = (242, 144, 96, 255)       # Terracotta highlight
R1 = (214, 96, 62, 255)        # Terracotta roof
R2 = (168, 62, 44, 255)        # Shaded terracotta
R3 = (115, 38, 32, 255)        # Deep eave roof

B0 = (132, 170, 208, 255)      # Slate roof highlight
B1 = (88, 122, 164, 255)       # Slate roof mid
B2 = (58, 84, 122, 255)        # Slate roof shade
B3 = (38, 54, 84, 255)         # Deep slate

C0 = (255, 246, 224, 255)      # Sunlit cream stucco
C1 = (242, 224, 192, 255)      # Cream plaster
C2 = (214, 190, 154, 255)      # Shaded stucco
C3 = (176, 148, 114, 255)      # Eave wall shadow

GOLD0 = (255, 242, 156, 255)
GOLD1 = (245, 198, 68, 255)
GOLD2 = (196, 134, 34, 255)

WIN_GLOW = (255, 238, 158, 255)
WIN_WARM = (242, 194, 98, 255)
BANNER_BLUE = (46, 86, 156, 255)
BANNER_DARK = (32, 58, 112, 255)

FLOWER_COLORS = [
    ((255, 248, 220, 255), (245, 196, 66, 255)),   # Daisy
    ((244, 122, 148, 255), (255, 226, 120, 255)),  # Pink blossom
    ((118, 182, 248, 255), (255, 248, 220, 255)),  # Bluebell
    ((252, 212, 82, 255), (222, 120, 44, 255)),    # Marigold
]


def put_px(px, w, h, x, y, col):
    ix, iy = int(x), int(y)
    if 0 <= ix < w and 0 <= iy < h:
        if col[3] == 255:
            px[ix, iy] = col
        else:
            bg = px[ix, iy]
            a = col[3] / 255.0
            px[ix, iy] = (
                int(col[0] * a + bg[0] * (1 - a)),
                int(col[1] * a + bg[1] * (1 - a)),
                int(col[2] * a + bg[2] * (1 - a)),
                255,
            )


def fill_rect(px, w, h, x, y, rw, rh, col):
    for yy in range(max(0, y), min(h, y + rh)):
        for xx in range(max(0, x), min(w, x + rw)):
            put_px(px, w, h, xx, yy, col)


def fill_ellipse(px, w, h, cx, cy, rx, ry, col, dither=False):
    for yy in range(int(cy - ry) - 1, int(cy + ry) + 2):
        for xx in range(int(cx - rx) - 1, int(cx + rx) + 2):
            if rx <= 0 or ry <= 0:
                continue
            d = ((xx - cx) / rx) ** 2 + ((yy - cy) / ry) ** 2
            if d <= 1.0:
                if not dither or ((xx + yy) & 1) == 0:
                    put_px(px, w, h, xx, yy, col)


def draw_wood_box(px, w, h, x, y, bw, bh, horizontal=True):
    fill_rect(px, w, h, x, y, bw, bh, INK)
    fill_rect(px, w, h, x + 1, y + 1, bw - 2, bh - 2, W2)
    fill_rect(px, w, h, x + 1, y + 1, bw - 2, 1, W0)
    fill_rect(px, w, h, x + 1, y + 2, bw - 2, 1, W1)
    fill_rect(px, w, h, x + 1, y + bh - 2, bw - 2, 1, W3)
    if horizontal:
        for py in range(y + 4, y + bh - 2, 4):
            fill_rect(px, w, h, x + 1, py, bw - 2, 1, W3)
            if py + 1 < y + bh - 2:
                fill_rect(px, w, h, x + 2, py + 1, bw - 4, 1, W1)
        for py in range(y + 2, y + bh - 2, 4):
            gx = x + 3 + ((py * 11) % max(2, bw - 8))
            fill_rect(px, w, h, gx, py, min(4, bw - 6), 1, W0)
    else:
        for xx in range(x + 4, x + bw - 2, 4):
            fill_rect(px, w, h, xx, y + 1, 1, bh - 2, W3)
            if xx + 1 < x + bw - 2:
                fill_rect(px, w, h, xx + 1, y + 2, 1, bh - 4, W1)


def draw_shingled_roof(px, w, h, x, y, rw, rh, ramp, gable_slope=6):
    """Atap genteng bersisik 16-bit khas Harvest Moon dengan tepi miring & bayangan."""
    c0, c1, c2, c3 = ramp
    for row in range(rh):
        yy = y + row
        # Miring lembut di bagian atas (trapesium atap pondok)
        inset = max(0, int((gable_slope - row) * 1.1)) if row < gable_slope else 0
        x0 = x + inset
        x1 = x + rw - inset
        # Outline kiri/kanan/atas
        put_px(px, w, h, x0, yy, INK)
        put_px(px, w, h, x1 - 1, yy, INK)
        if row == 0 or row == rh - 1:
            fill_rect(px, w, h, x0, yy, x1 - x0, 1, INK)
            continue
        if row == 1:
            fill_rect(px, w, h, x0 + 1, yy, x1 - x0 - 2, 1, c0)
            continue
        # Sisik genteng scalloped setiap 4 baris
        band = (row - 2) % 4
        offset = ((row - 2) // 4 % 2) * 3
        for xx in range(x0 + 1, x1 - 1):
            local = (xx + offset) % 6
            if band == 3:
                col = c3 if local in (0, 5) else c2
            elif band == 0:
                col = c0 if local in (2, 3) else c1
            elif band == 2:
                col = c2 if local in (0, 5) else c1
            else:
                col = c1
            # Highlight atas atap lebih hangat
            if row < rh // 3 and col == c1 and ((xx + row) % 3 == 0):
                col = c0
            # Eave bawah lebih gelap
            if row >= rh - 3:
                col = c3 if row == rh - 2 else c2
            put_px(px, w, h, xx, yy, col)
    # Trim kayu eave bawah
    fill_rect(px, w, h, x + 1, y + rh, rw - 2, 2, W3)
    fill_rect(px, w, h, x + 1, y + rh, rw - 2, 1, W1)
    fill_rect(px, w, h, x, y + rh + 2, rw, 1, INK)


def draw_window(px, w, h, x, y, ww=14, wh=14, flowerbox=True):
    fill_rect(px, w, h, x, y, ww, wh, INK)
    fill_rect(px, w, h, x + 1, y + 1, ww - 2, wh - 2, W2)
    fill_rect(px, w, h, x + 2, y + 2, ww - 4, wh - 4, WIN_WARM)
    # Kilau jendela hangat
    fill_rect(px, w, h, x + 3, y + 3, 4, 4, WIN_GLOW)
    fill_rect(px, w, h, x + 3, y + 3, 2, 2, C0)
    # Kusen silang
    fill_rect(px, w, h, x + ww // 2 - 1, y + 2, 2, wh - 4, W3)
    fill_rect(px, w, h, x + 2, y + wh // 2 - 1, ww - 4, 2, W3)
    # Kotak bunga kayu di bawah jendela (signature Harvest Moon!)
    if flowerbox:
        by = y + wh - 1
        fill_rect(px, w, h, x - 1, by, ww + 2, 5, INK)
        fill_rect(px, w, h, x, by + 1, ww, 3, W2)
        fill_rect(px, w, h, x, by + 1, ww, 1, W0)
        for fx in range(x + 1, x + ww - 1, 3):
            put_px(px, w, h, fx, by - 1, G2)
            put_px(px, w, h, fx + 1, by - 1, G1)
            put_px(px, w, h, fx, by - 2, (244, 114, 148, 255) if fx % 2 == 0 else GOLD1)


def draw_arched_door(px, w, h, x, y, dw, dh, double=False):
    fill_rect(px, w, h, x, y + 2, dw, dh - 2, INK)
    fill_rect(px, w, h, x + 2, y, dw - 4, 3, INK)
    fill_rect(px, w, h, x + 1, y + 3, dw - 2, dh - 4, W2)
    fill_rect(px, w, h, x + 3, y + 1, dw - 6, 3, W1)
    for px_x in range(x + 4, x + dw - 3, 4):
        fill_rect(px, w, h, px_x, y + 2, 1, dh - 3, W3)
    if double:
        mid = x + dw // 2
        fill_rect(px, w, h, mid, y + 1, 1, dh - 2, INK)
        fill_rect(px, w, h, mid - 3, y + dh // 2, 2, 2, GOLD1)
        fill_rect(px, w, h, mid + 2, y + dh // 2, 2, 2, GOLD1)
    else:
        fill_rect(px, w, h, x + dw - 5, y + dh // 2, 2, 2, GOLD1)


def draw_bush(px, w, h, cx, cy, rx=10, ry=7, berries=True):
    fill_ellipse(px, w, h, cx, cy + ry - 1, rx + 1, 3, (36, 76, 46, 140), dither=True)
    fill_ellipse(px, w, h, cx, cy, rx + 1, ry + 1, INK)
    fill_ellipse(px, w, h, cx, cy, rx, ry, G4)
    fill_ellipse(px, w, h, cx - 1, cy - 1, rx - 1, ry - 1, G3)
    fill_ellipse(px, w, h, cx - 2, cy - 2, rx - 3, ry - 2, G2)
    fill_ellipse(px, w, h, cx - 3, cy - 3, max(2, rx - 5), max(2, ry - 4), G1)
    fill_ellipse(px, w, h, cx + 3, cy - 2, max(2, rx - 6), max(2, ry - 4), G1)
    put_px(px, w, h, cx - 3, cy - 4, G0)
    put_px(px, w, h, cx + 2, cy - 3, G0)
    if berries:
        for bx, by in [(-3, 0), (2, -1), (4, 2), (-1, 2)]:
            put_px(px, w, h, cx + bx, cy + by, (244, 114, 142, 255))
            put_px(px, w, h, cx + bx + 1, cy + by, (255, 210, 220, 255))


def draw_flower(px, w, h, x, y, idx):
    petal, center = FLOWER_COLORS[idx % len(FLOWER_COLORS)]
    put_px(px, w, h, x, y + 2, G3)
    put_px(px, w, h, x + 1, y + 2, G4)
    put_px(px, w, h, x - 1, y, petal)
    put_px(px, w, h, x + 1, y, petal)
    put_px(px, w, h, x, y - 1, petal)
    put_px(px, w, h, x, y + 1, petal)
    put_px(px, w, h, x, y, center)


def build_tree_oak():
    """Pohon Oak 16-bit rimbun 56x64 gaya Harvest Moon FoMT / Stardew Valley."""
    w, h = 56, 64
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    px = img.load()

    # Bayangan lembut di tanah
    fill_ellipse(px, w, h, 28, 56, 18, 6, (32, 66, 42, 150), dither=True)

    # Batang oak melengkung dengan akar & kulit kayu bertekstur
    fill_rect(px, w, h, 22, 34, 12, 22, INK)
    fill_ellipse(px, w, h, 28, 55, 9, 3, INK)
    fill_rect(px, w, h, 23, 35, 10, 20, W2)
    fill_rect(px, w, h, 24, 35, 3, 19, W1)
    fill_rect(px, w, h, 25, 36, 1, 16, W0)
    fill_rect(px, w, h, 30, 35, 3, 20, W3)
    fill_rect(px, w, h, 31, 37, 2, 16, W4)
    # Akar melengkung & rumput pangkal
    fill_rect(px, w, h, 20, 54, 16, 2, W2)
    fill_rect(px, w, h, 21, 54, 4, 1, W1)
    put_px(px, w, h, 21, 56, G2)
    put_px(px, w, h, 34, 56, G2)

    # Cluster kanopi organik 5 lapis (bukan bulat kaku!)
    clusters = [
        (28, 13, 14, 10),
        (16, 22, 12, 10),
        (40, 22, 12, 10),
        (28, 26, 17, 11),
        (14, 31, 10, 8),
        (42, 31, 10, 8),
        (28, 34, 15, 7),
    ]
    for cx, cy, rx, ry in clusters:
        fill_ellipse(px, w, h, cx, cy, rx + 1, ry + 1, INK)
    for cx, cy, rx, ry in clusters:
        fill_ellipse(px, w, h, cx, cy, rx, ry, G4)
    for cx, cy, rx, ry in clusters:
        fill_ellipse(px, w, h, cx, cy - 2, max(3, rx - 1), max(3, ry - 2), G3)

    # Puff daun midtone & highlight sinar matahari atas-kiri
    puffs = [
        (27, 11, 11, 7),
        (16, 19, 9, 6),
        (38, 19, 9, 6),
        (28, 22, 13, 7),
        (15, 27, 7, 5),
        (40, 28, 7, 5),
        (26, 30, 10, 4),
    ]
    for cx, cy, rx, ry in puffs:
        fill_ellipse(px, w, h, cx, cy, rx, ry, G2)
    for cx, cy, rx, ry in puffs[:5]:
        fill_ellipse(px, w, h, cx - 1, cy - 2, max(2, rx - 3), max(2, ry - 3), G1)
    for cx, cy, rx, ry in puffs[:4]:
        fill_ellipse(px, w, h, cx - 2, cy - 3, max(2, rx - 6), max(1, ry - 4), G0)

    # Detail piksel helai daun & titik gelap celah kanopi
    rng = random.Random(42)
    for _ in range(28):
        lx = rng.randint(10, 44)
        ly = rng.randint(6, 24)
        if px[lx, ly] == G1:
            px[lx, ly] = G0
        elif px[lx, ly] == G2:
            px[lx, ly] = G1
    for _ in range(18):
        lx = rng.randint(12, 42)
        ly = rng.randint(24, 38)
        if px[lx, ly] == G3:
            px[lx, ly] = G4

    img.save(os.path.join(OUT_DIR, "tree_oak.png"))
    return img


def build_tree_pine():
    """Pohon pinus 16-bit rimbun 40x52."""
    w, h = 40, 52
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    px = img.load()

    fill_ellipse(px, w, h, 20, 46, 13, 4, (32, 66, 42, 150), dither=True)
    fill_rect(px, w, h, 16, 36, 8, 11, INK)
    fill_rect(px, w, h, 17, 37, 6, 9, W2)
    fill_rect(px, w, h, 18, 37, 2, 9, W1)

    P0 = (118, 186, 146, 255)
    P1 = (72, 142, 108, 255)
    P2 = (46, 102, 82, 255)
    P3 = (28, 66, 58, 255)

    tiers = [
        (5, 10, 9),
        (12, 18, 10),
        (20, 26, 11),
        (29, 34, 11),
    ]
    for ty, tw, th in tiers:
        for r_idx in range(th):
            frac = (r_idx + 1) / th
            cur_w = max(4, int(tw * (0.35 + 0.65 * frac)))
            x0 = (w - cur_w) // 2
            yy = ty + r_idx
            fill_rect(px, w, h, x0 - 1, yy, cur_w + 2, 1, INK)
            for xx in range(x0, x0 + cur_w):
                if r_idx == th - 1:
                    col = P3 if (xx % 3 != 0) else INK
                elif r_idx >= th - 3:
                    col = P3 if (xx + r_idx) % 2 == 0 else P2
                elif xx < w // 2 + 2 and r_idx < th // 2 + 1:
                    col = P0 if (xx + r_idx) % 3 == 0 else P1
                else:
                    col = P1 if xx < w // 2 + 4 else P2
                put_px(px, w, h, xx, yy, col)

    # Puncak & bintang kecil hangat
    fill_rect(px, w, h, 19, 2, 2, 3, GOLD1)
    put_px(px, w, h, 19, 2, GOLD0)

    img.save(os.path.join(OUT_DIR, "tree_pine.png"))
    return img


def build_village_map():
    """Peta desa 16-bit 576x336 bergaya Harvest Moon: FoMT / Stardew Valley."""
    W, H = 576, 336
    img = Image.new("RGBA", (W, H), G2)
    px = img.load()
    rng = random.Random(1337)

    # 1. PADANG RUMPUT 16-BIT BERTEKSTUR (variasi patch lembut & helai rumput)
    for y in range(H):
        for x in range(W):
            n = math.sin(x * 0.045) * math.cos(y * 0.05) + math.sin((x + y) * 0.025) * 0.5
            if n > 0.55:
                px[x, y] = G1
            elif n < -0.55:
                px[x, y] = G3
            else:
                px[x, y] = G2
    # Helai rumput halus
    for _ in range(1100):
        gx = rng.randint(2, W - 4)
        gy = rng.randint(2, H - 4)
        base = px[gx, gy]
        if base == G1:
            put_px(px, W, H, gx, gy, G0)
            put_px(px, W, H, gx, gy + 1, G2)
        elif base == G2:
            put_px(px, W, H, gx, gy, G1)
            put_px(px, W, H, gx + 1, gy + 1, G3)
        else:
            put_px(px, W, H, gx, gy, G2)

    # 2. ALUN-ALUN BATU ALAM ORGANIK (COBBLESTONE PLAZA + JALAN TANAH HANGAT)
    # Bentuk plaza melengkung natural (tidak kotak polos!)
    def in_plaza(x, y):
        if y < 6 or y > 304:
            return False
        if x < 92 or x > 556:
            return False
        # Pojok rumput kiri atas (Pet Cottage) & kanan atas (Notice garden)
        if x < 110 and y < 110:
            return False
        if x > 498 and y < 74:
            return False
        # Sudut membulat lembut
        if x < 104 and y > 286 and (104 - x) ** 2 + (y - 286) ** 2 > 144:
            return False
        if x > 540 and y > 286 and (x - 540) ** 2 + (y - 286) ** 2 > 144:
            return False
        return True

    # Pinggiran tanah hangat (dirt transition) di sekeliling plaza
    for y in range(4, 312):
        for x in range(84, 562):
            if in_plaza(x, y):
                continue
            # Cek dekat plaza
            near = False
            for dy in (-4, 0, 4):
                for dx in (-4, 0, 4):
                    if in_plaza(x + dx, y + dy):
                        near = True
                        break
                if near:
                    break
            if near:
                edge_noise = ((x * 13 + y * 7) % 5)
                px[x, y] = D2 if edge_noise < 2 else D1

    # Jalan tanah hangat dari Pet Cottage ke plaza
    for y in range(62, 108):
        for x in range(28, 106):
            if abs(y - 84) < 12 + int(math.sin(x * 0.12) * 3):
                d_edge = abs(y - 84)
                px[x, y] = D1 if d_edge < 9 else (D2 if ((x + y) % 2 == 0) else G2)
                if d_edge < 5 and (x * 7 + y * 13) % 11 == 0:
                    px[x, y] = D0

    # Paving batu alam Harvest Moon (ubin batu hangat bervariasi, mortar lembut, lumut)
    STONE_H = 14
    for row_i, sy in enumerate(range(6, 304, STONE_H)):
        x_cursor = 92 - ((row_i % 2) * 9)
        col_i = 0
        while x_cursor < 558:
            sw = 18 + ((row_i * 7 + col_i * 11) % 7)  # Lebar batu bervariasi 18..24px!
            col_i += 1
            x0, x1 = x_cursor, x_cursor + sw
            y0, y1 = sy, sy + STONE_H
            x_cursor += sw
            # Pilih tone batu hangat
            tone_id = (row_i * 5 + col_i * 3) % 4
            fill_c = S1 if tone_id in (0, 3) else S2
            for yy in range(y0, y1):
                for xx in range(x0, x1):
                    if not in_plaza(xx, yy):
                        continue
                    # Mortar & sudut batu membulat 1px (terlihat seperti batu potong tangan!)
                    is_top = (yy == y0)
                    is_bot = (yy == y1 - 1)
                    is_left = (xx == x0)
                    is_right = (xx == x1 - 1)
                    is_corner = (is_top or is_bot) and (is_left or is_right)
                    if is_top or is_left or is_corner:
                        px[xx, yy] = S4
                    elif yy == y0 + 1 or xx == x0 + 1:
                        px[xx, yy] = S0 if tone_id == 0 else S1
                    elif is_bot or is_right:
                        px[xx, yy] = S3
                    else:
                        px[xx, yy] = fill_c
                        # Bintik tekstur batu & sedikit lumut di pinggir
                        hval = (xx * 31 + yy * 17) % 37
                        if hval == 0:
                            px[xx, yy] = S0
                        elif hval == 5:
                            px[xx, yy] = S3
                        elif hval == 11 and (xx < 118 or xx > 530 or yy > 282):
                            px[xx, yy] = G3  # Lumut tepi batu!

    # Border batu curb berukir di tepi kiri plaza
    for cy in range(106, 294, 12):
        fill_rect(px, W, H, 88, cy, 6, 12, INK)
        fill_rect(px, W, H, 89, cy + 1, 4, 10, S1)
        fill_rect(px, W, H, 89, cy + 1, 2, 10, S0)
        fill_rect(px, W, H, 89, cy + 10, 4, 1, S3)

    # Karpet merah-emas menyambut di gerbang bawah tengah
    fill_rect(px, W, H, 292, 272, 60, 32, INK)
    fill_rect(px, W, H, 294, 273, 56, 30, (176, 42, 46, 255))
    fill_rect(px, W, H, 297, 273, 3, 30, GOLD1)
    fill_rect(px, W, H, 344, 273, 3, 30, GOLD1)
    for ry in range(276, 301, 5):
        fill_rect(px, W, H, 304, ry, 36, 1, (206, 62, 62, 255))

    # =========================================================================
    #  BANGUNAN 16-BIT HARVEST MOON (ATAP GENTENG, DINDING PLESTER + KAYU EK)
    # =========================================================================

    # 1. PET COTTAGE ("PETS") — Pojok Kiri Atas (x=10..86, y=10..70)
    if True:
        x, y = 10, 10
        fill_ellipse(px, W, H, x + 38, y + 58, 38, 6, (32, 66, 42, 150), dither=True)
        # Dinding kayu hangat + batu fondasi
        draw_wood_box(px, W, H, x + 6, y + 26, 64, 34, horizontal=True)
        fill_rect(px, W, H, x + 7, y + 54, 62, 5, S3)
        fill_rect(px, W, H, x + 7, y + 54, 62, 1, S1)
        # Pintu lengkung cozy
        draw_arched_door(px, W, H, x + 28, y + 36, 20, 23, double=False)
        fill_rect(px, W, H, x + 30, y + 38, 16, 20, (36, 22, 24, 255))
        # Jendela kecil samping + mangkuk air biru berkilau
        draw_window(px, W, H, x + 10, y + 34, 12, 12, flowerbox=False)
        fill_rect(px, W, H, x + 52, y + 48, 14, 7, INK)
        fill_rect(px, W, H, x + 53, y + 49, 12, 5, (58, 122, 198, 255))
        fill_rect(px, W, H, x + 54, y + 50, 10, 2, (152, 212, 252, 255))
        put_px(px, W, H, x + 56, y + 50, C0)
        # Atap genteng terracotta
        draw_shingled_roof(px, W, H, x, y, 76, 28, (R0, R1, R2, R3), gable_slope=8)
        # Cerobong asap batu kecil
        fill_rect(px, W, H, x + 56, y - 2, 10, 14, INK)
        fill_rect(px, W, H, x + 57, y - 1, 8, 12, S2)
        fill_rect(px, W, H, x + 57, y - 1, 3, 12, S0)

    # 2. WORKSHOP / TINKERER STALL ("UPGRADES" — Mechanic / Networking) x=106..196, y=38..108
    if True:
        x, y = 106, 38
        fill_rect(px, W, H, x + 2, y + 66, 88, 5, (86, 78, 74, 140))
        # Tiang kayu belakang + papan perkakas
        draw_wood_box(px, W, H, x + 6, y + 22, 78, 30, horizontal=True)
        # Rak perkakas & alat jaringan (palu, gergaji, kunci pas, gulungan kabel biru!)
        fill_rect(px, W, H, x + 13, y + 28, 10, 4, S0)
        fill_rect(px, W, H, x + 17, y + 32, 3, 11, W3)
        fill_rect(px, W, H, x + 28, y + 27, 16, 4, S1)
        fill_rect(px, W, H, x + 43, y + 27, 5, 7, W2)
        # Gulungan kabel LAN biru & kuning
        fill_ellipse(px, W, H, x + 58, y + 34, 5, 5, INK)
        fill_ellipse(px, W, H, x + 58, y + 34, 4, 4, (58, 152, 224, 255))
        fill_ellipse(px, W, H, x + 58, y + 34, 2, 2, W2)
        fill_ellipse(px, W, H, x + 71, y + 34, 5, 5, INK)
        fill_ellipse(px, W, H, x + 71, y + 34, 4, 4, GOLD1)
        fill_ellipse(px, W, H, x + 71, y + 34, 2, 2, W2)
        # Kanopi belang kain merah-krem ala pasar Harvest Moon!
        for ax in range(x + 2, x + 88, 8):
            stripe = R1 if ((ax - x) // 8) % 2 == 0 else C0
            shade = R2 if ((ax - x) // 8) % 2 == 0 else C2
            fill_rect(px, W, H, ax, y + 10, 8, 14, stripe)
            fill_rect(px, W, H, ax, y + 21, 8, 3, shade)
            fill_rect(px, W, H, ax + 1, y + 24, 6, 2, shade)
        fill_rect(px, W, H, x + 1, y + 9, 88, 2, INK)
        fill_rect(px, W, H, x + 1, y + 10, 1, 15, INK)
        fill_rect(px, W, H, x + 88, y + 10, 1, 15, INK)
        # Meja kerja kayu ek tebal
        draw_wood_box(px, W, H, x + 2, y + 46, 86, 9, horizontal=True)
        draw_wood_box(px, W, H, x + 5, y + 54, 80, 15, horizontal=True)
        # Toolbox merah di kanan meja
        fill_rect(px, W, H, x + 56, y + 54, 22, 13, INK)
        fill_rect(px, W, H, x + 57, y + 55, 20, 11, R1)
        fill_rect(px, W, H, x + 57, y + 55, 20, 2, R0)
        fill_rect(px, W, H, x + 63, y + 52, 8, 3, INK)
        fill_rect(px, W, H, x + 65, y + 60, 4, 2, GOLD1)

    # 3. STUDY / LIBRARY CABIN ("JOURNEY" — Archivist / Kuliah) x=212..314, y=6..76
    if True:
        x, y = 212, 6
        fill_rect(px, W, H, x + 2, y + 66, 98, 5, (86, 78, 74, 140))
        # Dinding plester krem + balok kayu ek half-timbered
        fill_rect(px, W, H, x + 4, y + 22, 94, 46, INK)
        fill_rect(px, W, H, x + 5, y + 23, 92, 44, C1)
        fill_rect(px, W, H, x + 5, y + 23, 92, 3, C3)
        # Balok kayu vertikal & horizontal
        for bx in (x + 5, x + 28, x + 70, x + 93):
            fill_rect(px, W, H, bx, y + 23, 4, 44, W2)
            fill_rect(px, W, H, bx, y + 23, 1, 44, W1)
        # Rak buku terbuka di tengah (ikonik!)
        fill_rect(px, W, H, x + 31, y + 28, 40, 24, INK)
        fill_rect(px, W, H, x + 32, y + 29, 38, 22, (62, 40, 32, 255))
        fill_rect(px, W, H, x + 32, y + 40, 38, 2, W2)
        # Buku warna-warni & piala emas & gulungan
        books = [(34, R1, 8), (38, BANNER_BLUE, 7), (42, G2, 9), (46, GOLD1, 7), (50, (148, 86, 178, 255), 8)]
        for bx, bc, bh in books:
            fill_rect(px, W, H, x + bx, y + 40 - bh, 3, bh, bc)
            put_px(px, W, H, x + bx, y + 40 - bh, C0)
        # Piala mini
        fill_rect(px, W, H, x + 58, y + 33, 6, 4, GOLD1)
        fill_rect(px, W, H, x + 60, y + 37, 2, 3, GOLD2)
        # Meja konter depan
        draw_wood_box(px, W, H, x + 30, y + 51, 42, 16, horizontal=True)
        # Jendela kiri & kanan dengan kotak bunga
        draw_window(px, W, H, x + 10, y + 32, 14, 14, flowerbox=True)
        draw_window(px, W, H, x + 76, y + 32, 14, 14, flowerbox=True)
        # Atap genteng hangat (terracotta)
        draw_shingled_roof(px, W, H, x, y, 102, 24, (R0, R1, R2, R3), gable_slope=7)

    # 4. GRAND GUILD HALL ("PROJECTS" — Instructor) x=334..490, y=6..94
    if True:
        x, y = 334, 6
        fill_rect(px, W, H, x + 4, y + 84, 148, 6, (86, 78, 74, 145))
        # Dinding krem megah + fondasi batu potong
        fill_rect(px, W, H, x + 4, y + 26, 148, 60, INK)
        fill_rect(px, W, H, x + 5, y + 27, 146, 42, C1)
        fill_rect(px, W, H, x + 5, y + 27, 146, 4, C3)
        # Tekstur bata halus pada plester
        for by in range(y + 34, y + 66, 6):
            for bx in range(x + 12 + (by % 2) * 7, x + 144, 18):
                fill_rect(px, W, H, bx, by, 7, 2, C2)
        # Fondasi batu potong
        fill_rect(px, W, H, x + 5, y + 69, 146, 16, S2)
        fill_rect(px, W, H, x + 5, y + 68, 146, 2, S4)
        for sx in range(x + 14, x + 148, 14):
            fill_rect(px, W, H, sx, y + 70, 1, 15, S4)
            fill_rect(px, W, H, sx + 1, y + 70, 5, 2, S0)
        # Pilar kayu ek
        for px_col in (x + 5, x + 54, x + 98, x + 147):
            fill_rect(px, W, H, px_col, y + 27, 4, 58, W2)
            fill_rect(px, W, H, px_col + 1, y + 27, 1, 58, W0)
        # Pintu ganda kayu besar + anak tangga batu
        draw_arched_door(px, W, H, x + 60, y + 40, 36, 45, double=True)
        fill_rect(px, W, H, x + 56, y + 84, 44, 5, INK)
        fill_rect(px, W, H, x + 57, y + 85, 42, 3, S0)
        # Jendela hangat dengan kotak bunga
        draw_window(px, W, H, x + 22, y + 38, 18, 18, flowerbox=True)
        draw_window(px, W, H, x + 116, y + 38, 18, 18, flowerbox=True)
        # Dua panji biru-emas kerajaan di kiri-kanan
        for bx in (x + 10, x + 136):
            fill_rect(px, W, H, bx, y + 34, 10, 30, INK)
            fill_rect(px, W, H, bx + 1, y + 35, 8, 26, BANNER_BLUE)
            fill_rect(px, W, H, bx + 1, y + 57, 8, 4, BANNER_DARK)
            fill_rect(px, W, H, bx + 4, y + 42, 2, 12, GOLD1)
            fill_rect(px, W, H, bx + 3, y + 46, 4, 4, GOLD0)
        # Atap genteng biru slate megah!
        draw_shingled_roof(px, W, H, x, y, 156, 28, (B0, B1, B2, B3), gable_slope=9)
        # Lencana emas di atap tengah
        fill_rect(px, W, H, x + 70, y + 8, 16, 12, INK)
        fill_rect(px, W, H, x + 71, y + 9, 14, 10, GOLD1)
        fill_rect(px, W, H, x + 73, y + 11, 10, 6, GOLD0)

    # 5. PAPAN PENGUMUMAN TAMAN KANAN ATAS (x=506..560, y=14..56)
    if True:
        x, y = 506, 14
        fill_rect(px, W, H, x + 8, y + 32, 5, 12, W3)
        fill_rect(px, W, H, x + 41, y + 32, 5, 12, W3)
        draw_wood_box(px, W, H, x, y + 4, 54, 30, horizontal=True)
        fill_rect(px, W, H, x + 4, y + 8, 46, 22, (206, 162, 108, 255))
        # Catatan warna-warni tertempel
        fill_rect(px, W, H, x + 8, y + 11, 12, 12, C0)
        fill_rect(px, W, H, x + 23, y + 10, 12, 10, (214, 236, 255, 255))
        fill_rect(px, W, H, x + 31, y + 17, 14, 10, (255, 224, 232, 255))
        put_px(px, W, H, x + 13, y + 11, R1)
        put_px(px, W, H, x + 28, y + 10, G2)
        draw_bush(px, W, H, x + 50, y + 46, 11, 7, berries=True)

    # 6. BANGKU TAMAN KAYU EK (dekat api unggun & sisi kanan plaza)
    def draw_park_bench(bx, by, vertical=True):
        if vertical:
            fill_rect(px, W, H, bx + 2, by + 2, 14, 48, (86, 78, 74, 120))
            draw_wood_box(px, W, H, bx, by, 14, 48, horizontal=False)
            fill_rect(px, W, H, bx + 1, by + 8, 12, 2, W4)
            fill_rect(px, W, H, bx + 1, by + 38, 12, 2, W4)
        else:
            fill_rect(px, W, H, bx + 2, by + 2, 42, 14, (86, 78, 74, 120))
            draw_wood_box(px, W, H, bx, by, 42, 14, horizontal=True)
            fill_rect(px, W, H, bx + 6, by + 1, 2, 12, W4)
            fill_rect(px, W, H, bx + 34, by + 1, 2, 12, W4)

    draw_park_bench(168, 144, vertical=True)
    draw_park_bench(244, 198, vertical=False)
    draw_park_bench(446, 144, vertical=True)
    draw_park_bench(470, 144, vertical=True)
    draw_park_bench(494, 144, vertical=True)

    # 7. KOTAK PETI, MAILBOX & DELIVERY CORNER ("CONTACT" — Crate Keeper) x=474..542, y=236..282
    if True:
        x, y = 474, 240
        fill_rect(px, W, H, x + 2, y + 36, 62, 5, (86, 78, 74, 130))
        draw_wood_box(px, W, H, x, y + 24, 62, 14, horizontal=True)
        # Peti kayu & peti harta berwarna hangat
        # Peti ungu
        fill_rect(px, W, H, x + 4, y + 10, 19, 17, INK)
        fill_rect(px, W, H, x + 5, y + 11, 17, 15, (124, 72, 168, 255))
        fill_rect(px, W, H, x + 5, y + 11, 17, 4, (164, 108, 208, 255))
        fill_rect(px, W, H, x + 12, y + 16, 4, 4, GOLD1)
        # Peti merah-emas atas
        fill_rect(px, W, H, x + 21, y, 20, 17, INK)
        fill_rect(px, W, H, x + 22, y + 1, 18, 15, R1)
        fill_rect(px, W, H, x + 22, y + 1, 18, 4, R0)
        fill_rect(px, W, H, x + 29, y + 7, 4, 4, GOLD0)
        # Peti hijau
        fill_rect(px, W, H, x + 39, y + 10, 19, 17, INK)
        fill_rect(px, W, H, x + 40, y + 11, 17, 15, G3)
        fill_rect(px, W, H, x + 40, y + 11, 17, 4, G1)
        fill_rect(px, W, H, x + 47, y + 16, 4, 4, GOLD1)
        # Kotak pos kayu kecil (Harvest Moon mailbox!)
        mx, my = x - 14, y + 12
        fill_rect(px, W, H, mx + 4, my + 12, 4, 14, W3)
        fill_rect(px, W, H, mx, my, 12, 13, INK)
        fill_rect(px, W, H, mx + 1, my + 1, 10, 11, R1)
        fill_rect(px, W, H, mx + 1, my + 1, 10, 3, R0)
        fill_rect(px, W, H, mx + 3, my + 5, 6, 2, C0)

    # 8. PAPAN PENGUMUMAN KAYU HANGAT DI BAWAH KIRI PLAZA (x=196..258, y=236..274)
    if True:
        x, y = 198, 236
        fill_rect(px, W, H, x + 10, y + 32, 5, 11, W3)
        fill_rect(px, W, H, x + 47, y + 32, 5, 11, W3)
        draw_wood_box(px, W, H, x, y, 62, 34, horizontal=True)
        fill_rect(px, W, H, x + 4, y + 4, 54, 26, C0)
        fill_rect(px, W, H, x + 4, y + 28, 54, 2, C2)
        # Sedikit bunga di kaki papan
        draw_bush(px, W, H, x - 4, y + 38, 8, 5, berries=True)

    # 9. LAMPU LENTERA DESA DENGAN CAHAYA HANGAT
    def draw_lantern(lx, ly):
        fill_ellipse(px, W, H, lx + 4, ly + 30, 12, 6, (255, 232, 138, 70), dither=True)
        fill_rect(px, W, H, lx + 3, ly + 6, 4, 28, INK)
        fill_rect(px, W, H, lx + 4, ly + 7, 2, 26, W3)
        fill_rect(px, W, H, lx + 1, ly + 31, 8, 4, S3)
        fill_rect(px, W, H, lx - 5, ly + 4, 12, 3, INK)
        fill_rect(px, W, H, lx - 6, ly + 7, 7, 7, INK)
        fill_rect(px, W, H, lx - 5, ly + 8, 5, 5, WIN_GLOW)
        put_px(px, W, H, lx - 3, ly + 9, C0)

    draw_lantern(536, 152)
    draw_lantern(266, 256)
    draw_lantern(376, 256)

    # 10. PAGAR KAYU DESA RUSTIC & GERBANG BUNGA "ADDIN'S HUB" DI BAWAH
    fy = 298
    fill_rect(px, W, H, 0, fy + 21, W, 4, (42, 88, 54, 150))
    for fx in range(0, W, 14):
        if 290 <= fx <= 346:
            continue  # Buka untuk karpet gerbang
        draw_wood_box(px, W, H, fx, fy, 13, 22, horizontal=False)
        put_px(px, W, H, fx + 6, fy + 6, S0)
        put_px(px, W, H, fx + 6, fy + 16, S0)
    fill_rect(px, W, H, 0, fy + 5, 290, 3, W3)
    fill_rect(px, W, H, 0, fy + 15, 290, 3, W3)
    fill_rect(px, W, H, 354, fy + 5, W - 354, 3, W3)
    fill_rect(px, W, H, 354, fy + 15, W - 354, 3, W3)

    # Gerbang kayu berhias bunga & bendera pesta
    gx, gy, gw = 274, 244, 96
    draw_wood_box(px, W, H, gx, gy + 8, 12, 54, horizontal=False)
    draw_wood_box(px, W, H, gx + gw - 12, gy + 8, 12, 54, horizontal=False)
    draw_wood_box(px, W, H, gx - 4, gy + 4, gw + 8, 10, horizontal=True)
    # Ranting daun & bunga merambat di gerbang
    draw_bush(px, W, H, gx + 4, gy + 12, 7, 5, berries=True)
    draw_bush(px, W, H, gx + gw - 4, gy + 12, 7, 5, berries=True)
    # Bintang emas di puncak
    sx = gx + gw // 2
    fill_rect(px, W, H, sx - 4, gy - 3, 9, 9, INK)
    fill_rect(px, W, H, sx - 3, gy - 2, 7, 7, GOLD1)
    fill_rect(px, W, H, sx - 1, gy, 3, 3, GOLD0)
    # Bendera bunting warna hangat
    bunting = [GOLD1, R1, G1, BANNER_BLUE, GOLD1, R1, G1]
    for i, bc in enumerate(bunting):
        fx = gx + 14 + i * 10
        ffy = gy + 14 + (2 if i == 3 else (1 if i in (2, 4) else 0))
        fill_rect(px, W, H, fx, ffy, 7, 6, INK)
        fill_rect(px, W, H, fx + 1, ffy, 5, 4, bc)
        fill_rect(px, W, H, fx + 2, ffy + 4, 3, 1, bc)
    # Plakat kayu nama hub
    draw_wood_box(px, W, H, gx + 12, gy + 22, gw - 24, 14, horizontal=True)
    fill_rect(px, W, H, gx + 15, gy + 25, gw - 30, 8, C0)

    # 11. SEMAK RIMBUN & BUNGA LIAR DI SEKITAR RUMPUT TEPI
    bushes = [
        (22, 106, 12, 8), (66, 168, 11, 7), (26, 280, 12, 8),
        (554, 102, 12, 8), (558, 212, 11, 7), (546, 286, 12, 7)
    ]
    for bx, by, brx, bry in bushes:
        draw_bush(px, W, H, bx, by, brx, bry, berries=True)

    flowers = [
        (18, 92), (56, 118), (74, 142), (24, 184), (66, 204), (72, 266),
        (16, 264), (52, 284), (520, 62), (552, 76), (556, 134), (48, 326), (420, 326)
    ]
    for idx, (fx, fy_p) in enumerate(flowers):
        draw_flower(px, W, H, fx, fy_p, idx)

    img.save(os.path.join(OUT_DIR, "village_map.png"))
    return img


def build_ui_frames():
    """Buat 9-slice PNG asli bergaya bingkai kayu ek & perkamen Harvest Moon / Stardew Valley!"""
    # 1. Modal Frame 48x48 (slice = 16px): bingkai kayu ek berukir + paku kuningan + isi perkamen hangat
    img = Image.new("RGBA", (48, 48), (0, 0, 0, 0))
    px = img.load()
    for y in range(48):
        for x in range(48):
            dx = min(x, 47 - x)
            dy = min(y, 47 - y)
            if dx + dy < 3:
                continue
            if dx == 0 or dy == 0 or (dx + dy == 3):
                px[x, y] = INK
            elif y == 1 or x == 1:
                px[x, y] = W0
            elif y == 46 or x == 46:
                px[x, y] = W4
            elif dx < 6 or dy < 6:
                # Kayu ek rapi (bevel atas/kiri terang, bawah/kanan gelap, serat lurus lembut)
                if y == 2 or x == 2:
                    px[x, y] = W1
                elif y == 45 or x == 45:
                    px[x, y] = W3
                else:
                    grain = (x % 9 == 0) if (y < 6 or y >= 42) else (y % 9 == 0)
                    px[x, y] = W2 if grain else W1
            elif dx == 6 or dy == 6:
                px[x, y] = INK
            elif y == 7 or x == 7:
                px[x, y] = (224, 188, 128, 255)
            elif y == 40 or x == 40:
                px[x, y] = (255, 250, 232, 255)
            else:
                # Isi perkamen krim hangat halus tanpa pola diagonal
                px[x, y] = (250, 237, 205, 255)

    # Paku kuningan di 4 sudut bingkai kayu!
    for cx, cy in [(3, 3), (42, 3), (3, 42), (42, 42)]:
        fill_rect(px, 48, 48, cx, cy, 3, 3, GOLD2)
        fill_rect(px, 48, 48, cx, cy, 2, 2, GOLD1)
        put_px(px, 48, 48, cx, cy, GOLD0)
    img.save(os.path.join(OUT_DIR, "ui_parchment_frame.png"))

    # 2. Recessed Parchment Card Frame 36x36 (slice = 12px)
    cimg = Image.new("RGBA", (36, 36), (0, 0, 0, 0))
    cpx = cimg.load()
    for y in range(36):
        for x in range(36):
            dx = min(x, 35 - x)
            dy = min(y, 35 - y)
            if dx + dy < 2:
                continue
            if dx == 0 or dy == 0 or dx + dy == 2:
                cpx[x, y] = W3
            elif dx == 1 or dy == 1:
                cpx[x, y] = (212, 178, 122, 255) if (y < 18 or x < 18) else (255, 248, 226, 255)
            else:
                cpx[x, y] = (254, 246, 222, 255)
    cimg.save(os.path.join(OUT_DIR, "ui_wood_card.png"))

    # 3. 9-Slice Carved Pixel Buttons 30x30 (slice = 10px)
    btn_themes = {
        "wood":  (W0, W1, W2, W3),
        "gold":  (GOLD0, GOLD1, (226, 166, 44, 255), GOLD2),
        "green": (G0, G1, G2, G3),
        "red":   (R0, R1, R2, R3),
        "blue":  (B0, B1, B2, B3),
        "cream": (C0, (246, 228, 190, 255), C2, C3),
    }
    for name, (t0, t1, t2, t3) in btn_themes.items():
        bimg = Image.new("RGBA", (30, 30), (0, 0, 0, 0))
        bpx = bimg.load()
        for y in range(30):
            for x in range(30):
                dx = min(x, 29 - x)
                dy = min(y, 29 - y)
                if dx + dy < 2:
                    continue
                if dx == 0 or dy == 0 or dx + dy == 2:
                    bpx[x, y] = INK
                elif y == 1 or x == 1:
                    bpx[x, y] = t0
                elif y >= 27:
                    bpx[x, y] = t3
                elif y >= 25 or x >= 27:
                    bpx[x, y] = t2
                else:
                    bpx[x, y] = t1
        bimg.save(os.path.join(OUT_DIR, f"ui_btn_{name}.png"))


if __name__ == "__main__":
    build_tree_oak()
    build_tree_pine()
    build_village_map()
    build_ui_frames()
    print("Compiled all 16-bit Harvest Moon / Stardew Valley PNG assets into:", OUT_DIR)
