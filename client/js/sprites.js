// Общие атласы с неподвижными центрами вращения. Состояние позы принадлежит
// одному бойцу в одном матче, изображения переиспользуются при реванше.
import { createState, startAttack, contactTime, contact, takeHit, advance, draw } from './rig.mjs';

export const sprites = { ready: false, chars: [] };
export const bg = { ready: false, scenes: [] };

async function image(src) {
  const img = new Image();
  img.src = src;
  await img.decode();
  return img;
}

export async function loadSprites() {
  // Загрузка фона не задерживает появление бойцов.
  ['ridge', 'shore'].forEach(async (name, i) => {
    try {
      bg.scenes[i] = await image('assets/bg/' + name + '.webp');
      bg.ready = !!(bg.scenes[0] && bg.scenes[1]);
    } catch { bg.scenes[i] = null; }
  });
  try {
    sprites.chars = await Promise.all(['ronin', 'oni'].map(name => image(`assets/${name}/fighter.webp`)));
    sprites.ready = true;
  } catch {
    sprites.ready = false; // запасной процедурный FighterView
  }
  return sprites.ready;
}

export const SIZE = 1.045;

export class SpriteFighter {
  constructor(idx) {
    this.oni = idx === 1;
    this.atlas = sprites.chars[idx];
    this.x = 0;
    this.facing = this.oni ? -1 : 1;
    this.previousX = null;
    this.st = 'idle';
    this.motion = createState();
  }

  setState(st) { this.st = st; }
  startAttack(now) { startAttack(this.motion, now); }
  contactTime(now) { return contactTime(this.motion, now); }
  contact(now, won) { contact(this.motion, now, won); }
  flash(now, ko) { takeHit(this.motion, now, ko, this.oni); }

  update(dt, t, gap) {
    const dx = this.previousX === null ? 0 : this.x - this.previousX;
    this.previousX = this.x;
    const free = this.st === 'idle' || this.st === 'walk';
    advance(this.motion, dx / SIZE, dt, this.facing, free && !this.motion.pending && !this.motion.ko, gap);
  }

  draw(ctx, t) {
    ctx.save();
    ctx.imageSmoothingQuality = 'medium';
    ctx.translate(this.x, 0);
    ctx.scale(this.facing * SIZE, SIZE);
    ctx.save();
    ctx.translate(0, 3);
    ctx.scale(this.motion.ko ? 1.45 : 1, 0.21);
    const shadow = ctx.createRadialGradient(0, 0, 3, 0, 0, 74);
    shadow.addColorStop(0, 'rgba(0,0,0,0.65)');
    shadow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = shadow;
    ctx.fillRect(-74, -74, 148, 148);
    ctx.restore();
    draw(ctx, this.atlas, this.motion, t*1000, this.oni);
    ctx.restore();
  }
}
