import test from 'node:test';
import assert from 'node:assert/strict';
import { Highlight } from '../client/js/highlight.mjs';
import { createState, startAttack, contact, takeHit, poseAt } from '../client/js/rig.mjs';

const actors = () => [0, 1].map(i => ({
  x: 410 + i * 145, facing: i ? -1 : 1, st: 'idle', motion: createState(),
}));

test('Only the rolling lead-in and fall are kept, regardless of duel length or frame rate', () => {
  const clip = new Highlight(), views = actors();
  for (let t = 0; t < 30000; t += 4) clip.record(t, views, []);
  assert.ok(clip.frames.length < 55);
  assert.equal(clip.ready, false);
  for (let t = 30000; t <= 40000; t += 4) {
    clip.record(t, views, t < 30500 ? [{ ko: true, age: (t-30000)/1000 }] : []);
  }
  assert.ok(clip.ready);
  assert.ok(clip.frames.length < 155);
  assert.equal(clip.impact.time, 30000);
  assert.ok(clip.duration > 1600 && clip.duration < 1700);
  assert.equal(clip.sample(-4).time, clip.frames[0].time);
  assert.equal(clip.sample(clip.duration + 1).time, clip.frames.at(-1).time);
});

for (const winner of [0, 1]) {
  test('Seeking across KO preserves the interrupted swing and sparks, winner ' + winner, () => {
    const clip = new Highlight(), views = actors();
    const a = views[winner].motion, b = views[1 - winner].motion;
    startAttack(a, 100);
    startAttack(b, 210);
    for (let t = 100; t < 340; t += 20) clip.record(t, views, []);
    clip.record(340, views, []);
    contact(a, 360, true);
    takeHit(b, 360, true, winner === 0);
    const spark = { ko: true, age: 0 };
    clip.record(360, views, [spark]);
    views[0].x += 10;
    spark.age = .02;
    clip.record(380, views, [spark]);
    for (let t = 400; t <= 1400; t += 20) clip.record(t, views, []);
    assert.ok(clip.ready);
    let sample = clip.sample(270);
    assert.equal(sample.fighters[0].x, 415);
    assert.equal(sample.impacts[0].age, .01);
    assert.equal(sample.fighters[1 - winner].motion.ko, true);
    sample = clip.sample(259);
    assert.deepEqual(sample.impacts, []);
    const before = sample.fighters[1 - winner].motion;
    assert.equal(before.ko, false);
    assert.equal(before.pending, true);
    assert.deepEqual(poseAt(before, 360, winner === 0).pose, b.interrupted);
    assert.equal(clip.sample(260).impacts[0].age, 0);
  });
}

test('Missing animations or a tab suspended before contact do not offer a partial replay', () => {
  const clip = new Highlight(), views = actors();
  clip.record(0, [{}, {}], []);
  assert.equal(clip.frames.length, 0);
  clip.record(20, views, []);
  clip.record(1700, views, [{ ko: true, age: 0 }]);
  clip.record(2800, views, []);
  assert.equal(clip.ready, false);
});
