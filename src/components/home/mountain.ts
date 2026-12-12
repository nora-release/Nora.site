import { showRidge } from "./landscape";
import { generator } from "./paint";
import { height, horizon, paintRidge, width } from "./ridge";

const travel = height - horizon;
// Continue the same landscape behind the product window below the fold.
const visibleRows = horizon * 1.5;
const duration = 5.5;
const fps = 60;
const tile = 128;

function camera(time: number) {
  // Hold on the last climber for half a second, then ease up the ridge.
  const t = Math.max(0, (time - 0.5) / 5);
  return travel * (t < 0.5 ? 1 - 4 * t ** 3 : 4 * (1 - t) ** 3);
}

// Randomly pack a small, seamless tile of points. The minimum separation
// keeps the individual flecks of snow round, even in the brightest light.
function paperGrain(random: () => number) {
  const grid = new Int32Array(tile * tile).fill(-1);
  const points: number[] = [];
  candidates: for (let n = 0; n < 90000; n++) {
    const x = random() * tile;
    const y = random() * tile;
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    for (let j = iy - 2; j <= iy + 2; j++) {
      for (let i = ix - 2; i <= ix + 2; i++) {
        const k = grid[((j + tile) % tile) * tile + (i + tile) % tile];
        if (k < 0) continue;
        const dx = Math.abs(x - points[k]);
        const dy = Math.abs(y - points[k + 1]);
        if (Math.min(dx, tile - dx) ** 2 + Math.min(dy, tile - dy) ** 2 < 1.64 ** 2) continue candidates;
      }
    }
    grid[iy * tile + ix] = points.length;
    points.push(x, y);
  }
  return points;
}

// Invert the camera curve to find when each ledge enters the frame.
// The first few dots arrive quickly. The gaps fill in more slowly.
function revealTime(y: number, chance: number) {
  if (y >= travel) return 0.16 + 0.25 * (height - y) / horizon + 4.4 * chance ** 1.5;

  const enters = y < travel / 2
    ? duration - 5 * Math.cbrt(y / (4 * travel))
    : 0.5 + 5 * Math.cbrt((travel - y) / (4 * travel));
  const delay = 2.65 + 1.75 * (y / travel) ** 6;
  return Math.min(enters + delay * chance ** 1.65, 2.8 + 2.7 * chance);
}

function surface(rows: number) {
  const canvas = document.createElement("canvas");
  canvas.width = width * 2;
  canvas.height = rows * 2;
  const ctx = canvas.getContext("2d", { alpha: false })!;
  ctx.scale(2, 2);
  return ctx;
}

// The colour map never appears on screen. Sample it at scattered points
// and accumulate them on one sheet so each dot moves with the mountain.
function stipple(still: boolean) {
  const random = generator();
  const colors = paintRidge();
  const grain = paperGrain(random);
  const rows = still ? visibleRows : height;
  const ctx = surface(rows);
  ctx.fillStyle = "#3e7fc0";
  ctx.fillRect(0, 0, width, rows);
  const frames: number[][] = Array.from({ length: fps * duration + 1 }, () => []);
  for (let top = 0; top < rows; top += tile) {
    for (let left = 0; left < width; left += tile) {
      for (let p = 0; p < grain.length; p += 2) {
        const x = left + grain[p];
        const y = top + grain[p + 1];
        if (y > rows) continue;
        const time = still ? 0 : revealTime(y, random());
        if (y > camera(time) + visibleRows + 2) continue;
        frames[Math.floor(time * fps)].push(x, y);
      }
    }
  }

  let next = 0;
  return (time: number) => {
    const bottom = camera(time) + visibleRows + 2;
    while (next < frames.length && next <= Math.round(time * fps)) {
      const points = frames[next++];
      for (let i = 0; i < points.length; i += 2) {
        const x = points[i];
        const y = points[i + 1];
        if (y > bottom) continue;
        // Displace the samples, rather than the dots, to soften the ice
        // and scatter a little windblown snow past the edge of the ridge.
        const drift = 2 + random() ** 6 * 19;
        const sx = Math.floor(x + (random() - 0.5) * drift + Math.sin(y * 0.16) * 1.1);
        const sy = Math.floor(y + (random() - 0.5) * drift + Math.sin(x * 0.3) * 0.7);
        const index = 4 * (Math.max(0, Math.min(height - 1, sy)) * width + Math.max(0, Math.min(width - 1, sx)));
        const contrast = 8 + Math.min(1, Math.max(0, (y - 380) / 260)) * 14;
        const tint = Math.round((random() - 0.5) * contrast);
        // Dark cloth and red jackets need a slightly heavier mark.
        const radius = (colors[index + 2] < 145 ? 1.24 : 0.94) + random() * 0.36;
        ctx.fillStyle = `rgb(${colors[index] + tint} ${colors[index + 1] + tint} ${colors[index + 2] + tint})`;
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    return ctx.canvas;
  };
}

export function mountain(hero: HTMLElement, canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  canvas.style.setProperty("--scene-height", String(visibleRows / horizon));
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const still = motion.matches || hero.getBoundingClientRect().bottom <= 0;
  let paint: ReturnType<typeof stipple> | undefined = stipple(still);
  let summit: HTMLCanvasElement;
  let frame = 0;
  let skip = still;
  const start = performance.now();
  if (!still) hero.dataset.hero = "playing";

  const draw = () => {
    frame = 0;
    const elapsed = skip ? duration : Math.min(duration, (performance.now() - start) / 1000);
    const top = camera(elapsed);
    const paper = paint ? paint(elapsed) : summit;
    const view = Math.min(width, visibleRows * canvas.width / canvas.height);
    // On phones follow the switchback so the climbers stay in view.
    const crop = Math.max(0, 1 - view / 900);
    const progress = top / travel;
    const center = width / 2 + crop * (65 + 60 * progress + 132 * Math.sin(Math.PI * progress) ** 4);
    ctx.drawImage(paper, (center - view / 2) * 2, top * 2, view * 2, visibleRows * 2, 0, 0, canvas.width, canvas.height);

    if (elapsed < duration) {
      schedule();
    } else if (paint) {
      // Retain only the summit for resizing. Release the full sheet,
      // colour map and point queues once the camera comes to rest.
      if (still) summit = paper;
      else {
        const saved = surface(visibleRows);
        saved.drawImage(paper, 0, 0, width, height);
        summit = saved.canvas;
      }
      paint = undefined;
      observer.disconnect();
      motion.removeEventListener("change", finish);
      hero.removeEventListener("focusin", finish);
      hero.dataset.hero = "done";
      showRidge(summit);
    }
  };

  function schedule() {
    if (!frame) frame = requestAnimationFrame(draw);
  }

  function finish() {
    skip = true;
    schedule();
  }

  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) finish();
  });
  observer.observe(hero);
  motion.addEventListener("change", finish);
  hero.addEventListener("focusin", finish);
  new ResizeObserver(() => {
    const dpr = Math.min(window.devicePixelRatio, 2, 1440 / hero.clientHeight);
    canvas.width = Math.max(1, Math.round(canvas.clientWidth * dpr));
    canvas.height = Math.max(1, Math.round(canvas.clientHeight * dpr));
    schedule();
  }).observe(canvas);
}
