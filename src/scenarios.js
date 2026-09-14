import { Body } from './body.js';
import { System } from './system.js';

/**
 * Ready-made configurations. Units are scaled so G = 1 and lengths are order
 * unity, keeping the numbers well-conditioned for a teaching simulation.
 */

export function circularOrbit() {
  // Light planet on a circular orbit around a heavy star.
  // Circular speed v = sqrt(G*M / r) with G = M = 1, r = 1  ->  v = 1.
  const star = new Body({ name: 'Star', mass: 1.0, position: { x: 0, y: 0 }, velocity: { x: 0, y: 0 }, radius: 0.07, color: '#f2b544' });
  const planet = new Body({ name: 'Planet', mass: 1e-3, position: { x: 1, y: 0 }, velocity: { x: 0, y: 1 }, radius: 0.035, color: '#5bc0eb' });
  return new System([star, planet], { G: 1, softening: 0 });
}

export function figureEight() {
  // Chenciner-Montgomery figure-eight choreography: three equal masses tracing
  // the same curve. Canonical initial conditions (G = m = 1); motion is periodic.
  const m = 1.0;
  const p = 0.347111;
  const q = 0.532728;
  const bodies = [
    new Body({ name: 'A', mass: m, position: { x: -1, y: 0 }, velocity: { x: p, y: q }, radius: 0.045, color: '#5bc0eb' }),
    new Body({ name: 'B', mass: m, position: { x: 1, y: 0 }, velocity: { x: p, y: q }, radius: 0.045, color: '#f2b544' }),
    new Body({ name: 'C', mass: m, position: { x: 0, y: 0 }, velocity: { x: -2 * p, y: -2 * q }, radius: 0.045, color: '#e0567a' }),
  ];
  return new System(bodies, { G: 1, softening: 0 });
}

export function innerSolarSystem() {
  // Rough scaled analogue of the inner solar system (G = 1, star mass = 1).
  const star = new Body({ name: 'Sun', mass: 1.0, position: { x: 0, y: 0 }, velocity: { x: 0, y: 0 }, radius: 0.08, color: '#f2b544' });
  const mk = (name, r, color, mass = 3e-6) =>
    new Body({ name, mass, position: { x: r, y: 0 }, velocity: { x: 0, y: Math.sqrt(1 / r) }, radius: 0.03, color });
  return new System([
    star,
    mk('Mercury', 0.39, '#b8b8b8'),
    mk('Venus', 0.72, '#e8c07a'),
    mk('Earth', 1.0, '#5bc0eb'),
    mk('Mars', 1.52, '#e0565b'),
    mk('Jupiter', 3.0, '#d9a066', 1e-3),
  ], { G: 1, softening: 0 });
}

export const SCENARIOS = { circularOrbit, figureEight, innerSolarSystem };

export function getScenario(name) {
  const factory = SCENARIOS[name];
  if (!factory) throw new Error(`Unknown scenario "${name}". Options: ${Object.keys(SCENARIOS).join(', ')}`);
  return factory();
}
