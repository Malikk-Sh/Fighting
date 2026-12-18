// Исходники обоих атласов. Генератор нужен только при изменении рисунков.
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { parts, scale } from '../client/js/rig.mjs';

const ink = '#100e16';
const navy = '#22212b';
const slate = '#44414c';
const rim = '#ccc6cd';
const white = '#fffdf4';
const ash = '#d1c9c5';
const gray = '#93878b';
const red = '#b51225';
const silk = '#ff3933';
const gold = '#c18e54';
const accent = '#ffe5a0';

function paint(oni) {
  const edge = oni ? '#e6d9cd' : '#fff9e2';
  const base = oni ? ash : navy;
  const light = oni ? white : slate;
  const shade = oni ? gray : ink;
  const fold = oni ? slate : ink;
  const skin = oni ? '#36333d' : '#f1ded0';
  const shadow = oni ? ink : '#ab8986';
  const highlight = oni ? '#827782' : white;
  let svg = '';

  function part(id, draw) {
    const [x, y, , , px, py] = parts[id];
    svg += `<g transform="translate(${x+px},${y+py})">`;
    draw();
    svg += '</g>';
  }
  function shape(fill, d, stroke = 'none', width = 1.5) {
    svg += `<path fill="${fill}" d="${d}" stroke="${stroke}" stroke-width="${width}"/>`;
  }
  const silhouette = (fill, d) => shape(fill, d, ink, 2.2);
  const line = (stroke, width, d) => shape('none', d, stroke, width);
  const dot = (fill, cx, cy, r) => { svg += `<circle fill="${fill}" cx="${cx}" cy="${cy}" r="${r}"/>`; };
  // Белая повязка Ронина и костяная маска Они.
  part('head', () => {
    if (!oni) {
      silhouette(shadow,'M-15 -28 L12 -30 16 -22 15 -17 19 -11 16 -10 15 -6 15 -2 6 -3 2 4 -11 4 -8 -9 -15 -15Z');
      shape(skin,'M-4 -21 L14 -24 14 -18 13 -15 18 -11 14 -10 14 -6 13 -3 6 -4 -2 -9 2 -14Z');
      shape(white,'M5 -20 L14 -19 13 -15 18 -11 13 -12 7 -8 3 -9 8 -14Z M9 -5 L14 -7 12 -3 7 -4Z');
      shape('#835966','M6 -3 L-2 -8 -4 -16 -2 -5 4 0Z M6 -16 L14 -14 9 -11Z');
      shape(ink,'M2 -20 L13 -16 15 -18 13 -14 8 -15Z M8 -7 L16 -8 12 -6Z M-1 -13 L7 -4 0 -7Z');
      shape(white,'M6 -16 L13 -15 11 -13Z');
      shape(ink,'M10 -16 L13 -15 11 -13Z');
      silhouette(navy,'M-14 -7 L-20 -4 -18 -14 -24 -11 -18 -21 -24 -18 -18 -29 -25 -30 -17 -34 -21 -39 -12 -36 -15 -42 -6 -37 -5 -44 2 -39 8 -43 10 -37 18 -40 16 -34 22 -33 17 -29 22 -24 16 -26 18 -19 9 -23 -4 -18 -6 -9 -10 -12 -14 -2Z');
      shape(slate,'M-18 -26 L-10 -34 -14 -35 -3 -32 -7 -37 4 -33 2 -37 13 -32 10 -33 17 -27 5 -31 8 -28 Q-2 -32 -16 -23 L-10 -31Z');
      shape('#726772','M-10 -32 L0 -35 7 -33 -2 -32 0 -34Z M-15 -28 L-6 -32 -11 -28 -14 -27Z');
      line(rim,0.9,'M-19 -30 L-14 -34 M-14 -39 L-6 -36 M-4 -41 L4 -37 M8 -39 L10 -35 15 -38');
      silhouette(ash,'M-19 -23 Q-5 -29 16 -26 L17 -21 Q-3 -23 -18 -17Z');
      shape(white,'M-18 -22 Q-2 -29 16 -25 L16 -23 -5 -22 -18 -18Z');
      dot(red,8,-23.7,2.4);
      shape(ink,'M4 -32 Q10 -20 1 -11 L3 -16 -1 -11 -3 -5 -4 -23Z M11 -32 Q17 -27 17 -15 L13 -24Z M-6 -23 L-10 -14 -10 -19Z');
      line(red,0.85,'M8 -13 L6 -8');
      shape(skin,'M-4 -16 Q-11 -20 -6 -13 L-3 -11Z');
      line(white,0.7,'M-7 -16 L-5 -12');
    } else {
      silhouette(ink,'M-9 5 L-18 2 -15 -8 -28 0 -21 -16 -30 -11 -23 -26 -30 -22 -16 -39 -23 -38 -8 -43 -2 -48 3 -41 8 -44 16 -32 10 -8Z');
      shape(slate,'M-27 -25 L-9 -39 -13 -40 1 -41 -13 -31 -7 -32 -24 -15 -18 -26Z M-21 -10 L-9 -24 -11 -13 -18 -6Z');
      line(rim,1.1,'M-26 -24 L-12 -37 M-18 -39 L-7 -42 M-22 -15 L-14 -23');
      // Дальний рог и скулы.
      silhouette(ash,'M10 -33 Q19 -43 16 -57 Q26 -43 17 -27Z');
      shape(white,'M17 -53 Q23 -43 18 -34 L15 -34 Q20 -43 17 -53Z');
      silhouette(ash,'M-13 -32 L1 -40 16 -35 20 -29 17 -22 22 -15 18 -13 21 -3 15 2 4 -2 -3 -11 -12 -17 -8 -24Z');
      shape(white,'M-10 -31 L1 -38 15 -34 19 -30 15 -25 20 -16 15 -17 10 -13 3 -14 -5 -21Z');
      shape(gray,'M-5 -28 L8 -32 5 -27 12 -25 5 -18 -4 -17 1 -13 1 -9 -9 -17 -5 -25Z M14 -30 L16 -27 18 -31Z');
      shape(ink,'M-7 -32 L6 -35 -1 -31 9 -30 6 -27Z M0 -25 L14 -22 18 -26 16 -19 9 -17 2 -19 7 -20Z M10 -14 L13 -17 17 -15 14 -13Z M2 -13 L10 -11 18 -13 20 -6 13 -3 6 -6Z');
      line(red,2.6,'M6 -22 L14 -21');
      line('#ffcd8e',1,'M10 -21.5 L14 -21');
      shape(white,'M5 -13 L10 -11 11 -3Z M12 -11 L15 -12 14 -8Z M16 -12 L19 -15 19 -6Z M13 -4 L16 -9 18 -5Z M5 -4 L3 -14 9 -4Z');
      line(slate,1,'M-3 -22 L-5 -18 0 -15 M2 -32 L11 -33');
      silhouette(ink,'M0 -9 L-1 -3 -5 -5 3 6 3 1 11 8 10 2 16 6 15 0 7 -2Z');
      shape(slate,'M-1 -5 L10 3 5 -3 2 -4Z');
      silhouette(ash,'M-6 -24 Q-19 -37 -12 -58 Q-12 -42 4 -31 L2 -24Z');
      shape(white,'M-12 -53 Q-11 -42 3 -31 L-1 -28 Q-13 -39 -12 -53Z');
      line(gray,1,'M-10 -33 L-6 -37 M-7 -30 L-2 -34 M-4 -27 L0 -30');
      dot(red,-8,-14,2.2);
      line(gold,1.4,'M-8 -13 L-10 -7');
    }
  });

  part('hair', () => {
    silhouette(ink,'M6 -13 L-19 -16 -16 -12 -42 -16 -35 -12 -63 -11 -51 -7 -81 1 -64 1 -83 16 -61 11 -73 23 -34 12 -43 20 -10 9 2 13Z');
    shape(slate,'M4 -9 L-24 -13 -20 -9 -51 -11 -44 -7 -73 0 -36 -3 -50 2 -4 -5Z M-42 6 L-72 14 -44 1 -30 0 -35 3 -6 -2 -44 12Z');
    line(gray,0.85,'M0 -12 L-36 -14 M-35 -11 L-55 -10 M-60 -3 L-77 0 M-52 2 L-70 11');
    line(ink,1.45,'M0 -12 Q-35 -19 -72 -5 M-21 10 Q-46 15 -66 25 M-33 10 Q-58 19 -75 29');
  });

  // Торс, теневые плоскости мышц и диагональный запах хаори.
  part('body', () => {
    silhouette(skin,'M-25 -39 L-24 -53 -10 -62 -7 -70 8 -69 12 -60 22 -55 Q30 -47 23 -36 L17 -19 19 1 3 6 -18 4 -18 -11 -22 -17 -19 -19Z');
    shape(highlight,'M-21 -49 L-12 -58 5 -51 8 -47 5 -37 -6 -37 -17 -42Z M9 -49 L20 -54 Q28 -46 23 -38 L16 -36 10 -39Z M-5 -34 L6 -34 6 -26 -3 -25 -7 -29Z M9 -35 L17 -34 15 -27 8 -26Z M-5 -22 L5 -24 5 -17 -4 -15Z M8 -24 L15 -24 13 -18 8 -17Z');
    shape(shadow,'M-22 -47 L-14 -43 -10 -34 -15 -37 -6 -30 -13 -32 -5 -25 -11 -27 -3 -15 -14 -8 -18 -14 -18 -28Z M-19 -51 L-10 -59 -6 -66 5 -55 -8 -57Z M17 -33 L22 -36 17 -21 16 -14 10 -10Z');
    line(oni ? ink : '#594651',1.25,'M-11 -40 Q-6 -34 6 -36 L8 -45 10 -37 17 -35 23 -38 M-11 -31 L-6 -25 4 -25 M8 -25 L14 -26 M6 -32 L6 -27 M6 -23 L6 -16 M-10 -22 L-4 -16 3 -17 M-11 -56 L6 -52 14 -57');
    line(oni ? rim : shadow,0.9,'M-13 -53 L-1 -51 M10 -51 L15 -54 M-6 -32 L-2 -34 M-7 -21 L-4 -19 M-5 -11 L1 -14');
    line(edge,1.3,'M-22 -52 L-14 -58 M15 -57 L22 -54 24 -48 M23 -37 L20 -29');
    if (oni) {
      silhouette(ash,'M-21 -12 L3 -35 16 -61 24 -57 24 -43 13 -21 -3 -6Z');
      shape(white,'M-17 -12 L5 -36 16 -59 21 -55 10 -30 -5 -14 6 -22 -5 -9Z');
      shape(gray,'M-5 -12 L10 -27 23 -53 21 -41 11 -24 9 -24 5 -16Z');
      line(slate,1,'M-11 -14 L4 -30 M-3 -16 L10 -30 21 -53 M5 -14 L12 -21');
      line(white,2.2,'M-17 -56 L-10 -56 -6 -42 -1 -39 M-13 -58 L-3 -56 1 -46');
    } else {
      line(shadow,1,'M-2 -42 L4 -47 M0 -41 L3 -43 M14 -27 L9 -21');
      line(ink,0.9,'M-12 -41 L-9 -41 M19 -41 L21 -41 M-8 -31 L-13 -35 M-10 -26 L-15 -30');
    }
  });

  part('collar', () => {
    silhouette(ash,'M-19 -12 L-11 -17 -6 -10 14 -16 21 -11 17 -3 8 1 -9 4Z');
    shape(white,'M-16 -12 L-12 -15 -10 -11 -4 -6 16 -15 15 -10 -4 -1Z');
    line(gray,1.2,'M-14 -10 L-10 -5 M-6 1 L15 -9');
  });

  part('sleeve', () => {
    silhouette(skin,'M-11 -4 Q-6 -15 5 -9 Q14 -5 11 9 L9 13 Q13 22 6 35 L2 39 -5 37 -9 25 -10 14 -13 8Z');
    shape(highlight,'M-9 -2 Q0 -13 7 -4 L10 5 6 11 -2 7 -9 10Z M0 12 L7 14 8 21 3 29 -3 32 -4 23Z');
    shape(shadow,'M-11 4 L-6 0 -6 8 1 10 -5 11 -6 18 -1 32 -6 28 -9 17Z M8 8 L2 17 1 13 -4 10Z');
    line(edge,1,'M-11 3 L-9 -3 -4 -8 M-8 16 L-6 26');
    line(oni ? gray : '#694f56',0.95,'M-8 13 L0 9 5 11 M3 31 L7 24 M-4 18 L-2 12');
    if (oni) {
      shape(white,'M-11 -2 L-2 -8 9 -3 11 9 5 1 -2 -4 -12 3Z M-10 4 L-4 1 -1 7 6 12 0 10 -4 7 -11 10 -8 17 -11 15Z');
      line(white,1.7,'M-5 15 L0 18 2 27 M8 14 L6 24');
    }
  });

  part('glove', () => {
    silhouette(skin,'M-6 -3 Q-1 -10 6 -4 L9 5 5 22 6 32 -4 33 -7 20 -10 11Z');
    shape(highlight,'M-3 -3 L4 -3 6 3 0 20 -5 14Z');
    shape(shadow,'M-7 -2 L-3 3 -4 10 0 23 -6 18 -9 9Z');
    line(oni ? gray : '#694f56',1,'M-5 3 L-1 10 -1 15 M5 3 L1 17 M-6 1 L-3 -1');
    for (let i=0;i<4;i++) {
      line(ink,4.6,`M${-7+i/2} ${16+3.6*i} l${13-i*0.6} 2`);
      line(oni ? ash : navy,2.8,`M${-7+i/2} ${16+3.6*i} l${13-i*0.6} 2`);
      line(oni ? white : gray,1,`M${-7+i/2} ${15+3.6*i} l7 1`);
    }
  });

  part('hand', () => {
    silhouette(skin,'M-8 -3 L-3 -7 5 -7 8 -3 7 5 2 7 -6 6 -8 3Z');
    shape(highlight,'M-7 -2 L-2 -6 5 -6 3 -1 -4 3Z');
    shape(shadow,'M-6 3 L-4 -1 6 -2 5 4 -3 5Z');
    line(ink,1,'M-2 1 L-3 5 M1 0 L0 4 M4 0 L3 4');
    line(edge,1.2,'M-5 -3 L-3 -5 4 -5 M6 -2 L6 1');
  });

  part('claw', () => {
    silhouette(skin,'M-7 -4 L1 -7 12 -5 19 2 17 10 14 4 11 2 11 9 8 13 7 6 3 2 -1 9 -6 11 -4 5 -9 2Z');
    shape(highlight,'M-5 -3 L1 -5 10 -4 15 0 6 -1 8 2 1 -1 -6 2Z');
    shape(white,'M14 4 L17 5 17 10Z M7 7 L10 7 8 12Z M-4 6 L-1 7 -5 10Z');
  });

  part('belt', () => {
    silhouette(navy,'M-21 -14 L4 -11 19 -15 21 -1 7 4 -17 2 -22 -1Z');
    line(slate,3,'M-20 -11 L7 -8 18 -12');
    line(oni ? ash : red,5,'M-20 -6 L5 -3 20 -7');
    line(oni ? white : silk,1.2,'M-20 -8 L6 -5 19 -9');
    line(oni ? white : gray,1.3,'M-20 -2 L6 1 20 -3');
    if (oni) for(let i=-19;i<=17;i+=4) line(slate,1.1,`M${i} ${-6-Math.abs(i-4)*0.13} l2 4`);
    silhouette(oni ? red : ash,'M2 -4 L9 -10 14 -6 10 2 3 1Z');
    line(oni ? silk : white,2,'M4 -2 L10 -7');
  });

  part('thigh', () => {
    silhouette(navy,'M-14 -7 Q-4 -17 12 -8 L17 6 15 10 20 29 18 32 20 40 14 46 12 53 -8 54 -17 50 -15 46 -20 43 -17 29 -19 24 -15 14Z');
    shape(slate,'M-12 -5 L6 -7 1 4 9 0 16 22 7 13 14 30 8 25 14 39 5 43 -12 45 -17 41 -10 39 -17 39 -14 21 -9 14 -14 16Z');
    shape('#676477','M-11 3 L-8 1 -13 29 -5 18 -10 33 -15 39 -14 22Z M5 10 L14 24 9 18Z M-13 43 L1 38 11 40Z');
    shape(ink,'M-5 2 L-2 16 -9 35 0 20 -3 31 7 15 0 35 -14 43 -3 34Z M10 30 L7 38 18 31 15 45 4 48 -13 47 5 43 2 37Z');
    line(rim,1.05,'M-15 9 L-15 15 -18 24 M-17 31 L-19 42 -14 45 M-13 48 L-7 51');
    line(oni ? red : '#a7a5a5',1,'M-9 0 L-11 16 -13 23');
    line(fold,2,'M-10 48 L9 50 14 46');
  });

  part('shin', () => {
    silhouette(navy,'M-10 -6 Q-2 -13 9 -6 L11 8 7 26 7 40 10 43 -4 46 -8 39 -9 28 -12 12Z');
    shape(slate,'M-10 -4 L6 -4 8 11 2 22 -4 39 -8 29Z');
    shape(light,'M-9 0 L-6 1 -6 15 -9 11Z M-6 29 L-3 32 -6 38Z');
    for (let i=0;i<5;i++) {
      line(oni ? gray : ash,4,`M${-10+i} ${4+7*i} l${18-i*1.25} 6`);
      line(white,1.3,`M${-10+i} ${3+7*i} l${14-i*1.25} 5`);
      line(slate,1.3,`M${-10+i} ${8+7*i} l${18-i*1.25} -4`);
    }
    line(rim,1,'M-11 7 L-8 23 M-7 30 L-6 37');
  });

  part('boot', () => {
    silhouette(navy,'M-8 -7 L5 -7 8 -3 14 0 21 1 24 5 23 8 -8 8 -10 5Z');
    shape(slate,'M-7 -6 L4 -6 6 1 19 2 20 5 -5 5Z');
    shape(oni ? gray : white,'M-5 -4 L2 -3 7 4 4 4Z M9 1 L14 2 11 5 7 5Z');
    line(gold,1.2,'M-8 6 L11 6 22 5');
    line(rim,1.05,'M-9 3 L-8 -4 M14 1 L20 2 22 4');
  });

  part('coat', () => {
    silhouette(base,'M-19 -5 L8 -2 17 42 13 61 -6 57 -13 68 -14 59 -27 71 -22 60 -34 64 -33 57 -50 62 Q-27 39 -19 -5Z');
    shape(shade,'M-9 0 L6 18 2 44 -11 61 -6 42 -27 62 -22 53 -44 58 -24 38Z');
    shape(light,'M-15 2 L-9 7 -22 40 -16 35 -40 55 -34 48 -46 58 -25 32Z M-12 31 L-1 14 -11 45 -22 56Z');
    shape(fold,'M-1 8 L9 23 14 53 2 44 -17 61 -4 40Z');
    line(edge,1.3,'M-20 1 Q-26 35 -46 58 M-33 59 L-31 63');
    line(oni ? red : gray,2,'M-36 49 L-23 51 M-21 50 L-3 54');
    line(white,1,'M-32 46 L-23 48 M-18 48 L-5 50');
  });

  part('tasset', () => {
    silhouette(base,'M-14 -5 L11 -4 19 46 12 50 10 46 8 55 6 50 -5 54 -11 60 -10 53 -19 58Z');
    shape(shade,'M-13 1 L-3 0 -7 33 -2 22 -6 46 -17 55Z M4 0 L11 4 17 46 9 44Z');
    shape(light,'M-9 0 L2 -2 -1 31 6 18 4 47 -8 51 -2 30 -9 36Z');
    shape(fold,'M-4 3 L-11 38 1 11 -7 46 -3 39 -5 53 -12 54Z M6 1 L10 8 12 33Z');
    line(oni ? gray : rim,1.3,'M-16 46 L-11 41 M-3 50 L6 45 M9 42 L16 40');
    line(edge,1.1,'M-14 3 L-18 50 M12 9 L17 39');
  });

  part('sash', () => {
    silhouette(oni ? ash : red,'M-6 -4 L3 -3 6 9 2 17 10 40 4 47 5 41 2 44 -1 26 -6 15Z');
    shape(oni ? white : silk,'M-3 -1 L2 -1 -2 14 8 39 5 38 -4 13Z');
    line(oni ? gray : '#651838',1.25,'M4 5 L-2 17 5 33');
    silhouette(oni ? red : white,'M-5 -3 L3 1 -11 29 -15 27 -17 32 -17 22 -11 6Z');
    shape(oni ? silk : ash,'M-14 19 L-6 2 -1 2 -12 26Z');
    if (oni) for(let i=0;i<6;i++) line(slate,1.1,`M${-1+i} ${19+i*3.5} l4 -2`);
  });

  part('scarf', () => {
    silhouette(ink,'M2 -11 L-24 -18 -21 -13 -50 -17 -41 -10 -73 -12 -68 -8 -95 -4 -80 -2 -117 13 -98 8 -109 18 -89 13 -92 17 -63 15 -75 23 -40 13 -54 27 -17 11 -28 30 3 12Z');
    shape(slate,'M-1 -8 Q-17 -18 -47 -4 T-83 2 Q-73 16 -41 2 T-5 -3Z M-82 5 L-111 11 -96 6Z M-6 1 L-47 20 -31 9 -67 18Z');
    line(rim,0.9,'M-5 -10 Q-22 -18 -42 -6 T-84 0 M-93 3 L-110 8');
    line(gray,1,'M-78 7 Q-70 11 -57 9 M-42 6 Q-21 -4 -14 -3 M-52 21 L-32 10');
    line(ink,1.6,'M-20 1 Q-74 36 -82 27 M-60 13 L-112 22');
  });

  part('ribbon', () => {
    shape(gray,'M1 0 Q-38 10 -53 3 T-95 11 Q-80 5 -72 10 L-77 14 Q-69 11 -52 16 T-17 10 L-24 14 0 7Z',ink,1.5);
    shape(white,'M2 -1 Q-34 7 -55 0 T-94 8 Q-78 0 -58 8 T0 5Z');
    line(ash,1.4,'M-5 1 Q-29 9 -54 1 T-86 4 M-68 9 L-52 15');
  });

  part('tail', () => {
    shape(ash,'M2 -4 Q-19 -9 -43 -3 T-84 -1 L-103 -4 Q-82 8 -55 5 T1 1Z',ink,1.4);
    shape(white,'M2 -3 Q-19 -8 -43 -2 T-92 -1 Q-69 7 -44 1 T1 -1Z');
  });

  part('sword', () => {
    silhouette(navy,'M-18 -3 L20 -3 20 3 -18 3Z');
    for(let i=-14;i<16;i+=5) shape(oni ? silk : ash,`M${i} 0 l2 -2.6 2 2.6 -2 2.6Z`);
    if (oni) {
      silhouette(slate,'M18 -3 Q76 0 114 -11 L109 -2 Q91 12 20 6Z');
      shape(ash,'M21 0 Q79 3 112 -9 L106 -2 Q87 10 21 5Z');
      shape(shadow,'M38 0 L68 1 54 3Z M77 -2 L91 -5 83 0Z');
      line(white,2.1,'M22 5 Q93 10 109 -5');
      line(red,1.9,'M22 -2 Q80 1 98 -7');
    } else {
      silhouette(slate,'M19 -3 Q76 -2 112 -9 Q108 -3 99 -2 Q60 4 19 3Z');
      shape(ash,'M19 -1 Q76 0 111 -8 Q108 -3 99 -2 Q60 4 19 3Z');
      line(white,1.7,'M21 2 Q72 3 102 -4 L110 -7');
    }
    line(gold,3.8,'M-16 -3 L-16 3 M22 -3 L22 3');
    silhouette(gold,'M15 -8 L18 -10 20 -5 20 7 17 10 15 7Z');
    line(accent,1.2,'M17 -8 L17 6 M23 -3 L23 1');
  });

  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${320*scale}" height="${280*scale}" viewBox="0 0 320 280" stroke-linejoin="round" stroke-linecap="round">${svg}</svg>`);
}

async function bake(name) {
  const img = sharp(paint(name === 'oni'));
  const { data, info } = await img.clone().ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const opaque = (x,y) => data[(x+y*info.width)*4+3] !== 0;
  // Any stray pixels at an edge can leak into a neighbouring sprite when scaled.
  for (const [id, [x, y, w, h]] of Object.entries(parts)) {
    const left=x*scale, top=y*scale, right=(x+w)*scale-1, bottom=(y+h)*scale-1;
    for (let u=left;u<=right;u++) {
      if (opaque(u,top) || opaque(u,bottom)) throw Error(`${name}/${id}: vertical overflow at ${u}`);
    }
    for (let v=top;v<=bottom;v++) {
      if (opaque(left,v) || opaque(right,v)) throw Error(`${name}/${id}: horizontal overflow at ${v}`);
    }
  }
  const file=fileURLToPath(new URL(`../client/assets/${name}/fighter.webp`, import.meta.url));
  await img.webp({ lossless:true, effort:5 }).toFile(file);
}

Promise.all(['ronin','oni'].map(bake)).catch(error => {
  console.error(error);
  process.exitCode = 1;
});
