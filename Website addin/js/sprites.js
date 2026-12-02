/**
 * ============================================================================
 *  AUTHENTIC PIXEL-ART SPRITE & BITMAP FONT ENGINE
 *  Semua sprite, tile, pohon, hewan, api unggun, karakter chibi, dan teks
 *  digambar pixel-per-pixel pada grid 1px murni (tanpa anti-aliasing/vektor).
 * ============================================================================
 */
window.PixelSprites = (function () {
  const INK = "#2c1814";
  const cache = new Map();

  function makeCanvas(w, h) {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const ctx = c.getContext("2d");
    ctx.imageSmoothingEnabled = false;
    return { c, ctx };
  }

  function px(ctx, x, y, color, w = 1, h = 1) {
    ctx.fillStyle = color;
    ctx.fillRect(x | 0, y | 0, w | 0, h | 0);
  }

  // =========================================================================
  //  CRISP 3x5 / 5x7 PIXEL BITMAP FONT (agar teks di peta 100% pixel tajam!)
  // =========================================================================
  const FONT_5X7 = {
    A: ["01110","10001","10001","11111","10001","10001","10001"],
    B: ["11110","10001","10001","11110","10001","10001","11110"],
    C: ["01110","10001","10000","10000","10000","10001","01110"],
    D: ["11110","10001","10001","10001","10001","10001","11110"],
    E: ["11111","10000","10000","11110","10000","10000","11111"],
    F: ["11111","10000","10000","11110","10000","10000","10000"],
    G: ["01110","10001","10000","10111","10001","10001","01110"],
    H: ["10001","10001","10001","11111","10001","10001","10001"],
    I: ["01110","00100","00100","00100","00100","00100","01110"],
    J: ["00111","00010","00010","00010","10010","10010","01100"],
    K: ["10001","10010","10100","11000","10100","10010","10001"],
    L: ["10000","10000","10000","10000","10000","10000","11111"],
    M: ["10001","11011","10101","10101","10001","10001","10001"],
    N: ["10001","11001","10101","10011","10001","10001","10001"],
    O: ["01110","10001","10001","10001","10001","10001","01110"],
    P: ["11110","10001","10001","11110","10000","10000","10000"],
    Q: ["01110","10001","10001","10001","10101","10010","01101"],
    R: ["11110","10001","10001","11110","10100","10010","10001"],
    S: ["01111","10000","10000","01110","00001","00001","11110"],
    T: ["11111","00100","00100","00100","00100","00100","00100"],
    U: ["10001","10001","10001","10001","10001","10001","01110"],
    V: ["10001","10001","10001","10001","10001","01010","00100"],
    W: ["10001","10001","10001","10101","10101","11011","10001"],
    X: ["10001","10001","01010","00100","01010","10001","10001"],
    Y: ["10001","10001","01010","00100","00100","00100","00100"],
    Z: ["11111","00001","00010","00100","01000","10000","11111"],
    0: ["01110","10011","10101","10101","11001","10001","01110"],
    1: ["00100","01100","00100","00100","00100","00100","01110"],
    2: ["01110","10001","00001","00110","01000","10000","11111"],
    3: ["11110","00001","00001","01110","00001","00001","11110"],
    4: ["00010","00110","01010","10010","11111","00010","00010"],
    5: ["11111","10000","11110","00001","00001","10001","01110"],
    6: ["01110","10000","11110","10001","10001","10001","01110"],
    7: ["11111","00001","00010","00100","01000","01000","01000"],
    8: ["01110","10001","10001","01110","10001","10001","01110"],
    9: ["01110","10001","10001","01111","00001","00010","01100"],
    "!": ["00100","00100","00100","00100","00100","00000","00100"],
    "?": ["01110","10001","00010","00100","00100","00000","00100"],
    "'": ["00100","00100","01000","00000","00000","00000","00000"],
    "[": ["01110","01000","01000","01000","01000","01000","01110"],
    "]": ["01110","00010","00010","00010","00010","00010","01110"],
    "-": ["00000","00000","00000","11111","00000","00000","00000"],
    "/": ["00001","00010","00010","00100","01000","01000","10000"],
    ".": ["00000","00000","00000","00000","00000","01100","01100"],
    " ": ["00000","00000","00000","00000","00000","00000","00000"]
  };

  /**
   * Gambar teks bitmap 5x7 murni dengan 1px outline hitam tajam.
   */
  function drawBitmapText(ctx, text, cx, cy, color = "#ffffff", outline = INK, scale = 1) {
    const str = String(text || "").toUpperCase();
    const charW = 6 * scale;
    const totalW = str.length * charW - scale;
    const startX = Math.round(cx - totalW / 2);
    const startY = Math.round(cy - (7 * scale) / 2);

    // 1. Outline 1px di 4 arah + diagonal bawah
    if (outline) {
      ctx.fillStyle = outline;
      for (let i = 0; i < str.length; i++) {
        const glyph = FONT_5X7[str[i]] || FONT_5X7[" "];
        const gx = startX + i * charW;
        for (let r = 0; r < 7; r++) {
          for (let col = 0; col < 5; col++) {
            if (glyph[r][col] === "1") {
              const bx = gx + col * scale;
              const by = startY + r * scale;
              ctx.fillRect(bx - scale, by, scale, scale);
              ctx.fillRect(bx + scale, by, scale, scale);
              ctx.fillRect(bx, by - scale, scale, scale);
              ctx.fillRect(bx, by + scale, scale, scale);
              ctx.fillRect(bx + scale, by + scale, scale, scale);
            }
          }
        }
      }
    }

    // 2. Isi huruf utama
    ctx.fillStyle = color;
    for (let i = 0; i < str.length; i++) {
      const glyph = FONT_5X7[str[i]] || FONT_5X7[" "];
      const gx = startX + i * charW;
      for (let r = 0; r < 7; r++) {
        for (let col = 0; col < 5; col++) {
          if (glyph[r][col] === "1") {
            ctx.fillRect(gx + col * scale, startY + r * scale, scale, scale);
          }
        }
      }
    }
  }

  /**
   * Preset warna karakter chibi detail (rambut berlapis, mata berkilau, aksesoris).
   */
  const PRESETS = {
    host: {
      skin: "#ffdcc4", skinShade: "#e8b392",
      hair: "#23202e", hairMid: "#39344a", hairLight: "#5c5573",
      eye: "#e11d48", eyeLight: "#fda4af",
      shirt: "#1e2948", shirtShade: "#131a30", shirtAccent: "#f8fafc",
      pants: "#232736", shoes: "#4f3224",
      accessory: "headband", accColor: "#dc2626", accShade: "#991b1b"
    },
    mechanic: {
      skin: "#ffd7bc", skinShade: "#e4ab87",
      hair: "#d96b27", hairMid: "#f08532", hairLight: "#fbbf24",
      eye: "#2563eb", eyeLight: "#93c5fd",
      shirt: "#496b45", shirtShade: "#334c30", shirtAccent: "#e2b25c",
      pants: "#334155", shoes: "#5c3b28",
      accessory: "beanie", accColor: "#33394d", accShade: "#1e2230"
    },
    instructor: {
      skin: "#ffe0c8", skinShade: "#e6b493",
      hair: "#593b2b", hairMid: "#78513c", hairLight: "#9e6f56",
      eye: "#1d4ed8", eyeLight: "#93c5fd",
      shirt: "#2c4a7a", shirtShade: "#1c3154", shirtAccent: "#fbbf24",
      pants: "#1e293b", shoes: "#2c2420",
      accessory: "helmetPonytail", accColor: "#4e6e58", accShade: "#314a39"
    },
    archivist: {
      skin: "#ffe0c8", skinShade: "#e5b291",
      hair: "#262534", hairMid: "#3e3c52", hairLight: "#605d7a",
      eye: "#7c3aed", eyeLight: "#c4b5fd",
      shirt: "#3f3330", shirtShade: "#29201e", shirtAccent: "#dc2626",
      pants: "#2b303d", shoes: "#4d3224",
      accessory: "cap", accColor: "#b91c1c", accShade: "#7f1d1d"
    },
    petkeeper: {
      skin: "#ffe4cf", skinShade: "#e9bc9c",
      hair: "#eab83b", hairMid: "#f6d258", hairLight: "#fef08a",
      eye: "#16a34a", eyeLight: "#86efac",
      shirt: "#4a5a6b", shirtShade: "#323f4d", shirtAccent: "#f1f5f9",
      pants: "#374151", shoes: "#63412c",
      accessory: "spiky", accColor: "#eab83b", accShade: "#b45309"
    },
    cratekeeper: {
      skin: "#ffe2cc", skinShade: "#e6b493",
      hair: "#6b442b", hairMid: "#8c5c3d", hairLight: "#b37c59",
      eye: "#0284c7", eyeLight: "#7dd3fc",
      shirt: "#1f2937", shirtShade: "#111827", shirtAccent: "#60a5fa",
      pants: "#27272a", shoes: "#e5e7eb",
      accessory: "messy", accColor: "#6b442b", accShade: "#472c1a"
    },
    player_twin: {
      label: "Twin-Tail Gold",
      skin: "#ffe3ce", skinShade: "#e9ba9a",
      hair: "#eab93e", hairMid: "#f8d463", hairLight: "#fef9b5",
      eye: "#2563eb", eyeLight: "#93c5fd",
      shirt: "#f8fafc", shirtShade: "#cbd5e1", shirtAccent: "#f43f5e",
      pants: "#334155", shoes: "#7c4a33",
      accessory: "twintails", accColor: "#ef4444", accShade: "#b91c1c"
    },
    player_pink: {
      label: "Pastel Beanie",
      skin: "#ffe3ce", skinShade: "#e9ba9a",
      hair: "#ec7fa6", hairMid: "#f6a5c2", hairLight: "#fce7f3",
      eye: "#7c3aed", eyeLight: "#ddd6fe",
      shirt: "#4338ca", shirtShade: "#312e81", shirtAccent: "#f9a8d4",
      pants: "#1e1b4b", shoes: "#475569",
      accessory: "beanie", accColor: "#e2e8f0", accShade: "#94a3b8"
    },
    player_hero: {
      label: "Red Bandana",
      skin: "#ffdec7", skinShade: "#e8b392",
      hair: "#1f2937", hairMid: "#374151", hairLight: "#6b7280",
      eye: "#0284c7", eyeLight: "#7dd3fc",
      shirt: "#0f766e", shirtShade: "#115e59", shirtAccent: "#fde047",
      pants: "#1e293b", shoes: "#5c3b28",
      accessory: "headband", accColor: "#ef4444", accShade: "#991b1b"
    },
    player_cap: {
      label: "Explorer Cap",
      skin: "#ffdbc2", skinShade: "#e5ae8c",
      hair: "#5c3a21", hairMid: "#7d5131", hairLight: "#a6724c",
      eye: "#16a34a", eyeLight: "#86efac",
      shirt: "#ea580c", shirtShade: "#9a3412", shirtAccent: "#fef08a",
      pants: "#1e3a5f", shoes: "#3f2c22",
      accessory: "cap", accColor: "#2563eb", accShade: "#1d4ed8"
    }
  };

  /**
   * Gambar sprite chibi 24x28 dengan siluet kepala melengkung pixel, rambut berlapis,
   * mata anime pixel berkilau, dan animasi jalan 4 frame.
   */
  function getCharacterSprite(presetKey, dir = "down", frame = 0) {
    const key = `char_${presetKey}_${dir}_${frame}`;
    if (cache.has(key)) return cache.get(key);

    const p = PRESETS[presetKey] || PRESETS.player_twin;
    const { c, ctx } = makeCanvas(24, 28);

    const isSit = frame === 4;
    const bob = isSit ? 2 : (frame === 1 || frame === 2 ? -1 : 0);
    const isLeft = dir === "left";
    const isRight = dir === "right";
    const isUp = dir === "up";
    const legL = frame === 1 ? -1 : frame === 2 ? 1 : 0;
    const legR = frame === 1 ? 1 : frame === 2 ? -1 : 0;

    // --- Rambut belakang (Twin-tails / Ponytail) ---
    if (p.accessory === "twintails") {
      // Kuncir kiri bergelombang
      px(ctx, 2, 10 + bob, INK, 4, 11);
      px(ctx, 1, 13 + bob, INK, 2, 7);
      px(ctx, 3, 11 + bob, p.hair, 2, 9);
      px(ctx, 2, 14 + bob, p.hairMid, 2, 5);
      px(ctx, 3, 12 + bob, p.hairLight, 1, 3);
      // Kuncir kanan
      px(ctx, 18, 10 + bob, INK, 4, 11);
      px(ctx, 21, 13 + bob, INK, 2, 7);
      px(ctx, 19, 11 + bob, p.hair, 2, 9);
      px(ctx, 20, 14 + bob, p.hairMid, 2, 5);
      px(ctx, 20, 12 + bob, p.hairLight, 1, 3);
      // Pita merah kecil
      px(ctx, 4, 9 + bob, p.accColor, 2, 2);
      px(ctx, 18, 9 + bob, p.accColor, 2, 2);
    } else if (p.accessory === "helmetPonytail") {
      const tx = isLeft ? 17 : 16;
      px(ctx, tx, 11 + bob, INK, 5, 9);
      px(ctx, tx + 1, 12 + bob, p.hair, 3, 7);
      px(ctx, tx + 2, 13 + bob, p.hairMid, 2, 4);
      px(ctx, tx + 2, 13 + bob, p.hairLight, 1, 2);
    }

    // --- Kaki & Sepatu (berdiri/jalan vs pose duduk manis di bangku!) ---
    if (isSit) {
      // Kaki ditekuk ke depan/samping saat duduk
      const sx = isLeft ? -1 : isRight ? 1 : 0;
      px(ctx, 6 + sx, 23, INK, 5, 4);
      px(ctx, 7 + sx, 24, p.pants, 3, 2);
      px(ctx, 7 + sx, 25, p.shoes, 3, 1);

      px(ctx, 13 + sx, 23, INK, 5, 4);
      px(ctx, 14 + sx, 24, p.pants, 3, 2);
      px(ctx, 14 + sx, 25, p.shoes, 3, 1);
    } else {
      const fy = 23;
      const lOff = Math.min(0, legL);
      const rOff = Math.min(0, legR);
      px(ctx, 7, fy - 1 + lOff, INK, 4, 5);
      px(ctx, 8, fy + lOff, p.pants, 2, 2);
      px(ctx, 8, fy + 2 + lOff, p.shoes, 2, 1);

      px(ctx, 13, fy - 1 + rOff, INK, 4, 5);
      px(ctx, 14, fy + rOff, p.pants, 2, 2);
      px(ctx, 14, fy + 2 + rOff, p.shoes, 2, 1);
    }

    // --- Badan (Torso ber-shading & kerah) ---
    const by = 16 + bob;
    px(ctx, 6, by, INK, 12, 8);
    px(ctx, 7, by + 1, p.shirt, 10, 6);
    px(ctx, 7, by + 5, p.shirtShade, 10, 2);
    px(ctx, 7, by + 1, p.shirtShade, 1, 6);
    px(ctx, 16, by + 1, p.shirtShade, 1, 6);
    if (!isUp) {
      px(ctx, 10, by + 1, p.shirtAccent, 4, 1);
      px(ctx, 11, by + 2, p.shirtAccent, 2, 3);
      px(ctx, 11, by + 5, "#fbbf24", 2, 1); // Sabuk/kancing kecil
    }

    // Lengan ayun
    const sw = frame === 1 ? 1 : frame === 2 ? -1 : 0;
    px(ctx, 5, by + 1 + sw, INK, 2, 6);
    px(ctx, 6, by + 2 + sw, p.shirt, 1, 3);
    px(ctx, 6, by + 5 + sw, p.skin, 1, 1);
    px(ctx, 17, by + 1 - sw, INK, 2, 6);
    px(ctx, 17, by + 2 - sw, p.shirt, 1, 3);
    px(ctx, 17, by + 5 - sw, p.skin, 1, 1);

    // --- KEPALA CHIBI MELENGKUNG PIXEL ---
    const hy = 4 + bob;
    // Outline melengkung bertahap (tidak kotak kaku!)
    px(ctx, 6, hy - 1, INK, 12, 1);
    px(ctx, 5, hy, INK, 14, 1);
    px(ctx, 4, hy + 1, INK, 16, 10);
    px(ctx, 5, hy + 11, INK, 14, 1);
    px(ctx, 6, hy + 12, INK, 12, 1);

    // Kulit wajah dengan bayangan dagu & sisi
    px(ctx, 5, hy + 2, p.skin, 14, 9);
    px(ctx, 6, hy + 11, p.skin, 12, 1);
    px(ctx, 6, hy + 11, p.skinShade, 12, 1);
    px(ctx, 5, hy + 6, p.skinShade, 1, 4);
    px(ctx, 18, hy + 6, p.skinShade, 1, 4);

    if (isUp) {
      // Belakang kepala penuh rambut bertekstur
      px(ctx, 6, hy, p.hair, 12, 1);
      px(ctx, 5, hy + 1, p.hair, 14, 10);
      px(ctx, 6, hy + 11, p.hair, 12, 1);
      px(ctx, 6, hy + 2, p.hairMid, 12, 3);
      px(ctx, 8, hy + 2, p.hairLight, 3, 1);
      px(ctx, 13, hy + 2, p.hairLight, 3, 1);
      px(ctx, 7, hy + 9, p.hairMid, 2, 2);
      px(ctx, 15, hy + 9, p.hairMid, 2, 2);
    } else {
      // Rambut atas berlapis 3 warna
      px(ctx, 6, hy, p.hair, 12, 2);
      px(ctx, 5, hy + 1, p.hair, 14, 4);
      px(ctx, 6, hy + 2, p.hairMid, 12, 2);
      px(ctx, 7, hy + 2, p.hairLight, 3, 1);
      px(ctx, 13, hy + 2, p.hairLight, 3, 1);
      // Side locks & poni bergerigi halus
      px(ctx, 5, hy + 5, p.hair, 2, 5);
      px(ctx, 17, hy + 5, p.hair, 2, 5);
      px(ctx, 6, hy + 5, p.hairMid, 1, 3);
      px(ctx, 17, hy + 5, p.hairMid, 1, 3);
      px(ctx, 7, hy + 5, p.hair, 2, 2);
      px(ctx, 10, hy + 5, p.hair, 2, 2);
      px(ctx, 12, hy + 5, p.hairMid, 1, 1);
      px(ctx, 15, hy + 5, p.hair, 2, 2);
      // Bayangan poni di dahi
      px(ctx, 7, hy + 6, p.skinShade, 10, 1);

      // MATA CHIBI ANIME PIXEL (sclera + iris + kilau putih!)
      const sx = isLeft ? -1 : isRight ? 1 : 0;
      const blink = frame === 3;
      const ey = hy + 7;
      if (blink) {
        px(ctx, 7 + sx, ey + 1, INK, 3, 1);
        px(ctx, 14 + sx, ey + 1, INK, 3, 1);
      } else {
        // Kiri
        px(ctx, 7 + sx, ey, INK, 3, 3);
        px(ctx, 7 + sx, ey + 1, "#ffffff", 1, 2);
        px(ctx, 8 + sx, ey + 1, p.eye, 2, 2);
        px(ctx, 9 + sx, ey + 2, p.eyeLight, 1, 1);
        px(ctx, 7 + sx, ey, "#ffffff", 1, 1);
        // Kanan
        px(ctx, 14 + sx, ey, INK, 3, 3);
        px(ctx, 16 + sx, ey + 1, "#ffffff", 1, 2);
        px(ctx, 14 + sx, ey + 1, p.eye, 2, 2);
        px(ctx, 14 + sx, ey + 2, p.eyeLight, 1, 1);
        px(ctx, 14 + sx, ey, "#ffffff", 1, 1);
      }
      // Pipi merona + mulut mungil
      px(ctx, 6 + sx, ey + 3, "#f9a8a8", 2, 1);
      px(ctx, 16 + sx, ey + 3, "#f9a8a8", 2, 1);
      px(ctx, 11 + sx, ey + 3, "#c47d6e", 2, 1);
    }

    // --- AKSESORIS KEPALA DETAIL ---
    if (p.accessory === "headband") {
      px(ctx, 4, hy + 2, INK, 16, 3);
      px(ctx, 5, hy + 3, p.accColor, 14, 1);
      px(ctx, 8, hy + 3, "#f87171", 4, 1);
      // Pita berkibar di kanan
      px(ctx, 19, hy + 2, INK, 4, 3);
      px(ctx, 20, hy + 3, p.accColor, 2, 1);
      px(ctx, 20, hy + 4, p.accShade, 2, 1);
      // Helai rambut mencuat di atas headband
      px(ctx, 7, hy - 2, INK, 10, 2);
      px(ctx, 8, hy - 1, p.hair, 3, 2);
      px(ctx, 12, hy - 2, p.hair, 3, 3);
      px(ctx, 13, hy - 1, p.hairLight, 1, 1);
    } else if (p.accessory === "beanie") {
      px(ctx, 6, hy - 2, INK, 12, 2);
      px(ctx, 4, hy, INK, 16, 5);
      px(ctx, 6, hy - 1, p.accColor, 12, 4);
      px(ctx, 5, hy + 1, p.accColor, 14, 3);
      px(ctx, 5, hy + 3, p.accShade, 14, 1);
      // Tekstur rajut beanie
      px(ctx, 8, hy, "#ffffff33", 2, 3);
      px(ctx, 13, hy, "#ffffff33", 2, 3);
    } else if (p.accessory === "cap") {
      px(ctx, 6, hy - 2, INK, 12, 2);
      px(ctx, 4, hy, INK, 16, 5);
      px(ctx, 6, hy - 1, p.accColor, 12, 4);
      px(ctx, 5, hy + 1, p.accColor, 14, 2);
      px(ctx, 9, hy, "#ffffff44", 6, 1);
      const vx = isLeft ? 2 : isRight ? 6 : 3;
      px(ctx, vx, hy + 3, INK, 18, 2);
      px(ctx, vx + 1, hy + 3, p.accShade, 16, 1);
    } else if (p.accessory === "helmetPonytail") {
      px(ctx, 6, hy - 2, INK, 12, 2);
      px(ctx, 4, hy, INK, 16, 6);
      px(ctx, 6, hy - 1, p.accColor, 12, 5);
      px(ctx, 5, hy + 1, p.accColor, 14, 3);
      px(ctx, 5, hy + 4, p.accShade, 14, 1);
      px(ctx, 10, hy + 1, "#fbbf24", 4, 2);
      px(ctx, 11, hy + 1, "#fef08a", 2, 1);
    } else if (p.accessory === "spiky") {
      px(ctx, 5, hy - 2, INK, 14, 2);
      px(ctx, 6, hy - 1, p.hair, 3, 2);
      px(ctx, 10, hy - 2, p.hairMid, 4, 3);
      px(ctx, 11, hy - 1, p.hairLight, 2, 1);
      px(ctx, 15, hy - 1, p.hair, 3, 2);
    } else if (p.accessory === "messy") {
      px(ctx, 4, hy - 1, INK, 16, 2);
      px(ctx, 5, hy - 1, p.hair, 4, 2);
      px(ctx, 10, hy - 2, p.hairMid, 5, 3);
      px(ctx, 11, hy - 1, p.hairLight, 2, 1);
      px(ctx, 16, hy - 1, p.hair, 3, 2);
    }

    cache.set(key, c);
    return c;
  }

  function drawPortrait(targetCanvas, presetKey) {
    const ctx = targetCanvas.getContext("2d");
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, targetCanvas.width, targetCanvas.height);
    const sprite = getCharacterSprite(presetKey, "down", 0);
    ctx.drawImage(sprite, 1, 0, 22, 22, 4, 4, targetCanvas.width - 8, targetCanvas.height - 8);
  }

  /**
   * Hewan peliharaan pixel 16x14 (rubah, landak biru, kucing ungu, anak anjing).
   */
  function getPetSprite(type, frame = 0) {
    const key = `pet_${type}_${frame}`;
    if (cache.has(key)) return cache.get(key);
    const { c, ctx } = makeCanvas(16, 14);
    const hop = frame % 2 === 1 ? -1 : 0;

    if (type === "fox") {
      px(ctx, 2, 3 + hop, INK, 12, 9);
      px(ctx, 3, 1 + hop, INK, 3, 3);
      px(ctx, 10, 1 + hop, INK, 3, 3);
      px(ctx, 4, 2 + hop, "#f97316", 2, 2);
      px(ctx, 10, 2 + hop, "#f97316", 2, 2);
      px(ctx, 3, 4 + hop, "#ea580c", 10, 7);
      px(ctx, 4, 4 + hop, "#fb923c", 8, 4);
      px(ctx, 4, 8 + hop, "#fff7ed", 8, 3);
      px(ctx, 5, 6 + hop, INK, 2, 2);
      px(ctx, 9, 6 + hop, INK, 2, 2);
      px(ctx, 5, 6 + hop, "#ffffff", 1, 1);
      px(ctx, 9, 6 + hop, "#ffffff", 1, 1);
      px(ctx, 7, 8 + hop, INK, 2, 1);
      px(ctx, 13, 6 + hop, INK, 3, 4);
      px(ctx, 13, 7 + hop, "#fff7ed", 2, 2);
      px(ctx, 4, 11, INK, 2, 2);
      px(ctx, 10, 11, INK, 2, 2);
    } else if (type === "hedgehog") {
      px(ctx, 2, 3 + hop, INK, 12, 9);
      px(ctx, 4, 2 + hop, INK, 8, 2);
      px(ctx, 3, 4 + hop, "#2563eb", 10, 7);
      px(ctx, 4, 3 + hop, "#3b82f6", 6, 3);
      px(ctx, 3, 6 + hop, "#1d4ed8", 4, 3);
      px(ctx, 8, 5 + hop, "#fde68a", 5, 5);
      px(ctx, 9, 7 + hop, INK, 1, 2);
      px(ctx, 12, 7 + hop, INK, 1, 2);
      px(ctx, 11, 9 + hop, "#ef4444", 1, 1);
      px(ctx, 4, 11, INK, 2, 2);
      px(ctx, 9, 11, INK, 2, 2);
    } else if (type === "cat") {
      px(ctx, 3, 3 + hop, INK, 10, 9);
      px(ctx, 3, 1 + hop, INK, 3, 3);
      px(ctx, 10, 1 + hop, INK, 3, 3);
      px(ctx, 4, 2 + hop, "#9333ea", 1, 2);
      px(ctx, 11, 2 + hop, "#9333ea", 1, 2);
      px(ctx, 4, 4 + hop, "#9333ea", 8, 7);
      px(ctx, 5, 4 + hop, "#a855f7", 6, 4);
      px(ctx, 6, 8 + hop, "#f3e8ff", 4, 3);
      px(ctx, 5, 6 + hop, "#fde047", 2, 2);
      px(ctx, 9, 6 + hop, "#fde047", 2, 2);
      px(ctx, 6, 6 + hop, INK, 1, 2);
      px(ctx, 10, 6 + hop, INK, 1, 2);
      px(ctx, 1, 7 + hop, INK, 2, 4);
      px(ctx, 2, 8 + hop, "#c084fc", 1, 2);
      px(ctx, 4, 11, INK, 2, 2);
      px(ctx, 10, 11, INK, 2, 2);
    } else {
      px(ctx, 2, 4 + hop, INK, 12, 8);
      px(ctx, 3, 5 + hop, "#fffbeb", 10, 6);
      px(ctx, 2, 5 + hop, "#78350f", 3, 5);
      px(ctx, 11, 5 + hop, "#78350f", 3, 5);
      px(ctx, 3, 6 + hop, "#92400e", 1, 3);
      px(ctx, 12, 6 + hop, "#92400e", 1, 3);
      px(ctx, 5, 6 + hop, INK, 2, 2);
      px(ctx, 9, 6 + hop, INK, 2, 2);
      px(ctx, 7, 8 + hop, "#78350f", 2, 1);
      px(ctx, 7, 9 + hop, "#f43f5e", 2, 1);
      px(ctx, 4, 11, INK, 2, 2);
      px(ctx, 10, 11, INK, 2, 2);
    }

    cache.set(key, c);
    return c;
  }

  /**
   * Api unggun pixel 24x22 (4 frame nyala api + batu bertekstur).
   */
  function getCampfireSprite(frame = 0) {
    const key = `campfire_${frame}`;
    if (cache.has(key)) return cache.get(key);
    const { c, ctx } = makeCanvas(24, 22);

    // Lingkaran batu cobblestone dengan highlight
    const stones = [
      [3, 14, 5, 4], [8, 16, 6, 4], [14, 15, 5, 4],
      [17, 12, 5, 4], [2, 11, 5, 4], [6, 9, 5, 3], [13, 9, 5, 3]
    ];
    stones.forEach(([sx, sy, sw, sh], idx) => {
      px(ctx, sx, sy, INK, sw, sh);
      px(ctx, sx + 1, sy + 1, idx % 2 === 0 ? "#9ca3af" : "#777e8c", sw - 2, sh - 2);
      px(ctx, sx + 1, sy + 1, "#d8dde6", sw - 3, 1);
    });

    // Kayu bakar menyilang
    px(ctx, 6, 12, "#4a2511", 12, 3);
    px(ctx, 7, 11, "#854d27", 10, 2);
    px(ctx, 9, 13, "#2d160a", 6, 2);

    const f = frame % 4;
    const tip = f === 1 ? -1 : f === 3 ? 1 : 0;
    const tall = f === 0 || f === 2 ? 0 : 1;

    px(ctx, 7, 7 + tall, "#dc2626", 10, 7 - tall);
    px(ctx, 8 + tip, 3 + tall, "#ea580c", 8, 6);
    px(ctx, 10 + tip, 1 + tall, "#f97316", 4, 3);
    px(ctx, 9, 7 + tall, "#fb923c", 6, 6 - tall);
    px(ctx, 10 + tip, 4 + tall, "#facc15", 4, 5);
    px(ctx, 10, 9, "#fef08a", 4, 4);
    px(ctx, 11, 10, "#ffffff", 2, 2);

    cache.set(key, c);
    return c;
  }

  /**
   * Pohon pixel rindang 36x46 dengan cluster daun 4-tone & batang bertekstur kulit kayu!
   */
  function getTreeSprite() {
    if (cache.has("tree")) return cache.get("tree");
    const { c, ctx } = makeCanvas(36, 46);

    // Bayangan dithered di bawah pohon
    for (let y = 39; y < 45; y++) {
      for (let x = 7; x < 29; x++) {
        if ((x + y) % 2 === 0 && Math.abs(x - 18) + Math.abs(y - 42) * 2.4 < 12) {
          px(ctx, x, y, "#2e5e21");
        }
      }
    }

    // Batang kayu dengan kulit bertekstur & akar
    px(ctx, 14, 26, INK, 8, 17);
    px(ctx, 12, 40, INK, 12, 3);
    px(ctx, 15, 27, "#7c4a25", 6, 15);
    px(ctx, 16, 27, "#9c6236", 2, 14);
    px(ctx, 19, 28, "#593216", 2, 13);
    px(ctx, 17, 32, "#4a270f", 1, 3);
    px(ctx, 14, 41, "#7c4a25", 8, 1);

    // Siluet daun bertingkat (cluster melengkung!)
    const drawBlob = (cx, cy, rx, ry, col) => {
      for (let y = cy - ry; y <= cy + ry; y++) {
        for (let x = cx - rx; x <= cx + rx; x++) {
          const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2;
          if (d <= 1.0) px(ctx, x, y, col);
        }
      }
    };

    // Outline gelap luar
    drawBlob(18, 10, 10, 8, INK);
    drawBlob(11, 18, 9, 8, INK);
    drawBlob(25, 18, 9, 8, INK);
    drawBlob(18, 22, 12, 7, INK);

    // Daun gelap dasar
    drawBlob(18, 10, 9, 7, "#2f6b24");
    drawBlob(11, 18, 8, 7, "#2f6b24");
    drawBlob(25, 18, 8, 7, "#2f6b24");
    drawBlob(18, 22, 11, 6, "#2f6b24");

    // Daun medium
    drawBlob(18, 9, 8, 6, "#4d9438");
    drawBlob(11, 17, 7, 5, "#4d9438");
    drawBlob(24, 17, 7, 5, "#4d9438");
    drawBlob(18, 19, 9, 5, "#4d9438");

    // Daun cerah atas
    drawBlob(17, 7, 6, 4, "#6ec04e");
    drawBlob(10, 15, 5, 3, "#6ec04e");
    drawBlob(23, 15, 5, 3, "#6ec04e");

    // Highlight piksel individual (leaf texture!)
    const specks = [
      [14, 5], [16, 4], [19, 5], [12, 8], [21, 8],
      [8, 13], [11, 12], [22, 13], [26, 14], [16, 15], [19, 14]
    ];
    specks.forEach(([sx, sy]) => px(ctx, sx, sy, "#9ce372", 2, 1));
    // Cluster bayangan dalam
    const shadows = [[12, 22], [17, 24], [22, 22], [14, 17], [21, 18]];
    shadows.forEach(([sx, sy]) => px(ctx, sx, sy, "#24521c", 2, 2));

    cache.set("tree", c);
    return c;
  }

  /**
   * Pohon pinus pixel 26x36 dengan dither & bintang emas.
   */
  function getPineTreeSprite() {
    if (cache.has("pine")) return cache.get("pine");
    const { c, ctx } = makeCanvas(26, 36);

    px(ctx, 10, 28, INK, 6, 7);
    px(ctx, 11, 29, "#6e4021", 4, 5);
    px(ctx, 11, 29, "#8f552e", 2, 5);

    const tiers = [
      { y: 3, w: 6, h: 6 },
      { y: 8, w: 12, h: 7 },
      { y: 14, w: 18, h: 8 },
      { y: 21, w: 24, h: 8 }
    ];
    tiers.forEach((t) => {
      const x = Math.floor((26 - t.w) / 2);
      px(ctx, x, t.y, INK, t.w, t.h);
      px(ctx, x + 1, t.y + 1, "#25594a", t.w - 2, t.h - 2);
      px(ctx, x + 2, t.y + 1, "#377d67", t.w - 4, t.h - 4);
      px(ctx, x + 3, t.y + 2, "#58a88d", Math.max(2, t.w - 8), 2);
      // Efek cabang bergerigi bawah
      for (let gx = x + 2; gx < x + t.w - 2; gx += 3) {
        px(ctx, gx, t.y + t.h - 2, "#1c4539", 1, 1);
      }
    });
    // Bintang kuning di puncak
    px(ctx, 12, 1, "#facc15", 2, 2);
    px(ctx, 11, 2, "#fef08a", 1, 1);
    px(ctx, 14, 2, "#fef08a", 1, 1);

    cache.set("pine", c);
    return c;
  }

  /**
   * Tile ubin batu plaza 16x16 bertekstur (4 varian agar tidak datar/monoton!).
   */
  function getStoneTile(variant = 0) {
    const key = `stone_${variant}`;
    if (cache.has(key)) return cache.get(key);
    const { c, ctx } = makeCanvas(16, 16);

    // Dasar abu-abu hangat ala plaza screenshot
    px(ctx, 0, 0, "#757b87", 16, 16); // garis nat
    px(ctx, 1, 1, variant % 2 === 0 ? "#a1a6b0" : "#999fa9", 14, 14);
    // Bevel terang atas-kiri
    px(ctx, 1, 1, "#b8bdc7", 14, 1);
    px(ctx, 1, 1, "#b1b6c0", 1, 14);
    // Bevel gelap bawah-kanan
    px(ctx, 2, 14, "#868c97", 13, 1);
    px(ctx, 14, 2, "#868c97", 1, 13);

    // Detail tekstur kerikil / retakan mikro halus
    if (variant === 0) {
      px(ctx, 4, 5, "#9096a1", 2, 1);
      px(ctx, 11, 10, "#b4b9c3", 1, 1);
    } else if (variant === 1) {
      px(ctx, 10, 4, "#8a909c", 1, 1);
      px(ctx, 5, 11, "#aeb3bd", 2, 1);
    } else if (variant === 2) {
      // Retak halus di sudut ubin
      px(ctx, 3, 3, "#7d8390", 2, 1);
      px(ctx, 5, 4, "#7d8390", 1, 2);
      px(ctx, 11, 11, "#9096a1", 2, 1);
    } else {
      px(ctx, 7, 7, "#b5bac4", 1, 1);
      px(ctx, 12, 5, "#878d99", 1, 2);
    }

    cache.set(key, c);
    return c;
  }

  /**
   * Tile rumput 16x16 bertekstur (4 varian dengan helai rumput 1px).
   */
  function getGrassTile(variant = 0) {
    const key = `grass_${variant}`;
    if (cache.has(key)) return cache.get(key);
    const { c, ctx } = makeCanvas(16, 16);

    px(ctx, 0, 0, "#569a40", 16, 16);
    if (variant === 0) {
      px(ctx, 3, 4, "#478533", 1, 2);
      px(ctx, 4, 5, "#6cb553", 1, 1);
      px(ctx, 11, 11, "#478533", 1, 2);
      px(ctx, 12, 10, "#6cb553", 1, 2);
    } else if (variant === 1) {
      px(ctx, 6, 8, "#478533", 2, 1);
      px(ctx, 7, 7, "#6cb553", 1, 1);
      px(ctx, 12, 3, "#478533", 1, 2);
    } else if (variant === 2) {
      px(ctx, 2, 11, "#6cb553", 1, 2);
      px(ctx, 3, 12, "#478533", 1, 1);
      px(ctx, 9, 5, "#478533", 1, 2);
      px(ctx, 10, 6, "#478533", 1, 1);
    } else {
      px(ctx, 4, 2, "#6cb553", 1, 1);
      px(ctx, 13, 12, "#478533", 2, 1);
      px(ctx, 8, 10, "#6cb553", 1, 2);
    }

    cache.set(key, c);
    return c;
  }

  return {
    INK,
    PRESETS,
    drawBitmapText,
    getCharacterSprite,
    drawPortrait,
    getPetSprite,
    getCampfireSprite,
    getTreeSprite,
    getPineTreeSprite,
    getStoneTile,
    getGrassTile
  };
})();
