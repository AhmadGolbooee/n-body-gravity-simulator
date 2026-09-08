import { vec } from './vec2.js';

/**
 * A point mass in the simulation.
 *
 * `mass` is used as a divisor when computing the centre of mass, so it must be
 * strictly positive. Rendering metadata (radius, color) is ignored by the
 * physics but travels with the body for convenience.
 */
export class Body {
  constructor({ name = '', mass, position, velocity = vec(), radius = 0.04, color = '#dbe4ea' }) {
    if (!(typeof mass === 'number' && Number.isFinite(mass) && mass > 0)) {
      throw new RangeError(`Body mass must be a finite number > 0, received: ${mass}`);
    }
    if (!position || typeof position.x !== 'number' || typeof position.y !== 'number') {
      throw new TypeError('Body position must be a vector { x, y }');
    }
    this.name = name;
    this.mass = mass;
    this.position = { x: position.x, y: position.y };
    this.velocity = { x: velocity.x, y: velocity.y };
    this.radius = radius;
    this.color = color;
  }

  clone() {
    return new Body({
      name: this.name,
      mass: this.mass,
      position: { ...this.position },
      velocity: { ...this.velocity },
      radius: this.radius,
      color: this.color,
    });
  }

  toJSON() {
    return {
      name: this.name,
      mass: this.mass,
      position: { ...this.position },
      velocity: { ...this.velocity },
      radius: this.radius,
      color: this.color,
    };
  }

  static fromJSON(data) {
    return new Body(data);
  }
}
