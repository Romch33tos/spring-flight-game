import { BIRD_TYPES } from '../config/birds.js';
import { mixColor } from '../utils/color.js';

export class Renderer {
  constructor(game) {
    this.game = game;
  }

  drawSky(ctx, day) {
    const game = this.game;
    const w = game.width;
    const h = game.height - game.groundHeight;
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, day.top);
    g.addColorStop(0.55, day.mid);
    g.addColorStop(1, day.bot);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    if (day.nightAlpha > 0.05) {
      ctx.save();
      for (const s of game.stars) {
        ctx.fillStyle = `rgba(255,255,240,${day.nightAlpha * (0.5 + 0.5 * Math.sin(game.globalTime * 3 + s.phase))})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, 6.28);
        ctx.fill();
      }
      ctx.fillStyle = `rgba(254, 249, 195, ${day.nightAlpha})`;
      ctx.beginPath();
      ctx.arc(w * 0.8, h * 0.2, 24, 0, 6.28);
      ctx.fill();
      ctx.restore();
    }

    if (day.nightAlpha < 0.75) {
      ctx.save();
      const a = (1 - day.nightAlpha / 0.75) * 0.2;
      for (let i = 0; i < 4; i++) {
        const bx = w * (0.28 + i * 0.18) + Math.sin(game.globalTime * 0.5 + i) * 15;
        const bg = ctx.createLinearGradient(bx, 0, bx - 150, h);
        bg.addColorStop(0, `rgba(255,253,215,${a})`);
        bg.addColorStop(1, 'rgba(255,253,215,0)');
        ctx.fillStyle = bg;
        ctx.beginPath();
        ctx.moveTo(bx - 25, 0);
        ctx.lineTo(bx + 25, 0);
        ctx.lineTo(bx - 120, h);
        ctx.lineTo(bx - 180, h);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  drawForestLayers(ctx, day) {
    const game = this.game;
    const gy = game.height - game.groundHeight;
    const nt = Math.min(1, Math.max(0, day.nightAlpha / 0.85));

    const farColor = `rgba(${Math.round(105 + (26 - 105) * nt)},${Math.round(158 + (48 - 158) * nt)},${Math.round(128 + (52 - 128) * nt)},${(0.44 + 0.11 * nt).toFixed(2)})`;
    const birchFoliage = mixColor([120, 168, 104], [38, 66, 54], nt);
    const oakFoliage = mixColor([94, 140, 84], [38, 66, 54], nt);
    const birchCanopy = mixColor([111, 161, 94], [33, 59, 48], nt);
    const oakCanopy = mixColor([83, 130, 74], [33, 59, 48], nt);
    const birchTrunk = mixColor([220, 230, 220], [115, 132, 132], nt);
    const oakTrunk = mixColor([111, 135, 105], [56, 74, 64], nt);
    const branchColor = mixColor([91, 115, 86], [46, 64, 54], nt);

    ctx.save();
    ctx.fillStyle = farColor;
    for (const t of game.farTrees) {
      const cx = t.x + t.w * 0.5;
      const topX = cx + t.lean;

      ctx.beginPath();
      ctx.moveTo(t.x - 6, gy);
      ctx.quadraticCurveTo(t.x + 2, gy - 35, t.x + 2, gy * 0.5);
      ctx.lineTo(topX - t.w * 0.36, 0);
      ctx.lineTo(topX + t.w * 0.36, 0);
      ctx.lineTo(t.x + t.w - 2, gy * 0.5);
      ctx.quadraticCurveTo(t.x + t.w - 2, gy - 35, t.x + t.w + 6, gy);
      ctx.closePath();
      ctx.fill();

      for (const br of t.branches) {
        const by = gy * br.yRatio;
        const bx = cx + t.lean * (1 - br.yRatio);
        const endX = bx + br.dir * br.len;
        const endY = by - br.len * 0.65;

        ctx.beginPath();
        ctx.moveTo(bx, by + 4);
        ctx.quadraticCurveTo(bx + br.dir * br.len * 0.5, by - 4, endX, endY);
        ctx.lineTo(endX, endY - 4);
        ctx.quadraticCurveTo(bx + br.dir * br.len * 0.5, by - 10, bx, by - 3);
        ctx.closePath();
        ctx.fill();

        ctx.beginPath();
        ctx.arc(endX, endY - 4, 22, 0, 6.28);
        ctx.arc(endX - br.dir * 12, endY + 2, 17, 0, 6.28);
        ctx.fill();
      }

      ctx.beginPath();
      ctx.arc(topX, 18, t.canopyW * 0.42, 0, 6.28);
      ctx.arc(topX - t.canopyW * 0.28, 8, t.canopyW * 0.34, 0, 6.28);
      ctx.arc(topX + t.canopyW * 0.28, 10, t.canopyW * 0.34, 0, 6.28);
      ctx.fill();
    }
    ctx.restore();

    for (const t of game.midTrees) {
      const cx = t.x + t.w * 0.5;

      for (const br of t.branches) {
        const by = gy * br.yRatio;
        const endX = cx + br.dir * (t.w * 0.5 + br.len);
        const endY = by - br.len * 0.55;

        ctx.strokeStyle = t.isBirch ? birchTrunk : branchColor;
        ctx.lineWidth = 5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(cx, by);
        ctx.quadraticCurveTo(cx + br.dir * br.len * 0.5, by - 5, endX, endY);
        ctx.stroke();

        ctx.fillStyle = t.isBirch ? birchFoliage : oakFoliage;
        ctx.beginPath();
        ctx.arc(endX, endY - 6, 20, 0, 6.28);
        ctx.arc(endX - br.dir * 11, endY, 15, 0, 6.28);
        ctx.fill();
      }

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(t.x - 7, gy);
      ctx.quadraticCurveTo(t.x, gy - 26, t.x, gy - 55);
      ctx.lineTo(t.x, 0);
      ctx.lineTo(t.x + t.w, 0);
      ctx.lineTo(t.x + t.w, gy - 55);
      ctx.quadraticCurveTo(t.x + t.w, gy - 26, t.x + t.w + 7, gy);
      ctx.closePath();
      ctx.clip();

      ctx.fillStyle = t.isBirch ? birchTrunk : oakTrunk;
      ctx.fillRect(t.x - 10, 0, t.w + 20, gy);

      ctx.fillStyle = 'rgba(20, 35, 28, 0.18)';
      ctx.fillRect(t.x + t.w * 0.65, 0, t.w * 0.35 + 10, gy);

      if (t.isBirch) {
        ctx.fillStyle = '#4a5d54';
        for (const m of t.marks) {
          const mw = m.rw * t.w;
          const mx = cx + m.rx * t.w - mw * 0.5;
          ctx.beginPath();
          ctx.roundRect(mx, m.ry * gy, mw, 3, 1.5);
          ctx.fill();
        }
      } else {
        ctx.fillStyle = 'rgba(42, 58, 42, 0.25)';
        for (const m of t.marks) {
          const mx = cx + m.rx * t.w;
          ctx.fillRect(mx, m.ry * gy, 2, 18);
        }

        if (t.hasSquirrel) {
          const hy = gy * t.hollowY;
          ctx.fillStyle = '#29170b';
          ctx.beginPath();
          ctx.ellipse(cx, hy, 9, 13, 0, 0, 6.28);
          ctx.fill();
          const peek = Math.sin(game.globalTime * 0.65 + t.squirrelPhase) * 0.85;
          ctx.fillStyle = '#ea580c';
          ctx.beginPath();
          ctx.arc(cx, hy + 2.5 + peek, 6.5, 0, 6.28);
          ctx.fill();
          ctx.beginPath();
          ctx.moveTo(cx - 5, hy - 2.5 + peek);
          ctx.lineTo(cx - 6, hy - 9.5 + peek);
          ctx.lineTo(cx - 1, hy - 3.5 + peek);
          ctx.fill();
          ctx.beginPath();
          ctx.moveTo(cx + 5, hy - 2.5 + peek);
          ctx.lineTo(cx + 6, hy - 9.5 + peek);
          ctx.lineTo(cx + 1, hy - 3.5 + peek);
          ctx.fill();
          ctx.fillStyle = '#000';
          ctx.beginPath();
          ctx.arc(cx - 2.2, hy + 1.5 + peek, 1.2, 0, 6.28);
          ctx.arc(cx + 2.2, hy + 1.5 + peek, 1.2, 0, 6.28);
          ctx.fill();
        }
      }
      ctx.restore();

      ctx.fillStyle = t.isBirch ? birchCanopy : oakCanopy;
      ctx.beginPath();
      ctx.arc(cx, 12, t.canopyR * 0.72, 0, 6.28);
      ctx.arc(cx - t.canopyR * 0.55, 6, t.canopyR * 0.58, 0, 6.28);
      ctx.arc(cx + t.canopyR * 0.55, 8, t.canopyR * 0.58, 0, 6.28);
      ctx.fill();
    }

    for (const fn of game.ferns) {
      ctx.save();
      ctx.translate(fn.x, gy + 3);
      ctx.scale(fn.scale, fn.scale);
      ctx.strokeStyle = mixColor([76, 124, 60], [38, 68, 46], nt);
      ctx.lineWidth = 2.5;
      for (let i = -2; i <= 2; i++) {
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(i * 8, -22, i * 14, -34 + Math.abs(i) * 4);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  drawPollenAndFireflies(ctx, day) {
    const game = this.game;
    const isNight = day.nightAlpha > 0.4;
    for (const p of game.pollen) {
      const glow = 0.5 + 0.5 * Math.sin(p.phase * 2);
      ctx.fillStyle = isNight
        ? `rgba(190, 242, 100, ${0.85 * glow})`
        : `rgba(255, 250, 195, ${0.55 * glow})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, isNight ? p.r * 1.4 : p.r, 0, 6.28);
      ctx.fill();
    }
  }

  drawTree(ctx, tr) {
    const game = this.game;
    const topB = tr.gapY - tr.gapH * 0.5;
    const botT = tr.gapY + tr.gapH * 0.5;
    const gy = game.height - game.groundHeight;
    const drawSeg = (y, h) => {
      const x = tr.x - tr.w * 0.5;
      ctx.save();
      ctx.beginPath();
      ctx.rect(x, y, tr.w, h);
      ctx.clip();

      const g = ctx.createLinearGradient(x, 0, x + tr.w, 0);
      if (tr.isBirch) {
        g.addColorStop(0, '#eef2ed');
        g.addColorStop(0.55, '#fff');
        g.addColorStop(1, '#9fb0a2');
      } else {
        g.addColorStop(0, '#593a22');
        g.addColorStop(0.5, '#754d2d');
        g.addColorStop(1, '#362112');
      }
      ctx.fillStyle = g;
      ctx.fillRect(x, y, tr.w, h);

      ctx.fillStyle = tr.isBirch ? '#263029' : '#2e1b0e';
      for (const d of tr.bark) {
        const dy = y + (d.yOff % Math.max(24, h));
        if (dy + d.h < y + h) {
          const dw = tr.isBirch ? d.w * tr.w : 2.5;
          const dx = tr.x + d.rx * tr.w - dw * 0.5;
          ctx.beginPath();
          ctx.roundRect(dx, dy, dw, d.h, 1.5);
          ctx.fill();
        }
      }
      ctx.restore();

      ctx.strokeStyle = 'rgba(28,38,24,0.45)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(x, y, tr.w, h);
    };
    const drawCap = (ey, top) => {
      const dir = top ? -1 : 1;
      [[-0.45, 21, '#33691e'], [0.45, 21, '#33691e'], [-0.22, 24, '#558b2f'], [0.22, 24, '#558b2f'], [0, 26, '#689f38']].forEach(([rx, r, c]) => {
        ctx.fillStyle = c;
        ctx.beginPath();
        ctx.arc(tr.x + rx * tr.w, ey + dir * 7, r, 0, 6.28);
        ctx.fill();
      });
    };
    if (topB > 0) {
      drawSeg(0, topB);
      drawCap(topB, true);
    }
    if (botT < gy) {
      drawSeg(botT, gy - botT);
      drawCap(botT, false);
    }
  }

  drawBonus(ctx, b) {
    const y = b.y + Math.sin(b.phase) * 5;
    ctx.save();
    ctx.translate(b.x, y);
    const g = ctx.createRadialGradient(0, 0, 2, 0, 0, 22);
    g.addColorStop(0, 'rgba(255,245,150,0.9)');
    g.addColorStop(1, 'rgba(255,245,150,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, 22, 0, 6.28);
    ctx.fill();

    if (b.type === 'seed') {
      ctx.rotate(-0.35);
      ctx.fillStyle = '#262626';
      ctx.beginPath();
      ctx.ellipse(0, 0, 6.5, 11, 0, 0, 6.28);
      ctx.fill();
      ctx.strokeStyle = '#e5e5e5';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-2, -6);
      ctx.lineTo(-2, 6);
      ctx.moveTo(2, -6);
      ctx.lineTo(2, 6);
      ctx.stroke();
    } else if (b.type === 'berry') {
      ctx.fillStyle = '#e53935';
      ctx.beginPath();
      ctx.arc(0, 1, 9, 0, 6.28);
      ctx.fill();
      ctx.fillStyle = '#689f38';
      ctx.beginPath();
      ctx.ellipse(3, -8, 5, 2.5, -0.4, 0, 6.28);
      ctx.fill();
    } else if (b.type === 'hazelnut') {
      ctx.fillStyle = '#92400e';
      ctx.beginPath();
      ctx.ellipse(0, 1, 8.5, 10, 0, 0, 6.28);
      ctx.fill();
      ctx.fillStyle = '#d97706';
      ctx.beginPath();
      ctx.ellipse(0, -5, 8.8, 4.5, 0, Math.PI, 6.28);
      ctx.fill();
    } else {
      [-6, -1, 4, 8].forEach((ry, i) => {
        ctx.fillStyle = i % 2 ? '#fbbf24' : '#b45309';
        ctx.beginPath();
        ctx.ellipse(0, ry, 8 - Math.abs(ry) * 0.35, 3.8, 0, 0, 6.28);
        ctx.fill();
      });
    }
    ctx.restore();
  }

  drawGroundAndFriends(ctx) {
    const game = this.game;
    const y = game.height - game.groundHeight;
    const w = game.width;
    const g = ctx.createLinearGradient(0, y, 0, game.height);
    g.addColorStop(0, '#558b2f');
    g.addColorStop(0.22, '#4e342e');
    g.addColorStop(1, '#2b1b17');
    ctx.fillStyle = g;
    ctx.fillRect(0, y, w, game.groundHeight);
    ctx.fillStyle = '#7cb342';
    ctx.fillRect(0, y, w, 11);

    for (let gx = -game.groundOffset; gx < w + 64; gx += 64) {
      ctx.fillStyle = '#8bc34a';
      ctx.beginPath();
      ctx.moveTo(gx, y + 5);
      ctx.lineTo(gx - 4, y - 9);
      ctx.lineTo(gx + 4, y + 4);
      ctx.lineTo(gx + 9, y - 11);
      ctx.lineTo(gx + 15, y + 5);
      ctx.fill();
      ctx.fillStyle = (Math.floor((gx + game.groundOffset) / 64) % 2 === 0) ? '#ffee58' : '#fff';
      ctx.beginPath();
      ctx.arc(gx + 34, y - 5, 3.5, 0, 6.28);
      ctx.fill();
    }

    for (const bf of game.butterflies) {
      ctx.save();
      ctx.translate(bf.x, bf.y);
      const flap = Math.abs(Math.sin(bf.phase * 2.5));
      ctx.fillStyle = bf.color;
      ctx.beginPath();
      ctx.ellipse(-2, -2, 5 * flap + 1, 4, -0.3, 0, 6.28);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(2, -2, 5 * flap + 1, 4, 0.3, 0, 6.28);
      ctx.fill();
      ctx.restore();
    }
  }

  drawBubble(ctx) {
    const game = this.game;
    const bx = game.bird.x + 12;
    const by = game.bird.y - 46 + Math.sin(game.globalTime * 6) * 2;
    ctx.save();
    ctx.font = '800 14px "Segoe UI", sans-serif';
    const w = ctx.measureText(game.bird.phrase).width + 24;
    ctx.fillStyle = '#fffdf7';
    ctx.strokeStyle = '#7c5832';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(bx - w * 0.5, by - 14, w, 28, 14);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#693b1a';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(game.bird.phrase, bx, by + 1);
    ctx.restore();
  }

  drawHeroBird(ctx) {
    const game = this.game;
    const id = game.selectedBirdId;
    const bird = game.bird;
    const sit = (game.state === 'SITTING' || game.state === 'GAMEOVER');
    ctx.save();
    ctx.translate(bird.x, bird.y);
    if (game.state === 'START') ctx.scale(1.22, 1.22);
    if (sit) {
      const sq = 1 + Math.sin(bird.dizzyPhase) * 0.04;
      ctx.scale(1.06 * sq, 0.92 / sq);
    } else {
      ctx.rotate(bird.rotation);
    }

    if (game.hasShield) {
      ctx.strokeStyle = 'rgba(125, 211, 252, 0.85)';
      ctx.lineWidth = 2.5;
      ctx.fillStyle = 'rgba(186, 230, 253, 0.22)';
      ctx.beginPath();
      ctx.arc(0, 0, 25 + Math.sin(game.globalTime * 5) * 1.5, 0, 6.28);
      ctx.fill();
      ctx.stroke();
    }

    if (sit) {
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-4, 12);
      ctx.lineTo(-6, 17);
      ctx.lineTo(-1, 17);
      ctx.moveTo(5, 12);
      ctx.lineTo(7, 17);
      ctx.lineTo(12, 17);
      ctx.stroke();
    }

    ctx.fillStyle = id === 'bullfinch' ? '#18181b' : (id === 'sparrow' ? '#573c28' : '#475569');
    ctx.beginPath();
    ctx.moveTo(-14, 0);
    ctx.lineTo(-30, -5);
    ctx.lineTo(-28, 3);
    ctx.lineTo(-14, 5);
    ctx.fill();
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.moveTo(17, -5);
    ctx.lineTo(id === 'nuthatch' ? 30 : 26, -2);
    ctx.lineTo(17, 1);
    ctx.fill();

    const bellyCols = { titmouse: '#facc15', sparrow: '#e7e5e4', bullfinch: '#ef4444', nuthatch: '#fdba74' };
    ctx.fillStyle = bellyCols[id];
    ctx.beginPath();
    ctx.ellipse(0, 2, id === 'bullfinch' ? 20 : 18.5, id === 'bullfinch' ? 16 : 14.5, -0.06, 0, 6.28);
    ctx.fill();

    if (id === 'titmouse') {
      ctx.fillStyle = '#18181b';
      ctx.beginPath();
      ctx.moveTo(9, 2);
      ctx.quadraticCurveTo(13, 10, 4, 16);
      ctx.quadraticCurveTo(1, 16, 2, 13);
      ctx.quadraticCurveTo(7, 8, 5, 2);
      ctx.fill();
    } else if (id === 'sparrow') {
      ctx.fillStyle = '#292524';
      ctx.beginPath();
      ctx.ellipse(12, 3, 5.5, 7, 0.2, 0, 6.28);
      ctx.fill();
    }

    const backCols = { titmouse: '#4f6d8a', sparrow: '#78350f', bullfinch: '#64748b', nuthatch: '#475569' };
    ctx.fillStyle = backCols[id];
    ctx.beginPath();
    ctx.moveTo(-18, 1);
    ctx.quadraticCurveTo(-12, -13, 5, -12);
    ctx.quadraticCurveTo(8, -3, -4, 3);
    ctx.fill();

    if (id !== 'nuthatch') {
      ctx.fillStyle = id === 'sparrow' ? '#92400e' : '#18181b';
      ctx.beginPath();
      ctx.arc(8, -5, 11.2, 0, 6.28);
      ctx.fill();
    }
    if (id === 'titmouse' || id === 'sparrow' || id === 'nuthatch') {
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.ellipse(9.5, -2.2, 6.8, 4.5, -0.1, 0, 6.28);
      ctx.fill();
    }
    if (id === 'nuthatch') {
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(1, -6.5);
      ctx.lineTo(17, -4.5);
      ctx.stroke();
    }

    if (game.equippedAcc === 'scarf') {
      ctx.strokeStyle = '#e11d48';
      ctx.lineWidth = 4.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(2, 4);
      ctx.lineTo(14, 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(3, 4);
      ctx.lineTo(-4, 12);
      ctx.stroke();
    } else if (game.equippedAcc === 'wreath') {
      [3, 8, 13].forEach((fx, i) => {
        ctx.fillStyle = i === 1 ? '#fff' : '#fde047';
        ctx.beginPath();
        ctx.arc(fx, -14.5, 3, 0, 6.28);
        ctx.fill();
      });
    } else if (game.equippedAcc === 'crown') {
      ctx.fillStyle = '#facc15';
      ctx.strokeStyle = '#b45309';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(3, -15);
      ctx.lineTo(4, -22);
      ctx.lineTo(8, -18);
      ctx.lineTo(11, -23);
      ctx.lineTo(14, -15);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    ctx.fillStyle = 'rgba(244,63,94,0.38)';
    ctx.beginPath();
    ctx.ellipse(9.8, -1, 3, 1.7, 0, 0, 6.28);
    ctx.fill();
    if (sit) {
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(12.2, -5.2, 2.5, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#09090b';
      ctx.beginPath();
      ctx.arc(12.2, -6, 2.4, 0, 6.28);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(13, -6.8, 0.9, 0, 6.28);
      ctx.fill();
    }

    const wa = sit
      ? Math.sin(bird.wingPhase) * 0.25 + 0.2
      : Math.sin(bird.wingPhase) * 0.65;
    ctx.save();
    ctx.translate(-2, -1);
    ctx.rotate(wa);
    ctx.fillStyle = backCols[id];
    ctx.beginPath();
    ctx.ellipse(-4, 2, 11, 6, -0.25, 0, 6.28);
    ctx.fill();
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-9, 1);
    ctx.lineTo(1, 3);
    ctx.stroke();
    ctx.restore();

    ctx.restore();
  }

  render() {
    const game = this.game;
    const ctx = game.ctx;
    ctx.save();
    if (game.shakeTimer > 0) {
      ctx.translate((Math.random() - 0.5) * 16, (Math.random() - 0.5) * 16);
    }

    const day = game.getDayBlend();
    this.drawSky(ctx, day);
    this.drawForestLayers(ctx, day);
    this.drawPollenAndFireflies(ctx, day);

    for (const tr of game.trees) this.drawTree(ctx, tr);
    for (const b of game.bonuses) this.drawBonus(ctx, b);

    this.drawGroundAndFriends(ctx);
    for (const l of game.leaves) {
      ctx.save();
      ctx.translate(l.x, l.y);
      ctx.rotate(l.angle);
      ctx.fillStyle = l.color;
      ctx.beginPath();
      ctx.ellipse(0, 0, l.size, l.size * 0.5, 0, 0, 6.28);
      ctx.fill();
      ctx.restore();
    }
    for (const p of game.particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.translate(p.x, p.y);
      if (p.type === 'feather') {
        ctx.rotate(p.angle);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size * 1.4, p.size * 0.55, 0, 0, 6.28);
        ctx.fill();
      } else {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(0, 0, p.size, 0, 6.28);
        ctx.fill();
      }
      ctx.restore();
    }

    this.drawHeroBird(ctx);
    if (game.state === 'SITTING' || game.state === 'GAMEOVER') this.drawBubble(ctx);

    for (const f of game.floatingTexts) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, f.life);
      ctx.font = '800 20px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = f.color;
      ctx.strokeStyle = '#2d4c1e';
      ctx.lineWidth = 4;
      ctx.strokeText(f.text, f.x, f.y);
      ctx.fillText(f.text, f.x, f.y);
      ctx.restore();
    }
    ctx.restore();
  }
}
