"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, type RefObject } from "react";
import * as THREE from "three";
import { RING, getCase, getProject } from "@/lib/projects";

type Props = {
  section: RefObject<HTMLElement | null>;
  portrait: RefObject<HTMLDivElement | null>;
  motion: boolean;
  onReady: () => void;
  /** Share of the scene downloaded, 0 to 1. The loader reads it. */
  loadedRef: RefObject<number>;
  /** The opening move waits for this. */
  goRef: RefObject<boolean>;
};

const FOV = 35;
const TILT = 0.11;
const PINE = new THREE.Color("#0a2620");

const panelVertex = /* glsl */ `
  varying vec2 vUv;
  varying float vDepth;
  void main() {
    vUv = uv;
    vec4 world = modelMatrix * vec4(position, 1.0);
    vDepth = world.z;
    gl_Position = projectionMatrix * viewMatrix * world;
  }`;

// Rounded corners, readable from both faces, and sinking into the background with distance.
const panelFragment = /* glsl */ `
  uniform sampler2D map;
  uniform vec3 fog;
  uniform float radius, aspect, hover, reveal, eye;
  varying vec2 vUv;
  varying float vDepth;
  void main() {
    vec2 uv = gl_FrontFacing ? vUv : vec2(1.0 - vUv.x, vUv.y);
    vec2 p = (vUv - 0.5) * vec2(aspect, 1.0);
    vec2 q = abs(p) - vec2(aspect, 1.0) * 0.5 + 0.055;
    float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - 0.055;
    float a = 1.0 - smoothstep(-fwidth(d), fwidth(d), d);
    // Dissolve before a panel gets close enough to block the view.
    a *= reveal * (1.0 - smoothstep(eye * 0.44, eye * 0.6, vDepth));
    if (a < 0.02) discard;
    float near = smoothstep(-radius, radius * 0.55, vDepth);
    vec3 c = mix(fog, texture2D(map, uv).rgb, mix(0.3, 1.0, max(near, hover)));
    gl_FragColor = vec4(c, a);
    #include <colorspace_fragment>
  }`;

const portraitFragment = /* glsl */ `
  uniform sampler2D map;
  varying vec2 vUv;
  void main() {
    vec4 t = texture2D(map, vUv);
    gl_FragColor = vec4(t.rgb, t.a * smoothstep(0.0, 0.2, vUv.y));
    #include <colorspace_fragment>
  }`;

const easeOut = (t: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 4);

export default function HeroScene({ section, portrait, motion, onReady, loadedRef, goRef }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);
  const motionRef = useRef(motion);
  const wakeRef = useRef<() => void>(() => {});
  const router = useRouter();

  useEffect(() => {
    motionRef.current = motion;
    wakeRef.current();
  }, [motion]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const label = labelRef.current;
    const host = section.current;
    const frame = portrait.current;
    if (!canvas || !label || !host || !frame) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    } catch {
      loadedRef.current = 1;
      return; // The still portrait stays in place.
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(FOV, 1, 10, 8000);
    const tilt = new THREE.Group();
    const ring = new THREE.Group();
    tilt.add(ring);
    scene.add(tilt);

    let disposed = false;
    let raf = 0;
    let visible = true;
    let width = 0;
    let height = 0;
    let radius = 1;
    let progress = 0;
    let velocity = 0;
    let started = 0;
    let last = 0;
    let dragging = false;
    let moved = 0;
    let lastX = 0;
    let hovered: THREE.Mesh | null = null;
    const pointer = new THREE.Vector2(9, 9);
    const drift = new THREE.Vector2();
    const ray = new THREE.Raycaster();
    const panels: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>[] = [];

    const face = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 1),
      new THREE.ShaderMaterial({
        uniforms: { map: { value: null } },
        vertexShader: panelVertex,
        fragmentShader: portraitFragment,
        transparent: true,
        depthWrite: false,
      }),
    );
    // Drawn after the panels: depth testing keeps the near ones in front of him.
    face.renderOrder = 1;
    scene.add(face);

    const layout = () => {
      const box = canvas.getBoundingClientRect();
      width = box.width;
      height = box.height;
      if (!width || !height) return;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      // At z = 0 one world unit is one CSS pixel, so the scene lines up with the page.
      camera.position.z = height / 2 / Math.tan(THREE.MathUtils.degToRad(FOV / 2));
      camera.updateProjectionMatrix();

      const p = frame.getBoundingClientRect();
      face.scale.set(p.width, p.height, 1);
      face.position.set(p.left - box.left + p.width / 2 - width / 2, height / 2 - (p.top - box.top + p.height / 2), 0);

      radius = Math.min(Math.max(width * 0.4, p.width * 0.52), p.width * 0.86);
      // Centre the ring at the jaw so its near side crosses the collar, between his face and name.
      tilt.position.y = face.position.y - p.height * 0.08;
      const arc = ((Math.PI * 2) / RING.length) * 0.76;
      const tall = (radius * arc) / 1.6;
      for (const m of panels) {
        m.geometry.dispose();
        m.geometry = new THREE.CylinderGeometry(radius, radius, tall, 20, 1, true, -arc / 2, arc);
        m.material.uniforms.radius.value = radius;
        m.material.uniforms.eye.value = camera.position.z;
      }
      wake();
    };

    const render = (now: number) => {
      raf = 0;
      if (disposed || !width) return;
      const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
      last = now;
      const moving = motionRef.current;
      if (!started && goRef.current) started = now;
      const age = started ? (now - started) / 1000 : 0;
      const intro = moving ? easeOut(age / 2.2) : 1;

      const run = host.offsetHeight - height;
      progress = run > 0 && moving ? Math.min(1, Math.max(0, -host.getBoundingClientRect().top / run)) : 0;

      if (!dragging) velocity *= Math.pow(0.06, dt);
      const idle = moving && !dragging && !hovered ? 0.13 : 0;
      ring.rotation.y += (velocity + idle) * dt;

      drift.lerp(pointer.x > 1 || !moving ? new THREE.Vector2() : pointer, 0.05);
      tilt.rotation.x = TILT + drift.y * -0.04 - progress * 0.12;
      tilt.rotation.z = drift.x * 0.03;
      // Scrolling opens the ring until it passes the camera.
      tilt.scale.setScalar((0.55 + 0.45 * intro) * (1 + progress * progress * 2.4));
      tilt.rotation.y = (1 - intro) * -2.4;

      ray.setFromCamera(pointer, camera);
      const hit = dragging || pointer.x > 1 ? undefined : ray.intersectObjects([face, ...panels])[0]?.object;
      hovered = hit && hit !== face ? (hit as THREE.Mesh) : null;
      let settling = false;
      panels.forEach((m, i) => {
        const u = m.material.uniforms;
        const target = m === hovered ? 1 : 0;
        u.hover.value += (target - u.hover.value) * 0.14;
        u.reveal.value = moving ? easeOut((age - i * 0.05) / 0.9) : 1;
        m.scale.setScalar(1 + u.hover.value * 0.035);
        if (Math.abs(target - u.hover.value) > 0.01) settling = true;
      });
      canvas.style.cursor = dragging ? "grabbing" : hovered ? "pointer" : "grab";
      label.dataset.on = String(!!hovered);
      if (hovered) {
        label.textContent = hovered.userData.name;
        label.style.transform = `translate(${((pointer.x + 1) / 2) * width + 18}px, ${((1 - pointer.y) / 2) * height + 18}px)`;
      }

      renderer.render(scene, camera);
      if (visible && (moving || dragging || settling || Math.abs(velocity) > 0.01)) wake();
    };

    function wake() {
      if (!raf && !disposed) raf = requestAnimationFrame(render);
    }
    wakeRef.current = wake;

    const loader = new THREE.TextureLoader();
    let count = 0;
    const load = async (url: string) => {
      const t = await loader.loadAsync(url);
      loadedRef.current = ++count / (RING.length + 1);
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
      return t;
    };

    Promise.all([load("/images/bilal-nadeem-portrait.webp"), ...RING.map((n) => load(`/ring/${n}.webp`))])
      .then(([main, ...maps]) => {
        if (disposed) {
          [main, ...maps].forEach((t) => t.dispose());
          return;
        }
        face.material.uniforms.map.value = main;
        maps.forEach((map, i) => {
          const slug = RING[i].replace(/-\d+$/, "");
          const m = new THREE.Mesh(
            new THREE.BufferGeometry(),
            new THREE.ShaderMaterial({
              uniforms: {
                map: { value: map },
                fog: { value: PINE },
                radius: { value: 1 },
                eye: { value: 1 },
                aspect: { value: 1.6 },
                hover: { value: 0 },
                reveal: { value: 0 },
              },
              vertexShader: panelVertex,
              fragmentShader: panelFragment,
              side: THREE.DoubleSide,
              alphaToCoverage: true,
            }),
          );
          m.rotation.y = (i / RING.length) * Math.PI * 2;
          m.userData = { slug, name: getProject(slug)?.name ?? slug };
          panels.push(m);
          ring.add(m);
        });
        layout();
        onReady();
      })
      .catch(() => {
        // A failed download leaves the still portrait showing.
        loadedRef.current = 1;
      });

    const track = (e: PointerEvent) => {
      const b = canvas.getBoundingClientRect();
      pointer.set(((e.clientX - b.left) / b.width) * 2 - 1, 1 - ((e.clientY - b.top) / b.height) * 2);
    };
    const onMove = (e: PointerEvent) => {
      if (dragging) {
        const dx = e.clientX - lastX;
        lastX = e.clientX;
        moved += Math.abs(dx);
        ring.rotation.y += dx / radius;
        velocity = THREE.MathUtils.clamp((dx / radius) * 40, -5, 5);
      }
      if (e.pointerType === "mouse" || dragging) track(e);
      wake();
    };
    const onDown = (e: PointerEvent) => {
      dragging = true;
      moved = 0;
      lastX = e.clientX;
      velocity = 0;
      canvas.setPointerCapture(e.pointerId);
    };
    const onUp = (e: PointerEvent) => {
      if (!dragging) return;
      dragging = false;
      if (e.type === "pointerup" && moved < 6) {
        track(e);
        ray.setFromCamera(pointer, camera);
        const hit = ray.intersectObjects([face, ...panels])[0]?.object;
        const slug = hit?.userData.slug as string | undefined;
        if (slug) router.push(getCase(slug) ? `/work/${slug}` : `/#p-${slug}`);
      }
      if (e.pointerType !== "mouse") pointer.set(9, 9);
      wake();
    };
    const onLeave = () => {
      if (!dragging) pointer.set(9, 9);
      wake();
    };

    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointercancel", onUp);
    canvas.addEventListener("pointerleave", onLeave);
    const resize = new ResizeObserver(layout);
    resize.observe(canvas);
    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) wake();
    });
    seen.observe(canvas);

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      resize.disconnect();
      seen.disconnect();
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onUp);
      canvas.removeEventListener("pointerleave", onLeave);
      for (const m of panels) {
        m.geometry.dispose();
        (m.material.uniforms.map.value as THREE.Texture).dispose();
        m.material.dispose();
      }
      face.geometry.dispose();
      (face.material.uniforms.map.value as THREE.Texture | null)?.dispose();
      face.material.dispose();
      renderer.dispose();
    };
  }, [section, portrait, onReady, loadedRef, goRef, router]);

  return (
    <>
      <canvas ref={canvasRef} className="hero-canvas" aria-hidden="true" />
      <div ref={labelRef} className="hero-label" aria-hidden="true" />
    </>
  );
}
