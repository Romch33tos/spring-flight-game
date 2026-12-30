import { BIRD_TYPES } from '../config/birds.js';
import { ACCESSORIES } from '../config/accessories.js';
import { SoundManager } from '../audio/SoundManager.js';
import { World } from './World.js';
import { Renderer } from './Renderer.js';
import { checkTreeHit } from './Collision.js';
import {
  createBird,
  updateBirdPlaying,
  updateBirdMenu,
  updateBirdDying,
  updateBirdSitting,
  resetBirdToMenu
} from './Bird.js';
import { loadStats, saveStats, STORAGE_KEYS } from '../utils/storage.js';

export class ForestBirdGame {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.sound = new SoundManager();
    this.world = new World(this);
    this.renderer = new Renderer(this);

    this.state = 'START';
    this.selectedBirdId = localStorage.getItem(STORAGE_KEYS.bird) || 'titmouse';
    if (!BIRD_TYPES[this.selectedBirdId]) this.selectedBirdId = 'titmouse';
    this.equippedAcc = localStorage.getItem(STORAGE_KEYS.acc) || 'none';

    this.stats = loadStats();
    this.width = 0;
    this.height = 0;
    this.groundHeight = 82;
    this.score = 0;
    this.treesPassedRun = 0;
    this.treatStreak = 0;
    this.isNewRecord = false;
    this.hasShield = false;
    this.initialRunRecord = 0;

    this.smoothDayCycle = 0;
    this.smoothDifficultyScore = 0;

    this.lastTime = 0;
    this.globalTime = 0;
    this.shakeTimer = 0;
    this.sitTimer = 0;

    this.bird = createBird();

    this.trees = [];
    this.bonuses = [];
    this.particles = [];
    this.floatingTexts = [];
    this.pollen = [];
    this.leaves = [];
    this.stars = [];
    this.farTrees = [];
    this.midTrees = [];
    this.ferns = [];
    this.butterflies = [];
    this.groundOffset = 0;
    this.spawnTimer = 0;
  }

  bindEvents() {
    window.addEventListener('resize', () => this.resize());

    document.querySelectorAll('.bird-card').forEach((el) => {
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        this.selectedBirdId = el.dataset.bird;
        localStorage.setItem(STORAGE_KEYS.bird, this.selectedBirdId);
        this.bird.radius = BIRD_TYPES[this.selectedBirdId].radius;
        this.updateSelectorUI();
        this.sound.init();
        this.sound.playScore(BIRD_TYPES[this.selectedBirdId].pitch);
      });
    });

    this.canvas.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button')) return;
      if (this.state === 'PLAYING') {
        e.preventDefault();
        this.flap();
      }
    });

    window.addEventListener('keydown', (e) => {
      if (['Space', 'ArrowUp', 'KeyW'].includes(e.code)) {
        const modals = ['howto-screen', 'records-screen', 'quests-screen'];
        if (modals.some((id) => !document.getElementById(id).classList.contains('hidden'))) return;
        e.preventDefault();
        if (this.state === 'START' || this.state === 'GAMEOVER') this.startGame();
        else if (this.state === 'PLAYING') this.flap();
      }
    });

    document.getElementById('start-btn').addEventListener('click', () => this.startGame());
    document.getElementById('restart-btn').addEventListener('click', () => this.startGame());
    document.getElementById('to-menu-btn').addEventListener('click', () => this.returnToMenu());
    document.getElementById('sound-btn').addEventListener('click', (e) => {
      e.stopPropagation();
      this.sound.toggleMute();
    });
  }

  updateSelectorUI() {
    document.querySelectorAll('.bird-card').forEach((c) => {
      c.classList.toggle('active', c.dataset.bird === this.selectedBirdId);
    });
  }

  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = Math.floor(this.width * dpr);
    this.canvas.height = Math.floor(this.height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (this.state === 'START') this.resetBirdToMenu();
    else this.bird.x = Math.min(Math.max(this.width * 0.25, 90), 230);
    this.generateParallax();
  }

  resetBirdToMenu() {
    resetBirdToMenu(this.bird, this.width, this.height, this.groundHeight);
  }

  initWorld() {
    this.pollen = this.world.initPollen(this.width, this.height, this.groundHeight);
    this.leaves = Array.from({ length: 5 }, () => this.world.newLeaf(this.width, this.height, true));
    this.stars = this.world.initStars(this.width, this.height);
    this.butterflies = this.world.initButterflies(this.width, this.height, this.groundHeight);
  }

  generateParallax() {
    const { farTrees, midTrees, ferns } = this.world.generateParallax(this.width);
    this.farTrees = farTrees;
    this.midTrees = midTrees;
    this.ferns = ferns;
  }

  returnToMenu() {
    this.state = 'START';
    this.trees = [];
    this.bonuses = [];
    this.particles = [];
    this.floatingTexts = [];
    this.resetBirdToMenu();
    document.getElementById('gameover-screen').classList.add('hidden');
    document.getElementById('hud').style.display = 'none';
    document.getElementById('corner-record').classList.add('hidden');
    document.getElementById('start-screen').classList.remove('hidden');
  }

  startGame() {
    this.sound.init();
    const cfg = BIRD_TYPES[this.selectedBirdId];
    this.bird.radius = cfg.radius;
    this.state = 'PLAYING';
    this.score = 0;
    this.treesPassedRun = 0;
    this.treatStreak = 0;
    this.smoothDifficultyScore = 0;
    this.isNewRecord = false;
    this.hasShield = (this.selectedBirdId === 'bullfinch');
    this.initialRunRecord = this.stats[this.selectedBirdId] || 0;

    this.trees = [];
    this.bonuses = [];
    this.particles = [];
    this.floatingTexts = [];
    this.spawnTimer = 0.65;
    this.bird.x = Math.min(Math.max(this.width * 0.25, 90), 230);
    this.bird.y = (this.height - this.groundHeight) * 0.45;
    this.bird.vy = 0;
    this.bird.rotation = 0;

    this.updateHUD();
    document.getElementById('start-screen').classList.add('hidden');
    document.getElementById('gameover-screen').classList.add('hidden');
    document.getElementById('hud').style.display = 'block';
    this.flap();
  }

  flap() {
    if (this.state !== 'PLAYING') return;
    const cfg = BIRD_TYPES[this.selectedBirdId];
    this.bird.vy = cfg.flapVelocity;
    this.bird.flapBoost = 1.0;
    this.sound.playFlap();
    for (let i = 0; i < 3; i++) {
      this.particles.push({
        x: this.bird.x - 6,
        y: this.bird.y + 4,
        vx: -45 - Math.random() * 55,
        vy: 30 + Math.random() * 55,
        size: i < 2 ? 5 : 2.5,
        life: 1,
        decay: 1.3,
        angle: Math.random() * 6.28,
        spin: (Math.random() - 0.5) * 6,
        type: i < 2 ? 'feather' : 'spark',
        color: cfg.feathers[i % 2]
      });
    }
  }

  getDifficulty() {
    const s = Math.min(this.smoothDifficultyScore, 80);
    return {
      speed: 215 + s * 1.45,
      gap: Math.max(170 - s * 0.42, 136),
      interval: Math.max(1.75 - s * 0.0055, 1.30)
    };
  }

  getDayBlend() {
    return this.world.getDayBlend ? this.world.getDayBlend() : this.computeDayBlend();
  }

  computeDayBlend() {
    const { DAY_PHASES } = require('../config/dayPhases.js');
    return null;
  }

  spawnTree() {
    this.world.spawnTree(this);
  }

  addScore(pts, x, y, color, customLabel) {
    this.score += pts;
    if (this.score > (this.stats[this.selectedBirdId] || 0)) {
      this.stats[this.selectedBirdId] = this.score;
      this.isNewRecord = true;
    }
    if (this.score > this.stats.overall) {
      this.stats.overall = this.score;
      this.isNewRecord = true;
    }
    saveStats(this.stats);
    this.updateHUD();
    this.floatingTexts.push({
      text: customLabel || `+${pts}`,
      x,
      y,
      color,
      life: 1.05
    });
  }

  updateHUD() {
    document.getElementById('score-display').textContent = this.score;
    document.getElementById('shield-badge').classList.toggle('hidden', !this.hasShield);

    const recBadge = document.getElementById('corner-record');
    if (this.initialRunRecord > 0 && (this.state === 'PLAYING' || this.state === 'DYING' || this.state === 'SITTING')) {
      recBadge.textContent = `🏆 Рекорд: ${this.initialRunRecord}`;
      recBadge.classList.remove('hidden');
    } else {
      recBadge.classList.add('hidden');
    }
  }

  burst(x, y, color) {
    for (let i = 0; i < 14; i++) {
      const a = (Math.PI * 2 * i) / 14;
      const s = 55 + Math.random() * 95;
      this.particles.push({
        x,
        y,
        vx: Math.cos(a) * s,
        vy: Math.sin(a) * s,
        size: 3,
        life: 1,
        decay: 1.8,
        type: 'spark',
        color
      });
    }
  }

  triggerCrash() {
    if (['DYING', 'SITTING', 'GAMEOVER'].includes(this.state)) return;
    this.sound.playCuteBump();
    this.shakeTimer = 0.15;
    this.bird.vy = -165;
    const phrases = ['Ой-ой-ой!', 'Ой, ветка!', 'Упс, присели!', 'Ой-ёй!'];
    this.bird.phrase = phrases[Math.floor(Math.random() * phrases.length)];
    const stopY = this.height - this.groundHeight - this.bird.radius + 3;
    if (this.bird.y >= stopY - 4) {
      this.bird.y = stopY;
      this.bird.vy = 0;
      this.bird.rotation = 0;
      this.state = 'SITTING';
      this.sitTimer = 1.05;
    } else {
      this.state = 'DYING';
    }
  }

  update(dt) {
    this.globalTime += dt;
    const { speed, interval } = this.getDifficulty();
    if (this.shakeTimer > 0) this.shakeTimer = Math.max(0, this.shakeTimer - dt);

    const targetCycle = (this.state === 'START') ? 0 : (this.score / 15);
    this.smoothDayCycle += (targetCycle - this.smoothDayCycle) * Math.min(1, dt * 1.1);

    const targetDiff = (this.state === 'START') ? 0 : this.score;
    this.smoothDifficultyScore += (targetDiff - this.smoothDifficultyScore) * Math.min(1, dt * 1.5);

    this.updateAmbient(dt, speed);
    this.updateParallax(dt, speed);

    if (this.state === 'START') {
      updateBirdMenu(this.bird, this.globalTime, dt, this.height, this.groundHeight);
    } else if (this.state === 'PLAYING') {
      this.updatePlaying(dt, speed, interval);
    } else if (this.state === 'DYING') {
      updateBirdDying(this.bird, dt, this.height, this.groundHeight, (stopY) => {
        this.state = 'SITTING';
        this.sitTimer = 1.05;
        this.burst(this.bird.x, stopY + this.bird.radius, '#fef08a');
      });
    } else if (this.state === 'SITTING') {
      updateBirdSitting(this.bird, dt);
      this.sitTimer -= dt;
      if (this.sitTimer <= 0) this.showGameOver();
    }

    this.updateEffects(dt);
  }

  updateAmbient(dt, speed) {
    for (const p of this.pollen) {
      p.phase += dt * 1.8;
      p.x += (p.vx - (this.state === 'PLAYING' ? speed * 0.12 : 0)) * dt;
      p.y += (p.vy + Math.sin(p.phase) * 8) * dt;
      if (p.x < -10) p.x = this.width + 10;
    }
    for (let i = 0; i < this.leaves.length; i++) {
      const l = this.leaves[i];
      l.phase += dt * 2.4;
      l.angle += l.spin * dt;
      l.x += (l.vx + Math.sin(l.phase) * 25 - (this.state === 'PLAYING' ? speed * 0.25 : 0)) * dt;
      l.y += l.vy * dt;
      if (l.y > this.height - this.groundHeight || l.x < -30) {
        this.leaves[i] = this.world.newLeaf(this.width, this.height, false);
      }
    }
    for (const bf of this.butterflies) {
      bf.phase += dt * 4.5;
      bf.x += (Math.cos(bf.phase * 0.4) * 35 - (this.state === 'PLAYING' ? speed * 0.3 : 15)) * dt;
      bf.y += Math.sin(bf.phase) * 28 * dt;
      if (bf.x < -30) bf.x = this.width + 30;
    }
  }

  updateParallax(dt, speed) {
    const move = (this.state === 'START' || this.state === 'PLAYING') ? speed : 0;
    if (move <= 0) return;

    this.groundOffset = (this.groundOffset + move * dt) % 64;

    let maxFarX = Math.max(this.width + 140, ...this.farTrees.map((t) => t.x));
    for (let i = 0; i < this.farTrees.length; i++) {
      const ft = this.farTrees[i];
      ft.x -= move * 0.16 * dt;
      if (ft.x + ft.canopyW < -90) {
        const nextX = maxFarX + 85 + Math.random() * 65;
        this.farTrees[i] = this.world.createFarTree(nextX);
        maxFarX = nextX;
      }
    }

    let maxMidX = Math.max(this.width + 160, ...this.midTrees.map((t) => t.x));
    for (let i = 0; i < this.midTrees.length; i++) {
      const mt = this.midTrees[i];
      mt.x -= move * 0.42 * dt;
      if (mt.x + mt.canopyR + 40 < -90) {
        const nextX = maxMidX + 155 + Math.random() * 115;
        this.midTrees[i] = this.world.createMidTree(nextX);
        maxMidX = nextX;
      }
    }

    for (const fn of this.ferns) {
      fn.x -= move * 0.42 * dt;
      if (fn.x < -90) fn.x = this.width + 120 + Math.random() * 80;
    }
  }

  updatePlaying(dt, speed, interval) {
    const cfg = BIRD_TYPES[this.selectedBirdId];
    updateBirdPlaying(this.bird, this.selectedBirdId, dt, this.groundHeight, this.height);

    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      this.spawnTree();
      this.spawnTimer = interval;
    }

    for (let i = this.trees.length - 1; i >= 0; i--) {
      const tr = this.trees[i];
      tr.x -= speed * dt;

      if (!tr.passed && tr.x < this.bird.x) {
        tr.passed = true;
        this.treesPassedRun++;
        if (this.selectedBirdId === 'titmouse' && this.treesPassedRun % 5 === 0) {
          this.addScore(2, this.bird.x, this.bird.y - 28, '#fde047', '+2 (Бонус синички!)');
        } else {
          this.addScore(1, this.bird.x, this.bird.y - 26, '#fffbe6');
        }
        this.sound.playScore(cfg.pitch);
      }

      if (checkTreeHit(this.bird, tr)) {
        if (this.hasShield) {
          this.hasShield = false;
          this.trees.splice(i, 1);
          this.bird.vy = -340;
          this.shakeTimer = 0.14;
          this.sound.playShieldBreak();
          this.burst(this.bird.x, this.bird.y, '#38bdf8');
          this.floatingTexts.push({
            text: '🛡️ Щит спас!',
            x: this.bird.x,
            y: this.bird.y - 30,
            color: '#7dd3fc',
            life: 1.2
          });
          this.updateHUD();
          continue;
        } else {
          this.triggerCrash();
          break;
        }
      }
      if (tr.x + tr.w < -90) this.trees.splice(i, 1);
    }

    this.updateBonuses(dt, speed);

    if (this.bird.y + this.bird.radius >= this.height - this.groundHeight) {
      this.bird.y = this.height - this.groundHeight - this.bird.radius;
      this.triggerCrash();
    }
  }

  updateBonuses(dt, speed) {
    for (let i = this.bonuses.length - 1; i >= 0; i--) {
      const b = this.bonuses[i];
      b.x -= speed * dt;
      b.phase += dt * 5;
      const by = b.y + Math.sin(b.phase) * 5;
      const dist = Math.hypot(this.bird.x - b.x, this.bird.y - by);

      if (this.selectedBirdId === 'nuthatch' && dist < 115) {
        b.x += (this.bird.x - b.x) * Math.min(1, dt * 7);
        b.y += (this.bird.y - b.y) * Math.min(1, dt * 7);
      }

      if (dist < this.bird.radius + b.r + 5) {
        this.stats.treats = (this.stats.treats || 0) + 1;
        this.treatStreak++;
        let pts = b.pts;
        let label = `+${pts}`;
        if (this.selectedBirdId === 'sparrow' && this.treatStreak % 3 === 0) {
          pts += 2;
          label = `+${pts} (Серия!)`;
        }
        this.addScore(pts, b.x, by - 14, b.col, label);
        this.sound.playBonus(pts);
        this.burst(b.x, by, b.col);
        this.bonuses.splice(i, 1);
        continue;
      }
      if (b.x < -50) this.bonuses.splice(i, 1);
    }
  }

  updateEffects(dt) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= p.decay * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.type === 'feather') {
        p.vy += 45 * dt;
        p.angle += p.spin * dt;
      }
      if (p.life <= 0) this.particles.splice(i, 1);
    }
    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const f = this.floatingTexts[i];
      f.life -= dt * 1.2;
      f.y -= 40 * dt;
      if (f.life <= 0) this.floatingTexts.splice(i, 1);
    }
  }

  showGameOver() {
    this.state = 'GAMEOVER';
    document.getElementById('hud').style.display = 'none';
    document.getElementById('corner-record').classList.add('hidden');
    document.getElementById('final-score').textContent = this.score;
    document.getElementById('final-best').textContent = this.stats[this.selectedBirdId] || 0;
    document.getElementById('new-record').classList.toggle('hidden', !(this.isNewRecord && this.score > 0));

    const mc = document.getElementById('medal-circle');
    const mn = document.getElementById('medal-name');
    const hint = document.getElementById('medal-next-hint');
    mc.className = 'medal-circle';

    if (this.score >= 80) {
      mc.classList.add('medal-platinum');
      mc.textContent = '💎';
      mn.textContent = 'Платина';
      hint.textContent = 'Высшая награда заповедного леса! Невероятный результат!';
    } else if (this.score >= 50) {
      mc.classList.add('medal-gold');
      mc.textContent = '★';
      mn.textContent = 'Золото';
      hint.textContent = `До Платиновой медали (80 очк.) осталось: ${80 - this.score}`;
    } else if (this.score >= 25) {
      mc.classList.add('medal-silver');
      mc.textContent = '✦';
      mn.textContent = 'Серебро';
      hint.textContent = `До Золотой медали (50 очк.) осталось: ${50 - this.score}`;
    } else if (this.score >= 10) {
      mc.classList.add('medal-bronze');
      mc.textContent = '●';
      mn.textContent = 'Бронза';
      hint.textContent = `До Серебряной медали (25 очк.) осталось: ${25 - this.score}`;
    } else {
      mc.classList.add('medal-none');
      mc.textContent = '—';
      mn.textContent = 'Нет медали';
      hint.textContent = `До Бронзовой медали (10 очк.) осталось: ${10 - this.score}`;
    }

    document.getElementById('gameover-screen').classList.remove('hidden');
  }

  loop(ts) {
    if (!this.lastTime) this.lastTime = ts;
    const dt = Math.min((ts - this.lastTime) / 1000, 0.05);
    this.lastTime = ts;
    this.update(dt);
    this.renderer.render();
    requestAnimationFrame((t) => this.loop(t));
  }
}
