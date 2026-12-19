// Игровой рендер: интерполяция снапшотов сервера, лёгкое предсказание
// собственного движения, камера, отрисовка арены/бойцов/эффектов.

import { drawArena, pickArenaScene } from './arena.js';
import { FighterView } from './fighter.js';
import { SpriteFighter, sprites, loadSprites, SIZE } from './sprites.js';
import { fx } from './fx.js';
import { sfx } from './audio.js';
import { impactPoint } from './rig.mjs';
import { Highlight } from './highlight.mjs';
import { ARENA_W, WALL_PAD, CAMERA_MARGIN, BODY_BLOCK, MOVE_SPEED, ATTACK_COOLDOWN } from './game-const.js';

const INTERP_DELAY = 110;   // мс: рендерим прошлое, чтобы было между чем интерполировать
const MAX_SNAPS = 40;
const DPR_CAP = 2;          // выше — лишняя нагрузка на мобильном GPU

export class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.views = [new FighterView(0), new FighterView(1)];
    this.contacts = [];
    this.sweeps = [Infinity, Infinity];
    this.reduced = matchMedia('(prefers-reduced-motion: reduce)');
    this.snaps = [];
    this.myIdx = -1;
    this.myDir = 0;
    this.phase = 'idle';
    this.active = false;
    this.predX = null;
    this.camX = ARENA_W / 2;
    this.readyAtLocal = 0;
    this.onCooldown = null; // колбэк для индикатора на кнопке

    loadSprites().then(ready => {
      // Если игроки быстро ввели код, атласы могут прийти во время отсчёта.
      if (ready && this.active && this.phase === 'countdown') {
        this.views = [new SpriteFighter(0), new SpriteFighter(1)];
      }
    });

    this._lastT = performance.now();
    this._resize();
    window.addEventListener('resize', () => this._resize());
    window.addEventListener('orientationchange', () => setTimeout(() => this._resize(), 250));
    requestAnimationFrame((t) => this._frame(t));
  }

  _resize() {
    const dpr = Math.min(DPR_CAP, window.devicePixelRatio || 1);
    this.w = window.innerWidth;
    this.h = window.innerHeight;
    this.canvas.width = Math.round(this.w * dpr);
    this.canvas.height = Math.round(this.h * dpr);
    this.dpr = dpr;
  }

  startMatch(myIdx, arena) {
    this.myIdx = myIdx;
    this.replay = new Highlight();
    this.snaps = [];
    this.myDir = 0;
    this.predX = null;
    this.contacts.length = 0;
    this.sweeps.fill(Infinity);
    this.phase = 'countdown';
    this.camX = ARENA_W / 2;
    this.scale = null;
    this.active = true;
    this.firstFrame = true;
    this.readyAtLocal = 0;
    pickArenaScene(arena);
    const View = sprites.ready ? SpriteFighter : FighterView;
    this.views = [new View(0), new View(1)];
    fx.reset();
  }

  stop() { this.active = false; }

  onState(msg) {
    if (!this.active) return;
    this.phase = msg.phase;
    this.snaps.push({ rt: performance.now(), p: msg.p });
    if (this.snaps.length > MAX_SNAPS) this.snaps.shift();
    const me = msg.p[this.myIdx];
    if (me) this.readyAtLocal = performance.now() + me.cd;
  }

  onEvent(msg) {
    const now = performance.now();
    if (msg.k === 'attack') {
      this.views[msg.i].startAttack?.(now);
      // Пик записи приходится на самую быструю часть движения (~215 мс).
      this.sweeps[msg.i] = now + (msg.i ? 125 : 147);
    } else if (msg.k === 'whiff' || msg.k === 'hit') {
      const attacker = msg.k === 'hit' ? 1 - msg.victim : msg.i;
      const at = this.views[attacker].contactTime?.(now) ?? now;
      this.contacts.push({ at, attacker, msg });
    }
  }

  _applyContacts(now) {
    while (this.contacts.length && this.contacts[0].at <= now) {
      const { attacker, msg } = this.contacts.shift();
      this.views[attacker].contact?.(now, msg.ko);
      this.sweeps[attacker] = Infinity;
      if (msg.k === 'hit') {
        const victim = this.views[msg.victim];
        this.sweeps[msg.victim] = Infinity;
        victim.flash(now, msg.ko);
        const from = this.views[attacker];
        const point = impactPoint(Math.abs(victim.x - from.x) / SIZE, attacker === 1);
        const x = from.x + point[0] * SIZE * from.facing;
        fx.burst(x, point[1] * SIZE, msg.ko, from.facing);
        sfx.hit(attacker, msg.ko, this._pan(x));
        this.onHit?.(msg);
      }
    }
  }

  _pan(x) {
    return Math.max(-.55, Math.min(.55, (x-this.camX) * (this.scale || 1) / this.w));
  }

  setMyDir(dir) { this.myDir = dir; }

  // Оптимистичный кулдаун сразу после нажатия (сервер подтвердит снапшотом).
  noteAttackSent() {
    if (performance.now() >= this.readyAtLocal) {
      this.readyAtLocal = performance.now() + ATTACK_COOLDOWN;
    }
  }

  /* Интерполированное состояние на момент рендера. */
  _sample(now) {
    const snaps = this.snaps;
    if (!snaps.length) return null;
    const latest = snaps[snaps.length - 1];
    const rt = now - INTERP_DELAY;
    let s0 = snaps[0], s1 = snaps[0], alpha = 0;
    for (let i = snaps.length - 1; i > 0; i--) {
      if (snaps[i - 1].rt <= rt) {
        s0 = snaps[i - 1];
        s1 = snaps[i];
        alpha = s1.rt > s0.rt ? Math.min(1, Math.max(0, (rt - s0.rt) / (s1.rt - s0.rt))) : 0;
        break;
      }
    }
    return {
      latest,
      x: [0, 1].map((i) => s0.p[i].x + (s1.p[i].x - s0.p[i].x) * alpha),
    };
  }

  _frame(t) {
    requestAnimationFrame((t2) => this._frame(t2));
    const now = performance.now();
    const dt = Math.min(0.05, (now - this._lastT) / 1000);
    this._lastT = now;

    if (!this.active) return;

    const sample = this._sample(now);
    if (!sample) return;

    const latest = sample.latest;
    for (let i = 0; i < 2; i++) {
      const p = latest.p[i];
      this.views[i].setState(p.st, now);
      this.views[i].facing = p.f;
      this.views[i].x = sample.x[i];
    }

    // предсказание собственного X: ввод применяется сразу, сервер мягко корректирует
    const meIdx = this.myIdx;
    if (meIdx >= 0) {
      const meSrv = latest.p[meIdx];
      // Интерполяция соперника идёт с задержкой. Для коррекции своего
      // бойца нужна последняя позиция, иначе при остановке его тянет назад.
      const srvX = meSrv.x;
      if (this.predX === null) this.predX = srvX;
      const canMove = this.phase === 'fighting' && (meSrv.st === 'idle' || meSrv.st === 'walk');
      if (canMove) this.predX += this.myDir * MOVE_SPEED * dt;
      const diff = srvX - this.predX;
      const rate = canMove && this.myDir ? 4 : 22;
      this.predX += diff * (1 - Math.exp(-rate * dt));
      this.predX = Math.max(WALL_PAD, Math.min(ARENA_W - WALL_PAD, this.predX));
      const oppX = sample.x[1 - meIdx];
      if (Math.abs(this.predX - oppX) < BODY_BLOCK) {
        this.predX = oppX + Math.sign(this.predX - oppX || (meIdx === 0 ? -1 : 1)) * BODY_BLOCK;
      }
      this.views[meIdx].x = this.predX;
    }

    fx.update(dt);
    this._applyContacts(now);
    const gap = Math.abs(this.views[0].x - this.views[1].x);
    for (const [i, view] of this.views.entries()) {
      if (now >= this.sweeps[i]) {
        if (now - this.sweeps[i] < 110) sfx.whoosh(i, this._pan(view.x));
        this.sweeps[i] = Infinity;
      }
      const step = Math.floor(view.motion?.stride * 2);
      view.update(dt, now / 1000, gap);
      if (view.motion?.walk > .45 && step !== Math.floor(view.motion.stride * 2)) {
        sfx.step(i, this._pan(view.x));
      }
    }
    if (this.onCooldown) this.onCooldown(Math.max(0, this.readyAtLocal - now), ATTACK_COOLDOWN);

    this.replay.record(now, this.views, fx.impacts);
    this._draw(now / 1000, dt);
    if (this.firstFrame) {
      this.firstFrame = false;
      this.onReady?.();
    }
  }

  _draw(t, dt) {
    const { ctx, w, h, dpr } = this;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // камера: центр между бойцами + зум по дистанции (ближе бой — крупнее план)
    const sep = Math.abs(this.views[0].x - this.views[1].x);
    const needW = Math.max(600, sep + 340);
    const targetScale = Math.min(h / 570, w / needW);
    if (!this.scale) this.scale = targetScale;
    this.scale += (targetScale - this.scale) * (1 - Math.exp(-2.45 * dt));
    const scale = this.scale;
    const groundY = Math.round(h * 0.78);
    const midX = (this.views[0].x + this.views[1].x) / 2;
    const visHalf = w / (2 * scale);
    let camTarget = ARENA_W / 2;
    // Оставляем место для клинка и упавшего бойца за границей движения.
    const inset = visHalf - CAMERA_MARGIN;
    if (ARENA_W > inset * 2) {
      camTarget = Math.max(inset, Math.min(ARENA_W - inset, midX));
    }
    this.camX += (camTarget - this.camX) * (1 - Math.exp(-3.7 * dt));

    // линия боя лежит в глубине помоста, а не на его верхней кромке
    const fightY = groundY + (h - groundY) * 0.39;

    const reduced = this.reduced.matches;
    drawArena(ctx, { w, h, camX: this.camX, scale, groundY, t, dpr, reduced });
    fx.underlay(ctx,w,h,reduced);
    const [shx, shy] = reduced ? [0,0] : fx.shakeOffset();
    ctx.save();
    ctx.translate(shx, shy);

    // мировые координаты: (0,0) — точка на линии боя в позиции camX
    ctx.translate(w / 2 - this.camX * scale, fightY);
    ctx.scale(scale, scale);

    // Небольшой красный оттиск под своим бойцом.
    const me = this.views[this.myIdx];
    if (!['ko','win'].includes(me.st)) {
      ctx.save();
      ctx.translate(me.x, 16);
      ctx.scale(1,.28);
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#fff0ca';
      ctx.fillStyle = '#b92d1d';
      ctx.beginPath();
      ctx.moveTo(-24,0);ctx.lineTo(0,-11);ctx.lineTo(24,0);ctx.lineTo(0,11);
      ctx.closePath();ctx.stroke();ctx.fill();
      ctx.restore();
    }

    // Меч атакующего проходит перед корпусом соперника, в том числе при КО.
    const leftAttacks = ['windup', 'strike', 'recover', 'win'].includes(this.views[0].st);
    const order = leftAttacks ? [1, 0] : [0, 1];
    for (const i of order) this.views[i].draw(ctx, t);

    fx.draw(ctx, reduced);

    ctx.restore();
  }
}
