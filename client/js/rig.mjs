// Прямоугольники атласа в единицах рисунка — x, y, ширина, высота, точка вращения x/y.
export const scale = 4;
export const parts = {
  body: [0, 0, 64, 88, 32, 74],
  head: [64, 0, 80, 80, 36, 64],
  coat: [144, 0, 80, 88, 54, 10],
  thigh: [224, 0, 48, 80, 24, 16],
  shin: [272, 0, 40, 72, 20, 13],
  sleeve: [0, 88, 52, 68, 26, 17],
  glove: [52, 88, 32, 54, 16, 11],
  hand: [84, 88, 24, 24, 12, 12],
  boot: [84, 112, 44, 32, 14, 19],
  tasset: [128, 88, 48, 74, 24, 10],
  belt: [176, 88, 60, 36, 30, 22],
  collar: [180, 124, 54, 32, 27, 21],
  sash: [236, 88, 72, 74, 34, 10],
  sword: [0, 163, 144, 28, 21, 14],
  tail: [0, 191, 128, 21, 108, 10],
  hair: [148, 163, 100, 50, 86, 19],
  scarf: [0, 212, 136, 68, 122, 25],
  ribbon: [142, 214, 106, 58, 98, 22],
  claw: [248, 214, 44, 40, 14, 19]
};

const RAD = Math.PI / 180;
const TAU = Math.PI * 2;
export const IMPACT_MS = 260;
export const FALL_MS = 900;
const mix = (a, b, t) => a + (b - a) * t;
const clamp = x => Math.max(0, Math.min(1, x));
const ease = t => t * t * (3 - 2 * t);
const rotate = ([x, y], angle, dx, dy) => {
  const s = Math.sin(angle * RAD), c = Math.cos(angle * RAD);
  return [x + dx*c - dy*s, y + dx*s + dy*c];
};

// Время (мс), таз x/y, углы корпуса и головы, хват x/y, угол клинка.
// Последние две координаты у Они — свободная рука. На 260 мс лезвие
// пересекает грудь противника. Сервер подтверждает контакт или промах.
const guard = [0, 0, -89, 12, 7, 18, -87, -39];
const cut = [
  guard,
  [82, -4, -85, 7, 4, 24, -120, -73],
  [138, -8, -82, -7, -4, 9, -165, -141],
  [161, -6, -81, -3, -3, 12, -167, -137],
  [208, 1, -80, 8, 0, 37, -164, -91],
  [IMPACT_MS, 12, -77, 28, 8, 63, -118, 4],
  [297, 13, -77, 29, 9, 64, -116, 5],
  [365, 15, -74, 34, 15, 58, -87, 24],
  [472, 9, -79, 24, 11, 45, -84, 15],
  [610, 1, -86, 13, 6, 24, -85, -28],
  [690, ...guard.slice(1)]
];
const oniGuard = [0, -2, -92, 9, 6, -38, -92, -219, 64, -100];
const cleave = [
  oniGuard,
  [78, -8, -89, -2, 1, -51, -131, -204, 70, -119],
  [143, -11, -85, -11, -7, -17, -175, -165, 55, -121],
  [184, -5, -81, 3, 0, 17, -177, -128, 48, -106],
  [224, 5, -78, 20, 6, 50, -159, -64, 29, -85],
  [IMPACT_MS, 15, -76, 33, 13, 66, -121, 3, 21, -79],
  [299, 16, -75, 35, 14, 67, -117, 6, 17, -78],
  [400, 11, -77, 26, 12, 47, -83, 40, 26, -76],
  [503, 6, -84, 19, 8, 21, -126, 91, 57, -84],
  [570, 0, -89, 11, 6, -18, -118, 120, 63, -87],
  // Возврат через нижнюю дугу без обратного оборота клинка.
  [690, ...oniGuard.slice(1,7), oniGuard[7]+360, ...oniGuard.slice(8)]
];
const recoil = [
  guard,
  [74, -9, -85, -20, -27, 21, -93, -43],
  [158, -11, -82, -15, -11, 17, -87, -27],
  [330, -3, -79, 14, 20, 26, -83, -23],
  [620, ...guard.slice(1)]
];
const stagger = [
  oniGuard,
  [80, -10, -86, -22, -28, -55, -101, -196, 35, -91],
  [195, -13, -77, -10, -7, -50, -77, -208, 38, -85],
  [380, -6, -80, 17, 15, -31, -76, -211, 60, -79],
  [620, ...oniGuard.slice(1)]
];
const fall = [
  guard, recoil[1],
  [192, -12, -78, -27, -32, 12, -89, -29],
  [372, -14, -52, -13, 9, 19, -54, -3],
  [511, -15, -35, -32, -19, 9, -26, 6],
  [670, -12, -20, -91, -94, -15, -11, 3],
  [749, -13, -23, -83, -83, -17, -14, 4],
  [FALL_MS, -13, -19, -89, -87, -18, -10, 4]
];
const collapse = [
  oniGuard, stagger[1],
  [192, -12, -78, -27, -32, -61, -88, -211, 31, -83],
  [372, -14, -52, -13, 9, -55, -55, -198, 21, -56],
  [511, -15, -35, -32, -19, -52, -28, -189, 9, -26],
  [670, -12, -20, -91, -94, -36, -10, -180, -17, -17],
  [749, -13, -23, -83, -83, -33, -10, -180, -14, -17],
  [FALL_MS, -13, -19, -89, -87, -35, -10, -180, -17, -17]
];
const salute = [
  guard,
  [240, 0, -94, 6, 14, 23, -113, -69],
  [565, -2, -95, 1, -7, 47, -156, -78],
  [850, -1, -95, 2, -5, 45, -148, -74]
];
const triumph = [
  oniGuard,
  [250, -3, -95, 2, 0, -47, -128, -174, 53, -117],
  [590, -3, -96, -8, -20, -65, -187, -108, 60, -136],
  [840, -3, -96, -6, -16, -62, -181, -105, 57, -130]
];

// Кубическая интерполяция с учётом времени между ключами. В точках
// разворота скорость обнуляется, чтобы не было перелёта за крайние позы.
function sample(keys, ms) {
  const end = keys.length - 1;
  if (ms <= 0) return keys[0];
  if (ms >= keys[end][0]) return keys[end];
  let i = 0;
  while (keys[i + 1][0] < ms) i++;
  const a = keys[i], b = keys[i+1];
  const prev = keys[Math.max(0,i-1)], next = keys[Math.min(end,i+2)];
  const span = b[0] - a[0], t = (ms - a[0]) / span;
  const smooth = ease(t);
  const out = [ms];
  for (let k=1; k<a.length; k++) {
    const diff = b[k] - a[k];
    const start = (a[k]-prev[k])*diff > 0 ? (b[k]-prev[k]) / (b[0]-prev[0]) : 0;
    const finish = (next[k]-b[k])*diff > 0 ? (next[k]-a[k]) / (next[0]-a[0]) : 0;
    out[k] = mix(a[k], b[k], smooth) + span*t*(1-t)*((1-t)*start - t*finish);
  }
  return out;
}

export function createState() {
  return {
    attackAt: -Infinity, hitAt: -Infinity, winAt: -Infinity,
    ko: false, pending: false, interrupted: null, stride: 0, walk: 0, close: 0
  };
}

export function startAttack(state, now) {
  state.attackAt = now;
  state.pending = true;
}

// Два пакета могут дойти почти одновременно. Даём замаху закончиться,
// ограничивая дополнительную задержку четырьмя кадрами при 60 Гц.
export function contactTime(state, now) {
  return Math.max(now, Math.min(now + 64, state.attackAt + IMPACT_MS));
}

export function contact(state, now, won) {
  state.attackAt = now - IMPACT_MS;
  state.pending = false;
  if (won) state.winAt = now + 430;
}

export function takeHit(state, now, ko, oni) {
  // При встречном ударе сервер может прервать замах. Начинаем от текущей
  // позы, чтобы в первый кадр реакции руки не перескочили в стойку.
  state.interrupted = poseAt(state, now, oni).pose;
  state.hitAt = now;
  state.ko = ko;
  state.attackAt = -Infinity;
  state.pending = false;
}

const STRIDE = 144;

export function advance(state, dx, dt, facing, canWalk, gap) {
  // Знак перемещения разворачивает шаг при отступлении. Пока боец упирается
  // в стену или соперника, нажатая клавиша сама по себе не запускает бег.
  if (dt <= 0) return;
  // Вблизи Ронин поднимает катану, чтобы остриё не касалось маски в стойке.
  state.close = mix(state.close, ease(clamp((200-gap)/68)), 1 - Math.exp(-26*dt));
  const distance = canWalk ? dx*facing : 0;
  state.stride += distance / STRIDE;
  state.walk = mix(state.walk, clamp(Math.abs(distance) / (dt*235)), 1 - Math.exp(-24*dt));
}

export function poseAt(state, now, oni) {
  const age = now - state.attackAt;
  const attack = state.pending ? Math.min(IMPACT_MS, age) : age;
  const hit = now - state.hitAt;
  const win = now - state.winAt;
  const attacking = attack >= 0 && attack < 690;
  const hurting = state.ko || (hit >= 0 && hit < 620);
  const winning = Number.isFinite(win) && win >= 0;
  const idle = oni ? oniGuard : guard;
  let pose = idle;
  if (hurting) {
    const keys = state.ko ? (oni ? collapse : fall) : (oni ? stagger : recoil);
    pose = sample(keys, hit);
    if (hit < 74) {
      const t = ease(clamp(hit/74));
      pose = pose.map((v,i) => {
        let start = state.interrupted[i];
        if (i === 7) start += 360 * Math.round((v - start) / 360);
        return mix(start,v,t);
      });
    }
  } else if (winning) {
    pose = sample(oni ? triumph : salute, win);
  } else if (attacking) {
    pose = sample(oni ? cleave : cut, attack);
  }

  const fallen = state.ko ? ease(clamp((hit - 131) / 539)) : 0;
  const walk = state.walk * (1 - fallen);
  const step = Math.cos(state.stride * TAU * 2);
  const breath = Math.sin(now * 0.0038 + (oni ? 2 : 0));
  const neutral = hurting ? (state.ko ? 0 : clamp((hit-440)/180))
    : attacking ? 1-clamp(Math.min(attack/95, (690-attack)/160))
    : winning ? 1-clamp(Math.min(win/95, (850-win)/180)) : 1;
  const rise = (1.75*breath + walk * (6 + 2.4*step)) * neutral;
  pose = pose.slice();
  pose[1] += walk*2*neutral;
  pose[2] += rise;
  pose[3] += (breath + walk*9) * neutral;
  pose[4] += (breath*1.6 + walk*5) * neutral;
  pose[5] += (breath*1.2 + walk*4) * neutral;
  pose[6] += rise + 1.6*breath*neutral;
  pose[7] += (breath*2 + walk*4) * neutral;
  if (oni) {
    pose[9] += rise;
  } else {
    const guardWeight = winning ? 1 - clamp(win/95) : neutral;
    pose[7] -= state.close * 24 * guardWeight;
  }
  // При возврате меча в стойку и при падении держим остриё над настилом.
  const tipY = rotate([pose[5], pose[6]], pose[7], oni ? 114 : 112, oni ? -11 : -9)[1];
  pose[6] -= Math.max(0, tipY + 2);
  return { pose, walk, fallen, attack };
}

export function footAt(stride, walk, front, fallen) {
  const phase = ((stride + (front ? 0 : 0.5)) % 1 + 1) % 1;
  const swing = clamp(phase * 2 - 1);
  // Опорная стопа компенсирует перемещение игрока ровно полшага.
  const dx = phase < 0.5 ? STRIDE*(0.25 - phase) : STRIDE*(ease(swing)/2 - 0.25);
  const lift = Math.sin(Math.PI * swing) ** 2;
  return [
    mix((front ? 39 : -43) + dx*walk, front ? 66 : 42, fallen),
    (front ? -11 : -9) - 15 * walk * lift
  ];
}

// Обратная кинематика для плеча и предплечья или бедра и голени.
// Знак задаёт направление сгиба в локальных координатах бойца.
function joint([x,y], [u,v], upper, lower, bend) {
  const dx=u-x, dy=v-y;
  const length = Math.max(0.001, Math.hypot(dx,dy));
  const along = (upper*upper - lower*lower + length*length) / (2*length);
  // При почти прямой конечности ограничиваем скорость разгибания сустава.
  const square = Math.max(0, upper*upper - along*along);
  const offset = bend * (square < 64 ? square * (192-square) / 1024 : Math.sqrt(square));
  return [x + (along*dx - offset*dy)/length, y + (along*dy + offset*dx)/length];
}

export function draw(ctx, atlas, state, now, oni) {
  const { pose, walk, fallen, attack } = poseAt(state, now, oni);
  const [, hx, hy, torso, head, gx, gy, blade, clawX, clawY] = pose;
  const hips = [hx,hy], grip = [gx,gy];
  const neck = rotate(hips, torso, 3,-63);
  const wind = (Math.sin(now*0.005)*4 + Math.sin(now*0.008)*2) * (1-fallen);
  const flare = (walk * 12 + Math.max(0, torso - 10) * 0.6) * (1-fallen);

  function sprite(name, [x,y], angle=0, sx=1, sy=1) {
    const [u,v,w,h,px,py] = parts[name];
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(angle * RAD);
    ctx.scale(sx,sy);
    ctx.drawImage(atlas, u*scale,v*scale,w*scale,h*scale, -px,-py,w,h);
    ctx.restore();
  }

  function link(name, a, b, size) {
    const dx=b[0]-a[0], dy=b[1]-a[1];
    const angle = Math.atan2(-dx,dy)/RAD;
    sprite(name, a, angle, 1, Math.hypot(dx,dy)/size);
    return angle;
  }

  function leg(front) {
    const hip = rotate(hips, torso*0.3, front ? 9 : -9, 0);
    const foot = footAt(state.stride, walk, front, fallen);
    const knee = joint(hip, foot, 47, 45, -1);
    const lift = (-9 - foot[1])/15;
    sprite('boot', foot, lift*12 - fallen*12);
    link('shin', knee, foot, 43);
    return link('thigh', hip, knee, 44);
  }

  function arm(front) {
    const shoulder = rotate(hips, torso, front ? 14 : -14,-51);
    const hand = front && oni ? [clawX,clawY] : rotate(grip, blade, oni ? 0 : front ? 8 : -6, 0);
    const elbow = joint(shoulder, hand, 35, 32, 1);
    elbow[1] = Math.min(elbow[1], -19);
    link('sleeve', shoulder, elbow, 34);
    link('glove', elbow, hand, 30);
    return hand;
  }

  // Дальняя рука у Они свободна, Ронин держит меч двумя руками.
  const knot = rotate(neck, head, -12, -21);
  if (oni) {
    sprite('scarf', knot, -21 + wind + flare + 37*fallen, 0.9, 1-fallen*0.5);
    sprite('hair', knot, -7 - wind + flare + fallen*28);
    sprite('hair', knot, -36 + wind + flare + fallen*60, 0.96, 0.72);
  } else {
    sprite('ribbon', knot, -12 - wind + flare + fallen*34, 1, 0.72);
    sprite('tail', knot, -3 + wind + flare + fallen*28);
  }
  sprite('coat', hips, 10 + flare + wind*0.4 + fallen*48, 1, 1-fallen*0.65);
  const frontLeg = leg(true);
  const farHand = arm(true);
  if (oni) sprite('claw', farHand, -16 + torso*0.8 - fallen*10);
  const thigh = leg(false);
  sprite('tasset', rotate(hips, torso, 9, -2), frontLeg*0.7 - fallen*16, 1, 1.08);
  sprite('tasset', rotate(hips, torso, -11, -2), thigh*0.65 + flare*0.5 + 9 - fallen*27, 1.05, 1.11);
  sprite('body', hips, torso);
  sprite('sash', rotate(hips,torso,7,-4), wind + flare - 11 - fallen*84);
  sprite('belt', hips, torso*0.5);
  sprite('head', neck, head);
  if (oni) sprite('collar', rotate(neck,torso,7,10), torso + 4, 0.88, 0.68);
  const nearHand = arm(false);
  if (attack > 145 && attack < 366) trail(ctx, attack, oni);
  sprite('sword', grip, blade);
  if (!oni) sprite('hand', farHand, blade);
  sprite('hand', nearHand, blade);
}

function trail(ctx, elapsed, oni) {
  const points = [];
  const start = Math.max(145, elapsed-124), end = elapsed;
  if (end <= start) return;
  for (let i=0; i<=20; i++) {
    const [, , , , , x,y,angle] = sample(oni ? cleave : cut, mix(start, end, i/20));
    points.push({ grip:[x,y], angle });
  }
  const alpha = clamp((elapsed - 145)/76) * clamp((366-elapsed)/88);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  function arc(radius, thickness, color, opacity) {
    ctx.globalAlpha = alpha * opacity;
    ctx.fillStyle = color;
    ctx.beginPath();
    for (const { grip, angle } of points) ctx.lineTo(...rotate(grip,angle,radius,-7));
    for (let i=20; i>=0; i--) {
      const { grip, angle } = points[i];
      ctx.lineTo(...rotate(grip, angle, radius-thickness*i/20, -7));
    }
    ctx.closePath();
    ctx.fill();
  }
  arc(116, 62, oni ? '#ff2533' : '#8dcfff', 0.3);
  arc(112, 23, oni ? '#ff5933' : '#cff5ff', 0.72);
  arc(110, 7, '#fffddf', 0.97);
  arc(91, 2, '#fff9dc', 0.67);
  ctx.restore();
}
