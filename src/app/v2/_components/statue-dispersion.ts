import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import styles from "../v2.module.css";

type Pixel = {
  x: number;
  y: number;
  dx: number;
  dy: number;
  delay: number;
  size: number;
};

function sampleStatue(image: HTMLImageElement) {
  const width = 156;
  const height = Math.round((width * image.naturalHeight) / image.naturalWidth);
  const sampler = document.createElement("canvas");
  sampler.width = width;
  sampler.height = height;
  const ctx = sampler.getContext("2d");
  if (!ctx) return;
  ctx.drawImage(image, 0, 0, width, height);
  const { data } = ctx.getImageData(0, 0, width, height);
  // A fixed seed gives each marble fragment the same path after a resize or reversal.
  let seed = 173;
  const random = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const tones = Array.from({ length: 24 }, (_, tone) => {
    const value = Math.round(29 + tone * 8.4);
    return {
      color: `rgb(${value},${value + 5},${value + 15})`,
      pixels: [] as Pixel[],
    };
  });
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      if (data[i + 3] < 55) continue;
      const tone = Math.round(
        ((data[i] * 0.2126 + data[i + 1] * 0.7152 + data[i + 2] * 0.0722) /
          255) *
          23
      );
      const angle =
        Math.atan2(y - height * 0.5, x - width * 0.5) + (random() - 0.5) * 2.9;
      const speed = (0.06 + random() ** 2 * 0.49) * width;
      tones[tone].pixels.push({
        x,
        y,
        dx: Math.cos(angle) * speed,
        dy: Math.sin(angle) * speed - height * 0.06,
        delay: random() * 0.25,
        size: ((0.5 + random() * 0.56) * data[i + 3]) / 255,
      });
    }
  }
  return { width, height, tones };
}

export function attachStatueDispersion(section: HTMLElement, art: HTMLElement) {
  const image = art.querySelector("img")!;
  const canvases = Array.from(
    section.querySelectorAll<HTMLCanvasElement>(`.${styles.statuePixels}`)
  );
  const [canvas, detail] = canvases;
  const ctx = canvas.getContext("2d");
  const detailCtx = detail.getContext("2d");
  if (!ctx || !detailCtx) return () => {};

  let samples: ReturnType<typeof sampleStatue>;
  let scrollProgress = 0;
  const entrance = { spread: 0 };
  let assembly: gsap.core.Tween | undefined;
  function render() {
    if (!samples) return;
    // Settle into the current scroll position, including if it changes mid-entrance.
    const progress = scrollProgress + (1 - scrollProgress) * entrance.spread;
    const blend = Math.min(progress * 5, 1);
    section.style.setProperty("--marble-opacity", String(1 - blend));
    section.style.setProperty("--dust-opacity", String(blend));
    if (!blend) return;
    const { width, height, tones } = samples;
    ctx.clearRect(-width, -height, width * 3, height * 3);
    for (const { color, pixels } of tones) {
      ctx.fillStyle = color;
      ctx.beginPath();
      for (const pixel of pixels) {
        const t = Math.max(0, progress - pixel.delay) / (1 - pixel.delay);
        const spread = t * t * (3 - 2 * t);
        const size = pixel.size * (1 - 0.36 * spread);
        ctx.rect(
          pixel.x + pixel.dx * spread,
          pixel.y + pixel.dy * spread,
          size,
          size
        );
      }
      ctx.fill();
    }
    detailCtx.clearRect(0, 0, detail.width, detail.height);
    detailCtx.drawImage(canvas, 0, 0);
  }

  function measure() {
    if (!samples) return;
    const css = getComputedStyle(image);
    const top = parseFloat(css.paddingTop);
    const bottom = parseFloat(css.paddingBottom);
    const scale = Math.min(
      art.clientWidth / samples.width,
      (art.clientHeight - top - bottom) / samples.height
    );
    for (const layer of canvases) {
      layer.style.width = samples.width * 2.5 * scale + "px";
      layer.style.height = samples.height * 2.5 * scale + "px";
      layer.style.top = `calc(50% + ${(top - bottom) / 2}px)`;
    }
  }

  function load() {
    if (!image.naturalWidth || samples) return;
    samples = sampleStatue(image);
    if (!samples) return;
    for (const layer of canvases) {
      layer.width = samples.width * 5;
      layer.height = samples.height * 5;
    }
    ctx.setTransform(2, 0, 0, 2, samples.width * 1.5, samples.height * 1.5);
    measure();
    if (scrollProgress === 0) {
      entrance.spread = 1;
      assembly = gsap.to(entrance, {
        spread: 0,
        duration: 1.6,
        ease: "power2.inOut",
        onUpdate: render,
      });
    }
    render();
    section.dataset.pixelsReady = "true";
  }

  const trigger = ScrollTrigger.create({
    trigger: art,
    start: "clamp(top 48%)",
    end: () => "+=" + art.clientHeight,
    onUpdate(self) {
      scrollProgress = self.progress;
      render();
    },
  });
  scrollProgress = trigger.progress;
  const resize = new ResizeObserver(measure);
  resize.observe(art);
  image.addEventListener("load", load);
  load();
  return () => {
    assembly?.kill();
    trigger.kill();
    resize.disconnect();
    image.removeEventListener("load", load);
    delete section.dataset.pixelsReady;
    section.style.removeProperty("--marble-opacity");
    section.style.removeProperty("--dust-opacity");
  };
}
