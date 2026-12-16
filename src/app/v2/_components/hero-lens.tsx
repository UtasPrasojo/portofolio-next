"use client";

import { useEffect, useRef, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { attachStatueDispersion } from "./statue-dispersion";
import styles from "../v2.module.css";

gsap.registerPlugin(ScrollTrigger);

const zoom = 1.38;
const rippleWidth = 42;
const grid = 6;

// Displace the nearby halftone dots radially as each wave crosses them.
function paintRipple(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  time: number
) {
  const edge = radius + rippleWidth;
  const left = x - edge;
  const top = y - edge;
  ctx.clearRect(0, 0, edge * 2, edge * 2);
  ctx.fillStyle = "#aed1ff";
  for (let row = Math.ceil(top / grid) * grid; row <= y + edge; row += grid) {
    for (
      let col = Math.ceil(left / grid) * grid;
      col <= x + edge;
      col += grid
    ) {
      const dx = col - x;
      const dy = row - y;
      const distance = Math.hypot(dx, dy);
      const band = (distance - radius) / rippleWidth;
      if (band < 0 || band > 1) continue;
      const wave = Math.sin(band * 12 - time * 4);
      const envelope = Math.sin(band * Math.PI);
      const shift = (4 * wave * envelope) / distance;
      ctx.globalAlpha = envelope * (0.25 + wave * 0.12);
      ctx.fillRect(col - left + dx * shift, row - top + dy * shift, 1.5, 1.5);
    }
  }
}

export default function HeroLens({
  children,
  detail,
}: {
  children: ReactNode;
  detail: ReactNode;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const lensRef = useRef<HTMLDivElement>(null);
  const detailRef = useRef<HTMLDivElement>(null);
  const rippleRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const lens = lensRef.current;
    const scene = detailRef.current;
    const ripple = rippleRef.current;
    if (!section || !lens || !scene || !ripple) return;

    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const art = section.querySelector<HTMLElement>(`.${styles.heroArt}`)!;
      const stopDispersion = attachStatueDispersion(section, art);
      const layers = section.querySelectorAll(`.${styles.heroArtLayer}`);
      gsap.to(section.querySelectorAll(`.${styles.heroScrollLayer}`), {
        yPercent: 8,
        rotationX: 8,
        rotationY: -3,
        transformPerspective: 1050,
        ease: "none",
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: "bottom top",
          scrub: 0.35,
        },
      });
      gsap.set(layers, { transformPerspective: 900 });
      const setTiltX = gsap.quickSetter(layers, "rotationX", "deg");
      const setTiltY = gsap.quickSetter(layers, "rotationY", "deg");
      const clampTilt = gsap.utils.clamp(-1, 1);
      const ctx = ripple.getContext("2d");
      let radius = 0;
      let homeX = 0;
      let homeY = 0;
      let travelX = 0;
      let travelY = 0;
      let x = 0;
      let y = 0;
      let pointerX = 0;
      let pointerY = 0;
      let lastInput = -Infinity;
      let elapsed = 0;
      let lastFrame = 0;
      let frame = 0;
      let visible = false;

      function measure() {
        const bounds = section.getBoundingClientRect();
        const artBox = art.getBoundingClientRect();
        radius = Math.round(Math.min(96, Math.max(46, bounds.width * 0.065)));
        homeX = artBox.left - bounds.left + artBox.width * 0.53;
        homeY = artBox.top - bounds.top + artBox.height * 0.45;
        travelX = artBox.width * 0.21;
        travelY = artBox.height * 0.16;
        lens.style.setProperty("--diameter", radius * 2 + "px");
        scene.style.width = bounds.width + "px";
        const size = (radius + rippleWidth) * 2;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        ripple.width = ripple.height = Math.round(size * dpr);
        ripple.style.width = ripple.style.height = size + "px";
        ctx?.setTransform(
          ripple.width / size,
          0,
          0,
          ripple.height / size,
          0,
          0
        );
        if (!lastFrame) {
          x = homeX;
          y = homeY;
        }
      }

      function draw(now: number) {
        const dt = Math.min((now - (lastFrame || now)) / 1000, 0.05);
        lastFrame = now;
        elapsed += dt;
        const tracking = now - lastInput < 1300;
        const bounds = tracking ? section.getBoundingClientRect() : null;
        const targetX = bounds
          ? pointerX - bounds.left
          : homeX + Math.sin(elapsed * 0.6) * travelX;
        const targetY = bounds
          ? pointerY - bounds.top
          : homeY + Math.sin(elapsed * 0.87) * travelY;
        const ease = 1 - Math.exp(-dt * (tracking ? 16 : 2.4));
        x += (targetX - x) * ease;
        y += (targetY - y) * ease;
        setTiltX(-clampTilt((y - homeY) / (travelY * 3 || 1)) * 4);
        setTiltY(clampTilt((x - homeX) / (travelX * 3 || 1)) * 5);
        lens.style.transform = `translate3d(${x - radius}px, ${
          y - radius
        }px, 0)`;
        scene.style.transform = `translate3d(${radius - x * zoom}px, ${
          radius - y * zoom
        }px, 0) scale(${zoom})`;
        if (ctx) paintRipple(ctx, x, y, radius, elapsed);
        frame = requestAnimationFrame(draw);
      }

      function updatePlayback() {
        cancelAnimationFrame(frame);
        lens.hidden = !visible || document.hidden;
        if (!lens.hidden) {
          lastFrame = 0;
          frame = requestAnimationFrame(draw);
        }
      }
      function follow(event: PointerEvent) {
        if (event.pointerType === "touch") return;
        pointerX = event.clientX;
        pointerY = event.clientY;
        lastInput = performance.now();
      }
      function drift() {
        lastInput = -Infinity;
      }

      measure();
      const resize = new ResizeObserver(measure);
      resize.observe(section);
      resize.observe(art);
      const observer = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        updatePlayback();
      });
      observer.observe(section);
      section.addEventListener("pointermove", follow);
      section.addEventListener("pointerleave", drift);
      section.addEventListener("pointercancel", drift);
      document.addEventListener("visibilitychange", updatePlayback);
      return () => {
        stopDispersion();
        cancelAnimationFrame(frame);
        lens.hidden = true;
        resize.disconnect();
        observer.disconnect();
        section.removeEventListener("pointermove", follow);
        section.removeEventListener("pointerleave", drift);
        section.removeEventListener("pointercancel", drift);
        document.removeEventListener("visibilitychange", updatePlayback);
      };
    });
    return () => media.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className={styles.heroStage}
      id="intro"
      aria-labelledby="hero-title"
    >
      {children}
      <div
        ref={lensRef}
        className={styles.floatingLens}
        aria-hidden="true"
        hidden
      >
        <canvas ref={rippleRef} className={styles.pixelRipple} />
        <div className={styles.lensGlass}>
          <div ref={detailRef} className={styles.lensScene}>
            {detail}
          </div>
        </div>
      </div>
    </section>
  );
}
