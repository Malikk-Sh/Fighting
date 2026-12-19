// В памяти только доля секунды до контакта и падение. Сохраняем координаты
// и ключи поз, а не видео с экрана. Локальное предсказание уже учтено в x.
const BEFORE = 570, AFTER = 1100;

export class Highlight {
  constructor() {
    this.frames = [];
    this.impact = null;
  }

  record(now, views, impacts) {
    if (!views[0].motion || !views[1].motion) return;
    const ko = !this.impact && impacts.find(hit => hit.ko);
    const last = this.frames.at(-1);
    if (!ko && last && now - last.time < 1000 / 90) return;
    if (this.impact && last.time >= this.impact.time + AFTER) return;
    if (!this.impact) {
      while (this.frames.length && this.frames[0].time < now - BEFORE) this.frames.shift();
    }
    const fighters = views.map(({ x, facing, motion }) => ({
      x, facing, motion: { ...motion },
    }));
    const frame = { time: now, fighters, impacts: impacts.map(hit => ({ ...hit })) };
    this.frames.push(frame);
    if (ko) this.impact = frame;
  }

  get ready() {
    if (!this.impact || this.impact.time - this.frames[0].time < 220 ||
        this.frames.at(-1).time - this.impact.time < 900) return false;
    // В свёрнутой вкладке браузер может пропустить замах или всё падение.
    return this.frames.every((f, i) => !i || f.time - this.frames[i - 1].time < 200);
  }

  get duration() {
    return this.frames.at(-1).time - this.frames[0].time;
  }

  // Поза и искры рисуются в точное время повтора, даже между двумя кадрами.
  sample(offset) {
    const time = this.frames[0].time + Math.min(this.duration, Math.max(0, offset));
    const i = this.frames.findIndex(frame => frame.time > time);
    if (i < 0) return this.frames.at(-1);
    const a = this.frames[i - 1], b = this.frames[i];
    const dt = time - a.time;
    const mix = (x, y) => x + (y - x) * dt / (b.time - a.time);
    const fighters = a.fighters.map((f, index) => {
      const next = b.fighters[index];
      const motion = { ...f.motion };
      for (const k of ['stride', 'walk', 'close']) motion[k] = mix(motion[k], next.motion[k]);
      return { ...f, motion, x: mix(f.x, next.x) };
    });
    const impacts = a.impacts.map(hit => ({ ...hit, age: hit.age + dt / 1000 }));
    return { time, fighters, impacts };
  }
}
