# N-Body Gravity Simulator

An interactive 2D gravitational N-body simulator written in plain JavaScript
(ES modules, zero runtime dependencies). It integrates Newtonian gravity with
three selectable numerical schemes and reports the conserved total energy so you
can *see* the difference between them.

The same `src/` modules power both the Node test suite and the browser renderer,
so what you watch on screen is exactly what the tests exercise.

![scenario](docs/screenshot.png)

## Why it exists

Most "gravity demo" projects pick one integrator and hide the numerical error.
This one is built the other way around: energy conservation is the headline, and
the integrators are compared directly. It is a small, honest numerical-physics
tool that doubles as a portfolio piece at the intersection of physics and
software.

## Features

- Three scenarios out of the box: a circular orbit, the Chenciner–Montgomery
  figure-eight three-body choreography, and a scaled inner-solar-system analogue.
- Three integrators: Euler (baseline), **Velocity Verlet** (symplectic, default),
  and **Runge–Kutta 4**.
- Live **energy-drift** readout and sparkline, so numerical error is visible.
- Plummer softening to keep close encounters stable.
- Headless CLI demo that prints an energy-conservation table.
- 15 unit tests (`node --test`) covering forces, integrators, and system state.

## Quick start

```bash
npm test          # run the unit test suite
npm run demo      # headless energy-conservation comparison
```

For the interactive view, serve the folder and open `web/index.html` (ES modules
require an HTTP origin, not `file://`):

```bash
npx serve .        # or: python3 -m http.server
# then open http://localhost:3000/web/
```

## Architecture

```
src/
  vec2.js          tiny immutable 2D vector helpers
  body.js          a point mass (validated, cloneable, serializable)
  forces.js        gravitational accelerations + potential energy (with softening)
  system.js        the N-body system: energies, momentum, snapshots
  integrators.js   euler / velocityVerlet / rk4
  simulation.js    driver: fixed timestep, energy log, snapshot history
  scenarios.js     circularOrbit / figureEight / innerSolarSystem
  index.js         public surface
web/               canvas renderer + controls (imports src/)
scripts/           headless demo
test/              node:test suites
```

## The physics

Newton's law of gravitation gives the force between bodies *i* and *j*:

  F_ij = G · m_i · m_j / r²  (directed along the separation vector)

We integrate the resulting second-order system with `a = F / m`. The quantity we
watch is the total mechanical energy:

  E = K + U = Σ ½ m v² − G Σ_{i<j} m_i m_j / r_ij

which an exact solution conserves. A numerical integrator that drifts in E is
losing (or gaining) energy to the scheme itself.

### Integrators compared

| Integrator      | Order | Symplectic | Typical \|dE/E₀\| after 4000 steps |
|-----------------|:-----:|:----------:|:-----------------------------------:|
| Euler           | 1     | no         | ~1e-3 … 1e-2 (drifts)               |
| Velocity Verlet | 2     | **yes**    | ~1e-7 … 1e-10 (bounded)             |
| Runge–Kutta 4   | 4     | no         | ~1e-14 (most accurate per step)     |

Velocity Verlet is the default because a *symplectic* integrator keeps energy
bounded over long integrations even though its per-step error is larger than
RK4's. RK4 wins on short, high-accuracy runs; Euler is included only to show
what a naive scheme does. Reproduce the numbers with `npm run demo`.

## License

MIT © Seyed Ahmad Golbooee
