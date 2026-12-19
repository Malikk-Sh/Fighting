import { drawArena } from './arena.js';
import { SpriteFighter } from './sprites.js';
import { sfx } from './audio.js';
import { fx } from './fx.js';

const $ = id => document.getElementById(id);

function renderer(clip, winner) {
  const ctx = $('replay-scene').getContext('2d');
  const { width: w, height: h } = ctx.canvas;
  const actors = [new SpriteFighter(0), new SpriteFighter(1)];
  const effects = Object.create(fx);
  const [a, b] = clip.impact.fighters;
  const camX = (a.x + b.x) / 2;
  const scale = h / 382;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  return offset => {
    const { time, fighters, impacts } = clip.sample(offset);
    const t = time / 1000;
    effects.impacts = impacts;
    drawArena(ctx, { w, h, top: 0, camX, scale, groundY: h * .79, dpr: 1, t, reduced });
    effects.underlay(ctx, w, h, reduced);
    ctx.save();
    ctx.translate(w / 2 - camX * scale, h * .87);
    ctx.scale(scale, scale);
    for (const i of [1 - winner, winner]) {
      Object.assign(actors[i], fighters[i]).draw(ctx, t);
    }
    effects.draw(ctx, reduced);
    ctx.restore();
  };
}

export function bindReplay() {
  const dialog = $('replay'), toggle = $('btn-play'), seek = $('seek');
  let draw, frame, last, position, contact, winner;
  const pause = () => {
    cancelAnimationFrame(frame);
    frame = null;
    dialog.classList.remove('playing');
    toggle.setAttribute('aria-label', position >= +seek.max ? 'Сначала' : 'Продолжить');
  };
  const show = value => {
    position = value;
    seek.value = value;
    draw(value);
  };
  function tick(now) {
    const next = Math.min(+seek.max, position + Math.max(0, now - last) * .5);
    last = now;
    if (position < contact - 135 && next >= contact - 135) sfx.whoosh(winner, 0);
    if (position < contact && next >= contact) sfx.hit(winner, true, 0);
    show(next);
    if (position >= +seek.max) pause();
    else frame = requestAnimationFrame(tick);
  }
  function play() {
    if (position >= +seek.max) show(0);
    toggle.setAttribute('aria-label', 'Пауза');
    dialog.classList.add('playing');
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }
  function close() {
    pause();
    if (dialog.open) dialog.close();
    draw = null;
  }
  toggle.onclick = () => frame == null ? play() : pause();
  seek.oninput = () => { show(+seek.value); pause(); };
  // К этому кадру искры уже разошлись, а клинок ещё в точке контакта.
  $('btn-contact').onclick = () => { show(contact + 35); pause(); };
  $('btn-close').onclick = close;
  dialog.oncancel = close;
  dialog.onclick = event => {
    if (event.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) close();
  };
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && dialog.open) pause();
  });
  return {
    load(clip, index) {
      $('btn-replay').onclick = () => {
        winner = index;
        draw = renderer(clip, index);
        seek.max = Math.ceil(clip.duration);
        contact = clip.impact.time - clip.frames[0].time;
        dialog.showModal();
        show(0);
        play();
      };
    },
    reset() {
      close();
      $('btn-replay').onclick = null;
    },
  };
}
