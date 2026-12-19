import { ARENA_W, WALL_PAD, CAMERA_MARGIN } from './game-const.js';
import { bg } from './sprites.js';

let requestedScene = 0;
let cache;

export function pickArenaScene(index) {
  requestedScene = index;
}

// Разделяем отпечаток вдоль границы помоста. Линия боя и горизонт
// остаются на своей высоте даже на длинных экранах телефонов.
function paint(ctx, { w, h, camX, scale, groundY, top }, scene) {
  const img = bg.scenes[scene];
  const rim = scene ? 714 : 730;
  // На сверхшироких дисплеях расширяются пустые участки пейзажа.
  // Не растягиваем солнце и луну, оставляем видимой вершину пагоды.
  const height = groundY - top + Math.min(h*.048,Math.max(0, w*rim/img.width-groundY+top));
  const natural = height*img.width/rim;
  const width = Math.max(w*1.04, natural);
  const shift = (camX - ARENA_W/2)*scale;
  const x = (w-width)/2 - shift*.07;
  ctx.fillStyle = scene ? '#7a878e' : '#f7d8ac';
  ctx.fillRect(0,0,w,h);
  const y = groundY-height;
  const extra = width-natural;
  // Вертикальная полоса чистого неба с пологим рельефом и водой.
  const left = scene ? .35 : .47, right = scene ? .56 : .69;
  const l = Math.round(natural*left);
  const r = Math.round(natural*right + extra);
  ctx.drawImage(img, 0,0,img.width*left,rim, x,y,l+.5,height+1);
  ctx.drawImage(img, img.width*left,0,img.width*(right-left),rim, x+l,y,r-l+.5,height+1);
  ctx.drawImage(img, img.width*right,0,img.width*(1-right),rim, x+r,y,width-r,height+1);
  const floorWidth = Math.max(width, w + Math.max(0, ((ARENA_W+2*CAMERA_MARGIN)*scale-w)*.26) + 2);
  const floorX = (w-floorWidth)/2 - shift*.26;
  ctx.drawImage(img, 0,rim,img.width,img.height-rim, floorX,groundY,floorWidth,h-groundY);
  const shadow = ctx.createLinearGradient(0,groundY,0,h);
  shadow.addColorStop(0, 'rgba(25,21,18,0)');
  shadow.addColorStop(1, 'rgba(25,21,18,.51)');
  ctx.fillStyle = shadow;
  ctx.fillRect(0,groundY,w,h-groundY);
  // Две зарубки показывают границы движения вдоль помоста.
  for (const point of [WALL_PAD, ARENA_W-WALL_PAD]) {
    const sx = (point-camX)*scale+w/2;
    ctx.fillStyle = scene ? '#f6dfacc7' : '#8c281bb3';
    ctx.beginPath();
    ctx.moveTo(sx-8*scale,groundY+3);
    ctx.lineTo(sx+8*scale,groundY+3);
    ctx.lineTo(sx,groundY+16*scale);
    ctx.fill();
  }
}

function weather(ctx, w, h, t, scene) {
  ctx.save();
  if (scene) {
    // Редкие снежинки над озером.
    ctx.fillStyle = '#fff6e3';
    for (let i=0; i<53; i++) {
      const p = i*47.73;
      const x = (i*.147 + t*.017 + .03*Math.sin(p+t*.65) + 1) % 1;
      const y = (i*.613 + t*(.042+.009*(i%4))) % 1;
      const r = (1.25+.49*Math.sin(p))*Math.max(.7,h/750);
      ctx.globalAlpha = .68*Math.sin(y*Math.PI);
      ctx.beginPath();
      ctx.arc(x*w,y*h*.91,r,0,Math.PI*2);
      ctx.fill();
    }
  } else {
    // Несколько летящих листьев на перевале.
    for (let i=0; i<11; i++) {
      const x = (i*.765 + t*(.078+.013*(i%4))) % 1;
      const y = (i*.473 + t*.036 + .041*Math.sin(i+t*2.7)+1) % 1;
      ctx.save();
      ctx.globalAlpha = .76*Math.sin(y*Math.PI);
      ctx.translate(x*w,y*h*.92);
      ctx.rotate(Math.sin(i+t*2.3)*2);
      ctx.scale(h/710,Math.cos(i+t*3.1)*h/710);
      ctx.fillStyle = i%2 ? '#9a3218' : '#74472a';
      ctx.beginPath();
      ctx.moveTo(-6,0);
      ctx.quadraticCurveTo(0,-4,6,-1);
      ctx.quadraticCurveTo(-1,4,-6,0);
      ctx.fill();
      ctx.restore();
    }
  }
  ctx.restore();
}

export function drawArena(ctx, v) {
  const { w,h,camX,scale,groundY,dpr,t } = v;
  const top = v.top ?? Math.min(Math.max(46, h * .105), 104);
  // При ошибке загрузки используем второй пейзаж. До ответа сервера
  // оставляем нейтральный цвет, чтобы не переключать сцену дважды.
  const active = bg.scenes[requestedScene] === null ? 1-requestedScene : requestedScene;
  if (!bg.scenes[active]) {
    ctx.fillStyle = active ? '#83969e' : '#dcc1a0';
    ctx.fillRect(0,0,w,h);
    ctx.fillStyle = '#827469';
    ctx.fillRect(0,groundY,w,h-groundY);
    return;
  }
  const key = [active,w,h,top,groundY,dpr,Math.round(camX*scale*2),Math.round(scale*1000)].join('/');
  if (key !== cache?.key) {
    const layer = cache?.canvas || document.createElement('canvas');
    if (layer.width !== ctx.canvas.width) layer.width = ctx.canvas.width;
    if (layer.height !== ctx.canvas.height) layer.height = ctx.canvas.height;
    const brush = layer.getContext('2d');
    brush.setTransform(dpr,0,0,dpr,0,0);
    paint(brush,{...v, top},active);
    cache = { canvas:layer, key };
  }
  ctx.drawImage(cache.canvas,0,0,w,h);
  if (!v.reduced) weather(ctx,w,h,t,active);
}
