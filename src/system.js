import { Body } from './body.js';
import { accelerations, potentialEnergy, G } from './forces.js';

/**
 * An N-body system: a set of {@link Body} instances plus the physical options
 * (gravitational constant, softening) shared across a simulation run.
 */
export class System {
  constructor(bodies = [], opts = {}) {
    this.bodies = bodies.map((b) => (b instanceof Body ? b : Body.fromJSON(b)));
    this.opts = { G: opts.G ?? 1.0, softening: opts.softening ?? 0 };
    this.time = 0;
  }

  add(body) {
    this.bodies.push(body instanceof Body ? body : Body.fromJSON(body));
    return this;
  }

  get size() {
    return this.bodies.length;
  }

  /** Total kinetic energy K = sum 1/2 m v^2. */
  kineticEnergy() {
    return this.bodies.reduce((k, b) => k + 0.5 * b.mass * (b.velocity.x ** 2 + b.velocity.y ** 2), 0);
  }

  /** Total potential energy U (negative for bound systems). */
  potentialEnergy() {
    return potentialEnergy(this.bodies, this.opts);
  }

  /** Total mechanical energy E = K + U — the conserved quantity we test. */
  totalEnergy() {
    return this.kineticEnergy() + this.potentialEnergy();
  }

  /** Current accelerations, recomputed from positions. */
  accelerations() {
    return accelerations(this.bodies, this.opts);
  }

  /** Total momentum — should stay ~zero for an isolated system. */
  momentum() {
    return this.bodies.reduce(
      (p, b) => ({ x: p.x + b.mass * b.velocity.x, y: p.y + b.mass * b.velocity.y }),
      { x: 0, y: 0 },
    );
  }

  clone() {
    return new System(this.bodies.map((b) => b.clone()), { ...this.opts });
  }

  /** Serializable snapshot used by the rendering layer and tests. */
  snapshot() {
    return {
      time: this.time,
      G: this.opts.G,
      softening: this.opts.softening,
      bodies: this.bodies.map((b) => b.toJSON()),
    };
  }

  static fromJSON(data) {
    const sys = new System(data.bodies, { G: data.G, softening: data.softening });
    sys.time = data.time ?? 0;
    return sys;
  }
}

export { G };
