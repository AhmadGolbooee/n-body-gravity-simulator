// Headless demo: integrate each scenario and print an energy-conservation table.
// Run with:  npm run demo
import { getScenario } from '../src/scenarios.js';
import { Simulation } from '../src/simulation.js';

const scenarios = ['circularOrbit', 'figureEight', 'innerSolarSystem'];
const integrators = ['euler', 'velocityVerlet', 'rk4'];
const W = 22;

console.log('N-body gravity simulator — energy drift after 4000 steps (dt = 0.001)\n');
console.log('scenario'.padEnd(20) + integrators.map((i) => i.padStart(W)).join(''));
console.log('-'.repeat(20 + integrators.length * W));

for (const name of scenarios) {
  let row = name.padEnd(20);
  for (const integrator of integrators) {
    const sim = new Simulation(getScenario(name), { dt: 0.001, integrator, record: false });
    sim.run(4000);
    row += `|dE/E0|=${sim.energyDrift().toExponential(2)}`.padStart(W);
  }
  console.log(row);
}
console.log('\nLower is better. Euler drifts visibly; the symplectic Velocity Verlet');
console.log('holds energy over long runs; RK4 is the most accurate per step.');
