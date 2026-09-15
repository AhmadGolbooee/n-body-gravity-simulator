import test from 'node:test';
import assert from 'node:assert/strict';
import { circularOrbit, figureEight } from '../src/scenarios.js';
import { getIntegrator, euler } from '../src/integrators.js';
import { Simulation } from '../src/simulation.js';

test('getIntegrator rejects unknown names with a helpful message', () => {
  assert.throws(() => getIntegrator('nope'), /Unknown integrator/);
});

test('velocity Verlet conserves energy far better than Euler', () => {
  const run = (integrator) => {
    const sim = new Simulation(circularOrbit(), { dt: 0.001, integrator, record: false });
    sim.run(5000);
    return sim.energyDrift();
  };
  const verlet = run('velocityVerlet');
  const backwardEuler = run('euler');
  assert.ok(verlet < 1e-2, `Verlet drift too large: ${verlet}`);
  assert.ok(verlet < backwardEuler, 'Verlet should beat Euler on energy drift');
});

test('RK4 conserves energy on a short integration', () => {
  const sim = new Simulation(circularOrbit(), { dt: 0.002, integrator: 'rk4', record: false });
  sim.run(1500);
  assert.ok(sim.energyDrift() < 1e-4, `RK4 drift too large: ${sim.energyDrift()}`);
});

test('the figure-eight choreography stays bounded and returns near its start', () => {
  const sys = figureEight();
  const start = sys.bodies.map((b) => ({ ...b.position }));
  const sim = new Simulation(sys, { dt: 0.0005, integrator: 'velocityVerlet', record: false });
  sim.run(Math.round(6.3259 / 0.0005)); // one period ~6.3259 time units
  sys.bodies.forEach((b, i) => {
    const d = Math.hypot(b.position.x - start[i].x, b.position.y - start[i].y);
    assert.ok(d < 0.05, `body ${b.name} drifted ${d.toFixed(3)} from its start`);
  });
});

test('euler advances the clock by dt', () => {
  const sys = circularOrbit();
  euler(sys, 0.01);
  assert.ok(Math.abs(sys.time - 0.01) < 1e-12);
});
