// Координаты в единицах рисунка. У каждого фрагмента есть собственная
// точка вращения. Формат [x, y, ширина, высота, ось X, ось Y].
export const scale = 4;
export const parts = {
  body:       [  0,   0, 96, 96, 48, 82],
  head:       [ 96,   0, 96, 96, 42, 70],
  sleeve:     [192,   0, 68, 84, 34, 24],
  farSleeve:  [260,   0, 76, 96, 38, 24],
  glove:      [336,   0, 60, 78, 30, 18],
  coat:       [  0,  96,124,108, 91, 17],
  thigh:      [124,  96, 80, 96, 40, 20],
  shin:       [204,  96, 74, 96, 37, 22],
  boot:       [278,  96, 58, 52, 20, 34],
  rearBoot:   [278, 148, 58, 52, 26, 34],
  farGlove:   [336,  96, 60, 78, 30, 18],
  sword:      [  0, 204,160, 54, 32, 34],
  belt:       [160, 204,100, 54, 46, 24],
  hand:       [260, 204, 40, 40, 20, 20],
  farHand:    [300, 204, 40, 40, 20, 20],
  claw:       [340, 204, 56, 48, 20, 24],
  hair:       [  0, 258,110,102, 91, 44],
  ribbon:     [110, 258,118, 94,100, 45],
  sash:       [228, 258, 88,100, 44, 18],
  tasset:     [316, 258, 84,100, 42, 16]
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
const oniGuard = [0, -2, -92, 9, 6, -57, -81, -210, 72, -90];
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
  pose[2] += rise - 9*fallen;
  pose[3] += (breath + walk*9) * neutral;
  pose[4] += (breath*1.6 + walk*5) * neutral;
  pose[5] += (breath*1.2 + walk*4) * neutral;
  pose[6] += rise + 1.6*breath*neutral;
  pose[7] += (breath*2 + walk*4) * neutral;
  if (oni) {
    pose[9] += rise;
  } else {
    const guardWeight = winning ? 1 - clamp(win/95) : neutral;
    // На дистанции катана опущена к поясу, вблизи боец поднимает гарду.
    const low = (1 - state.close) * guardWeight;
    pose[5] -= low * 21;
    pose[6] += low * 10;
    pose[7] += low * 23 - state.close * 24 * guardWeight;
  }
  // При возврате меча в стойку и при падении держим остриё над настилом.
  const tipY = rotate([pose[5], pose[6]], pose[7], oni ? 114 : 112, oni ? -11 : -9)[1];
  // У широкого клинка Они при падении настила первой касается спинка.
  const spineY = oni ? rotate([pose[5], pose[6]], pose[7], 94, -32)[1] : tipY;
  pose[6] -= Math.max(0, tipY + 2, spineY + 1);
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

// Обратная кинематика ноги. Точка опоры задаёт положение колена.
function kneeAt([x,y], [u,v], upper, lower) {
  const dx=u-x, dy=v-y;
  const length = Math.max(0.001, Math.hypot(dx,dy));
  const along = (upper*upper - lower*lower + length*length) / (2*length);
  // При почти прямой конечности ограничиваем скорость разгибания сустава.
  const square = Math.max(0, upper*upper - along*along);
  const offset = -(square < 64 ? square * (192-square) / 1024 : Math.sqrt(square));
  return [x + (along*dx - offset*dy)/length, y + (along*dy + offset*dx)/length];
}

// При замахе в проекции кисть может пересечь плечо. Дальнее плечо
// Ронина уходит в глубину, локоть остаётся снаружи, пока меч над головой.
// Остальные руки сгибаются поперёк линии плечо–кисть, с поправкой на глубину.
function elbowAt([x,y], [u,v], outside) {
  const dx = u-x, dy = v-y;
  const reach = Math.hypot(dx, dy);
  const bend = 33 * clamp(1 - (reach / 74)**2);
  const elbowX = x + dx * 0.52, elbowY = y + dy * 0.52;
  if (outside) {
    const forward = ease(clamp((dx + 2)/28));
    return [elbowX + bend*mix(0.9, -0.15, forward), elbowY + bend*mix(0.37, 0.82, forward)];
  }
  const offset = bend / Math.hypot(reach, 21);
  return [elbowX - dy*offset, elbowY + dx*offset];
}

export function draw(ctx, atlas, state, now, oni) {
  const { pose, walk, fallen, attack } = poseAt(state, now, oni);
  const [, hx, hy, torso, head, gx, gy, blade, clawX, clawY] = pose;
  const hips = [hx,hy], grip = [gx,gy];
  const neck = rotate(hips, torso, 3 - 6*fallen,-63);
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

  // Край ткани собирается между поясом и настилом по мере падения.
  // Сжимаем только вертикальную проекцию, оставляя шарнир у пояса.
  function drape(name, angle, reach) {
    ctx.save();
    ctx.translate(...hips);
    ctx.scale(1, clamp((-hy-2)/reach));
    sprite(name, [0,0], angle);
    ctx.restore();
  }

  function leg(front) {
    const hip = rotate(hips, torso*0.3, front ? 9 : -9, 0);
    const foot = footAt(state.stride, walk, front, fallen);
    const knee = kneeAt(hip, foot, 47, 45);
    const lift = (-9 - foot[1])/15;
    sprite(front ? 'boot' : 'rearBoot', foot, lift*12 - fallen*7);
    if (oni) {
      link('shin', knee, foot, 43);
    } else {
      // Широкая штанина тянется за щиколоткой, но подол остаётся
      // параллелен настилу до падения, даже при длинном выпаде.
      const dx = (foot[0]-knee[0])/43;
      const dy = (foot[1]-knee[1])/43;
      ctx.save();
      ctx.translate(...knee);
      ctx.transform(mix(1, dy, fallen), -dx*(0.16 + fallen*0.65), dx, dy, 0, 0);
      sprite('shin', [0,0]);
      ctx.restore();
    }
    return link('thigh', hip, knee, 44);
  }

  function arm(front) {
    const shoulder = front
      ? rotate(hips, torso, mix(oni ? 22 : 19, 10, fallen), -43)
      : rotate(hips, torso, mix(oni ? -25 : -20, -12, fallen), -47);
    const hand = front && oni ? [clawX,clawY] : rotate(grip, blade, oni ? 0 : front ? 8 : -6, 0);
    const elbow = elbowAt(shoulder, hand, front && !oni);
    elbow[1] = Math.min(elbow[1], -19);
    if (front) {
      // У Они предплечье выходит из-под манжеты. У Ронина оно проходит
      // перед поясом, поэтому рисуем его позже, вместе со второй рукой.
      if (oni) link('farGlove', elbow, hand, 30);
      link('farSleeve', shoulder, elbow, 34 + (oni ? 14*fallen : 0));
    } else {
      link('sleeve', shoulder, elbow, 34);
      link('glove', elbow, hand, 30);
    }
    return { hand, elbow };
  }

  // Дальняя рука у Они свободна, Ронин держит меч двумя руками.
  const knot = rotate(neck, head, oni ? -6 : -5, oni ? -19 : -16);
  sprite('hair', knot, -wind + flare + fallen*41, 1, 1-fallen*0.52);
  sprite('ribbon', knot, 0.7*wind + flare + fallen*21);
  const frontLeg = leg(true);
  const { hand: farHand, elbow: farElbow } = arm(true);
  if (oni) sprite('claw', farHand, -16 + torso*0.8 - fallen*10);
  const thigh = leg(false);
  drape('tasset', frontLeg*0.30 - fallen*16, 76);
  const coatAngle = 0.15*thigh + flare*0.4 + wind*0.35 - fallen*63;
  const reach = (oni ? 92 : 82) + 15*Math.sin(Math.PI*fallen);
  drape('coat', coatAngle, reach);
  sprite('body', hips, torso, 1-fallen*(oni ? 0.32 : 0.18));
  sprite('sash', rotate(hips,torso,7,-4), wind + flare - 11 - fallen*84);
  sprite('belt', hips, torso*(0.5 - 0.5*fallen));
  sprite('head', neck, head);
  if (!oni) link('farGlove', farElbow, farHand, 30);
  const { hand: nearHand } = arm(false);
  if (attack > 36 && attack < 419) trail(ctx, attack, oni);
  sprite('sword', grip, blade);
  if (attack > 64 && attack < 198) glint(ctx, attack, grip, blade, oni);
  if (!oni) sprite('farHand', farHand, blade);
  sprite('hand', nearHand, blade);
}

// Точка на клинке при подтверждённом попадании. Сместим искры к ближнему
// краю корпуса, не выпуская их за пределы острия при запаздывании сети.
export function impactPoint(gap, oni) {
  const [, , , , , x,y,angle] = sample(oni ? cleave : cut, IMPACT_MS);
  const reach = Math.min(oni ? 114 : 112, Math.max(23, gap - 12 - x));
  const bow = (reach - 18) / 96;
  return rotate([x,y], angle, reach, oni ? -11*bow*bow : -9*bow*bow);
}

// Ведём кисть вдоль пути лезвия. Один и тот же срез траектории для любого
// FPS, включая паузу в точке удара. Контур состоит из нескольких сухих мазков.
export function bladePath(elapsed, oni) {
  const windup = elapsed < 145;
  const start = windup ? Math.max(36,elapsed-65) : Math.max(145,elapsed-172);
  const end = Math.min(385,elapsed);
  if (elapsed < 36 || elapsed >= 419 || end <= start) return [];
  const path = [];
  let length = 0;
  for (let i=0; i<=56; i++) {
    const [, , , , , x,y,deg] = sample(oni ? cleave : cut, mix(start, end, i/56));
    const a = deg * RAD;
    const [u,v] = rotate([x,y], deg, oni ? 114 : 112, oni ? -11 : -9);
    if (i) length += Math.hypot(u-path[i-1].x, v-path[i-1].y);
    path.push({x:u, y:v, dx:Math.cos(a), dy:Math.sin(a), t:length});
  }
  // Нажим кисти зависит от пройденного пути. Иначе при остановке
  // лезвия след продолжал бы расширяться на месте.
  for (const p of path) p.t /= length || 1;
  return path;
}

function trail(ctx, ms, oni) {
  const path = bladePath(ms,oni);
  if (!path.length) return;
  const windup = ms < 145;
  const alpha = windup ? .57*clamp((ms-36)/44)*clamp((145-ms)/32)
    : clamp((ms-145)/58)*clamp((419-ms)/117);
  const ink = '#15141a';
  const color = oni ? '#c33113' : '#194869';
  const light = oni ? '#ffa82d' : '#83c9e6';
  const paper = '#ffffeb';
  ctx.save();
  // Срезы кисти. Заострение кончика, разрывы кромки, отдельные волоски.
  function stroke(from, to, offset, width, shade, opacity, grain=0) {
    ctx.globalAlpha = alpha * opacity;
    ctx.fillStyle = shade;
    ctx.beginPath();
    for (let sign=-1; sign<=1; sign+=2) {
      for (let i=0; i<=to-from; i++) {
        const j = sign < 0 ? from+i : to-i;
        const p=path[j];
        const k=(p.t-path[from].t)/(path[to].t-path[from].t || 1);
        const pressure = Math.sin(k*2.83) * (.44+.75*k);
        const rough = grain * Math.sin(j*3.71+from)*Math.cos(j*2.31);
        const r = (offset+width*(sign+rough)*.5)*pressure + p.t*2;
        ctx.lineTo(p.x-p.dx*r,p.y-p.dy*r);
      }
    }
    ctx.closePath();
    ctx.fill();
  }
  if (windup) {
    stroke(0,56,4,13,ink,.65,.3);
    stroke(3,56,4,7,paper,1);
    stroke(6,54,16,2,paper,.85);
  } else {
    stroke(0,56,20,60,color,.17);
    stroke(0,56,15,38,ink,.91,.29);
    stroke(4,56,14,30,color,1,.26);
    stroke(1,56,9,21,light,1,.13);
    stroke(0,56,6,14,paper,1,.12);
    stroke(7,42,-7,2,ink,.9,.42);
    stroke(0,46,-12,1.8,paper,.97);
    stroke(10,56,19,3,paper,.9,.55);
    stroke(2,34,41,3,ink,.92,.4);
    stroke(9,53,45,2,paper,.89);
    stroke(24,56,53,5,color,.91,.76);
    stroke(28,55,59,1.8,ink,.9);
    // Расщеплённые сухие края. Рисунок краски следует за траекторией.
    for (let i=0; i<72; i++) {
      const p=path[2+(i*19)%53];
      const pressure = Math.sin(p.t*2.83)*(.44+.75*p.t);
      const r=(i%3 ? 26+(i*79)%43 : -8-(i*13)%21)*pressure;
      const size=(.32+(i*13)%8*.21)*alpha;
      ctx.fillStyle = [ink,color,paper,ink][i%4];
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.ellipse(p.x-r*p.dx,p.y-r*p.dy,size,size*(1.3+i%5),
        Math.atan2(p.dy,p.dx)+.28*Math.sin(i),0,TAU);
      ctx.fill();
    }
  }
  ctx.restore();
}

function glint(ctx, ms, grip, angle, oni) {
  const t=(ms-64)/134;
  const s=Math.sin(Math.PI*t);
  ctx.save();
  ctx.translate(...grip);
  ctx.rotate(angle*RAD);
  ctx.translate(27+82*ease(t),-(oni ? 11 : 9)*t*t);
  ctx.scale(s,s);
  ctx.rotate(.21);
  ctx.fillStyle = oni ? '#fe8c32' : '#3586a6';
  ctx.beginPath();
  ctx.arc(0,0,7,0,TAU);
  ctx.fill();
  ctx.fillStyle = '#ffffef';
  for (let i=0;i<4;i++) {
    ctx.beginPath();
    ctx.moveTo(-2,3);
    ctx.lineTo(i%2 ? 18 : 33,0);
    ctx.lineTo(-2,-3);
    ctx.fill();
    ctx.rotate(Math.PI/2);
  }
  ctx.restore();
}
