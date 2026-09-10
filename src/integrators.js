import { add } from './vec2.js';
import { System } from './system.js';

/**
 * Numerical integrators for the N-body system.
 *
 *  - `euler`: first-order, cheap and obviously wrong; kept as a baseline the
 *    energy test uses to demonstrate drift.
 *  - `velocityVerlet`: second-order symplectic; conserves energy over long
 *    runs and is the default.
 *  - `rk4`: fourth-order Runge-Kutta; very accurate per step but not
 *    symplectic, so it slowly drifts in energy on very long integrations.
 *
 * Each integrator mutates `system.bodies` in place and advances `system.time`.
 */

function writeState(system, positions, velocities) {
  system.bodies.forEach((b, i) => {
    b.position = { ...positions[i] };
    b.velocity = { ...velocities[i] };
  });
}

export function euler(system, dt) {
  const acc = system.accelerations();
  const positions = [];
  const velocities = [];
  system.bodies.forEach((b, i) => {
    positions.push(add(b.position, { x: b.velocity.x * dt, y: b.velocity.y * dt }));
    velocities.push(add(b.velocity, { x: acc[i].x * dt, y: acc[i].y * dt }));
  });
  writeState(system, positions, velocities);
  system.time += dt;
}

export function velocityVerlet(system, dt) {
  const a0 = system.accelerations();
  const positions = [];
  const velocitiesHalf = [];
  system.bodies.forEach((b, i) => {
    positions.push({
      x: b.position.x + b.velocity.x * dt + 0.5 * a0[i].x * dt * dt,
      y: b.position.y + b.velocity.y * dt + 0.5 * a0[i].y * dt * dt,
    });
    velocitiesHalf.push({
      x: b.velocity.x + 0.5 * a0[i].x * dt,
      y: b.velocity.y + 0.5 * a0[i].y * dt,
    });
  });

  // Stage the half-step positions, recompute forces there, finish the velocity.
  writeState(system, positions, velocitiesHalf);
  const a1 = system.accelerations();
  const velocities = [];
  system.bodies.forEach((b, i) => {
    velocities.push({
      x: velocitiesHalf[i].x + 0.5 * a1[i].x * dt,
      y: velocitiesHalf[i].y + 0.5 * a1[i].y * dt,
    });
  });
  writeState(system, positions, velocities);
  system.time += dt;
}

export function rk4(system, dt) {
  const n = system.bodies.length;
  const pos0 = system.bodies.map((b) => ({ ...b.position }));
  const vel0 = system.bodies.map((b) => ({ ...b.velocity }));

  const deriv = (pos, vel) => {
    const tmp = new System(
      system.bodies.map((b, i) => ({
        name: b.name, mass: b.mass, position: pos[i], velocity: vel[i],
        radius: b.radius, color: b.color,
      })),
      { ...system.opts },
    );
    return { dpos: vel.map((v) => ({ ...v })), dvel: tmp.accelerations() };
  };

  const k1 = deriv(pos0, vel0);
  const k2 = deriv(
    pos0.map((p, i) => add(p, { x: (k1.dpos[i].x * dt) / 2, y: (k1.dpos[i].y * dt) / 2 })),
    vel0.map((v, i) => add(v, { x: (k1.dvel[i].x * dt) / 2, y: (k1.dvel[i].y * dt) / 2 })),
  );
  const k3 = deriv(
    pos0.map((p, i) => add(p, { x: (k2.dpos[i].x * dt) / 2, y: (k2.dpos[i].y * dt) / 2 })),
    vel0.map((v, i) => add(v, { x: (k2.dvel[i].x * dt) / 2, y: (k2.dvel[i].y * dt) / 2 })),
  );
  const k4 = deriv(
    pos0.map((p, i) => add(p, { x: k3.dpos[i].x * dt, y: k3.dpos[i].y * dt })),
    vel0.map((v, i) => add(v, { x: k3.dvel[i].x * dt, y: k3.dvel[i].y * dt })),
  );

  const positions = [];
  const velocities = [];
  for (let i = 0; i < n; i++) {
    positions.push({
      x: pos0[i].x + (dt / 6) * (k1.dpos[i].x + 2 * k2.dpos[i].x + 2 * k3.dpos[i].x + k4.dpos[i].x),
      y: pos0[i].y + (dt / 6) * (k1.dpos[i].y + 2 * k2.dpos[i].y + 2 * k3.dpos[i].y + k4.dpos[i].y),
    });
    velocities.push({
      x: vel0[i].x + (dt / 6) * (k1.dvel[i].x + 2 * k2.dvel[i].x + 2 * k3.dvel[i].x + k4.dvel[i].x),
      y: vel0[i].y + (dt / 6) * (k1.dvel[i].y + 2 * k2.dvel[i].y + 2 * k3.dvel[i].y + k4.dvel[i].y),
    });
  }
  writeState(system, positions, velocities);
  system.time += dt;
}

export const INTEGRATORS = { euler, velocityVerlet, rk4 };

export function getIntegrator(name) {
  const fn = INTEGRATORS[name];
  if (!fn) throw new Error(`Unknown integrator "${name}". Options: ${Object.keys(INTEGRATORS).join(', ')}`);
  return fn;
}
