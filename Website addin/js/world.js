/**
 * ============================================================================
 *  16-BIT HARVEST MOON / STARDEW VALLEY VILLAGE WORLD ENGINE (576x336)
 *  Menggunakan aset PNG 16-bit yang dikompilasi (assets/village_map.png,
 *  assets/tree_oak.png, assets/tree_pine.png), sprite chibi beroutline hangat,
 *  api unggun animasi, kupu-kupu & kelopak bunga melayang, serta BFS pathfinder.
 * ============================================================================
 */
window.PixelWorld = (function () {
  const WORLD_W = 576;
  const WORLD_H = 336;
  const INK = "#2c1814";

  const DATA = window.PROFILE_DATA;

  // --- Load aset PNG 16-bit hasil kompilasi ---
  const ASSETS = {
    map: new Image(),
    treeOak: new Image(),
    treePine: new Image(),
    mapReady: false,
    oakReady: false,
    pineReady: false
  };
  ASSETS.map.onload = () => { ASSETS.mapReady = true; };
  ASSETS.treeOak.onload = () => { ASSETS.oakReady = true; };
  ASSETS.treePine.onload = () => { ASSETS.pineReady = true; };
  ASSETS.map.src = "assets/village_map.png";
  ASSETS.treeOak.src = "assets/tree_oak.png";
  ASSETS.treePine.src = "assets/tree_pine.png";

  // --- 6 NPC Interaktif (koordinat presisi terhadap assets/village_map.png 576x336) ---
  const NPCS = [
    {
      id: "about",
      name: DATA.about.npcName,
      subtitle: DATA.about.npcTitle,
      badge: DATA.about.badgeNumber || "42",
      preset: "host",
      x: 312,
      y: 168,
      dir: "down",
      talkRadius: 42,
      nameColor: "#fef08a",
      dialogues: DATA.about.dialogues
    },
    {
      id: "skills",
      name: DATA.skills.npcName,
      subtitle: DATA.skills.npcTitle,
      preset: "mechanic",
      x: 150,
      y: 122,
      dir: "down",
      talkRadius: 42,
      nameColor: "#fff4c2",
      dialogues: DATA.skills.dialogues
    },
    {
      id: "journey",
      name: DATA.journey.npcName,
      subtitle: DATA.journey.npcTitle,
      preset: "archivist",
      x: 262,
      y: 90,
      dir: "down",
      talkRadius: 42,
      nameColor: "#fff4c2",
      dialogues: DATA.journey.dialogues
    },
    {
      id: "projects",
      name: DATA.projects.npcName,
      subtitle: DATA.projects.npcTitle,
      preset: "instructor",
      x: 412,
      y: 108,
      dir: "down",
      talkRadius: 44,
      nameColor: "#fff4c2",
      dialogues: DATA.projects.dialogues
    },
    {
      id: "hobbies",
      name: DATA.hobbies.npcName,
      subtitle: DATA.hobbies.npcTitle,
      preset: "petkeeper",
      x: 48,
      y: 84,
      dir: "down",
      talkRadius: 44,
      nameColor: "#fff4c2",
      dialogues: DATA.hobbies.dialogues
    },
    {
      id: "contact",
      name: DATA.contact.npcName,
      subtitle: DATA.contact.npcTitle,
      preset: "cratekeeper",
      x: 442,
      y: 266,
      dir: "down",
      talkRadius: 42,
      nameColor: "#fff4c2",
      dialogues: DATA.contact.dialogues
    }
  ];

  // --- 4 Hewan Peliharaan Pixel Lucu (Bisa diklik / tekan [E] untuk dielus!) ---
  const PETS = [
    {
      id: "pet_fox",
      type: "fox",
      name: "Rubah Api",
      reaction: "Rubah Api senang banget dielus! *yip yip!*",
      baseX: 290, baseY: 174, x: 290, y: 174, phase: 0.2, happyTimer: 0
    },
    {
      id: "pet_hedgehog",
      type: "hedgehog",
      name: "Landak Biru",
      reaction: "Landak Biru tersenyum malu-malu saat dielus!",
      baseX: 268, baseY: 178, x: 268, y: 178, phase: 1.5, hasHeart: true, happyTimer: 0
    },
    {
      id: "pet_cat",
      type: "cat",
      name: "Kucing Ungu",
      reaction: "Kucing Ungu mendengkur hangat di dekat api unggun *purrr~*",
      baseX: 222, baseY: 196, x: 222, y: 196, phase: 2.8, happyTimer: 0
    },
    {
      id: "pet_puppy",
      type: "puppy",
      name: "Anak Anjing",
      reaction: "Anak Anjing menggoyangkan ekornya dengan semangat! *woof!*",
      baseX: 70, baseY: 90, x: 70, y: 90, phase: 4.1, happyTimer: 0
    }
  ];

  // --- Properti Interaktif: Papan Pengumuman & Kotak Pos ---
  const PROPS = [
    {
      id: "notice_board",
      label: "Papan Pengumuman",
      prompt: "[E] PAPAN",
      hit: { x: 504, y: 12, w: 58, h: 46 },
      anchorX: 532,
      anchorY: 42,
      standX: 516,
      standY: 70,
      radius: 44
    },
    {
      id: "mailbox",
      label: "Kotak Pos",
      prompt: "[E] KOTAK POS",
      hit: { x: 456, y: 248, w: 18, h: 32 },
      anchorX: 465,
      anchorY: 262,
      standX: 452,
      standY: 282,
      radius: 34
    }
  ];

  // --- Kotak Tabrakan Presisi Peta 576x336 ---
  const COLLIDERS = [
    { x: 10, y: 10, w: 76, h: 58 },      // Pet Cottage
    { x: 106, y: 40, w: 90, h: 66 },     // Workshop / Upgrades
    { x: 212, y: 6, w: 102, h: 68 },     // Study / Journey Cabin
    { x: 334, y: 6, w: 156, h: 86 },     // Grand Guild Hall / Projects
    { x: 506, y: 14, w: 54, h: 44 },     // Notice board & bush
    { x: 32, y: 152, w: 28, h: 24 },     // Oak Tree 1 trunk
    { x: 30, y: 244, w: 28, h: 24 },     // Oak Tree 2 trunk
    { x: 164, y: 252, w: 22, h: 22 },    // Pine Tree trunk
    { x: 228, y: 162, w: 26, h: 20 },    // Api unggun tengah
    { x: 168, y: 144, w: 14, h: 48 },    // Bangku kiri api unggun
    { x: 244, y: 198, w: 42, h: 14 },    // Bangku horizontal bawah api unggun
    { x: 446, y: 144, w: 14, h: 48 },    // 3 bangku kanan
    { x: 470, y: 144, w: 14, h: 48 },
    { x: 494, y: 144, w: 14, h: 48 },
    { x: 534, y: 176, w: 12, h: 12 },    // Lampu jalan kanan
    { x: 198, y: 236, w: 62, h: 42 },    // Papan kayu status
    { x: 460, y: 242, w: 78, h: 38 },    // Mailbox & peti Crate Keeper
    { x: 274, y: 252, w: 14, h: 48 },    // Tiang gerbang kiri
    { x: 356, y: 252, w: 14, h: 48 },    // Tiang gerbang kanan
    { x: 0, y: 298, w: WORLD_W, h: 40 }  // Pagar kayu bawah
  ];

  // --- 5 Bangku Taman Interaktif (bisa diklik atau tekan [E] untuk duduk!) ---
  const BENCHES = [
    {
      id: "bench_campfire_left",
      label: "Bangku Api Unggun",
      nearCampfire: true,
      hit: { x: 164, y: 140, w: 22, h: 56 },
      seatX: 175,
      seatY: 168,
      standX: 192,
      standY: 168,
      sitDir: "right"
    },
    {
      id: "bench_campfire_bottom",
      label: "Bangku Api Unggun",
      nearCampfire: true,
      hit: { x: 240, y: 194, w: 50, h: 22 },
      seatX: 265,
      seatY: 204,
      standX: 265,
      standY: 222,
      sitDir: "up"
    },
    {
      id: "bench_right_1",
      label: "Bangku Taman",
      nearCampfire: false,
      hit: { x: 442, y: 140, w: 20, h: 56 },
      seatX: 453,
      seatY: 168,
      standX: 436,
      standY: 168,
      sitDir: "left"
    },
    {
      id: "bench_right_2",
      label: "Bangku Taman",
      nearCampfire: false,
      hit: { x: 466, y: 140, w: 20, h: 56 },
      seatX: 477,
      seatY: 168,
      standX: 477,
      standY: 202,
      sitDir: "left"
    },
    {
      id: "bench_right_3",
      label: "Bangku Taman",
      nearCampfire: false,
      hit: { x: 490, y: 140, w: 20, h: 56 },
      seatX: 501,
      seatY: 168,
      standX: 518,
      standY: 168,
      sitDir: "left"
    }
  ];

  // --- Kupu-kupu (Siang/Sore) & Kunang-kunang (Malam) ---
  const AMBIENT_BUGS = [
    { x: 90, y: 120, vx: 7, vy: 3, col: "#fef08a", phase: 0.4 },
    { x: 380, y: 140, vx: -6, vy: 2, col: "#f9a8d4", phase: 2.1 },
    { x: 520, y: 200, vx: -5, vy: -3, col: "#fef08a", phase: 3.7 },
    { x: 180, y: 260, vx: 6, vy: -2, col: "#ffffff", phase: 5.0 }
  ];

  const FIREFLIES = Array.from({ length: 12 }, (_, i) => ({
    x: 40 + ((i * 47) % (WORLD_W - 80)),
    y: 45 + ((i * 73) % (WORLD_H - 95)),
    vx: (i % 2 === 0 ? 1 : -1) * (4 + (i % 3) * 2),
    vy: (i % 3 === 0 ? -1 : 1) * (3 + (i % 2) * 2),
    phase: i * 1.1
  }));

  function detectInitialTimeMode() {
    const h = new Date().getHours();
    if (h >= 19 || h < 6) return "night";
    if (h >= 16 && h < 19) return "sunset";
    return "day";
  }

  let timeMode = detectInitialTimeMode();
  let onPropInteractCallback = null;
  let onTimeChangeCallback = null;

  let screenCanvas = null;
  let screenCtx = null;
  let fbCanvas = null;
  let fbCtx = null;

  let onInteractCallback = null;
  let onNearbyChangeCallback = null;

  const camera = { x: 0, y: 0, zoom: 2.4 };
  let viewW = 1280;
  let viewH = 720;

  const player = {
    name: DATA.playerDefaultName || "Tamu",
    x: 322,
    y: 230,
    dir: "up",
    speed: 96,
    preset: "player_twin",
    walkTimer: 0,
    isMoving: false,
    path: [],
    targetX: null,
    targetY: null,
    targetNpcId: null,
    targetBenchId: null,
    targetPetId: null,
    targetPropId: null,
    sittingBench: null,
    emote: null,
    emoteTimer: 0
  };

  const keys = { up: false, down: false, left: false, right: false };
  let paused = false;
  let hoveredNpcId = null;
  let hoveredBenchId = null;
  let hoveredPetId = null;
  let hoveredPropId = null;
  let nearestNpc = null;
  let nearestBench = null;
  let nearestPet = null;
  let nearestProp = null;
  let lastNearbyKey = "";
  let visitedIds = new Set();

  const particles = [];
  const ripples = [];
  let worldTime = 0;
  let smokeAcc = 0;

  function r(c, x, y, w, h, color) {
    c.fillStyle = color;
    c.fillRect(x | 0, y | 0, w | 0, h | 0);
  }

  function box(c, x, y, w, h, fill, border = INK) {
    r(c, x, y, w, h, border);
    r(c, x + 1, y + 1, w - 2, h - 2, fill);
  }

  function pixelShadow(c, cx, cy, rx, ry, color = "rgba(44,24,20,0.28)") {
    c.fillStyle = color;
    for (let dy = -ry; dy <= ry; dy++) {
      for (let dx = -rx; dx <= rx; dx++) {
        if ((dx * dx) / (rx * rx) + (dy * dy) / (ry * ry) <= 1.0) {
          c.fillRect((cx + dx) | 0, (cy + dy) | 0, 1, 1);
        }
      }
    }
  }

  function pixelRing(c, cx, cy, rx, ry, color) {
    c.fillStyle = color;
    for (let dy = -ry; dy <= ry; dy++) {
      for (let dx = -rx; dx <= rx; dx++) {
        const d = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry);
        if (d <= 1.0 && d >= 0.62) {
          c.fillRect((cx + dx) | 0, (cy + dy) | 0, 1, 1);
        }
      }
    }
  }

  // --- Tabrakan & BFS Grid Pathfinder ---
  function collidesAt(nx, ny) {
    const rad = 6;
    if (nx < 10 || nx > WORLD_W - 10 || ny < 20 || ny > 294) return true;
    for (let i = 0; i < COLLIDERS.length; i++) {
      const b = COLLIDERS[i];
      if (nx + rad > b.x && nx - rad < b.x + b.w && ny + rad > b.y && ny - rad < b.y + b.h) {
        return true;
      }
    }
    return false;
  }

  function computePath(sx, sy, gx, gy) {
    const CELL = 8;
    const cols = Math.floor(WORLD_W / CELL);
    const rows = Math.floor(WORLD_H / CELL);
    const toCell = (v, max) => Math.max(0, Math.min(max - 1, Math.floor(v / CELL)));
    const sc = toCell(sx, cols), sr = toCell(sy, rows);
    let gc = toCell(gx, cols), gr = toCell(gy, rows);

    const isFree = (c, row) => !collidesAt(c * CELL + 4, row * CELL + 4);
    if (!isFree(gc, gr)) {
      let found = false;
      for (let rad = 1; rad <= 5 && !found; rad++) {
        for (let dr = -rad; dr <= rad && !found; dr++) {
          for (let dc = -rad; dc <= rad && !found; dc++) {
            const nc = gc + dc, nr = gr + dr;
            if (nc >= 0 && nc < cols && nr >= 0 && nr < rows && isFree(nc, nr)) {
              gc = nc; gr = nr; found = true;
            }
          }
        }
      }
    }

    const total = cols * rows;
    const visited = new Uint8Array(total);
    const parent = new Int32Array(total).fill(-1);
    const queue = new Int32Array(total);
    let head = 0, tail = 0;
    const startIdx = sr * cols + sc;
    const goalIdx = gr * cols + gc;
    visited[startIdx] = 1;
    queue[tail++] = startIdx;

    const dirs = [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
    let reached = false;
    while (head < tail) {
      const cur = queue[head++];
      if (cur === goalIdx) { reached = true; break; }
      const cc = cur % cols, cr = (cur / cols) | 0;
      for (let i = 0; i < dirs.length; i++) {
        const nc = cc + dirs[i][0], nr = cr + dirs[i][1];
        if (nc < 0 || nc >= cols || nr < 0 || nr >= rows) continue;
        const ni = nr * cols + nc;
        if (visited[ni]) continue;
        if (dirs[i][0] !== 0 && dirs[i][1] !== 0) {
          if (!isFree(cc + dirs[i][0], cr) || !isFree(cc, cr + dirs[i][1])) continue;
        }
        if (ni !== goalIdx && !isFree(nc, nr)) continue;
        visited[ni] = 1;
        parent[ni] = cur;
        queue[tail++] = ni;
      }
    }

    if (!reached) return [{ x: gx, y: gy }];
    const pts = [];
    let cur = goalIdx;
    while (cur !== -1 && cur !== startIdx) {
      const cc = cur % cols, cr = (cur / cols) | 0;
      pts.push({ x: cc * CELL + 4, y: cr * CELL + 4 });
      cur = parent[cur];
    }
    pts.reverse();
    if (pts.length) pts[pts.length - 1] = { x: gx, y: gy };
    return pts;
  }

  function screenToWorld(clientX, clientY) {
    const bounds = screenCanvas.getBoundingClientRect();
    return {
      x: (clientX - bounds.left) / camera.zoom + camera.x,
      y: (clientY - bounds.top) / camera.zoom + camera.y
    };
  }

  function findNpcAt(wx, wy) {
    for (let i = 0; i < NPCS.length; i++) {
      const n = NPCS[i];
      if (Math.abs(wx - n.x) < 16 && wy >= n.y - 32 && wy <= n.y + 12) return n;
    }
    return null;
  }

  function findBenchAt(wx, wy) {
    for (let i = 0; i < BENCHES.length; i++) {
      const b = BENCHES[i].hit;
      if (wx >= b.x && wx <= b.x + b.w && wy >= b.y && wy <= b.y + b.h) return BENCHES[i];
    }
    return null;
  }

  function findPetAt(wx, wy) {
    for (let i = 0; i < PETS.length; i++) {
      const p = PETS[i];
      if (Math.abs(wx - p.x) <= 11 && Math.abs(wy - p.y) <= 11) return p;
    }
    return null;
  }

  function findPropAt(wx, wy) {
    for (let i = 0; i < PROPS.length; i++) {
      const h = PROPS[i].hit;
      if (wx >= h.x && wx <= h.x + h.w && wy >= h.y && wy <= h.y + h.h) return PROPS[i];
    }
    return null;
  }

  function petAnimal(pet) {
    if (!pet) return;
    pet.happyTimer = 1.6;
    window.PixelAudio.petChime();
    for (let i = 0; i < 3; i++) {
      particles.push({
        kind: "heart",
        x: pet.x + (i - 1) * 5,
        y: pet.y - 8 - i * 2,
        vx: (i - 1) * 4,
        vy: -14 - i * 3,
        size: 1,
        life: 0,
        maxLife: 1.15
      });
    }
    if (window.PixelUI && window.PixelUI.showToast) {
      window.PixelUI.showToast(pet.reaction, 2600);
    }
  }

  function sitOnBench(bench) {
    if (!bench) return;
    player.path = [];
    player.targetX = null;
    player.targetY = null;
    player.targetNpcId = null;
    player.targetBenchId = null;
    player.sittingBench = bench;
    player.x = bench.seatX;
    player.y = bench.seatY;
    player.dir = bench.sitDir;
    player.isMoving = false;
    window.PixelAudio.emote();
    if (window.PixelUI && window.PixelUI.showToast) {
      const msg = bench.nearCampfire
        ? "Duduk santai di dekat api unggun... (gerak / tekan E untuk berdiri)"
        : "Duduk santai di bangku taman... (gerak / tekan E untuk berdiri)";
      window.PixelUI.showToast(msg, 2600);
    }
    syncNearbyUI();
  }

  function standUpFromBench() {
    if (!player.sittingBench) return;
    const b = player.sittingBench;
    player.sittingBench = null;
    player.x = b.standX;
    player.y = b.standY;
    window.PixelAudio.click();
    syncNearbyUI();
  }

  function syncNearbyUI() {
    if (!onNearbyChangeCallback) return;
    let payload = null;
    let key = "none";
    if (player.sittingBench) {
      payload = { kind: "sit", sitting: true, label: player.sittingBench.label };
      key = "sitting:" + player.sittingBench.id;
    } else if (nearestNpc) {
      payload = nearestNpc;
      key = "npc:" + nearestNpc.id;
    } else if (nearestProp) {
      payload = { kind: "prop", label: nearestProp.label, prop: nearestProp };
      key = "prop:" + nearestProp.id;
    } else if (nearestBench) {
      payload = { kind: "sit", sitting: false, label: nearestBench.label, bench: nearestBench };
      key = "bench:" + nearestBench.id;
    } else if (nearestPet) {
      payload = { kind: "pet", label: nearestPet.name, pet: nearestPet };
      key = "pet:" + nearestPet.id;
    }
    if (key !== lastNearbyKey) {
      lastNearbyKey = key;
      onNearbyChangeCallback(payload);
    }
  }

  function interactNearby() {
    if (paused) return;
    if (player.sittingBench) {
      standUpFromBench();
      return;
    }
    if (nearestNpc) {
      faceNpcAndPlayer(nearestNpc);
      if (onInteractCallback) onInteractCallback(nearestNpc);
      return;
    }
    if (nearestProp) {
      if (onPropInteractCallback) onPropInteractCallback(nearestProp.id);
      return;
    }
    if (nearestBench) {
      sitOnBench(nearestBench);
      return;
    }
    if (nearestPet) {
      petAnimal(nearestPet);
    }
  }

  function computeZoom() {
    const fitX = viewW / WORLD_W;
    const fitY = viewH / WORLD_H;
    if (viewW < 760) {
      camera.zoom = Math.max(1.8, viewW / 280);
    } else {
      camera.zoom = Math.max(2.0, Math.min(2.8, Math.max(fitX, fitY) * 1.02));
    }
  }

  function updateCamera(dt, snap = false) {
    const visW = viewW / camera.zoom;
    const visH = viewH / camera.zoom;
    let tx = player.x - visW / 2;
    let ty = player.y - visH / 2;

    if (visW >= WORLD_W) tx = (WORLD_W - visW) / 2;
    else tx = Math.max(0, Math.min(WORLD_W - visW, tx));

    if (visH >= WORLD_H) ty = (WORLD_H - visH) / 2;
    else ty = Math.max(0, Math.min(WORLD_H - visH, ty));

    if (snap) {
      camera.x = tx;
      camera.y = ty;
    } else {
      const lerp = 1 - Math.exp(-8 * dt);
      camera.x += (tx - camera.x) * lerp;
      camera.y += (ty - camera.y) * lerp;
    }
  }

  function faceNpcAndPlayer(npc) {
    const dx = npc.x - player.x;
    const dy = npc.y - player.y;
    if (Math.abs(dx) > Math.abs(dy)) {
      player.dir = dx < 0 ? "left" : "right";
      npc.dir = dx < 0 ? "right" : "left";
    } else {
      player.dir = dy < 0 ? "up" : "down";
      npc.dir = dy < 0 ? "down" : "up";
    }
  }

  function update(dt) {
    worldTime += dt;

    // Kupu-kupu (Siang/Sore) & Kunang-kunang (Malam)
    AMBIENT_BUGS.forEach((b) => {
      b.x += (b.vx + Math.sin(worldTime * 1.7 + b.phase) * 5) * dt;
      b.y += (b.vy + Math.cos(worldTime * 2.3 + b.phase) * 4) * dt;
      if (b.x < 16) b.x = WORLD_W - 18;
      if (b.x > WORLD_W - 16) b.x = 18;
      if (b.y < 16) b.y = WORLD_H - 42;
      if (b.y > WORLD_H - 40) b.y = 18;
    });
    if (timeMode === "night") {
      FIREFLIES.forEach((f) => {
        f.x += (f.vx + Math.sin(worldTime * 1.3 + f.phase) * 4) * dt;
        f.y += (f.vy + Math.cos(worldTime * 1.9 + f.phase) * 4) * dt;
        if (f.x < 14) f.x = WORLD_W - 16;
        if (f.x > WORLD_W - 14) f.x = 16;
        if (f.y < 14) f.y = WORLD_H - 44;
        if (f.y > WORLD_H - 42) f.y = 16;
      });
    }

    // Asap & bara api unggun
    smokeAcc += dt;
    if (smokeAcc > 0.16) {
      smokeAcc = 0;
      particles.push({
        kind: "smoke",
        x: 241 + (Math.random() - 0.5) * 6,
        y: 162,
        vx: (Math.random() - 0.5) * 4,
        vy: -11 - Math.random() * 6,
        size: 3,
        life: 0,
        maxLife: 1.5 + Math.random() * 0.6
      });
      if (Math.random() < 0.65) {
        particles.push({
          kind: "ember",
          x: 241 + (Math.random() - 0.5) * 7,
          y: 166,
          vx: (Math.random() - 0.5) * 8,
          vy: -15 - Math.random() * 8,
          size: 1,
          color: Math.random() < 0.5 ? "#fde047" : "#fb923c",
          life: 0,
          maxLife: 0.7 + Math.random() * 0.35
        });
      }
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i];
      pt.life += dt;
      if (pt.life >= pt.maxLife) {
        particles.splice(i, 1);
        continue;
      }
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      if (pt.kind === "confetti") pt.vy += 58 * dt;
    }

    for (let i = ripples.length - 1; i >= 0; i--) {
      ripples[i].t += dt;
      if (ripples[i].t >= 0.5) ripples.splice(i, 1);
    }

    if (player.emoteTimer > 0) {
      player.emoteTimer -= dt;
      if (player.emoteTimer <= 0) player.emote = null;
    }

    PETS.forEach((pet) => {
      if (pet.happyTimer > 0) pet.happyTimer = Math.max(0, pet.happyTimer - dt);
      pet.x = pet.baseX + Math.sin(worldTime * 0.9 + pet.phase) * 2.5;
      pet.y = pet.baseY + Math.cos(worldTime * 1.1 + pet.phase) * 1.2;
    });

    if (!paused) {
      let mx = 0, my = 0;
      if (keys.left) mx -= 1;
      if (keys.right) mx += 1;
      if (keys.up) my -= 1;
      if (keys.down) my += 1;

      if (mx !== 0 || my !== 0) {
        // Jika sedang duduk, menekan tombol arah otomatis berdiri dulu
        if (player.sittingBench) {
          standUpFromBench();
        }
        player.path = [];
        player.targetX = null;
        player.targetY = null;
        player.targetNpcId = null;
        player.targetBenchId = null;
        player.targetPetId = null;
        player.targetPropId = null;
      } else if (player.path.length > 0) {
        const wp = player.path[0];
        const dx = wp.x - player.x;
        const dy = wp.y - player.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 4.5) {
          player.path.shift();
          if (player.path.length === 0) {
            player.targetX = null;
            player.targetY = null;
            if (player.targetNpcId) {
              const targetId = player.targetNpcId;
              player.targetNpcId = null;
              const npc = NPCS.find((n) => n.id === targetId);
              if (npc && onInteractCallback) {
                faceNpcAndPlayer(npc);
                onInteractCallback(npc);
              }
            } else if (player.targetBenchId) {
              const b = BENCHES.find((item) => item.id === player.targetBenchId);
              player.targetBenchId = null;
              if (b) sitOnBench(b);
            } else if (player.targetPetId) {
              const p = PETS.find((item) => item.id === player.targetPetId);
              player.targetPetId = null;
              if (p) petAnimal(p);
            } else if (player.targetPropId) {
              const prId = player.targetPropId;
              player.targetPropId = null;
              if (onPropInteractCallback) onPropInteractCallback(prId);
            }
          }
        } else {
          mx = dx / dist;
          my = dy / dist;
        }
      }

      if (mx !== 0 || my !== 0) {
        const len = Math.hypot(mx, my);
        mx /= len;
        my /= len;
        const stepX = mx * player.speed * dt;
        const stepY = my * player.speed * dt;

        let moved = false;
        if (!collidesAt(player.x + stepX, player.y)) {
          player.x += stepX;
          moved = true;
        }
        if (!collidesAt(player.x, player.y + stepY)) {
          player.y += stepY;
          moved = true;
        }

        if (!moved && player.path.length > 0) {
          if (player.targetNpcId) {
            const npc = NPCS.find((n) => n.id === player.targetNpcId);
            if (npc && Math.hypot(npc.x - player.x, npc.y - player.y) < 58 && onInteractCallback) {
              player.path = [];
              player.targetX = null;
              player.targetY = null;
              player.targetNpcId = null;
              faceNpcAndPlayer(npc);
              onInteractCallback(npc);
            }
          }
          player.path = [];
          player.targetX = null;
          player.targetY = null;
          player.targetNpcId = null;
        }

        if (Math.abs(mx) > Math.abs(my)) player.dir = mx < 0 ? "left" : "right";
        else player.dir = my < 0 ? "up" : "down";

        player.isMoving = moved;
        if (moved) {
          player.walkTimer += dt * 7.5;
          window.PixelAudio.step();
        }
      } else {
        player.isMoving = false;
        player.walkTimer = 0;
      }

      let best = null, bestDist = Infinity;
      for (let i = 0; i < NPCS.length; i++) {
        const n = NPCS[i];
        const d = Math.hypot(player.x - n.x, player.y - n.y);
        if (d <= n.talkRadius && d < bestDist) {
          best = n;
          bestDist = d;
        }
      }
      nearestNpc = best;

      let bestBench = null, bestBenchDist = Infinity;
      for (let i = 0; i < BENCHES.length; i++) {
        const b = BENCHES[i];
        const d = Math.hypot(player.x - b.seatX, player.y - b.seatY);
        if (d <= 32 && d < bestBenchDist) {
          bestBench = b;
          bestBenchDist = d;
        }
      }
      nearestBench = bestBench;

      let bestPet = null, bestPetDist = Infinity;
      for (let i = 0; i < PETS.length; i++) {
        const p = PETS[i];
        const d = Math.hypot(player.x - p.x, player.y - p.y);
        if (d <= 28 && d < bestPetDist) {
          bestPet = p;
          bestPetDist = d;
        }
      }
      nearestPet = bestPet;

      let bestProp = null, bestPropDist = Infinity;
      for (let i = 0; i < PROPS.length; i++) {
        const pr = PROPS[i];
        const d = Math.hypot(player.x - pr.anchorX, player.y - pr.anchorY);
        if (d <= pr.radius && d < bestPropDist) {
          bestProp = pr;
          bestPropDist = d;
        }
      }
      nearestProp = bestProp;

      syncNearbyUI();

      NPCS.forEach((n) => {
        const d = Math.hypot(player.x - n.x, player.y - n.y);
        if (d < 52) {
          const dx = player.x - n.x;
          const dy = player.y - n.y;
          n.dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? "left" : "right") : (dy < 0 ? "up" : "down");
        } else {
          n.dir = "down";
        }
      });
    }

    updateCamera(dt, false);
  }

  function drawPixelEmote(c, cx, cy, kind) {
    box(c, cx - 7, cy - 7, 15, 12, "#fff8e4", INK);
    r(c, cx - 1, cy + 5, 3, 2, INK);
    r(c, cx, cy + 4, 1, 2, "#fff8e4");

    if (kind === "❤️") {
      r(c, cx - 3, cy - 4, 2, 2, "#ef4444");
      r(c, cx + 1, cy - 4, 2, 2, "#ef4444");
      r(c, cx - 4, cy - 3, 8, 3, "#ef4444");
      r(c, cx - 2, cy, 4, 2, "#ef4444");
      r(c, cx - 1, cy + 2, 2, 1, "#ef4444");
    } else if (kind === "⭐") {
      r(c, cx, cy - 5, 1, 7, "#facc15");
      r(c, cx - 3, cy - 2, 7, 2, "#facc15");
      r(c, cx - 2, cy - 3, 5, 4, "#facc15");
    } else if (kind === "🔥") {
      r(c, cx - 2, cy - 3, 5, 5, "#f97316");
      r(c, cx - 1, cy - 5, 3, 3, "#ef4444");
      r(c, cx - 1, cy - 1, 3, 3, "#facc15");
    } else if (kind === "😄") {
      r(c, cx - 3, cy - 4, 7, 7, "#facc15");
      r(c, cx - 2, cy - 3, 1, 2, INK);
      r(c, cx + 2, cy - 3, 1, 2, INK);
      r(c, cx - 2, cy, 5, 1, INK);
      r(c, cx - 1, cy + 1, 3, 1, INK);
    } else if (kind === "👋") {
      r(c, cx - 2, cy - 4, 5, 6, "#fbbf24");
      r(c, cx - 3, cy - 2, 2, 3, "#fbbf24");
    } else {
      r(c, cx - 2, cy - 1, 4, 3, "#3b82f6");
      r(c, cx - 3, cy - 4, 2, 2, "#ef4444");
      r(c, cx + 2, cy - 4, 2, 2, "#22c55e");
      r(c, cx, cy - 5, 2, 2, "#facc15");
    }
  }

  // Gambar plakat kayu berukir 16-bit untuk nama bangunan
  function drawWoodSignPlaque(c, cx, cy, label) {
    const S = window.PixelSprites;
    const w = label.length * 6 + 10;
    const x = Math.round(cx - w / 2);
    const y = Math.round(cy - 5);
    box(c, x, y, w, 11, "#6b3e1e", INK);
    r(c, x + 1, y + 1, w - 2, 1, "#c98842");
    r(c, x + 1, y + 9, w - 2, 1, "#452312");
    S.drawBitmapText(c, label, cx, cy, "#fff4c2", INK, 1);
  }

  function render() {
    if (!fbCtx || !screenCtx) return;
    const c = fbCtx;
    const S = window.PixelSprites;

    // 1. Gambar peta desa 16-bit hasil kompilasi Pillow
    if (ASSETS.mapReady) {
      c.drawImage(ASSETS.map, 0, 0);
    } else {
      r(c, 0, 0, WORLD_W, WORLD_H, "#5da63e");
    }

    // 2. Plakat kayu tajam di tiap pondok / stan
    drawWoodSignPlaque(c, 48, 20, "PETS");
    drawWoodSignPlaque(c, 151, 44, DATA.skills.stationLabel || "UPGRADES");
    drawWoodSignPlaque(c, 263, 18, DATA.journey.stationLabel || "JOURNEY");
    drawWoodSignPlaque(c, 412, 22, DATA.projects.stationLabel || "PROJECTS");

    // Tulisan papan status & gerbang kayu bawah (dari profile-data.js)
    S.drawBitmapText(c, DATA.boardNotice.line1, 229, 245, "#a83c28", null, 1);
    S.drawBitmapText(c, DATA.boardNotice.line2, 229, 253, "#a83c28", null, 1);
    box(c, 211, 258, 36, 9, "#418238", INK);
    S.drawBitmapText(c, DATA.boardNotice.badge, 229, 263, "#fff6e0", null, 1);

    S.drawBitmapText(c, DATA.hubTitle || "ADDIN'S HUB", 322, 273, "#452312", null, 1);

    // 3. Mini Router Jaringan berkedip di meja Mechanic (nod Networking!)
    {
      const rx = 118, ry = 95;
      box(c, rx, ry, 18, 8, "#2c3448", INK);
      r(c, rx + 2, ry - 5, 1, 5, INK);
      r(c, rx + 15, ry - 5, 1, 5, INK);
      const blink = Math.floor(worldTime * 4) % 2 === 0;
      r(c, rx + 3, ry + 3, 2, 2, blink ? "#4ade80" : "#15803d");
      r(c, rx + 8, ry + 3, 2, 2, blink ? "#38bdf8" : "#0369a1");
      r(c, rx + 13, ry + 3, 2, 2, "#facc15");
    }

    // 4. Cahaya api unggun dithered hangat
    {
      const cx = 241, cy = 172;
      const rad = 24 + ((Math.floor(worldTime * 6) % 2) * 2);
      for (let dy = -rad; dy <= rad; dy++) {
        for (let dx = -rad; dx <= rad; dx++) {
          const d2 = dx * dx + dy * dy;
          if (d2 <= rad * rad) {
            if (d2 < (rad * 0.55) ** 2 && (dx + dy) % 2 === 0) {
              r(c, cx + dx, cy + dy, 1, 1, "rgba(245,146,56,0.28)");
            } else if ((dx & 1) === 0 && (dy & 1) === 0) {
              r(c, cx + dx, cy + dy, 1, 1, "rgba(255,232,126,0.18)");
            }
          }
        }
      }
    }

    // 5. Y-sort seluruh entitas (pohon 16-bit, api unggun, hewan, NPC, pemain)
    const entities = [];

    if (ASSETS.oakReady) {
      entities.push({ y: 174, draw: () => c.drawImage(ASSETS.treeOak, 18, 114) });
      entities.push({ y: 266, draw: () => c.drawImage(ASSETS.treeOak, 16, 206) });
    }
    if (ASSETS.pineReady) {
      entities.push({ y: 274, draw: () => c.drawImage(ASSETS.treePine, 154, 224) });
    }

    entities.push({
      y: 178,
      draw: () => {
        const f = Math.floor(worldTime * 8) % 4;
        c.drawImage(S.getCampfireSprite(f), 229, 156);
      }
    });

    PETS.forEach((pet) => {
      entities.push({
        y: pet.y + 4,
        draw: () => {
          const isTargetPet = hoveredPetId === pet.id || (!nearestNpc && !nearestProp && !nearestBench && nearestPet && nearestPet.id === pet.id);
          if (isTargetPet) {
            pixelRing(c, pet.x, pet.y + 5, 9, 4, "#fde047");
          }
          pixelShadow(c, pet.x, pet.y + 5, 6, 2);
          const speed = pet.happyTimer > 0 ? 12 : 3.5;
          const jump = pet.happyTimer > 0 ? Math.abs(Math.sin(worldTime * 14)) * -4 : 0;
          const f = Math.floor(worldTime * speed + pet.phase) % 2;
          c.drawImage(S.getPetSprite(pet.type, f), Math.round(pet.x - 8), Math.round(pet.y - 7 + jump));
          if (pet.hasHeart) {
            const fy = Math.round(Math.sin(worldTime * 3.5) * 1.5);
            const hx = Math.round(pet.x - 2);
            const hy = Math.round(pet.y - 12 + fy);
            r(c, hx, hy, 2, 1, "#ef4444");
            r(c, hx + 3, hy, 2, 1, "#ef4444");
            r(c, hx - 1, hy + 1, 7, 2, "#ef4444");
            r(c, hx + 1, hy + 3, 3, 1, "#ef4444");
            r(c, hx + 2, hy + 4, 1, 1, "#ef4444");
          }
        }
      });
    });

    NPCS.forEach((npc) => {
      entities.push({
        y: npc.y + 6,
        draw: () => {
          const isNear = nearestNpc && nearestNpc.id === npc.id;
          const isHovered = hoveredNpcId === npc.id;

          if (isNear || isHovered) {
            const pulse = 11 + (Math.floor(worldTime * 5) % 2);
            pixelRing(c, npc.x, npc.y + 5, pulse, 4, isNear ? "#fde047" : "#fff6e0");
          }

          pixelShadow(c, npc.x, npc.y + 5, 7, 3);
          const blink = Math.floor((worldTime + npc.x * 0.02) * 1.4) % 9 === 0;
          const bob = Math.sin(worldTime * 2.6 + npc.x * 0.05) > 0.72 ? -1 : 0;
          const spr = S.getCharacterSprite(npc.preset, npc.dir, blink ? 3 : 0);
          c.drawImage(spr, Math.round(npc.x - 12), Math.round(npc.y - 22 + bob));

          // Ikon piala pixel kecil (untuk Addin) + indikator [!] kuning
          const ly = Math.round(npc.y - 27 + bob);
          if (npc.badge) {
            const by = ly - 10;
            box(c, npc.x - 13, by - 3, 6, 5, "#facc15");
            r(c, npc.x - 11, by + 2, 2, 2, "#b45309");
          }
          const isVisited = visitedIds.has(npc.id);
          const fb = Math.floor(Math.sin(worldTime * 4.5 + npc.x) * 1.5);
          if (!isNear && !isVisited) {
            const py = ly - (npc.badge ? 20 : 12) + fb;
            box(c, npc.x - 4, py - 5, 9, 9, "#facc15", INK);
            S.drawBitmapText(c, "!", npc.x + 1, py, INK, null, 1);
          }
        }
      });
    });

    entities.push({
      y: player.sittingBench ? player.y + 10 : player.y + 6,
      draw: () => {
        if (!player.sittingBench) {
          pixelShadow(c, player.x, player.y + 5, 7, 3);
        }
        let frame = 0;
        if (player.sittingBench) {
          frame = 4; // Pose duduk manis di atas bangku!
        } else if (player.isMoving) {
          const step = Math.floor(player.walkTimer) % 4;
          frame = step === 1 ? 1 : step === 3 ? 2 : 0;
        } else if (Math.floor(worldTime * 1.3) % 10 === 0) {
          frame = 3;
        }
        const sitBob = player.sittingBench && Math.sin(worldTime * 2.2) > 0.6 ? -1 : 0;
        const spr = S.getCharacterSprite(player.preset, player.dir, frame);
        c.drawImage(spr, Math.round(player.x - 12), Math.round(player.y - 22 + sitBob));

        if (player.emote && player.emoteTimer > 0) {
          const bob = Math.floor(Math.sin(worldTime * 6) * 1.5);
          drawPixelEmote(c, Math.round(player.x), Math.round(player.y - 38 + bob), player.emote);
        }
      }
    });

    // Sorotan halus bangku saat didekati atau di-hover
    if (!player.sittingBench && (nearestBench || hoveredBenchId)) {
      const targetB = hoveredBenchId
        ? BENCHES.find((b) => b.id === hoveredBenchId)
        : nearestBench;
      if (targetB) {
        const pulse = 9 + (Math.floor(worldTime * 5) % 2);
        pixelRing(c, targetB.seatX, targetB.seatY + 3, pulse, 4, "#fde047");
      }
    }

    entities.sort((a, b) => a.y - b.y);
    entities.forEach((e) => e.draw());

    // 6. Ripple, target, asap api unggun & kupu-kupu berkepak
    ripples.forEach((rp) => {
      const p = rp.t / 0.5;
      const rad = Math.round(3 + p * 9);
      pixelRing(c, Math.round(rp.x), Math.round(rp.y), rad, Math.max(2, rad >> 1), "#fff4c2");
    });

    if (player.targetX !== null && player.targetY !== null) {
      const rad = 4 + (Math.floor(worldTime * 8) % 2);
      pixelRing(c, Math.round(player.targetX), Math.round(player.targetY), rad, 2, "#facc15");
    }

    particles.forEach((pt) => {
      const alpha = Math.max(0, 1 - pt.life / pt.maxLife);
      if (pt.kind === "smoke") {
        c.fillStyle = alpha > 0.5 ? "rgba(255,248,232,0.55)" : "rgba(255,248,232,0.28)";
        const s = pt.size + (pt.life > 0.7 ? 1 : 0);
        r(c, pt.x - (s >> 1), pt.y - (s >> 1), s, s, c.fillStyle);
      } else if (pt.kind === "heart") {
        const hx = Math.round(pt.x - 2), hy = Math.round(pt.y - 2);
        r(c, hx, hy, 2, 1, "#ef4444");
        r(c, hx + 3, hy, 2, 1, "#ef4444");
        r(c, hx - 1, hy + 1, 7, 2, "#ef4444");
        r(c, hx + 1, hy + 3, 3, 1, "#ef4444");
        r(c, hx + 2, hy + 4, 1, 1, "#ef4444");
      } else {
        r(c, pt.x, pt.y, pt.size, pt.size, pt.color);
      }
    });

    // Kupu-kupu (Siang/Sore) ATAU suasana Sore/Malam + cahaya hangat + Kunang-kunang!
    if (timeMode !== "night") {
      AMBIENT_BUGS.forEach((b) => {
        const flap = Math.floor(worldTime * 9 + b.phase) % 2 === 0;
        const bx = Math.round(b.x), by = Math.round(b.y);
        r(c, bx, by, 1, 2, INK);
        if (flap) {
          r(c, bx - 2, by - 1, 2, 2, b.col);
          r(c, bx + 1, by - 1, 2, 2, b.col);
        } else {
          r(c, bx - 1, by, 1, 2, b.col);
          r(c, bx + 1, by, 1, 2, b.col);
        }
      });
    }

    if (timeMode === "sunset") {
      r(c, 0, 0, WORLD_W, WORLD_H, "rgba(235, 114, 38, 0.20)");
      drawWarmNightGlows(c, 0.22);
    } else if (timeMode === "night") {
      r(c, 0, 0, WORLD_W, WORLD_H, "rgba(16, 22, 56, 0.54)");
      drawWarmNightGlows(c, 0.42);
      // Kunang-kunang berkedip hijau-emas di udara malam!
      FIREFLIES.forEach((f) => {
        const glow = Math.sin(worldTime * 4.5 + f.phase);
        if (glow > -0.25) {
          const fx = Math.round(f.x), fy = Math.round(f.y);
          if (glow > 0.35) {
            r(c, fx - 1, fy - 1, 4, 4, "rgba(217, 249, 157, 0.34)");
          }
          r(c, fx, fy, 2, 2, glow > 0.35 ? "#fef08a" : "#bef264");
        }
      });
    }

    // 7. Blit 576x336 ke layar penuh dengan nearest-neighbor tajam
    screenCtx.imageSmoothingEnabled = false;
    screenCtx.fillStyle = "#418238";
    screenCtx.fillRect(0, 0, viewW, viewH);

    const drawX = Math.round(-camera.x * camera.zoom);
    const drawY = Math.round(-camera.y * camera.zoom);
    const drawW = Math.round(WORLD_W * camera.zoom);
    const drawH = Math.round(WORLD_H * camera.zoom);
    screenCtx.drawImage(fbCanvas, 0, 0, WORLD_W, WORLD_H, drawX, drawY, drawW, drawH);

    // 8. Gambar nama karakter & prompt interaksi pakai font "Press Start 2P" (sama persis dengan judul "Instructor"!)
    drawCharacterLabelsOverlay();
  }

  function drawWarmNightGlows(c, strength) {
    const flick = (Math.floor(worldTime * 6) % 2) * 2;
    const sources = [
      { x: 241, y: 168, rad: 34 + flick, col: `rgba(251, 166, 56, ${strength})` }, // Api unggun
      { x: 534, y: 164, rad: 22, col: `rgba(254, 232, 130, ${strength * 0.9})` },  // Lentera kanan
      { x: 264, y: 268, rad: 20, col: `rgba(254, 232, 130, ${strength * 0.9})` },  // Lentera gerbang kiri
      { x: 374, y: 268, rad: 20, col: `rgba(254, 232, 130, ${strength * 0.9})` },  // Lentera gerbang kanan
      { x: 365, y: 54, rad: 16, col: `rgba(255, 232, 138, ${strength * 0.75})` },  // Jendela Projects kiri
      { x: 459, y: 54, rad: 16, col: `rgba(255, 232, 138, ${strength * 0.75})` },  // Jendela Projects kanan
      { x: 229, y: 45, rad: 13, col: `rgba(255, 232, 138, ${strength * 0.7})` },   // Jendela Journey kiri
      { x: 295, y: 45, rad: 13, col: `rgba(255, 232, 138, ${strength * 0.7})` },   // Jendela Journey kanan
      { x: 26, y: 50, rad: 12, col: `rgba(255, 232, 138, ${strength * 0.7})` }     // Jendela Pet Cottage
    ];
    sources.forEach((s) => {
      const r2 = s.rad * s.rad;
      const inner2 = (s.rad * 0.52) ** 2;
      for (let dy = -s.rad; dy <= s.rad; dy += 2) {
        for (let dx = -s.rad; dx <= s.rad; dx += 2) {
          const d2 = dx * dx + dy * dy;
          if (d2 <= inner2) {
            r(c, s.x + dx, s.y + dy, 2, 2, s.col);
          } else if (d2 <= r2 && ((dx + dy) & 2) === 0) {
            r(c, s.x + dx, s.y + dy, 1, 1, s.col);
          }
        }
      }
    });
  }

  function toScreen(wx, wy) {
    return {
      x: Math.round((wx - camera.x) * camera.zoom),
      y: Math.round((wy - camera.y) * camera.zoom)
    };
  }

  function drawPressStartText(text, sx, sy, sizePx, fill, stroke = INK) {
    screenCtx.font = `${sizePx}px "Press Start 2P", monospace`;
    screenCtx.textAlign = "center";
    screenCtx.textBaseline = "middle";
    screenCtx.lineJoin = "round";
    if (stroke) {
      screenCtx.lineWidth = 4;
      screenCtx.strokeStyle = stroke;
      screenCtx.strokeText(text, Math.round(sx), Math.round(sy));
    }
    screenCtx.fillStyle = fill;
    screenCtx.fillText(text, Math.round(sx), Math.round(sy));
  }

  function drawPromptPill(text, sx, sy) {
    screenCtx.font = `9px "Press Start 2P", monospace`;
    const tw = Math.ceil(screenCtx.measureText(text).width);
    const pw = tw + 14;
    const ph = 20;
    const bx = Math.round(sx - pw / 2);
    const by = Math.round(sy - ph / 2);
    screenCtx.fillStyle = INK;
    screenCtx.fillRect(bx - 2, by - 2, pw + 4, ph + 4);
    screenCtx.fillStyle = "#fff4c2";
    screenCtx.fillRect(bx, by, pw, ph);
    drawPressStartText(text, sx, sy + 1, 9, INK, null);
  }

  function drawCharacterLabelsOverlay() {
    const labelSize = viewW < 700 ? 9 : 11;

    // Nama semua 6 NPC
    NPCS.forEach((npc) => {
      const isNear = nearestNpc && nearestNpc.id === npc.id;
      const bob = Math.sin(worldTime * 2.6 + npc.x * 0.05) > 0.72 ? -1 : 0;
      const pos = toScreen(npc.x, npc.y - 28 + bob);
      drawPressStartText(npc.name, pos.x, pos.y, labelSize, isNear ? "#fde047" : npc.nameColor);

      if (npc.badge) {
        const bp = toScreen(npc.x + 6, npc.y - 38 + bob);
        drawPressStartText(npc.badge, bp.x, bp.y, Math.max(8, labelSize - 1), "#fff6e0");
      }

      if (isNear && !player.sittingBench) {
        const fb = Math.round(Math.sin(worldTime * 4.5 + npc.x) * 3);
        const pp = toScreen(npc.x, npc.y - (npc.badge ? 50 : 41) + bob);
        drawPromptPill("[E] NGOBROL", pp.x, pp.y + fb);
      }
    });

    // Nama pemain (font "Press Start 2P"!)
    const sitBob = player.sittingBench && Math.sin(worldTime * 2.2) > 0.6 ? -1 : 0;
    const pPos = toScreen(player.x, player.y - 28 + sitBob);
    drawPressStartText(player.name || "Tamu", pPos.x, pPos.y, labelSize, "#ffffff");

    // Prompt bangku / papan pengumuman / kotak pos / hewan peliharaan
    if (player.sittingBench) {
      const sp = toScreen(player.x, player.y - 42 + sitBob);
      drawPromptPill("[E] BERDIRI", sp.x, sp.y);
    } else if (!nearestNpc && nearestProp) {
      const fb = Math.round(Math.sin(worldTime * 4.5) * 3);
      const prp = toScreen(nearestProp.anchorX, nearestProp.anchorY - 18);
      drawPromptPill(nearestProp.prompt, prp.x, prp.y + fb);
    } else if (!nearestNpc && nearestBench) {
      const fb = Math.round(Math.sin(worldTime * 4.5) * 3);
      const bp = toScreen(nearestBench.seatX, nearestBench.seatY - 16);
      drawPromptPill("[E] DUDUK", bp.x, bp.y + fb);
    } else if (!nearestNpc && nearestPet) {
      const fb = Math.round(Math.sin(worldTime * 4.5) * 3);
      const ptp = toScreen(nearestPet.x, nearestPet.y - 18);
      drawPromptPill("[E] ELUS", ptp.x, ptp.y + fb);
    }
  }

  function init(canvasEl, callbacks = {}) {
    screenCanvas = canvasEl;
    screenCtx = screenCanvas.getContext("2d");
    fbCanvas = document.createElement("canvas");
    fbCanvas.width = WORLD_W;
    fbCanvas.height = WORLD_H;
    fbCtx = fbCanvas.getContext("2d");
    fbCtx.imageSmoothingEnabled = false;

    onInteractCallback = callbacks.onInteract || null;
    onNearbyChangeCallback = callbacks.onNearbyChange || null;
    onPropInteractCallback = callbacks.onPropInteract || null;
    onTimeChangeCallback = callbacks.onTimeChange || null;
    if (onTimeChangeCallback) onTimeChangeCallback(timeMode);

    handleResize();
    updateCamera(0, true);

    window.addEventListener("resize", handleResize);

    window.addEventListener("keydown", (e) => {
      if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;
      const k = e.key.toLowerCase();
      if (k === "w" || k === "arrowup") keys.up = true;
      if (k === "s" || k === "arrowdown") keys.down = true;
      if (k === "a" || k === "arrowleft") keys.left = true;
      if (k === "d" || k === "arrowright") keys.right = true;
      if ((k === "e" || k === " " || k === "enter") && !paused) {
        if (player.sittingBench || nearestNpc || nearestProp || nearestBench || nearestPet) {
          e.preventDefault();
          interactNearby();
        }
      }
    });

    window.addEventListener("keyup", (e) => {
      const k = e.key.toLowerCase();
      if (k === "w" || k === "arrowup") keys.up = false;
      if (k === "s" || k === "arrowdown") keys.down = false;
      if (k === "a" || k === "arrowleft") keys.left = false;
      if (k === "d" || k === "arrowright") keys.right = false;
    });

    window.addEventListener("blur", () => {
      keys.up = keys.down = keys.left = keys.right = false;
    });

    screenCanvas.addEventListener("mousemove", (e) => {
      if (paused) {
        hoveredNpcId = null;
        hoveredBenchId = null;
        hoveredPetId = null;
        hoveredPropId = null;
        screenCanvas.style.cursor = "default";
        return;
      }
      const pos = screenToWorld(e.clientX, e.clientY);
      const hitNpc = findNpcAt(pos.x, pos.y);
      const hitProp = hitNpc ? null : findPropAt(pos.x, pos.y);
      const hitPet = (hitNpc || hitProp) ? null : findPetAt(pos.x, pos.y);
      const hitBench = (hitNpc || hitProp || hitPet) ? null : findBenchAt(pos.x, pos.y);
      hoveredNpcId = hitNpc ? hitNpc.id : null;
      hoveredPropId = hitProp ? hitProp.id : null;
      hoveredPetId = hitPet ? hitPet.id : null;
      hoveredBenchId = hitBench ? hitBench.id : null;
      screenCanvas.style.cursor = (hitNpc || hitProp || hitPet || hitBench) ? "pointer" : "default";
    });

    screenCanvas.addEventListener("pointerdown", (e) => {
      if (paused) return;
      const pos = screenToWorld(e.clientX, e.clientY);
      const hitNpc = findNpcAt(pos.x, pos.y);

      if (hitNpc) {
        if (player.sittingBench) standUpFromBench();
        const dist = Math.hypot(player.x - hitNpc.x, player.y - hitNpc.y);
        if (dist <= hitNpc.talkRadius + 8 || player.targetNpcId === hitNpc.id) {
          player.path = [];
          player.targetX = null;
          player.targetY = null;
          player.targetNpcId = null;
          player.targetBenchId = null;
          player.targetPetId = null;
          player.targetPropId = null;
          faceNpcAndPlayer(hitNpc);
          if (onInteractCallback) onInteractCallback(hitNpc);
        } else {
          walkToNpc(hitNpc.id, false);
        }
        return;
      }

      // Klik langsung pada Papan Pengumuman atau Kotak Pos!
      const hitProp = findPropAt(pos.x, pos.y);
      if (hitProp) {
        if (player.sittingBench) standUpFromBench();
        const dist = Math.hypot(player.x - hitProp.anchorX, player.y - hitProp.anchorY);
        if (dist <= hitProp.radius + 8 || player.targetPropId === hitProp.id) {
          player.path = [];
          player.targetPropId = null;
          if (onPropInteractCallback) onPropInteractCallback(hitProp.id);
        } else {
          player.targetNpcId = null;
          player.targetBenchId = null;
          player.targetPetId = null;
          player.targetPropId = hitProp.id;
          player.targetX = hitProp.standX;
          player.targetY = hitProp.standY;
          player.path = computePath(player.x, player.y, hitProp.standX, hitProp.standY);
          ripples.push({ x: hitProp.standX, y: hitProp.standY, t: 0 });
        }
        return;
      }

      // Klik langsung pada Hewan Peliharaan untuk jalan & elus!
      const hitPet = findPetAt(pos.x, pos.y);
      if (hitPet) {
        if (player.sittingBench) standUpFromBench();
        const dist = Math.hypot(player.x - hitPet.x, player.y - hitPet.y);
        if (dist <= 34) {
          petAnimal(hitPet);
        } else {
          player.targetNpcId = null;
          player.targetBenchId = null;
          player.targetPropId = null;
          player.targetPetId = hitPet.id;
          player.targetX = hitPet.x;
          player.targetY = Math.min(288, hitPet.y + 18);
          player.path = computePath(player.x, player.y, player.targetX, player.targetY);
          ripples.push({ x: hitPet.x, y: hitPet.y, t: 0 });
        }
        return;
      }

      // Klik langsung pada bangku taman untuk jalan & duduk!
      const hitBench = findBenchAt(pos.x, pos.y);
      if (hitBench) {
        if (player.sittingBench && player.sittingBench.id === hitBench.id) {
          standUpFromBench();
          return;
        }
        if (player.sittingBench) standUpFromBench();
        const dist = Math.hypot(player.x - hitBench.seatX, player.y - hitBench.seatY);
        if (dist <= 34) {
          sitOnBench(hitBench);
        } else {
          player.targetNpcId = null;
          player.targetPetId = null;
          player.targetPropId = null;
          player.targetBenchId = hitBench.id;
          player.targetX = hitBench.standX;
          player.targetY = hitBench.standY;
          player.path = computePath(player.x, player.y, hitBench.standX, hitBench.standY);
          ripples.push({ x: hitBench.seatX, y: hitBench.seatY, t: 0 });
        }
        return;
      }

      if (player.sittingBench) standUpFromBench();
      player.targetNpcId = null;
      player.targetBenchId = null;
      player.targetPetId = null;
      player.targetPropId = null;
      player.targetX = Math.max(12, Math.min(WORLD_W - 12, pos.x));
      player.targetY = Math.max(22, Math.min(290, pos.y));
      player.path = computePath(player.x, player.y, player.targetX, player.targetY);
      ripples.push({ x: player.targetX, y: player.targetY, t: 0 });
    });
  }

  function handleResize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    viewW = window.innerWidth;
    viewH = window.innerHeight;
    screenCanvas.width = Math.round(viewW * dpr);
    screenCanvas.height = Math.round(viewH * dpr);
    screenCanvas.style.width = viewW + "px";
    screenCanvas.style.height = viewH + "px";
    screenCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    screenCtx.imageSmoothingEnabled = false;
    computeZoom();
  }

  function walkToNpc(npcId, instant = false) {
    const npc = NPCS.find((n) => n.id === npcId);
    if (!npc) return;
    if (player.sittingBench) standUpFromBench();
    const standX = npc.x;
    const standY = Math.min(288, npc.y + 30);

    if (instant) {
      player.x = standX;
      player.y = standY;
      player.path = [];
      player.targetX = null;
      player.targetY = null;
      player.targetNpcId = null;
      player.targetBenchId = null;
      faceNpcAndPlayer(npc);
      ripples.push({ x: player.x, y: player.y, t: 0 });
      if (onInteractCallback) onInteractCallback(npc);
      return;
    }

    player.targetX = standX;
    player.targetY = standY;
    player.targetNpcId = npc.id;
    player.targetBenchId = null;
    player.path = computePath(player.x, player.y, standX, standY);
    ripples.push({ x: standX, y: standY, t: 0 });
  }

  function setVirtualKey(dir, active) {
    if (dir in keys) keys[dir] = active;
  }

  function setPaused(val) {
    paused = val;
    if (paused) keys.up = keys.down = keys.left = keys.right = false;
  }

  function setPlayerPreset(presetKey) {
    if (window.PixelSprites.PRESETS[presetKey]) player.preset = presetKey;
  }

  function setPlayerName(newName) {
    const clean = String(newName || "").trim().slice(0, 14);
    player.name = clean || DATA.playerDefaultName || "Tamu";
  }

  function triggerEmote(symbol) {
    player.emote = symbol;
    player.emoteTimer = 2.4;
    window.PixelAudio.emote();
  }

  function markVisited(npcId) {
    const isNew = !visitedIds.has(npcId);
    visitedIds.add(npcId);
    return { isNew, count: visitedIds.size, total: NPCS.length };
  }

  function spawnConfetti() {
    const colors = ["#facc15", "#ef4444", "#22c55e", "#3b82f6", "#ec4899", "#a855f7"];
    for (let i = 0; i < 40; i++) {
      particles.push({
        kind: "confetti",
        x: player.x + (Math.random() - 0.5) * 16,
        y: player.y - 16,
        vx: (Math.random() - 0.5) * 95,
        vy: -55 - Math.random() * 60,
        size: 2,
        color: colors[i % colors.length],
        life: 0,
        maxLife: 1.4 + Math.random() * 0.6
      });
    }
  }

  function cycleTimeMode() {
    const order = ["day", "sunset", "night"];
    timeMode = order[(order.indexOf(timeMode) + 1) % order.length];
    if (onTimeChangeCallback) onTimeChangeCallback(timeMode);
    return timeMode;
  }

  return {
    NPCS,
    init,
    update,
    render,
    walkToNpc,
    setVirtualKey,
    setPaused,
    setPlayerPreset,
    getPlayerPreset: () => player.preset,
    setPlayerName,
    getPlayerName: () => player.name,
    triggerEmote,
    markVisited,
    getVisitedIds: () => visitedIds,
    getNearestNpc: () => nearestNpc,
    interactNearby,
    cycleTimeMode,
    getTimeMode: () => timeMode,
    spawnConfetti
  };
})();
