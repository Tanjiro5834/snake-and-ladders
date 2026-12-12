// ============================================================
// 1. PROCEDURAL WEB AUDIO SOUND ENGINE
// ============================================================
class SoundEngine {
  constructor() {
    this.muted = false;
    this.ctx = null;
  }

  ensureCtx() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume();
    }
  }

  // Multi-impact wooden/plastic dice rattle + final table settle thud
  playDiceRoll(durationMs = 900) {
    if (this.muted) return;
    try {
      this.ensureCtx();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const clatterOffsets = [0, 0.08, 0.17, 0.27, 0.39, 0.52, 0.67, 0.82];

      clatterOffsets.forEach((offset, idx) => {
        if (offset * 1000 > durationMs) return;
        const t = now + offset;
        // Short filtered noise burst + woody resonance
        const bufferSize = Math.floor(this.ctx.sampleRate * 0.032);
        const buffer = this.ctx.createBuffer(
          1,
          bufferSize,
          this.ctx.sampleRate,
        );
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          data[i] =
            (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.35));
        }

        const noise = this.ctx.createBufferSource();
        noise.buffer = buffer;

        const filter = this.ctx.createBiquadFilter();
        filter.type = "bandpass";
        filter.frequency.setValueAtTime(950 + (idx % 3) * 320, t);
        filter.Q.setValueAtTime(3.2, t);

        const gain = this.ctx.createGain();
        const amp = Math.max(0.08, 0.24 - idx * 0.018);
        gain.gain.setValueAtTime(amp, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.035);

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);
        noise.start(t);
      });
    } catch {
      // Ignore autoplay restriction before first gesture
    }
  }

  // Soft marimba hop for each tile step
  playStep(stepIndex = 0) {
    if (this.muted) return;
    try {
      this.ensureCtx();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "triangle";
      const baseFreq = 360 + (stepIndex % 6) * 28;
      osc.frequency.setValueAtTime(baseFreq, now);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.35, now + 0.07);

      gain.gain.setValueAtTime(0.11, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.085);
    } catch {}
  }

  // Ascending celebratory arpeggio when climbing a ladder
  playLadder() {
    if (this.muted) return;
    try {
      this.ensureCtx();
      if (!this.ctx) return;
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, idx) => {
        const t = this.ctx.currentTime + idx * 0.09;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.14, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(t);
        osc.stop(t + 0.24);
      });
    } catch {}
  }

  // Descending slide whistle / hiss when bitten by a snake
  playSnake() {
    if (this.muted) return;
    try {
      this.ensureCtx();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(480, now);
      osc.frequency.exponentialRampToValueAtTime(115, now + 0.55);

      const filter = this.ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(1100, now);

      gain.gain.setValueAtTime(0.13, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.58);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.6);
    } catch {}
  }

  // Victory brass/chime fanfare
  playVictory() {
    if (this.muted) return;
    try {
      this.ensureCtx();
      if (!this.ctx) return;
      const melody = [
        { f: 523.25, d: 0.12, t: 0 },
        { f: 659.25, d: 0.12, t: 0.13 },
        { f: 783.99, d: 0.12, t: 0.26 },
        { f: 1046.5, d: 0.42, t: 0.4 },
      ];
      melody.forEach((n) => {
        const start = this.ctx.currentTime + n.t;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(n.f, start);
        gain.gain.setValueAtTime(0.18, start);
        gain.gain.exponentialRampToValueAtTime(0.001, start + n.d);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(start);
        osc.stop(start + n.d + 0.02);
      });
    } catch {}
  }
}

// ============================================================
// 2. BOARD CONFIGURATION (8 LADDERS & 8 SNAKES - WELL BALANCED)
// ============================================================
const LADDERS = [
  { from: 4, to: 14 },
  { from: 9, to: 31 },
  { from: 20, to: 38 },
  { from: 28, to: 84 },
  { from: 40, to: 59 },
  { from: 51, to: 67 },
  { from: 63, to: 81 },
  { from: 71, to: 91 },
];

const SNAKES = [
  { from: 17, to: 7 },
  { from: 54, to: 34 },
  { from: 62, to: 19 },
  { from: 64, to: 60 },
  { from: 87, to: 24 },
  { from: 93, to: 73 },
  { from: 95, to: 75 },
  { from: 99, to: 78 },
];

// Convert tile number (1..100) to normalized percentage coordinates (0..100) & SVG (0..1000)
function getTileCoords(tile) {
  const clamped = Math.max(1, Math.min(100, tile));
  const zeroIdx = clamped - 1;
  const rowFromBottom = Math.floor(zeroIdx / 10); // 0 (bottom) .. 9 (top)
  const colInRow = zeroIdx % 10;
  const col = rowFromBottom % 2 === 0 ? colInRow : 9 - colInRow;
  const rowFromTop = 9 - rowFromBottom;

  return {
    pctX: col * 10 + 5,
    pctY: rowFromTop * 10 + 5,
    svgX: col * 100 + 50,
    svgY: rowFromTop * 100 + 50,
  };
}

// Target CSS 3D rotations so the rolled face points straight toward the camera
const FACE_ROTATIONS = {
  1: { x: 0, y: 0 },
  6: { x: 0, y: 180 },
  3: { x: 0, y: -90 },
  4: { x: 0, y: 90 },
  5: { x: -90, y: 0 },
  2: { x: 90, y: 0 },
};

// ============================================================
// 3. MAIN SNAKES & LADDERS GAME CONTROLLER
// ============================================================
class SnakesAndLaddersGame {
  constructor() {
    this.sound = new SoundEngine();

    // Persistent Scoreboard Store
    this.storageKey = "snakesLaddersRoyaleScores_v1";
    this.savedStats = this.loadStats();

    // Match Configuration
    this.mode = "ai"; // 'ai' | 'p2p'
    this.p1Color = "red"; // 'red' | 'green'
    this.p2Color = "green";
    this.p1Name = "Player";
    this.p2Name = "CPU Bot";

    // Live Match State
    this.positions = [1, 1]; // [p1Tile, p2Tile]
    this.sessionPoints = [0, 0];
    this.currentTurn = 0; // 0 = Player 1, 1 = Player 2 / AI
    this.isBusy = false;
    this.matchOver = false;
    this.spinCount = 0;
    this.aiTimer = null;

    this.buildBoardTiles();
    this.renderSnakesAndLaddersSVG();
    this.bindEvents();
    this.syncSetupUI();
    this.updateScoreboardUI();
  }

  loadStats() {
    try {
      const raw = localStorage.getItem(this.storageKey);
      if (raw) return JSON.parse(raw);
    } catch {}
    return { p1Wins: 0, p2Wins: 0, p1TotalPts: 0, p2TotalPts: 0 };
  }

  saveStats() {
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(this.savedStats));
    } catch {}
  }

  // Build 10x10 Boustrophedon Board
  buildBoardTiles() {
    const grid = document.getElementById("tilesGrid");
    grid.innerHTML = "";

    const ladderStarts = new Map(LADDERS.map((l) => [l.from, l.to]));
    const snakeHeads = new Map(SNAKES.map((s) => [s.from, s.to]));

    const palette = [
      "bg-amber-100/95",
      "bg-orange-100/90",
      "bg-yellow-50",
      "bg-emerald-50/90",
      "bg-sky-50/90",
    ];

    for (let rowFromTop = 0; rowFromTop < 10; rowFromTop++) {
      const rowFromBottom = 9 - rowFromTop;
      for (let col = 0; col < 10; col++) {
        const colInRow = rowFromBottom % 2 === 0 ? col : 9 - col;
        const tileNum = rowFromBottom * 10 + colInRow + 1;

        const cell = document.createElement("div");
        const colorClass = palette[(rowFromTop + col) % palette.length];
        cell.className = `relative border border-amber-900/15 flex flex-col justify-between p-0.5 sm:p-1 ${colorClass}`;

        // Top row: tile number & special badge
        const topRow = document.createElement("div");
        topRow.className = "flex items-center justify-between leading-none";

        const numSpan = document.createElement("span");
        numSpan.className =
          "text-[9px] sm:text-[11px] font-extrabold text-amber-950/75";
        numSpan.textContent = tileNum;
        topRow.appendChild(numSpan);

        if (tileNum === 100) {
          cell.className =
            "relative border border-amber-600 bg-gradient-to-br from-amber-300 via-yellow-200 to-amber-400 flex flex-col items-center justify-center p-0.5";
          topRow.innerHTML = `<span class="text-[9px] sm:text-[11px] font-black text-amber-950">100</span>`;
          const crown = document.createElement("i");
          crown.className =
            "fas fa-crown text-amber-700 text-xs sm:text-base drop-shadow-xs";
          cell.appendChild(topRow);
          cell.appendChild(crown);
          grid.appendChild(cell);
          continue;
        }

        if (tileNum === 1) {
          const startBadge = document.createElement("span");
          startBadge.className =
            "text-[7px] sm:text-[8px] font-black uppercase px-1 rounded bg-emerald-600 text-white";
          startBadge.textContent = "GO";
          topRow.appendChild(startBadge);
        } else if (ladderStarts.has(tileNum)) {
          const badge = document.createElement("span");
          badge.className =
            "text-[7px] sm:text-[8px] font-extrabold text-emerald-700";
          badge.textContent = `↑${ladderStarts.get(tileNum)}`;
          topRow.appendChild(badge);
        } else if (snakeHeads.has(tileNum)) {
          const badge = document.createElement("span");
          badge.className =
            "text-[7px] sm:text-[8px] font-extrabold text-rose-600";
          badge.textContent = `↓${snakeHeads.get(tileNum)}`;
          topRow.appendChild(badge);
        }

        cell.appendChild(topRow);
        grid.appendChild(cell);
      }
    }
  }

  // Draw crisp SVG Ladders and Curved Illustrated Snakes
  renderSnakesAndLaddersSVG() {
    const svg = document.getElementById("boardSvg");
    svg.innerHTML = "";
    const ns = "http://www.w3.org/2000/svg";

    // 1. Render Wooden Ladders
    LADDERS.forEach((ladder) => {
      const start = getTileCoords(ladder.from);
      const end = getTileCoords(ladder.to);
      const dx = end.svgX - start.svgX;
      const dy = end.svgY - start.svgY;
      const len = Math.hypot(dx, dy);
      const ux = dx / len;
      const uy = dy / len;
      // Perpendicular vector for rails
      const px = -uy * 16;
      const py = ux * 16;

      const g = document.createElementNS(ns, "g");
      g.setAttribute("opacity", "0.94");

      // Shadow
      const shadow = document.createElementNS(ns, "line");
      shadow.setAttribute("x1", start.svgX + 4);
      shadow.setAttribute("y1", start.svgY + 6);
      shadow.setAttribute("x2", end.svgX + 4);
      shadow.setAttribute("y2", end.svgY + 6);
      shadow.setAttribute("stroke", "rgba(69, 26, 3, 0.22)");
      shadow.setAttribute("stroke-width", "38");
      shadow.setAttribute("stroke-linecap", "round");
      g.appendChild(shadow);

      // Rungs
      const rungCount = Math.max(4, Math.floor(len / 44));
      for (let i = 1; i < rungCount; i++) {
        const t = i / rungCount;
        const rx = start.svgX + dx * t;
        const ry = start.svgY + dy * t;
        const rung = document.createElementNS(ns, "line");
        rung.setAttribute("x1", rx - px);
        rung.setAttribute("y1", ry - py);
        rung.setAttribute("x2", rx + px);
        rung.setAttribute("y2", ry + py);
        rung.setAttribute("stroke", "#d97706");
        rung.setAttribute("stroke-width", "7");
        rung.setAttribute("stroke-linecap", "round");
        g.appendChild(rung);
      }

      // Left & Right Rails
      [-1, 1].forEach((side) => {
        const rail = document.createElementNS(ns, "line");
        rail.setAttribute("x1", start.svgX + px * side);
        rail.setAttribute("y1", start.svgY + py * side);
        rail.setAttribute("x2", end.svgX + px * side);
        rail.setAttribute("y2", end.svgY + py * side);
        rail.setAttribute("stroke", "#92400e");
        rail.setAttribute("stroke-width", "8.5");
        rail.setAttribute("stroke-linecap", "round");
        g.appendChild(rail);

        const highlight = document.createElementNS(ns, "line");
        highlight.setAttribute("x1", start.svgX + px * side - 1.5);
        highlight.setAttribute("y1", start.svgY + py * side - 1.5);
        highlight.setAttribute("x2", end.svgX + px * side - 1.5);
        highlight.setAttribute("y2", end.svgY + py * side - 1.5);
        highlight.setAttribute("stroke", "#fbbf24");
        highlight.setAttribute("stroke-width", "2.5");
        highlight.setAttribute("stroke-linecap", "round");
        g.appendChild(highlight);
      });

      svg.appendChild(g);
    });

    // 2. Render Expressive Curved Snakes
    const snakeColors = [
      { body: "#e11d48", stripe: "#fda4af" },
      { body: "#7c3aed", stripe: "#ddd6fe" },
      { body: "#ea580c", stripe: "#fed7aa" },
      { body: "#0284c7", stripe: "#bae6fd" },
    ];

    SNAKES.forEach((snake, idx) => {
      const head = getTileCoords(snake.from);
      const tail = getTileCoords(snake.to);
      const palette = snakeColors[idx % snakeColors.length];

      const dx = tail.svgX - head.svgX;
      const dy = tail.svgY - head.svgY;
      const len = Math.hypot(dx, dy);
      const nx = -dy / len;
      const ny = dx / len;
      const wave = Math.min(68, len * 0.22) * (idx % 2 === 0 ? 1 : -1);

      const cp1x = head.svgX + dx * 0.33 + nx * wave;
      const cp1y = head.svgY + dy * 0.33 + ny * wave;
      const cp2x = head.svgX + dx * 0.68 - nx * wave;
      const cp2y = head.svgY + dy * 0.68 - ny * wave;

      const pathD = `M ${head.svgX} ${head.svgY} C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${tail.svgX} ${tail.svgY}`;

      const g = document.createElementNS(ns, "g");

      // Body outline
      const outline = document.createElementNS(ns, "path");
      outline.setAttribute("d", pathD);
      outline.setAttribute("fill", "none");
      outline.setAttribute("stroke", "#1e1b4b");
      outline.setAttribute("stroke-width", "22");
      outline.setAttribute("stroke-linecap", "round");
      outline.setAttribute("opacity", "0.28");
      g.appendChild(outline);

      // Main colored body
      const body = document.createElementNS(ns, "path");
      body.setAttribute("d", pathD);
      body.setAttribute("fill", "none");
      body.setAttribute("stroke", palette.body);
      body.setAttribute("stroke-width", "17");
      body.setAttribute("stroke-linecap", "round");
      g.appendChild(body);

      // Dashed dorsal pattern
      const pattern = document.createElementNS(ns, "path");
      pattern.setAttribute("d", pathD);
      pattern.setAttribute("fill", "none");
      pattern.setAttribute("stroke", palette.stripe);
      pattern.setAttribute("stroke-width", "7");
      pattern.setAttribute("stroke-dasharray", "12 16");
      pattern.setAttribute("stroke-linecap", "round");
      g.appendChild(pattern);

      // Forked Tongue at Head
      const tongue = document.createElementNS(ns, "path");
      tongue.setAttribute(
        "d",
        `M ${head.svgX} ${head.svgY - 12} L ${head.svgX} ${head.svgY - 25} L ${head.svgX - 6} ${head.svgY - 31} M ${head.svgX} ${head.svgY - 25} L ${head.svgX + 6} ${head.svgY - 31}`,
      );
      tongue.setAttribute("stroke", "#dc2626");
      tongue.setAttribute("stroke-width", "3");
      tongue.setAttribute("fill", "none");
      tongue.setAttribute("stroke-linecap", "round");
      g.appendChild(tongue);

      // Snake Head Circle & Eyes
      const headCircle = document.createElementNS(ns, "circle");
      headCircle.setAttribute("cx", head.svgX);
      headCircle.setAttribute("cy", head.svgY);
      headCircle.setAttribute("r", "15");
      headCircle.setAttribute("fill", palette.body);
      headCircle.setAttribute("stroke", "#ffffff");
      headCircle.setAttribute("stroke-width", "2.5");
      g.appendChild(headCircle);

      [-5.5, 5.5].forEach((eyeOffset) => {
        const eye = document.createElementNS(ns, "circle");
        eye.setAttribute("cx", head.svgX + eyeOffset);
        eye.setAttribute("cy", head.svgY - 3);
        eye.setAttribute("r", "3.5");
        eye.setAttribute("fill", "#ffffff");
        g.appendChild(eye);

        const pupil = document.createElementNS(ns, "circle");
        pupil.setAttribute("cx", head.svgX + eyeOffset);
        pupil.setAttribute("cy", head.svgY - 3);
        pupil.setAttribute("r", "1.7");
        pupil.setAttribute("fill", "#0f172a");
        g.appendChild(pupil);
      });

      svg.appendChild(g);
    });
  }

  // Bind All UI Controls
  bindEvents() {
    // Mode Toggle Buttons
    document.querySelectorAll(".mode-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        this.mode = btn.getAttribute("data-mode");
        const p2Input = document.getElementById("p2NameInput");
        if (this.mode === "ai") {
          if (p2Input.value === "Player 2" || !p2Input.value.trim()) {
            p2Input.value = "CPU Bot";
          }
        } else {
          if (p2Input.value === "CPU Bot" || !p2Input.value.trim()) {
            p2Input.value = "Player 2";
          }
        }
        this.syncSetupUI();
      });
    });

    // Color Toggle Buttons (Red & Green Only)
    document.querySelectorAll(".color-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        this.p1Color = btn.getAttribute("data-color");
        this.p2Color = this.p1Color === "red" ? "green" : "red";
        this.syncSetupUI();
      });
    });

    // Start Match Button
    document.getElementById("startMatchBtn").addEventListener("click", () => {
      this.sound.ensureCtx();
      const p1Val = document.getElementById("p1NameInput").value.trim();
      const p2Val = document.getElementById("p2NameInput").value.trim();
      this.p1Name = p1Val || (this.mode === "ai" ? "Player" : "Player 1");
      this.p2Name = p2Val || (this.mode === "ai" ? "CPU Bot" : "Player 2");

      document.getElementById("setupModal").classList.add("hidden");
      document.getElementById("closeSetupBtn").classList.remove("hidden");
      this.applyPlayerBranding();
      this.startNewMatchWithToss();
    });

    // Open / Close Setup Modal
    document.getElementById("openSetupBtn").addEventListener("click", () => {
      this.syncSetupUI();
      document.getElementById("setupModal").classList.remove("hidden");
    });
    document.getElementById("closeSetupBtn").addEventListener("click", () => {
      document.getElementById("setupModal").classList.add("hidden");
    });

    // Roll Dice Button & Spacebar Shortcut
    document.getElementById("rollDiceBtn").addEventListener("click", () => {
      this.handleHumanRoll();
    });

    window.addEventListener("keydown", (e) => {
      if (e.code === "Space") {
        const anyModalOpen =
          !document.getElementById("setupModal").classList.contains("hidden") ||
          !document.getElementById("tossModal").classList.contains("hidden") ||
          !document
            .getElementById("victoryModal")
            .classList.contains("hidden") ||
          !document.getElementById("rulesModal").classList.contains("hidden");
        if (!anyModalOpen && !this.isBusy && !this.matchOver) {
          e.preventDefault();
          this.handleHumanRoll();
        }
      }
    });

    // Mute Toggle
    document.getElementById("muteBtn").addEventListener("click", () => {
      this.sound.muted = !this.sound.muted;
      document.getElementById("muteIcon").className = this.sound.muted
        ? "fas fa-volume-xmark text-rose-600"
        : "fas fa-volume-high";
    });

    // Rules Modal
    document.getElementById("rulesBtn").addEventListener("click", () => {
      document.getElementById("rulesModal").classList.remove("hidden");
    });
    document.getElementById("closeRulesBtn").addEventListener("click", () => {
      document.getElementById("rulesModal").classList.add("hidden");
    });

    // Victory Modal Buttons
    document.getElementById("rematchBtn").addEventListener("click", () => {
      document.getElementById("victoryModal").classList.add("hidden");
      this.startNewMatchWithToss();
    });
    document.getElementById("victorySetupBtn").addEventListener("click", () => {
      document.getElementById("victoryModal").classList.add("hidden");
      document.getElementById("setupModal").classList.remove("hidden");
    });

    // Reset Stored Scores
    document.getElementById("resetScoresBtn").addEventListener("click", () => {
      this.savedStats = {
        p1Wins: 0,
        p2Wins: 0,
        p1TotalPts: 0,
        p2TotalPts: 0,
      };
      this.sessionPoints = [0, 0];
      this.saveStats();
      this.updateScoreboardUI();
    });
  }

  syncSetupUI() {
    // Highlight selected mode
    document.querySelectorAll(".mode-btn").forEach((btn) => {
      const active = btn.getAttribute("data-mode") === this.mode;
      btn.className =
        "mode-btn py-3 px-3 rounded-2xl border-2 font-bold text-sm flex flex-col items-center gap-1 transition-all " +
        (active
          ? "border-amber-500 bg-amber-50 text-amber-900 shadow-sm"
          : "border-slate-200 bg-white text-slate-600 hover:border-amber-300");
    });

    // Highlight selected color
    document.querySelectorAll(".color-btn").forEach((btn) => {
      const active = btn.getAttribute("data-color") === this.p1Color;
      btn.className =
        "color-btn p-3 rounded-2xl border-2 flex items-center gap-3 transition-all " +
        (active
          ? "border-amber-500 bg-amber-50/80 shadow-sm"
          : "border-slate-200 bg-white opacity-75 hover:opacity-100");
    });

    const p1OwnerLabel = this.mode === "ai" ? "Your" : "Player 1's";
    document.getElementById("colorPickerOwner").textContent = p1OwnerLabel;
    document.getElementById("p2NameLabel").textContent =
      this.mode === "ai" ? "AI Opponent" : "Player 2 Name";

    const p1Short = this.mode === "ai" ? "You" : "Player 1";
    const p2Short = this.mode === "ai" ? "CPU Bot" : "Player 2";
    document.getElementById("redAssignHint").textContent =
      this.p1Color === "red" ? p1Short : p2Short;
    document.getElementById("greenAssignHint").textContent =
      this.p1Color === "green" ? p1Short : p2Short;
  }

  applyPlayerBranding() {
    document.getElementById("p1NameDisplay").textContent = this.p1Name;
    document.getElementById("p2NameDisplay").textContent = this.p2Name;
    document.getElementById("modeBadge").textContent =
      this.mode === "ai" ? "Player vs AI" : "2 Players (P2P)";

    // Badges & Avatar Icon
    const p1Badge = document.getElementById("p1Badge");
    const p2Badge = document.getElementById("p2Badge");
    p1Badge.className = `w-9 h-9 rounded-full flex items-center justify-center text-white shadow-md shrink-0 ${
      this.p1Color === "red" ? "bg-red-500" : "bg-emerald-500"
    }`;
    p2Badge.className = `w-9 h-9 rounded-full flex items-center justify-center text-white shadow-md shrink-0 ${
      this.p2Color === "red" ? "bg-red-500" : "bg-emerald-500"
    }`;

    document.getElementById("p2AvatarIcon").className =
      this.mode === "ai"
        ? "fas fa-robot text-sm"
        : "fas fa-chess-pawn text-base";

    // Swap SVG pawn gradients if Player 1 chose Green
    const pawn1Stops = document.querySelectorAll("#pawn1Grad stop");
    const pawn2Stops = document.querySelectorAll("#pawn2Grad stop");
    const redStops = ["#fca5a5", "#ef4444", "#991b1b"];
    const greenStops = ["#6ee7b7", "#10b981", "#065f46"];

    const p1Palette = this.p1Color === "red" ? redStops : greenStops;
    const p2Palette = this.p2Color === "red" ? redStops : greenStops;

    pawn1Stops.forEach((s, i) => s.setAttribute("stop-color", p1Palette[i]));
    pawn2Stops.forEach((s, i) => s.setAttribute("stop-color", p2Palette[i]));
  }

  // Opening Roll-Off Duel to Decide Who Goes First
  async startNewMatchWithToss() {
    if (this.aiTimer) clearTimeout(this.aiTimer);
    this.positions = [1, 1];
    this.sessionPoints = [0, 0];
    this.matchOver = false;
    this.isBusy = true;
    this.updatePawnPositions(false);
    this.updateScoreboardUI();
    document.getElementById("lastRollDisplay").textContent = "—";
    document.getElementById("rollDiceBtn").disabled = true;

    const tossModal = document.getElementById("tossModal");
    const tossP1Name = document.getElementById("tossP1Name");
    const tossP2Name = document.getElementById("tossP2Name");
    const tossP1Val = document.getElementById("tossP1Val");
    const tossP2Val = document.getElementById("tossP2Val");
    const tossBanner = document.getElementById("tossResultBanner");
    const p1Box = document.getElementById("tossP1Box");
    const p2Box = document.getElementById("tossP2Box");

    tossP1Name.textContent = this.p1Name;
    tossP2Name.textContent = this.p2Name;
    tossModal.classList.remove("hidden");

    let r1 = 1;
    let r2 = 1;
    let tieCount = 0;

    // Roll until there is no tie
    do {
      p1Box.className =
        "p-4 rounded-2xl bg-slate-50 border-2 border-slate-200 flex flex-col items-center gap-3 transition-all";
      p2Box.className =
        "p-4 rounded-2xl bg-slate-50 border-2 border-slate-200 flex flex-col items-center gap-3 transition-all";
      tossP1Val.textContent = "...";
      tossP2Val.textContent = "...";
      tossBanner.textContent =
        tieCount === 0
          ? "Rolling dice to decide first turn..."
          : "Tie! Re-rolling...";

      r1 = Math.floor(Math.random() * 6) + 1;
      r2 = Math.floor(Math.random() * 6) + 1;

      this.sound.playDiceRoll(750);
      this.animateCube("tossDice1", r1, 1 + tieCount);
      this.animateCube("tossDice2", r2, 2 + tieCount);

      await this.sleep(850);
      tossP1Val.textContent = r1;
      tossP2Val.textContent = r2;
      tieCount++;
      if (r1 === r2) {
        await this.sleep(650);
      }
    } while (r1 === r2);

    const winnerIdx = r1 > r2 ? 0 : 1;
    const winnerName = winnerIdx === 0 ? this.p1Name : this.p2Name;

    if (winnerIdx === 0) {
      p1Box.classList.add("border-amber-500", "bg-amber-50", "scale-105");
    } else {
      p2Box.classList.add("border-amber-500", "bg-amber-50", "scale-105");
    }

    tossBanner.textContent = `${winnerName} wins the toss and goes first!`;
    this.sound.playLadder();

    await this.sleep(1350);
    tossModal.classList.add("hidden");

    this.currentTurn = winnerIdx;
    this.isBusy = false;
    this.prepareTurn();
  }

  prepareTurn() {
    if (this.matchOver) return;
    this.updateScoreboardUI();
    const activeName = this.currentTurn === 0 ? this.p1Name : this.p2Name;
    const isAITurn = this.mode === "ai" && this.currentTurn === 1;
    const rollBtn = document.getElementById("rollDiceBtn");

    if (isAITurn) {
      rollBtn.disabled = true;
      document.getElementById("rollBtnLabel").textContent = "AI Rolling...";
      document.getElementById("turnSubLabel").textContent =
        `${activeName}'s turn`;
      this.setStatus(
        `${activeName} is thinking & rolling the die...`,
        "fa-robot",
      );
      this.aiTimer = setTimeout(() => {
        this.executeTurnRoll();
      }, 850);
    } else {
      rollBtn.disabled = false;
      document.getElementById("rollBtnLabel").textContent = "Roll Dice";
      document.getElementById("turnSubLabel").textContent =
        `${activeName}'s turn`;
      this.setStatus(
        `${activeName}'s turn — click Roll Dice or press Space!`,
        "fa-dice",
      );
    }
  }

  handleHumanRoll() {
    if (this.isBusy || this.matchOver) return;
    if (this.mode === "ai" && this.currentTurn === 1) return;
    this.executeTurnRoll();
  }

  animateCube(elementId, targetFace, seedOffset = 0) {
    const cube = document.getElementById(elementId);
    const base = FACE_ROTATIONS[targetFace];
    this.spinCount += 2 + (seedOffset % 2);
    const extraX = this.spinCount * 360;
    const extraY = (this.spinCount + 1) * 360;
    cube.style.transform = `rotateX(${base.x + extraX}deg) rotateY(${base.y + extraY}deg)`;
  }

  async executeTurnRoll() {
    if (this.isBusy || this.matchOver) return;
    this.isBusy = true;
    document.getElementById("rollDiceBtn").disabled = true;

    const playerIdx = this.currentTurn;
    const playerName = playerIdx === 0 ? this.p1Name : this.p2Name;
    const rolled = Math.floor(Math.random() * 6) + 1;

    // Physical 3D Tumbling Dice Roll + Sound Effect
    this.setStatus(`${playerName} rolls the die...`, "fa-dice-d6");
    this.sound.playDiceRoll(900);
    this.animateCube("diceCube", rolled, playerIdx);

    await this.sleep(980);
    document.getElementById("lastRollDisplay").textContent = rolled;

    // Step-by-Step Pawn Movement (with bounce-back if overshooting 100)
    let currentPos = this.positions[playerIdx];
    let remainingSteps = rolled;
    let direction = 1; // +1 forward, -1 bounce back from 100

    while (remainingSteps > 0) {
      if (currentPos === 100 && direction === 1) {
        direction = -1;
      }
      currentPos += direction;
      this.positions[playerIdx] = currentPos;
      this.updatePawnPositions(false, playerIdx);
      this.updateScoreboardUI();
      this.sound.playStep(rolled - remainingSteps);
      remainingSteps--;
      await this.sleep(230);
    }

    // Check Ladder Climb
    const ladder = LADDERS.find((l) => l.from === currentPos);
    if (ladder) {
      this.setStatus(
        `Awesome! ${playerName} found a ladder (${ladder.from} → ${ladder.to})! +10 pts`,
        "fa-arrow-trend-up",
      );
      this.sound.playLadder();
      await this.sleep(260);
      this.positions[playerIdx] = ladder.to;
      this.awardPoints(playerIdx, 10, "+10 pts!");
      this.updatePawnPositions(true);
      this.updateScoreboardUI();
      await this.sleep(720);
    }

    // Check Snake Bite
    const snake = SNAKES.find((s) => s.from === currentPos);
    if (snake) {
      this.setStatus(
        `Oh no! ${playerName} got bitten by a snake (${snake.from} → ${snake.to})! -5 pts`,
        "fa-staff-snake",
      );
      this.sound.playSnake();
      await this.sleep(260);
      this.positions[playerIdx] = snake.to;
      this.awardPoints(playerIdx, -5, "-5 pts");
      this.updatePawnPositions(true);
      this.updateScoreboardUI();
      await this.sleep(720);
    }

    // Check Victory at Tile 100
    if (this.positions[playerIdx] === 100) {
      this.matchOver = true;
      this.isBusy = false;
      this.awardPoints(playerIdx, 100, "+100 WIN!");
      if (playerIdx === 0) {
        this.savedStats.p1Wins += 1;
      } else {
        this.savedStats.p2Wins += 1;
      }
      this.saveStats();
      this.updateScoreboardUI();
      this.sound.playVictory();
      this.setStatus(
        `${playerName} reached Tile 100 and won the match!`,
        "fa-trophy",
      );

      document.getElementById("winnerTitle").textContent =
        `${playerName} Wins!`;
      document.getElementById("winnerSummary").textContent =
        `Match Score: ${this.sessionPoints[playerIdx]} pts • Total Career Wins: ${
          playerIdx === 0 ? this.savedStats.p1Wins : this.savedStats.p2Wins
        }`;
      document.getElementById("victoryModal").classList.remove("hidden");
      return;
    }

    // Bonus turn if rolled a 6, otherwise switch player
    if (rolled === 6) {
      this.setStatus(`${playerName} rolled a 6! Bonus roll earned!`, "fa-star");
      await this.sleep(700);
      this.isBusy = false;
      this.prepareTurn();
    } else {
      this.currentTurn = this.currentTurn === 0 ? 1 : 0;
      this.isBusy = false;
      this.prepareTurn();
    }
  }

  awardPoints(playerIdx, delta, labelText) {
    this.sessionPoints[playerIdx] = Math.max(
      0,
      this.sessionPoints[playerIdx] + delta,
    );
    if (delta > 0) {
      if (playerIdx === 0) {
        this.savedStats.p1TotalPts += delta;
      } else {
        this.savedStats.p2TotalPts += delta;
      }
      this.saveStats();
    }

    // Floating score indicator above pawn
    const pawnEl = document.getElementById(playerIdx === 0 ? "pawn1" : "pawn2");
    const boardInner = document.getElementById("boardInner");
    const pop = document.createElement("div");
    pop.className = `score-pop font-display font-bold text-xs sm:text-sm px-2 py-0.5 rounded-full shadow ${
      delta >= 0 ? "bg-emerald-600 text-white" : "bg-rose-600 text-white"
    }`;
    pop.style.left = pawnEl.style.left;
    pop.style.top = pawnEl.style.top;
    pop.textContent = labelText;
    boardInner.appendChild(pop);
    setTimeout(() => pop.remove(), 1100);
  }

  updatePawnPositions(isSliding = false, hoppingPlayerIdx = null) {
    const pawn1 = document.getElementById("pawn1");
    const pawn2 = document.getElementById("pawn2");
    const c1 = getTileCoords(this.positions[0]);
    const c2 = getTileCoords(this.positions[1]);

    // Offset slightly if both pawns share the exact same tile
    const sameTile = this.positions[0] === this.positions[1];
    const offset1 = sameTile ? -1.8 : 0;
    const offset2 = sameTile ? 1.8 : 0;

    pawn1.classList.toggle("sliding", isSliding);
    pawn2.classList.toggle("sliding", isSliding);

    pawn1.style.left = `${c1.pctX + offset1}%`;
    pawn1.style.top = `${c1.pctY}%`;
    pawn2.style.left = `${c2.pctX + offset2}%`;
    pawn2.style.top = `${c2.pctY}%`;

    if (hoppingPlayerIdx !== null) {
      const targetPawn = hoppingPlayerIdx === 0 ? pawn1 : pawn2;
      targetPawn.classList.remove("pawn-hop");
      void targetPawn.offsetWidth; // Reflow to restart hop animation
      targetPawn.classList.add("pawn-hop");
    }
  }

  updateScoreboardUI() {
    document.getElementById("p1TileDisplay").textContent = this.positions[0];
    document.getElementById("p2TileDisplay").textContent = this.positions[1];

    document.getElementById("p1PointsDisplay").textContent =
      this.sessionPoints[0];
    document.getElementById("p2PointsDisplay").textContent =
      this.sessionPoints[1];

    document.getElementById("p1WinsDisplay").textContent =
      this.savedStats.p1Wins;
    document.getElementById("p2WinsDisplay").textContent =
      this.savedStats.p2Wins;

    const p1Card = document.getElementById("p1Card");
    const p2Card = document.getElementById("p2Card");
    const p1Pill = document.getElementById("p1TurnPill");
    const p2Pill = document.getElementById("p2TurnPill");

    if (!this.matchOver && this.currentTurn === 0) {
      p1Card.classList.add(
        "border-amber-400",
        "bg-amber-50/70",
        "active-turn-card",
      );
      p2Card.classList.remove(
        "border-amber-400",
        "bg-amber-50/70",
        "active-turn-card",
      );
      p1Pill.classList.remove("hidden");
      p2Pill.classList.add("hidden");
    } else if (!this.matchOver && this.currentTurn === 1) {
      p2Card.classList.add(
        "border-amber-400",
        "bg-amber-50/70",
        "active-turn-card",
      );
      p1Card.classList.remove(
        "border-amber-400",
        "bg-amber-50/70",
        "active-turn-card",
      );
      p2Pill.classList.remove("hidden");
      p1Pill.classList.add("hidden");
    } else {
      p1Card.classList.remove(
        "border-amber-400",
        "bg-amber-50/70",
        "active-turn-card",
      );
      p2Card.classList.remove(
        "border-amber-400",
        "bg-amber-50/70",
        "active-turn-card",
      );
      p1Pill.classList.add("hidden");
      p2Pill.classList.add("hidden");
    }
  }

  setStatus(message, iconClass = "fa-dice") {
    document.getElementById("statusText").textContent = message;
    document.getElementById("statusIcon").className =
      `fas ${iconClass} text-amber-400`;
  }

  sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}

window.addEventListener("load", () => {
  new SnakesAndLaddersGame();
});
