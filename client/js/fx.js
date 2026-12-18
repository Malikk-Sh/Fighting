// Короткая вспышка и разлетающиеся искры в точке контакта.
// Пауза самого клинка задана ключами позы. Фон и бойцы продолжают двигаться.
export const fx = {
  impacts: [],

  burst(x, y, ko) {
    this.impacts.push({ x, y, age: 0, power: ko ? 1.35 : 1 });
  },

  update(dt) {
    for (const hit of this.impacts) hit.age += dt;
    while (this.impacts.length && this.impacts[0].age > 0.32) this.impacts.shift();
  },

  shakeOffset() {
    const hit = this.impacts.at(-1);
    if (!hit) return [0, 0];
    const a = 4 * hit.power * Math.exp(-14*hit.age);
    return [a*Math.sin(80*hit.age), a*0.52*Math.sin(61*hit.age)];
  },

  draw(ctx) {
    for (const { x, y, age, power } of this.impacts) {
      const t = age / 0.32;
      ctx.save();
      ctx.translate(x, y + 34*t*t);
      ctx.scale(power, power);
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 1 - t;
      for (let i=0; i<17; i++) {
        const start = (15 + (i*37)%77) * t;
        const end = start + (14 + (i*41)%54) * (1-t)**2;
        ctx.rotate(2.4);
        ctx.fillStyle = i%2 ? '#ff5720' : '#ffe499';
        ctx.beginPath();
        ctx.moveTo(start,-2.5);
        ctx.lineTo(end,0);
        ctx.lineTo(start,2.5);
        ctx.fill();
      }
      ctx.restore();
    }
  },

  reset() { this.impacts.length = 0; },
};
