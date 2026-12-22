"use client";

import type { Body } from "matter-js";
import { useEffect, useRef, useState } from "react";
import { useMotion } from "@/lib/motion";
import { SITE } from "@/lib/site";

/** `say` is how a block reads inside the sentence. */
const THINGS = [
  { name: "Web app", say: "a web app" },
  { name: "Mobile app", say: "a mobile app" },
  { name: "Online store", say: "an online store" },
  { name: "Admin panel", say: "an admin panel" },
  { name: "AI assistant", say: "an AI assistant" },
  { name: "Company website", say: "a company website" },
  { name: "Browser game", say: "a browser game" },
];
const EXTRAS = [
  { name: "Payments", say: "payments" },
  { name: "Sign-in", say: "sign-in" },
  { name: "Booking", say: "booking" },
  { name: "Live chat", say: "live chat" },
  { name: "Offline mode", say: "offline mode" },
  { name: "Video", say: "video" },
  { name: "Dashboards", say: "dashboards" },
  { name: "Automation", say: "automation" },
];
const BLOCKS = [...THINGS, ...EXTRAS];
// Drop order: big and small mixed, so they pile up naturally.
const ORDER = [0, 8, 3, 11, 5, 9, 1, 13, 4, 7, 6, 12, 2, 14, 10];

const list = (items: string[]) => (items.length < 2 ? (items[0] ?? "") : `${items.slice(0, -1).join(", ")} and ${items.at(-1)}`);

export function Playground() {
  const arena = useRef<HTMLDivElement>(null);
  const dragged = useRef(false);
  const hop = useRef<(i: number) => void>(() => {});
  const [picked, setPicked] = useState<number[]>([]);
  const on = useMotion();

  const things = picked.filter((i) => i < THINGS.length).map((i) => BLOCKS[i].say);
  const extras = picked.filter((i) => i >= THINGS.length).map((i) => BLOCKS[i].say);
  const brief = things.length ? list(things) + (extras.length ? ` with ${list(extras)}` : "") : extras.length ? `something with ${list(extras)}` : "";
  const message = brief ? `Hi Bilal, I need ${brief}. Can we talk?` : "Hi Bilal, I have a project in mind. Can we talk?";

  useEffect(() => {
    const box = arena.current;
    if (!box || !on) return;
    let stop = () => {};
    let gone = false;

    const start = async () => {
      const { default: M } = await import("matter-js");
      if (gone) return;
      const els = [...box.querySelectorAll<HTMLElement>(".block")];
      const engine = M.Engine.create({ enableSleeping: true });
      engine.gravity.y = 1.25;
      let W = box.clientWidth;
      let H = box.clientHeight;
      let walls: Body[] = [];
      let lid = false;
      const wall = () => {
        M.Composite.remove(engine.world, walls);
        const o = { isStatic: true, friction: 0.6 };
        const T = 400;
        walls = [
          M.Bodies.rectangle(W / 2, H + T / 2, W + T * 2, T, o),
          M.Bodies.rectangle(-T / 2, H / 2 - 1000, T, H + 4000, o),
          M.Bodies.rectangle(W + T / 2, H / 2 - 1000, T, H + 4000, o),
        ];
        if (lid) walls.push(M.Bodies.rectangle(W / 2, -T / 2, W + T * 2, T, o));
        M.Composite.add(engine.world, walls);
      };
      wall();

      const bodies: Body[] = [];
      ORDER.forEach((i, k) => {
        const w = els[i].offsetWidth;
        const h = els[i].offsetHeight;
        const x = Math.min(W - w / 2 - 4, Math.max(w / 2 + 4, W * (0.12 + 0.76 * ((k * 0.382) % 1))));
        bodies[i] = M.Bodies.rectangle(x, -h - k * h * 1.15, w, h, {
          chamfer: { radius: h * 0.48 },
          angle: ((k % 5) - 2) * 0.16,
          restitution: 0.38,
          friction: 0.35,
          frictionAir: 0.012,
          density: 0.001,
        });
      });
      M.Composite.add(engine.world, bodies);
      box.dataset.live = "true";

      let raf = 0;
      let last = 0;
      let seen = true;
      let held: { body: Body; id: number; x: number; y: number; dx: number; dy: number; from: number[] } | null = null;

      const paint = () => {
        bodies.forEach((b, i) => {
          els[i].style.transform = `translate(${b.position.x}px, ${b.position.y}px) translate(-50%, -50%) rotate(${b.angle}rad)`;
        });
      };
      const tick = (now: number) => {
        raf = 0;
        const dt = Math.min(32, now - last || 16);
        last = now;
        if (held) {
          const { body, x, y, dx, dy } = held;
          const v = { x: (x - dx - body.position.x) * 0.32, y: (y - dy - body.position.y) * 0.32 };
          const s = Math.min(1, 46 / (Math.hypot(v.x, v.y) || 1));
          M.Body.setVelocity(body, { x: v.x * s, y: v.y * s });
          M.Body.setAngularVelocity(body, body.angularVelocity * 0.9);
        }
        // Two half steps keep fast throws from slipping through each other.
        M.Engine.update(engine, dt / 2);
        M.Engine.update(engine, dt / 2);
        // Close the top once everything has dropped in, so hard throws bounce back.
        if (!lid && bodies.every((b) => b.bounds.min.y > 2)) {
          lid = true;
          wall();
        }
        for (const b of bodies) {
          if (b.position.y > H + 200 || b.position.x < -200 || b.position.x > W + 200) {
            M.Body.setPosition(b, { x: W / 2, y: 80 });
            M.Body.setVelocity(b, { x: 0, y: 0 });
          }
        }
        paint();
        if (seen && (held || bodies.some((b) => !b.isSleeping))) go();
      };
      const go = () => {
        if (!raf && !gone) {
          raf = requestAnimationFrame(tick);
        }
      };
      const rouse = () => {
        bodies.forEach((b) => M.Sleeping.set(b, false));
        go();
      };

      const at = (e: PointerEvent) => {
        const r = box.getBoundingClientRect();
        return [e.clientX - r.left, e.clientY - r.top];
      };
      const down = (e: PointerEvent) => {
        const i = els.indexOf((e.target as HTMLElement).closest<HTMLElement>(".block")!);
        dragged.current = false;
        if (i < 0 || e.button) return;
        const [x, y] = at(e);
        held = { body: bodies[i], id: e.pointerId, x, y, dx: x - bodies[i].position.x, dy: y - bodies[i].position.y, from: [x, y] };
        rouse();
      };
      const move = (e: PointerEvent) => {
        if (!held || e.pointerId !== held.id) return;
        [held.x, held.y] = at(e);
        if (!dragged.current && Math.hypot(held.x - held.from[0], held.y - held.from[1]) > 6) {
          dragged.current = true;
          box.dataset.held = "true";
        }
      };
      const up = (e: PointerEvent) => {
        if (!held || e.pointerId !== held.id) return;
        held = null;
        delete box.dataset.held;
      };
      hop.current = (i) => {
        rouse();
        M.Body.setVelocity(bodies[i], { x: (Math.random() - 0.5) * 5, y: -10 });
        M.Body.setAngularVelocity(bodies[i], (Math.random() - 0.5) * 0.16);
      };
      const size = new ResizeObserver(() => {
        if (box.clientWidth === W && box.clientHeight === H) return;
        W = box.clientWidth;
        H = box.clientHeight;
        wall();
        bodies.forEach((b, i) => {
          const w = els[i].offsetWidth / 2;
          M.Body.setPosition(b, { x: Math.min(W - w, Math.max(w, b.position.x)), y: Math.min(H - 40, b.position.y) });
        });
        rouse();
      });
      size.observe(box);
      const view = new IntersectionObserver(([e]) => {
        seen = e.isIntersecting;
        if (seen) go();
      });
      view.observe(box);
      box.addEventListener("pointerdown", down);
      window.addEventListener("pointermove", move);
      window.addEventListener("pointerup", up);
      window.addEventListener("pointercancel", up);
      go();

      stop = () => {
        cancelAnimationFrame(raf);
        size.disconnect();
        view.disconnect();
        box.removeEventListener("pointerdown", down);
        window.removeEventListener("pointermove", move);
        window.removeEventListener("pointerup", up);
        window.removeEventListener("pointercancel", up);
        M.Engine.clear(engine);
        hop.current = () => {};
        delete box.dataset.live;
        els.forEach((el) => el.style.removeProperty("transform"));
      };
    };

    const near = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        near.disconnect();
        // If physics cannot load, the blocks stay as a plain, working list.
        document.fonts.ready.then(start).catch(() => {});
      },
      { threshold: 0.3 },
    );
    near.observe(box);
    return () => {
      gone = true;
      near.disconnect();
      stop();
    };
  }, [on]);

  const toggle = (i: number) => {
    if (dragged.current) {
      dragged.current = false;
      return;
    }
    setPicked((p) => (p.includes(i) ? p.filter((x) => x !== i) : [...p, i]));
    hop.current(i);
  };

  return (
    <section id="build" className="play">
      <div className="play-top">
        <h2>What are we building?</h2>
        <div className="play-side">
          <p className="play-brief" aria-live="polite">
            {brief ? <>I need {brief}.</> : <>Tap the blocks you need and they write your brief. Throw them around too.</>}
          </p>
          <div className="play-actions">
            <a className="button" href={`${SITE.whatsapp}?text=${encodeURIComponent(message)}`} target="_blank" rel="noopener noreferrer">
              Send it on WhatsApp
            </a>
            {picked.length > 0 && (
              <button type="button" className="play-clear" onClick={() => setPicked([])}>
                Clear
              </button>
            )}
          </div>
        </div>
      </div>
      <div ref={arena} className="arena">
        {BLOCKS.map((b, i) => (
          <button
            key={b.name}
            type="button"
            className="block"
            data-kind={i < THINGS.length ? "thing" : "extra"}
            aria-pressed={picked.includes(i)}
            onClick={() => toggle(i)}
          >
            {b.name}
          </button>
        ))}
      </div>
    </section>
  );
}
