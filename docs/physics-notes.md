# Physics & numerical notes

## Equations of motion

For bodies with masses m_i at positions r_i, the gravitational acceleration on
body *i* is the sum of pairwise contributions:

    a_i = G Σ_{j≠i} m_j (r_j − r_i) / (|r_j − r_i|² + ε²)^{3/2}

The ε term is *Plummer softening*: it replaces the true singular 1/r² with a
smooth approximation that stays finite at r = 0, which prevents a near-collision
from forcing an arbitrarily small timestep. Set ε = 0 for the exact law.

Implementation detail: the pairwise loop is symmetric, so `forces.js` computes
each pair once and applies equal-and-opposite updates to both bodies
(Newton's third law), which also guarantees exact momentum conservation up to
floating-point rounding.

## Why energy is the diagnostic

An isolated system has no external work done on it, so total mechanical energy
is a constant of the motion. Any change in E during a simulation is therefore
pure numerical error. We report the *relative* drift |E(t) − E(0)| / |E(0)|,
which is scale-free and comparable across scenarios.

## Integrator choice

- **Euler** is first-order and not symplectic: energy drifts monotonically,
  making orbits spiral. Included as a deliberate baseline.
- **Velocity Verlet** is second-order and symplectic. It does not conserve energy
  *exactly*, but the error oscillates within a bounded envelope instead of
  growing — the property that matters for long integrations.
- **RK4** is fourth-order and extremely accurate per step, but not symplectic,
  so on very long runs its energy slowly drifts. Best when accuracy per step
  dominates and runs are short.

## The figure-eight choreography

The three-body figure-eight (Chenciner & Montgomery, 2000) has all three equal
masses following a single figure-eight curve, returning to the start after one
period T ≈ 6.3259 (for G = m = 1). It is a stringent test: since the motion is
periodic and repeats, a good integrator brings every body back to its initial
position after one period. The test asserts a return within 0.05 units.
