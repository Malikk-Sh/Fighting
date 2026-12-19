// Удар состоит из короткой белой сердцевины, разрыва туши и медленнее
// остывающих искр. Рисуем по времени от контакта, независимо от частоты кадров.
const ink = '#17171b', cinnabar = '#c73115', gold = '#ffae32', white = '#fffde3';
const clamp = t => Math.max(0, Math.min(1, t));
const TAU = Math.PI * 2;

function shard(ctx, color, x, y, angle, length, width) {
  const dx = Math.cos(angle), dy = Math.sin(angle);
  const a = x + dx * length * .31, b = y + dy * length * .31;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(a - dy*width, b + dx*width);
  ctx.lineTo(x + dx*length, y + dy*length);
  ctx.lineTo(a + dy*width*.73, b - dx*width*.73);
  ctx.fill();
}

function split(ctx, age) {
  const t = age/.22;
  if (t >= 1) return;
  const length = 165 + 248*(1 - (1-t)**3);
  ctx.save();
  ctx.rotate(-.43);
  ctx.globalAlpha = 1-t*t;
  shard(ctx, ink, -length*.58, 0, 0, length*1.35, 12*(1-t));
  shard(ctx, cinnabar, -length*.49, 7, 0, length*1.17, 7*(1-t));
  shard(ctx, white, -length*.56, 1, 0, length*1.35, 4*(1-t));
  shard(ctx, white, -length*.37, -8, 0, length*.73, 1.4*(1-t));
  ctx.restore();
}

function bloom(ctx, age) {
  const t = age/.16;
  if (t>=1) return;
  const k = .74 + .44*Math.sin(t*Math.PI);
  const a = clamp((1-t)*1.8);
  const radius = 19 + 79*(1-(1-t)**3);
  // Разлетающиеся осколки по краю волны расходятся ещё до затухания вспышки.
  for (let i=0; i<17; i++) {
    const angle = 2.4*i-.54;
    ctx.globalAlpha = a*.85;
    ctx.strokeStyle = i%2 ? white : gold;
    ctx.lineWidth = (1+i%3)*a;
    ctx.beginPath();
    ctx.arc(0,0,radius*(.94+.08*Math.cos(i)),angle,angle+.19*(1-t));
    ctx.stroke();
  }
  ctx.globalAlpha = a;
  // Длинная ось вспышки совпадает с нисходящим разрезом.
  for (let layer=0; layer<3; layer++) {
    const color = [ink,cinnabar,white][layer];
    for (let i=0; i<9; i++) {
      const angle = i*Math.PI*.72 + .24*Math.sin(i) - .97;
      const length = (i===0 ? 93 : 31+(i*29)%45) * k * (1-.13*layer);
      const r = 28*t*t;
      shard(ctx,color,r*Math.cos(angle),r*Math.sin(angle),angle,
        length*(1-t*.58), (7.5-layer*1.6)*(1-t));
    }
  }
  ctx.fillStyle = white;
  ctx.beginPath();
  ctx.ellipse(0,0,13*(1-t),19*(1-t),.62,0,TAU);
  ctx.fill();
}

// Плоские капли краски следуют за лезвием, а искры летят по параболе.
// Разброс постоянный, чтобы при замедленной записи не было мерцания.
function scatter(ctx, age, ko, reduced) {
  const count = reduced ? 14 : ko ? 78 : 56;
  for (let i=0; i<count; i++) {
    const dark = i%3 === 0;
    const t = age / (.24 + ((i*17)%33)*.01);
    if (t>=1) continue;
    const angle = i*2.39996 - .42 + Math.sin(i*3.1)*.52;
    const radius = (34 + (i*37)%105) * (1 - (1-t)**3);
    const x = radius*Math.cos(angle) + (dark ? 66 : 22)*t;
    const y = radius*Math.sin(angle) - 42*t + 92*t*t;
    const length = (dark ? 7+i%13 : 7+(i*29)%42) * (1.2-t);
    const width = (dark ? 1 + i%4 : 1.25 + .45*(i%3)) * (1-t);
    ctx.globalAlpha = clamp((1-t)*1.7);
    if (dark) {
      ctx.fillStyle = ink;
      ctx.beginPath();
      ctx.ellipse(x,y,width*1.5,width,angle,0,TAU);
      ctx.fill();
      shard(ctx,ink,x,y,angle,length,width);
    } else {
      shard(ctx, i%2 ? cinnabar : ink,x,y,angle,length,width*1.32);
      shard(ctx, i%2 ? gold : white,x,y,angle,length*.86,width*.78);
    }
  }
}

export const fx = {
  impacts: [],

  burst(x, y, ko, facing) {
    this.impacts.push({ x, y, ko, facing, age: 0 });
  },

  update(dt) {
    for (const hit of this.impacts) hit.age += dt;
    while (this.impacts.length && this.impacts[0].age >= .57) this.impacts.shift();
  },

  shakeOffset() {
    const hit = this.impacts.at(-1);
    if (!hit || hit.age > .2) return [0, 0];
    const a = (hit.ko ? 7 : 4) * Math.exp(-16*hit.age);
    return [hit.facing*a*Math.sin(81*hit.age), a*.45*Math.sin(64*hit.age)];
  },

  underlay(ctx, w, h, reduced) {
    const hit = this.impacts.at(-1);
    if (!hit || reduced || hit.age>.24) return;
    ctx.save();
    ctx.fillStyle = ink;
    ctx.globalAlpha = (hit.ko ? .48 : .19)*(1-hit.age/.24)**2;
    ctx.fillRect(0,0,w,h);
    ctx.restore();
  },

  draw(ctx, reduced) {
    for (const {x,y,age,ko,facing} of this.impacts) {
      const power = reduced ? .7 : ko ? 1.23 : 1;
      ctx.save();
      ctx.translate(x,y);
      ctx.scale(facing * power,power);
      if (ko && !reduced) split(ctx,age);
      scatter(ctx,age,ko,reduced);
      bloom(ctx,age);
      ctx.restore();
    }
  },

  reset() { this.impacts.length = 0; },
};
