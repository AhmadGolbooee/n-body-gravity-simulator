import test from 'node:test';
import assert from 'node:assert/strict';
import { Body } from '../src/body.js';
import { accelerations, potentialEnergy } from '../src/forces.js';

test('two bodies attract along the line connecting them', () => {
  const a = new Body({ name: 'a', mass: 1, position: { x: 0, y: 0 } });
  const b = new Body({ name: 'b', mass: 1, position: { x: 2, y: 0 } });
  const acc = accelerations([a, b], { G: 1 });
  assert.ok(acc[0].x > 0);
  assert.ok(acc[1].x < 0);
  assert.equal(acc[0].y, 0);
  assert.equal(acc[1].y, 0);
});

test("forces are equal and opposite (Newton's third law)", () => {
  const a = new Body({ name: 'a', mass: 3, position: { x: 0, y: 0 } });
  const b = new Body({ name: 'b', mass: 5, position: { x: 4, y: 3 } });
  const acc = accelerations([a, b], { G: 1 });
  assert.ok(Math.abs(3 * acc[0].x + 5 * acc[1].x) < 1e-12);
  assert.ok(Math.abs(3 * acc[0].y + 5 * acc[1].y) < 1e-12);
});

test('acceleration magnitude follows the inverse-square law', () => {
  const mk = (r) => accelerations([
    new Body({ name: 'a', mass: 1, position: { x: 0, y: 0 } }),
    new Body({ name: 'b', mass: 1, position: { x: r, y: 0 } }),
  ], { G: 1 })[1];
  const a1 = Math.abs(mk(1).x);
  const a2 = Math.abs(mk(2).x);
  const a4 = Math.abs(mk(4).x);
  assert.ok(Math.abs(a1 / a2 - 4) < 1e-9);
  assert.ok(Math.abs(a1 / a4 - 16) < 1e-9);
});

test('softening caps the force for very close encounters', () => {
  const a = Math.abs(accelerations([
    new Body({ name: 'a', mass: 1, position: { x: 0, y: 0 } }),
    new Body({ name: 'b', mass: 1, position: { x: 1e-6, y: 0 } }),
  ], { G: 1, softening: 0.5 })[1].x);
  assert.ok(Number.isFinite(a) && a < 10);
});

test('potential energy is negative and follows -G m m / r', () => {
  const a = new Body({ name: 'a', mass: 2, position: { x: 0, y: 0 } });
  const b = new Body({ name: 'b', mass: 3, position: { x: 5, y: 0 } });
  const u = potentialEnergy([a, b], { G: 1 });
  assert.ok(Math.abs(u - (-2 * 3 / 5)) < 1e-12);
});
