// Minimal immutable 2D vector helpers.
//
// Vectors are plain `{ x, y }` objects so system state serializes to JSON and
// integrator stages can snapshot it cheaply.

export const vec = (x = 0, y = 0) => ({ x, y });
export const add = (a, b) => ({ x: a.x + b.x, y: a.y + b.y });
export const sub = (a, b) => ({ x: a.x - b.x, y: a.y - b.y });
export const scale = (a, s) => ({ x: a.x * s, y: a.y * s });
export const dot = (a, b) => a.x * b.x + a.y * b.y;
export const lenSq = (a) => a.x * a.x + a.y * a.y;
export const len = (a) => Math.sqrt(lenSq(a));
export const clone = (a) => ({ x: a.x, y: a.y });
export const normalize = (a) => {
  const l = len(a);
  return l === 0 ? { x: 0, y: 0 } : { x: a.x / l, y: a.y / l };
};
