import * as THREE from "three";
import { DOTS } from "./site";


export type Scene = { dispose: () => void };

/** Half width and half depth of the land, and the size of a review square. */
const W = 10;
const D = 7;
const TILE = 1;
const FLOOD = 0.72;
/** Score gap between the two groups that gives a ranking accuracy (ROC-AUC) of 0.971. */
const GAP = 2.68;

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (v: number) => v * v * (3 - 2 * v);
const span = (v: number, a: number, b: number) => smooth(clamp((v - a) / (b - a)));

function random(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A river plain: a winding channel, a second branch and rolling ground. */
function height(x: number, z: number) {
  const main = Math.abs(z - (1.7 * Math.sin(x * 0.42) + 0.5 * Math.sin(x * 1.15 + 1)));
  const side = Math.abs(z - (-3.2 + 0.32 * x + 0.7 * Math.sin(x * 0.8)));
  const bank = Math.min(1 - Math.exp(-((main / 2.6) ** 2)), 1 - 0.75 * Math.exp(-((side / 1.1) ** 2)));
  const roll = 0.3 * Math.sin(x * 0.9 + z * 0.6) + 0.22 * Math.sin(x * 1.7 - z * 1.3 + 2) + 0.12 * Math.sin(x * 3.1 + z * 2.7);
  return bank * (1.25 + roll) - 0.1;
}

function geometry() {
  const rnd = random(11);
  const normal = () => Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(2 * Math.PI * rnd());
  const land = new Float32Array(DOTS * 3);
  const crowd = new Float32Array(DOTS * 3);
  const info = new Float32Array(DOTS * 3); // seed, leaver, lifted square
  const cols = Math.round(Math.sqrt((DOTS * W) / D));
  const rows = Math.ceil(DOTS / cols);
  const tiles = new Map<string, { edge: number; n: number }>();
  const key = (x: number, z: number) => `${Math.floor(x / TILE)},${Math.floor(z / TILE)}`;

  for (let i = 0; i < DOTS; i++) {
    const x = (((i % cols) + 0.5 + (rnd() - 0.5) * 0.7) / cols - 0.5) * 2 * W;
    const z = ((Math.floor(i / cols) + 0.5 + (rnd() - 0.5) * 0.7) / rows - 0.5) * 2 * D;
    const y = height(x, z);
    land.set([x, y, z], i * 3);
    const t = tiles.get(key(x, z)) ?? { edge: 0, n: 0 };
    t.edge += Math.exp(-(((y - FLOOD) / 0.14) ** 2));
    t.n++;
    tiles.set(key(x, z), t);

    // Customers: scores for each group, piled into a ridge along the risk axis.
    const leaver = rnd() < 0.3 ? 1 : 0;
    const score = normal() + leaver * GAP;
    const pile = Math.exp(-((score - leaver * GAP) ** 2) / 2) * (leaver ? 2.5 : 3.6);
    crowd.set([(score - GAP / 2) * 1.75, rnd() * pile, (leaver ? 0.9 : -0.9) + (rnd() - 0.5) * 1.1], i * 3);
    info.set([rnd(), leaver, 0], i * 3);
  }
  // In every part of the map, lift the square with the most shoreline, where a map is least sure.
  const best = new Map<string, [string, number]>();
  tiles.forEach((t, k) => {
    const [c, r] = k.split(",").map(Number);
    const part = `${Math.floor(c / 3)},${Math.floor(r / 3)}`;
    const edge = t.edge / t.n;
    if (t.n > 30 && edge > (best.get(part)?.[1] ?? 0.12)) best.set(part, [k, edge]);
  });
  const lifted = new Set([...best.values()].map(([k]) => k));
  for (let i = 0; i < DOTS; i++) if (lifted.has(key(land[i * 3], land[i * 3 + 2]))) info[i * 3 + 2] = 1;

  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(land, 3));
  g.setAttribute("crowd", new THREE.BufferAttribute(crowd, 3));
  g.setAttribute("info", new THREE.BufferAttribute(info, 3));
  return g;
}

const vertex = /* glsl */ `
  attribute vec3 crowd, info;
  uniform float time, sweep, level, lift, morph, fit, shift, size, push, aspect;
  uniform vec2 pointer;
  varying vec3 vColor;
  varying float vAlpha;
  const vec3 LICHEN = vec3(0.863, 0.902, 0.835);
  const vec3 FERN = vec3(0.561, 0.702, 0.624);
  const vec3 MOSS = vec3(0.17, 0.42, 0.35);
  const vec3 PETAL = vec3(0.965, 0.725, 0.659);

  void main() {
    vec3 land = position;
    float ground = land.y;
    float wet = smoothstep(0.03, -0.03, ground - level);
    float wave = 0.05 * sin(land.x * 1.6 + time * 1.3) + 0.04 * sin(land.z * 2.3 - time * 1.7 + land.x);
    land.y = mix(ground, level + wave, wet);
    float picked = info.z * lift;
    land.y += picked * (1.15 + 0.08 * sin(time * 1.4 + land.x * 2.0));

    // Radar: dots wake as the beam crosses them, then settle.
    float behind = sweep - land.x;
    float seen = smoothstep(-0.05, 0.25, behind);
    float beam = exp(-behind * behind * 9.0) + 0.55 * seen * exp(-max(behind, 0.0) * 0.8);
    land.y += beam * 0.16;

    vec3 soil = mix(MOSS, FERN, smoothstep(0.1, 1.5, ground));
    vec3 shore = mix(PETAL, LICHEN, exp(-abs(ground - level) * 16.0) * 0.8);
    vec3 a = mix(soil, shore, wet);
    a = mix(a, LICHEN, clamp(beam, 0.0, 1.0));
    a = mix(a, vec3(1.0), picked * 0.75);
    // Everything steps back while the chosen squares are up.
    a *= 1.0 - 0.45 * lift * (1.0 - info.z);

    // Each dot leaves at its own moment and swirls over to its place in the crowd.
    float t = smoothstep(0.0, 1.0, clamp(morph * 1.7 - info.x * 0.7, 0.0, 1.0));
    float arc = sin(t * 3.14159);
    vec3 there = crowd * vec3(fit, 0.92, 1.0);
    there.x += shift;
    there.y += 0.05 * sin(time * 1.2 + info.x * 40.0);
    vec3 p = mix(land, there, t);
    float turn = arc * (1.4 + info.x * 1.6);
    p.xz = mat2(cos(turn), -sin(turn), sin(turn), cos(turn)) * p.xz;
    p.y += arc * (1.2 + 2.6 * fract(info.x * 7.0));
    vec3 b = mix(FERN * 0.85, PETAL, info.y);
    vColor = mix(a, b, t);
    vAlpha = mix(mix(0.16, 1.0, seen), 1.0, t);

    vec4 view = viewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * view;
    // Dots move aside for the pointer.
    vec2 ndc = gl_Position.xy / gl_Position.w;
    vec2 away = (ndc - pointer) * vec2(aspect, 1.0);
    float d = length(away) + 0.0001;
    ndc += away / d / vec2(aspect, 1.0) * exp(-d * d * 42.0) * 0.1 * push;
    gl_Position.xy = ndc * gl_Position.w;
    gl_PointSize = size * (1.0 + 0.7 * beam + 0.35 * picked) * mix(1.0, 1.12, t) / -view.z;
  }`;

const fragment = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = vAlpha * smoothstep(0.5, 0.36, d);
    if (a < 0.02) discard;
    gl_FragColor = vec4(vColor, a);
  }`;

const beamFragment = /* glsl */ `
  uniform float glow;
  varying vec2 vUv;
  void main() {
    gl_FragColor = vec4(0.863, 0.902, 0.835, glow * (0.05 + 0.2 * vUv.y * vUv.y));
  }`;

/** Camera stops along the scroll: progress, position, look-at. */
const SHOTS: [number, number[], number[]][] = [
  [0, [-3.5, 5.4, 13], [0.4, 1.3, 0]],
  [0.3, [0, 4.8, 12.6], [0, 0.6, 0]],
  [0.46, [3.2, 3.5, 11], [-0.4, 0.3, 0]],
  [0.62, [1.2, 7.4, 12.4], [-0.4, 0.2, 0]],
  [0.84, [0, 2.6, 13.4], [0, 0.95, 0]],
  [1, [1.6, 2.3, 12.8], [0, 0.95, 0]],
];

export function createScene(canvas: HTMLCanvasElement, stage: HTMLElement, progress: () => number, motion: boolean): Scene {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: "high-performance" });
  // The shader already works in display colours.
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 80);
  const uniforms = {
    time: { value: 0 }, sweep: { value: 0 }, level: { value: 0 }, lift: { value: 0 }, morph: { value: 0 },
    fit: { value: 1 }, shift: { value: 0 }, size: { value: 1 }, push: { value: 0 }, aspect: { value: 1 }, pointer: { value: new THREE.Vector2(9, 9) },
  };
  const dots = new THREE.Points(
    geometry(),
    new THREE.ShaderMaterial({ vertexShader: vertex, fragmentShader: fragment, uniforms, transparent: true, depthWrite: false }),
  );
  dots.frustumCulled = false;
  scene.add(dots);

  // The satellite, and the fan of radar under it.
  const craft = new THREE.Group();
  const paint = (c: string) => new THREE.MeshBasicMaterial({ color: new THREE.Color().setStyle(c, THREE.LinearSRGBColorSpace), transparent: true, side: THREE.DoubleSide });
  const hull: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>[] = [new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.26, 0.42), paint("#dce6d5"))];
  for (const x of [-0.98, -0.68, -0.38, 0.38, 0.68, 0.98]) {
    const cell = new THREE.Mesh(new THREE.PlaneGeometry(0.27, 0.5), paint("#f6b9a8"));
    cell.rotation.x = -0.75;
    cell.position.x = x;
    hull.push(cell);
  }
  craft.add(...hull);
  const TOP = 3.1;
  const fan = new THREE.BufferGeometry();
  fan.setAttribute("position", new THREE.Float32BufferAttribute([0, 0, 0, 0, -TOP, -D, 0, -TOP, D], 3));
  fan.setAttribute("uv", new THREE.Float32BufferAttribute([0.5, 1, 0, 0, 1, 0], 2));
  const glow = { value: 1 };
  const beam = new THREE.Mesh(
    fan,
    new THREE.ShaderMaterial({
      vertexShader: "varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: beamFragment, uniforms: { glow }, transparent: true, depthWrite: false, side: THREE.DoubleSide,
    }),
  );
  craft.add(beam);
  scene.add(craft);

  const from = new THREE.Vector3();
  const look = new THREE.Vector3();
  const goal = new THREE.Vector2(9, 9);
  const mark = new THREE.Vector3();
  let edge = W + 1;
  let far = 1.35;
  let reach = 0;
  let at = progress();
  let raf = 0;
  let last = 0;
  let clock = 0;
  let seen = false;

  const draw = (now: number) => {
    raf = 0;
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
    last = now;
    clock += dt;
    at += (progress() - at) * (motion ? 1 - Math.exp(-dt * 9) : 1);
    const p = at;

    uniforms.time.value = motion ? clock : 0;
    // Cross the visible ground at an even pace, then finish the rest off screen.
    const pass = clamp((p - 0.01) / 0.27);
    const sweep = pass < 0.85 ? -edge + (pass / 0.85) * 2 * edge : edge + ((pass - 0.85) / 0.15) * (W + 5 - edge);
    uniforms.sweep.value = sweep;
    uniforms.level.value = -0.35 + span(p, 0.28, 0.46) * (FLOOD + 0.35);
    uniforms.lift.value = span(p, 0.48, 0.57) * (1 - span(p, 0.63, 0.7));
    uniforms.morph.value = clamp((p - 0.64) / 0.2);
    uniforms.push.value += (reach - uniforms.push.value) * 0.1;
    uniforms.pointer.value.lerp(goal, 0.2);
    craft.position.set(sweep, TOP + 0.06 * Math.sin(uniforms.time.value * 1.5), 0);
    const show = 1 - span(p, 0.27, 0.31);
    craft.visible = show > 0.01;
    glow.value = show;
    hull.forEach((m) => (m.material.opacity = show));

    const n = Math.max(0, SHOTS.findLastIndex((s) => s[0] <= p));
    const next = SHOTS[Math.min(SHOTS.length - 1, n + 1)];
    const t = span(p, SHOTS[n][0], next[0] || 1);
    from.fromArray(SHOTS[n][1]).lerp(new THREE.Vector3().fromArray(next[1]), t);
    look.fromArray(SHOTS[n][2]).lerp(new THREE.Vector3().fromArray(next[2]), t);
    // Tall screens stand further back.
    from.sub(look).multiplyScalar(Math.min(far, Math.max(1, 1.25 / camera.aspect))).add(look);
    camera.position.copy(from);
    camera.lookAt(look);
    // Keep the two axis labels under their ridges.
    if (p > 0.78) {
      [["--stay", -1], ["--leave", 1]].forEach(([name, side]) => {
        mark.set(uniforms.shift.value + Number(side) * (GAP / 2) * 1.75 * uniforms.fit.value, 0, 1.4).project(camera);
        stage.style.setProperty(String(name), `${(mark.x + 1) * 50}%`);
        stage.style.setProperty("--base", `${(1 - mark.y) * 50}%`);
      });
    }
    renderer.render(scene, camera);
    if (motion && seen) queue();
  };
  const queue = () => {
    if (!raf) raf = requestAnimationFrame(draw);
  };

  const measure = () => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    const ratio = Math.min(window.devicePixelRatio, w < 900 ? 1.75 : 1.5);
    renderer.setPixelRatio(ratio);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // Lift the scene clear of the text along the bottom.
    camera.setViewOffset(w, h, w > 900 ? -w * 0.07 : 0, h * (w > 900 ? 0.03 : 0.04), w, h);
    camera.updateProjectionMatrix();
    uniforms.aspect.value = camera.aspect;
    uniforms.size.value = Math.max(0.62, Math.min(1, h / 900)) * ratio * 52;
    const wide = w > 900;
    uniforms.fit.value = wide ? Math.min(0.78, camera.aspect * 0.375) : Math.min(0.8, camera.aspect * 0.62);
    uniforms.shift.value = wide ? camera.aspect * 0.8 : 0;
    far = !wide && h < 740 ? 1.6 : 1.35;
    edge = Math.min(W + 1, 1.2 + camera.aspect * 5.6);
    if (motion) queue();
    else draw(0);
  };
  const move = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    const r = canvas.getBoundingClientRect();
    goal.set(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2);
    if (!reach) uniforms.pointer.value.copy(goal);
    reach = 1;
  };
  const leave = () => {
    reach = 0;
  };

  const size = new ResizeObserver(measure);
  size.observe(canvas);
  const view = new IntersectionObserver(([e]) => {
    seen = e.isIntersecting;
    if (seen && motion) queue();
  });
  view.observe(stage);
  if (motion) {
    stage.addEventListener("pointermove", move);
    stage.addEventListener("pointerleave", leave);
  }

  return {
    dispose: () => {
      cancelAnimationFrame(raf);
      size.disconnect();
      view.disconnect();
      stage.removeEventListener("pointermove", move);
      stage.removeEventListener("pointerleave", leave);
      scene.traverse((o) => {
        if (o instanceof THREE.Mesh || o instanceof THREE.Points) {
          o.geometry.dispose();
          o.material.dispose();
        }
      });
      renderer.dispose();
      ["--stay", "--leave", "--base"].forEach((v) => stage.style.removeProperty(v));
    },
  };
}
