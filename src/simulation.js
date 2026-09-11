import { getIntegrator } from './integrators.js';

/**
 * High-level driver that advances a {@link System} with a fixed timestep and
 * records a history of snapshots plus the energy budget over time.
 */
export class Simulation {
  constructor(system, { dt = 0.002, integrator = 'velocityVerlet', record = true } = {}) {
    if (!(dt > 0)) throw new RangeError(`dt must be > 0, received: ${dt}`);
    this.system = system;
    this.dt = dt;
    this.integratorName = integrator;
    this.integrator = getIntegrator(integrator);
    this.record = record;
    this.history = [];
    this.energyLog = [];
    this._initialEnergy = system.totalEnergy();
    this.recordFrame();
  }

  get initialEnergy() {
    return this._initialEnergy;
  }

  /** Relative energy drift |E(t) - E(0)| / |E(0)|. */
  energyDrift() {
    const e0 = this._initialEnergy;
    if (e0 === 0) return Math.abs(this.system.totalEnergy());
    return Math.abs(this.system.totalEnergy() - e0) / Math.abs(e0);
  }

  step() {
    this.integrator(this.system, this.dt);
    this.recordFrame();
    return this.system;
  }

  run(steps) {
    for (let i = 0; i < steps; i++) this.step();
    return this.system;
  }

  recordFrame() {
    const e = this.system.totalEnergy();
    this.energyLog.push({ t: this.system.time, energy: e, drift: this.energyDrift() });
    if (this.record) this.history.push(this.system.snapshot());
  }

  toJSON() {
    return {
      dt: this.dt,
      integrator: this.integratorName,
      initialEnergy: this._initialEnergy,
      frames: this.history,
      energy: this.energyLog,
    };
  }
}
