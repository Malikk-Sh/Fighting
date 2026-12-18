import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  IMPACT_MS, FALL_MS, parts, scale, createState, startAttack, contactTime, contact, takeHit,
  advance, footAt, poseAt,
} from '../client/js/rig.mjs';

function tip(pose, oni) {
  const [, , , , , x, y, angle] = pose;
  const a = angle * Math.PI / 180;
  const [dx, dy] = oni ? [114, -11] : [112, -9];
  return [x + dx*Math.cos(a) - dy*Math.sin(a), y + dx*Math.sin(a) + dy*Math.cos(a)];
}

test('Both lossless WebP atlases fit the same disjoint, pivoted rectangles', () => {
  for (const name of ['ronin', 'oni']) {
    const file = new URL(`../client/assets/${name}/fighter.webp`, import.meta.url);
    const data = readFileSync(file);
    assert.equal(data.toString('ascii', 8, 16), 'WEBPVP8L');
    const size = data.readUInt32LE(21);
    const width = (size & 16383) + 1;
    const height = ((size >>> 14) & 16383) + 1;
    for (const [id, [x, y, w, h, px, py]] of Object.entries(parts)) {
      assert.ok(px>=0 && px<w && py>=0 && py<h, id);
      assert.ok(x>=0 && y>=0 && (x+w)*scale<=width && (y+h)*scale<=height, id);
      for (const [other, [u, v, ow, oh]] of Object.entries(parts)) {
        if (id !== other) assert.ok(x+w<=u || u+ow<=x || y+h<=v || v+oh<=y, id+' / '+other);
      }
    }
  }
});

test('Planted feet stay still in world space, including reverse and mirrored motion', () => {
  for (const facing of [-1, 1]) for (const front of [true, false]) {
    const state = createState();
    state.stride = front ? 0.25 : 0.75;
    state.walk = 1;
    let x = 0;
    const foot = () => footAt(state.stride, state.walk, front, 0);
    const [start, ground] = foot();
    for (const dx of [6, 6, 6, -6, -6, -6]) {
      advance(state, dx, 1/50, facing, true, 250);
      x += dx;
      assert.ok(Math.abs(x + facing*(foot()[0]-start)) < 1e-8);
      assert.equal(foot()[1], ground);
    }
    const phase = state.stride;
    advance(state, 23, 1/60, facing, false, 150);
    assert.equal(state.stride, phase);
    for (let i=0; i<30; i++) advance(state, 0, 1/60, facing, true, 112);
    assert.ok(state.walk < 0.001);
  }
});

test('Gait phase and stride length are independent of frame rate', () => {
  const results = [30, 60, 120].map(fps => {
    const s = createState();
    for (let i=0; i<fps; i++) advance(s, 300/fps, 1/fps, 1, true, 200);
    return footAt(s.stride, s.walk, true, 0);
  });
  for (const foot of results) assert.ok(Math.hypot(foot[0]-results[0][0],foot[1]-results[0][1]) < 1e-8);
});

test('An early response preserves the swing with a bounded delay, a late one plays immediately', () => {
  const state = createState();
  startAttack(state, 0);
  assert.equal(contactTime(state, 205), IMPACT_MS);
  assert.equal(contactTime(state, 380), 380);
  assert.equal(contactTime(state, 30), 94);
});

test('Close guard keeps the katana clear of the mask at minimum distance', () => {
  const s = createState();
  for (let i=0; i<30; i++) advance(s, 0, 1/60, 1, true, 112);
  for (let t=0; t<1800; t+=8) assert.ok(tip(poseAt(s,t,false).pose,false)[0] < 72);
});

for (const oni of [false, true]) {
  const name = oni ? 'Oni' : 'Ronin';
  test(name+' reaches the opponent at contact, pauses for a late reply, then recovers', () => {
    const state = createState();
    startAttack(state, 0);
    assert.equal(IMPACT_MS, 260);
    const [x,y] = tip(poseAt(state, IMPACT_MS, oni).pose, oni);
    assert.ok(x >= 170 && y >= -133 && y <= -105);
    assert.deepEqual(poseAt(state, 315, oni).pose, poseAt(state, IMPACT_MS, oni).pose);
    contact(state, 315, false);
    for (let t=0; t<780; t+=2) {
      const pose = poseAt(state, t+55, oni).pose;
      assert.ok(pose.every(Number.isFinite));
      assert.ok(tip(pose,oni)[1] <= 0);
    }
    assert.deepEqual(poseAt(state, 780, oni).pose, poseAt(createState(), 780, oni).pose);
  });

  test(name+' can be interrupted mid-swing without a jump to idle', () => {
    const s = createState();
    startAttack(s, 0);
    const before = poseAt(s, 175, oni).pose;
    takeHit(s, 175, false, oni);
    const after = poseAt(s, 175, oni).pose;
    assert.deepEqual(after, before);
    assert.equal(s.pending, false);
    assert.deepEqual(poseAt(s, 795, oni).pose, poseAt(createState(), 795, oni).pose);
  });

  test(name+' finishes the winning cut before celebrating and stays down after a KO', () => {
    const winner = createState();
    const loser = createState();
    startAttack(winner, 0);
    contact(winner, IMPACT_MS, true);
    takeHit(loser, IMPACT_MS, true, oni);
    assert.ok(tip(poseAt(winner, IMPACT_MS+10, oni).pose, oni)[0] >= 170);
    assert.ok(poseAt(winner, 1580, oni).pose[6] < -135);
    const down = poseAt(loser, IMPACT_MS+FALL_MS, oni);
    assert.equal(down.fallen, 1);
    assert.deepEqual(down.pose, poseAt(loser, 8000, oni).pose);
    for (let t=0; t<=FALL_MS; t+=2) {
      const pose = poseAt(loser, IMPACT_MS+t, oni).pose;
      assert.ok(pose.every(Number.isFinite));
      assert.ok(tip(pose, oni)[1] <= 0);
    }
  });
}

test('Oni keeps the curved edge clear of the platform throughout a fall', () => {
  const state = createState();
  takeHit(state, 0, true, true);
  for (let t=0; t<=FALL_MS; t+=2) {
    const { pose } = poseAt(state, t, true);
    const angle = pose[7] * Math.PI / 180;
    // The broadest part of the blade reaches the floor before its tip.
    const bottom = pose[6] + 94*Math.sin(angle) - 32*Math.cos(angle);
    assert.ok(bottom <= 0, 'blade at ' + t + 'ms');
  }
});

test('Ronin smoothly raises his lowered guard while closing distance', () => {
  const state = createState();
  const far = poseAt(state, 0, false).pose;
  assert.ok(far[5] < 5 && far[7] > -22);
  let prev = tip(far, false);
  for (let i=1; i<=60; i++) {
    advance(state, 2, 1/120, 1, true, Math.max(112, 220-i*2));
    const point = tip(poseAt(state, i*1000/120, false).pose, false);
    assert.ok(Math.hypot(point[0]-prev[0],point[1]-prev[1]) < 8);
    prev = point;
  }
  assert.ok(prev[0] < 80);
});
