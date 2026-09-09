/**
 * Gravitational force / acceleration field.
 *
 * Newton's law of gravitation with an optional *Plummer softening* length
 * epsilon. Softening caps the force as two bodies approach r -> 0, which keeps
 * close encounters from exploding the timestep (standard in direct N-body codes).
 */

export const G = 6.674e-11;

/**
 * Acceleration on every body from every other body.
 * @returns {{x:number,y:number}[]} acceleration per body, parallel to `bodies`
 */
export function accelerations(bodies, opts = {}) {
  const g = opts.G ?? 1.0;
  const eps = opts.softening ?? 0;
  const eps2 = eps * eps;
  const acc = bodies.map(() => ({ x: 0, y: 0 }));

  for (let i = 0; i < bodies.length; i++) {
    for (let j = i + 1; j < bodies.length; j++) {
      const bi = bodies[i];
      const bj = bodies[j];
      const dx = bj.position.x - bi.position.x;
      const dy = bj.position.y - bi.position.y;
      const r2 = dx * dx + dy * dy + eps2;
      if (r2 === 0) continue;

      const invR3 = 1 / (r2 * Math.sqrt(r2));
      const s = g * invR3;
      // Equal-and-opposite: reuse the separation vector for both bodies.
      acc[i].x += s * bj.mass * dx;
      acc[i].y += s * bj.mass * dy;
      acc[j].x -= s * bi.mass * dx;
      acc[j].y -= s * bi.mass * dy;
    }
  }
  return acc;
}

/** Potential energy U = -G * sum_{i<j} m_i m_j / r_ij (with softening). */
export function potentialEnergy(bodies, opts = {}) {
  const g = opts.G ?? 1.0;
  const eps = opts.softening ?? 0;
  const eps2 = eps * eps;
  let u = 0;
  for (let i = 0; i < bodies.length; i++) {
    for (let j = i + 1; j < bodies.length; j++) {
      const dx = bodies[j].position.x - bodies[i].position.x;
      const dy = bodies[j].position.y - bodies[i].position.y;
      const r = Math.sqrt(dx * dx + dy * dy + eps2);
      if (r === 0) continue;
      u -= (g * bodies[i].mass * bodies[j].mass) / r;
    }
  }
  return u;
}
