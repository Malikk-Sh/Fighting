import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  IMPACT_MS, createState, startAttack, poseAt, bladePath, impactPoint, contact, takeHit,
} from '../client/js/rig.mjs';

for (const oni of [false, true]) {
  const name = oni ? 'Oni' : 'Ronin';
  test(name + ' paints a continuous trail that terminates at the moving tip', () => {
    const s = createState();
    startAttack(s, 0);
    for (let ms=146; ms<=380; ms+=2) {
      if (ms === IMPACT_MS) contact(s, ms, false);
      const {pose,attack} = poseAt(s, ms, oni);
      const path = bladePath(attack, oni);
      const last = path.at(-1);
      const rad = pose[7] * Math.PI / 180;
      const [u,v] = oni ? [114,-11] : [112,-9];
      assert.ok(Math.abs(last.x - (pose[5]+u*Math.cos(rad)-v*Math.sin(rad))) < 1e-6);
      assert.ok(Math.abs(last.y - (pose[6]+u*Math.sin(rad)+v*Math.cos(rad))) < 1e-6);
      assert.equal(path[0].t, 0);
      assert.equal(last.t, 1);
      for (let i=1; i<path.length; i++) {
        const a = path[i-1], b = path[i];
        assert.ok(b.t >= a.t && b.t <= 1);
        assert.ok(Math.hypot(b.x-a.x,b.y-a.y) < 20);
      }
    }
    assert.deepEqual(bladePath(420,oni), []);
  });

  test(name + ' anchors sparks to the blade at short and long range', () => {
    for (const distance of [112,134,154,175]) {
      const [x,y] = impactPoint(distance/1.045, oni);
      assert.ok(Math.abs(x*1.045-(distance-12)) < 2);
      assert.ok(y > -132 && y < -105);
    }
    assert.deepEqual(impactPoint(205,oni),impactPoint(300,oni));
  });

  test(name + ' stops painting when the opposing strike interrupts the swing', () => {
    const s = createState();
    startAttack(s, 0);
    assert.ok(bladePath(poseAt(s, 189, oni).attack, oni).length);
    takeHit(s, 189, false, oni);
    assert.deepEqual(bladePath(poseAt(s, 190, oni).attack, oni), []);
  });
}
