import { skyOf } from "../lib/cosmos";
import { prefersReducedMotion } from "./motionKit";

const COLOURS = ["--text", "--highlight", "--accent"] as const;
/** Slow movement needs no more, and half the frames are half the work. */
const FRAME = 1000 / 30;

/** Draws the flight on a canvas behind the page; one still sky under reduced motion. */
export function fly(canvas: HTMLCanvasElement): void {
  const context = canvas.getContext("2d");
  if (!context) return;
  const sky = skyOf({ stars: 170, colours: COLOURS.length, passage: 45, seed: 11 });
  let colours: string[] = [];
  // Without motion the time stands still too, also when a resize draws the sky again.
  const still = prefersReducedMotion() ? Date.now() / 1000 : undefined;

  const draw = () => {
    const { clientWidth: width, clientHeight: height } = canvas;
    const scale = Math.min(window.devicePixelRatio, 2);
    if (
      canvas.width !== Math.round(width * scale) ||
      canvas.height !== Math.round(height * scale)
    ) {
      canvas.width = Math.round(width * scale);
      canvas.height = Math.round(height * scale);
    }
    context.setTransform(scale, 0, 0, scale, 0, 0);
    context.clearRect(0, 0, width, height);
    const reach = Math.max(width, height) / 2;
    for (const { x, y, radius, light, colour } of sky(still ?? Date.now() / 1000)) {
      context.globalAlpha = Math.max(light, 0);
      context.fillStyle = colours[colour];
      context.beginPath();
      context.arc(width / 2 + x * reach, height / 2 + y * reach, radius, 0, 2 * Math.PI);
      context.fill();
    }
  };

  const readColours = () => {
    const style = getComputedStyle(document.documentElement);
    colours = COLOURS.map((name) => style.getPropertyValue(name));
    draw();
  };
  readColours();
  new MutationObserver(readColours).observe(document.documentElement, {
    attributeFilter: ["data-theme"],
  });
  window.addEventListener("resize", draw);
  if (still !== undefined) return;

  let last = 0;
  const step = (now: number) => {
    if (now - last >= FRAME) {
      last = now;
      draw();
    }
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
