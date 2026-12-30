import { DAY_PHASES } from '../config/dayPhases.js';
import { mixColor } from '../utils/color.js';

export class World {
  constructor(game) {
    this.game = game;
  }

  blendDay(idx1, idx2, t) {
    const p1 = DAY_PHASES[idx1];
    const p2 = DAY_PHASES[idx2];
    return {
      top: mixColor(p1.top, p2.top, t),
      mid: mixColor(p1.mid, p2.mid, t),
      bot: mixColor(p1.bot, p2.bot, t),
      nightAlpha: p1.night + (p2.night - p1.night) * t
    };
  }

  getDayBlend() {
    const cycle = this.game.smoothDayCycle;
    const idx1 = Math.floor(cycle) % DAY_PHASES.length;
    const idx2 = (idx1 + 1) % DAY_PHASES.length;
    const rawT = cycle - Math.floor(cycle);
    const t = rawT * rawT * (3 - 2 * rawT);
    return this.blendDay(idx1, idx2, t);
  }

  initPollen(width, height, groundHeight) {
    return Array.from({ length: 38 }, () => ({
      x: Math.random() * width,
      y: Math.random() * (height - groundHeight),
      r: 1.5 + Math.random() * 2.2,
      vx: -12 - Math.random() * 16,
      vy: -5 + Math.random() * 10,
      phase: Math.random() * 6.28
    }));
  }

  initStars(width, height) {
    return Array.from({ length: 45 }, () => ({
      x: Math.random() * width,
      y: Math.random() * (height * 0.65),
      r: 0.8 + Math.random() * 1.6,
      phase: Math.random() * 6.28
    }));
  }

  initButterflies(width, height, groundHeight) {
    return Array.from({ length: 3 }, (_, i) => ({
      x: width * (0.3 + i * 0.25),
      y: height - groundHeight - 40 - i * 35,
      phase: i * 2,
      color: i === 0 ? '#fde047' : (i === 1 ? '#fb923c' : '#93c5fd')
    }));
  }

  newLeaf(width, height, randY = false) {
    const cols = ['#7cb342', '#9ccc65', '#fdd835', '#ffb74d'];
    return {
      x: Math.random() * (width + 150),
      y: randY ? Math.random() * (height - 100) : -15,
      size: 5 + Math.random() * 4,
      vx: -35 - Math.random() * 40,
      vy: 24 + Math.random() * 30,
      angle: Math.random() * 6.28,
      spin: (Math.random() - 0.5) * 3,
      phase: Math.random() * 6.28,
      color: cols[Math.floor(Math.random() * cols.length)]
    };
  }

  createFarTree(x) {
    const w = 26 + Math.random() * 28;
    const lean = (Math.random() - 0.5) * 14;
    const branches = [];
    if (Math.random() > 0.3) {
      branches.push({ dir: -1, yRatio: 0.28 + Math.random() * 0.28, len: 32 + Math.random() * 26 });
    }
    if (Math.random() > 0.35) {
      branches.push({ dir: 1, yRatio: 0.22 + Math.random() * 0.32, len: 32 + Math.random() * 26 });
    }
    return {
      x,
      w,
      lean,
      branches,
      canopyW: w * 2.1 + 25 + Math.random() * 25
    };
  }

  createMidTree(x) {
    const isBirch = Math.random() > 0.48;
    const w = 36 + Math.random() * 24;
    const marks = Array.from({ length: 12 }, () => {
      const rw = 0.24 + Math.random() * 0.32;
      const maxOffset = (1 - rw) * 0.7;
      const rx = (Math.random() - 0.5) * maxOffset;
      return { ry: Math.random(), rx, rw };
    });
    const branches = [];
    if (Math.random() > 0.25) {
      branches.push({ dir: -1, yRatio: 0.24 + Math.random() * 0.24, len: 36 + Math.random() * 22 });
    }
    if (Math.random() > 0.25) {
      branches.push({ dir: 1, yRatio: 0.20 + Math.random() * 0.28, len: 36 + Math.random() * 22 });
    }
    return {
      x,
      w,
      isBirch,
      marks,
      branches,
      hasSquirrel: !isBirch && Math.random() < 0.26,
      hollowY: 0.44 + Math.random() * 0.18,
      squirrelPhase: Math.random() * 6.28,
      canopyR: 48 + Math.random() * 22
    };
  }

  generateParallax(width) {
    const farTrees = [];
    for (let x = -120; x < width + 260; x += 85 + Math.random() * 65) {
      farTrees.push(this.createFarTree(x));
    }
    const midTrees = [];
    const ferns = [];
    for (let x = -140; x < width + 320; x += 155 + Math.random() * 115) {
      const mt = this.createMidTree(x);
      midTrees.push(mt);
      ferns.push({ x: x + mt.w * 0.5 + 32 + Math.random() * 35, scale: 0.8 + Math.random() * 0.45 });
    }
    return { farTrees, midTrees, ferns };
  }

  spawnTree(game) {
    const { gap } = game.getDifficulty();
    const playH = game.height - game.groundHeight;
    const minC = 75 + gap * 0.5;
    const maxC = playH - 75 - gap * 0.5;
    let gapY = minC + Math.random() * Math.max(10, maxC - minC);
    if (game.trees.length > 0) {
      const prev = game.trees[game.trees.length - 1].gapY;
      const d = playH * 0.4;
      gapY = Math.max(minC, prev - d) + Math.random() * Math.max(10, Math.min(maxC, prev + d) - Math.max(minC, prev - d));
    }
    const isBirch = Math.random() > 0.48;
    const bark = Array.from({ length: 24 }, (_, i) => {
      const rw = 0.24 + Math.random() * 0.34;
      const maxShift = (1 - rw) * 0.72;
      const rx = (Math.random() - 0.5) * maxShift;
      return { rx, yOff: i * 38 + Math.random() * 14, w: rw, h: isBirch ? 3.5 : 22 };
    });
    const tx = game.width + 85;
    game.trees.push({
      x: tx,
      w: isBirch ? 66 : 76,
      gapY,
      gapH: gap,
      isBirch,
      passed: false,
      bark,
      height: game.height
    });

    if (Math.random() < 0.55) {
      const r = Math.random();
      const item = r < 0.35 ? { type: 'seed', pts: 2, col: '#fde047' }
        : r < 0.66 ? { type: 'berry', pts: 2, col: '#f87171' }
        : r < 0.90 ? { type: 'hazelnut', pts: 3, col: '#fdba74' }
        : { type: 'pinecone', pts: 5, col: '#fef08a' };
      game.bonuses.push({
        x: tx,
        y: gapY + (Math.random() - 0.5) * (gap * 0.4),
        r: 14,
        ...item,
        phase: Math.random() * 6.28
      });
    }
  }
}
