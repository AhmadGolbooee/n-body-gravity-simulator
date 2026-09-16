// Browser front-end. Imports the very same modules the Node test suite uses,
// so the physics shown here is the physics that is tested.
import { getScenario } from '../src/scenarios.js';
import { System } from '../src/system.js';
import { Simulation } from '../src/simulation.js';

const sky = document.getElementById('sky');
const ctx = sky.getContext('2d');
const spark = document.getElementById('spark');
const sctx = spark.getContext('2d');

const els = {
  scenario: document.getElementById('scenario'),
  integrator: document.getElementById('integrator'),
  dt: document.getElementById('dt'),
  dtVal: document.getElementById('dt-val'),
  speed: document.getElementById('speed'),
  speedVal: document.getElementById('speed-val'),
  play: document.getElementById('play'),
  reset: document.getElementById('reset'),
  time: document.getElementById('hud-time'),
  drift: document.getElementById('hud-drift'),
  energy: document.getElementById('hud-energy'),
};

const state = {
  sim: null,
  system: null,
  playing: true,
  dt: 0.001,
  speed: 1,
  trail: new Map(),
};

function build() {
  const system = getScenario(els.scenario.value);
  state.system = system;
  state.sim = new Simulation(system, { dt: state.dt, integrator: els.integrator.value, record: false });
  state.trail = new Map(system.bodies.map((b) => [b, []]));
  requestAnimationFrame(frame);
}

// ---- view transform -------------------------------------------------------
function viewBounds(system) {
  let maxR = 1;
  for (const b of system.bodies) {
    maxR = Math.max(maxR, Math.hypot(b.position.x, b.position.y));
  }
  const pad = 1.25;
  return maxR * pad;
}

function project(system, p) {
  const span = viewBounds(system);
  const cx = sky.width / 2;
  const cy = sky.height / 2;
  const scale = Math.min(sky.width, sky.height) / (2 * span);
  return { x: cx + p.x * scale, y: cy - p.y * scale };
}

// ---- rendering ------------------------------------------------------------
function drawStars() {
  ctx.clearRect(0, 0, sky.width, sky.height);
  for (let i = 0; i < 90; i++) {
    const x = (Math.sin(i * 12.9898) * 43758.5453) % sky.width;
    const y = (Math.cos(i * 78.233) * 12543.123) % sky.height;
    ctx.fillStyle = `rgba(200,220,240,${0.04 + (i % 5) * 0.02})`;
    ctx.fillRect(Math.abs(x), Math.abs(y), 1.6, 1.6);
  }
}

function draw() {
  drawStars();
  const sys = state.system;

  // trails
  for (const [body, pts] of state.trail) {
    if (pts.length < 2) continue;
    ctx.beginPath();
    pts.forEach((p, i) => {
      const q = project(sys, p);
      if (i === 0) ctx.moveTo(q.x, q.y);
      else ctx.lineTo(q.x, q.y);
    });
    ctx.strokeStyle = body.color + '55';
    ctx.lineWidth = 1.4;
    ctx.stroke();
  }

  // bodies
  for (const b of sys.bodies) {
    const q = project(sys, b.position);
    const r = Math.max(3, b.radius * 900 / viewBounds(sys));
    const glow = ctx.createRadialGradient(q.x, q.y, 0, q.x, q.y, r * 3.2);
    glow.addColorStop(0, b.color);
    glow.addColorStop(1, b.color + '00');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(q.x, q.y, r * 3.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = b.color;
    ctx.beginPath(); ctx.arc(q.x, q.y, r, 0, Math.PI * 2); ctx.fill();
  }
}

function drawSpark() {
  const log = state.sim.energyLog;
  sctx.clearRect(0, 0, spark.width, spark.height);
  const max = Math.max(...log.map((d) => d.drift), 1e-16);
  sctx.beginPath();
  log.forEach((d, i) => {
    const x = (i / Math.max(1, log.length - 1)) * spark.width;
    const y = spark.height - (d.drift / max) * (spark.height - 8) - 4;
    if (i === 0) sctx.moveTo(x, y); else sctx.lineTo(x, y);
  });
  sctx.strokeStyle = '#5bc0eb';
  sctx.lineWidth = 1.6;
  sctx.stroke();
  sctx.fillStyle = '#7b8ca0';
  sctx.font = '10px monospace';
  sctx.fillText(`max |dE/E| = ${max.toExponential(2)}`, 6, 12);
}

function updateHud() {
  els.time.textContent = state.sim.system.time.toFixed(2);
  els.drift.textContent = state.sim.energyDrift().toExponential(2);
  els.energy.textContent = state.sim.system.totalEnergy().toFixed(3);
}

function frame() {
  if (state.playing) {
    const steps = state.speed;
    for (let s = 0; s < steps; s++) state.sim.step();
    for (const [body, pts] of state.trail) {
      pts.push({ ...body.position });
      if (pts.length > 260) pts.shift();
    }
  }
  draw();
  drawSpark();
  updateHud();
  requestAnimationFrame(frame);
}

// ---- controls -------------------------------------------------------------
els.dt.addEventListener('input', () => {
  state.dt = Number(els.dt.value) / 10000;
  els.dtVal.textContent = state.dt.toFixed(4);
  build();
});
els.speed.addEventListener('input', () => {
  state.speed = Number(els.speed.value);
  els.speedVal.innerHTML = state.speed + '&times;';
});
els.scenario.addEventListener('change', build);
els.integrator.addEventListener('change', build);
els.play.addEventListener('click', () => {
  state.playing = !state.playing;
  els.play.textContent = state.playing ? 'Pause' : 'Play';
});
els.reset.addEventListener('click', build);

build();
