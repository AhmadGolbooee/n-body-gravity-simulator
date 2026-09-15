import test from 'node:test';
import assert from 'node:assert/strict';
import { Body } from '../src/body.js';
import { System } from '../src/system.js';
import { circularOrbit } from '../src/scenarios.js';

test('a Body rejects non-positive or non-finite mass', () => {
  assert.throws(() => new Body({ mass: 0, position: { x: 0, y: 0 } }), RangeError);
  assert.throws(() => new Body({ mass: -1, position: { x: 0, y: 0 } }), RangeError);
  assert.throws(() => new Body({ mass: Infinity, position: { x: 0, y: 0 } }), RangeError);
});

test('a Body rejects a malformed position', () => {
  assert.throws(() => new Body({ mass: 1, position: { x: 0 } }), TypeError);
});

test('kinetic energy matches 1/2 m v^2', () => {
  const sys = new System([new Body({ mass: 2, position: { x: 0, y: 0 }, velocity: { x: 3, y: 4 } })]);
  assert.equal(sys.kineticEnergy(), 0.5 * 2 * (9 + 16));
});

test('clone is a deep copy', () => {
  const sys = circularOrbit();
  const copy = sys.clone();
  copy.bodies[0].position.x = 999;
  assert.notEqual(sys.bodies[0].position.x, 999);
});

test('snapshot / fromJSON round-trips a system', () => {
  const sys = circularOrbit();
  const restored = System.fromJSON(sys.snapshot());
  assert.equal(restored.size, sys.size);
  assert.equal(restored.bodies[1].name, sys.bodies[1].name);
  assert.ok(Math.abs(restored.totalEnergy() - sys.totalEnergy()) < 1e-12);
});
