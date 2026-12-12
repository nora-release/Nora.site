import { type Brush, fill, generator, stroke } from "./paint";

function wash(ctx: Brush, top: number, bottom: number, stops: [number, string][]) {
  const colors = ctx.createLinearGradient(0, top, 0, bottom);
  for (const [position, color] of stops) colors.addColorStop(position, color);
  return colors;
}

// The boat and its reflection are printed from the same small transparency.
// Local coordinates put the mast at x = 0 and the waterline at y = 0.
function sailboat() {
  const image = document.createElement("canvas");
  image.width = 480;
  image.height = 480;
  const ctx = image.getContext("2d")!;
  ctx.scale(4, 4);
  ctx.translate(60, 111);
  const navy = "#152548";
  stroke(ctx, navy, 0.9, "M0 0V-105");
  stroke(ctx, navy, 0.32, "M-41 -6L0 -102L46 -7");
  fill(ctx, "#ed4930", "M0 -105Q-6 -107 -14 -103L0 -101Z");
  fill(ctx, wash(ctx, -99, -8, [[0, "#ff9959"], [0.6, "#ef4328"], [1, "#b42825"]]),
    "M-1 -99Q-17 -62 -37 -16Q-28 -12 -1 -10Z");
  fill(ctx, "#ffbc7880", "M-2 -95Q-11 -48 -32 -15L-37 -16Z");
  fill(ctx, "#9c29234d", "M-1 -83Q-3 -38 -9 -11L-1 -10Z");
  stroke(ctx, "#af321f99", 0.44, "M-10 -78Q-6 -75 -1 -75 M-17 -61Q-10 -57 -1 -57 M-25 -43Q-11 -39 -1 -39 M-32 -27Q-20 -23 -1 -23");
  fill(ctx, "#fff2ce", "M2 -95Q18 -49 43 -9Q21 -10 2 -15Z");
  fill(ctx, "#ffbd82", "M2 -95Q17 -39 43 -9Q35 -9 29 -11Q11 -47 2 -95");
  stroke(ctx, navy, 0.9, "M-39 -15L0 -9");
  fill(ctx, navy, "M-32 -7L-32 -11L-30 -11L-28 -6 M-18 -5L-13 -10H10L18 -5Z");
  fill(ctx, "#ffb268", "M-10 -9H-3V-7H-11Z M1 -9H7L10 -7H1Z");
  fill(ctx, navy, "M-45 -7Q-4 -3 49 -9L38 -1Q18 1 -38 0Z");
  stroke(ctx, "#ffd69c", 1, "M-43 -6Q-2 -2 46 -8");
  return image;
}

function paintSky(ctx: Brush, width: number, horizon: number, sun: number, radius: number) {
  ctx.fillStyle = wash(ctx, 0, horizon, [
    [0, "#10376a"], [0.52, "#2964a8"], [0.74, "#3e6daa"],
    [0.86, "#bb9daf"], [0.95, "#ffb486"], [1, "#ffe4a2"],
  ]);
  ctx.fillRect(0, 0, width, horizon);
  const y = horizon - radius * 1.04;
  ctx.save();
  ctx.translate(sun, y);
  ctx.scale(1, 0.5);
  const halo = ctx.createRadialGradient(0, 0, 0, 0, 0, radius * 7);
  halo.addColorStop(0, "#fffab6");
  halo.addColorStop(0.22, "#ffbf65bc");
  halo.addColorStop(0.55, "#ff927039");
  halo.addColorStop(1, "#ff814900");
  ctx.fillStyle = halo;
  ctx.fillRect(-sun, -2 * y, width, horizon * 2);
  ctx.restore();
  ctx.fillStyle = "#fffad8";
  ctx.beginPath();
  ctx.arc(sun, y, radius, 0, 2 * Math.PI);
  ctx.fill();

  // Broken streaks of reflected light on the undersides of the clouds.
  const random = generator();
  for (let i = 0; i < 48; i++) {
    const x = random() * width;
    const v = random() ** 2;
    const top = horizon - radius * (0.15 + v * 3.5);
    const size = radius * (0.3 + random() * 1.9);
    for (let j = 0; j < 35; j++) {
      const t = random() * 2 - 1;
      const thickness = (1 - t * t) * size * 0.08;
      ctx.fillStyle = j < 26 ? "#7b699328" : "#ffcca84a";
      ctx.fillRect(x + t * size, top + t * size * 0.034 + thickness * (random() - (j < 26 ? 0.9 : 0.1)),
        size * random() * 0.45, 0.4 + random() * 1.35);
    }
  }
}

// Small, irregular grains tie the washes and the crisp little sails together.
function grain(ctx: Brush) {
  const tile = document.createElement("canvas");
  tile.width = tile.height = 192;
  const paper = tile.getContext("2d")!;
  const pixels = paper.createImageData(192, 192);
  const random = generator();
  for (let i = 0; i < pixels.data.length; i += 4) {
    const tint = random() > 0.5 ? 255 : 0;
    pixels.data[i] = pixels.data[i + 1] = pixels.data[i + 2] = tint;
    pixels.data[i + 3] = random() * 30;
  }
  paper.putImageData(pixels, 0, 0);
  return ctx.createPattern(tile, "repeat")!;
}

function painting(ctx: Brush, width: number, height: number, space: number, horizon: number) {
  const random = generator();
  const boat = sailboat();
  const sun = width * (width < 640 ? 0.64 : 0.59);
  const radius = Math.min(width * 0.078, space * 0.125);
  const depth = space * 0.54;
  const size = Math.min(space * 0.48, width * 0.245);
  const sea = wash(ctx, horizon, horizon + depth * 1.7, [
    [0, "#c69191"], [0.07, "#8179a0"], [0.22, "#385e95"],
    [0.45, "#184477"], [0.77, "#0d2d54"], [1, "#0a1c34"],
  ]);

  const back = document.createElement("canvas");
  back.width = ctx.canvas.width;
  back.height = Math.ceil(horizon * ctx.getTransform().d);
  const sky = back.getContext("2d")!;
  sky.setTransform(ctx.getTransform());
  paintSky(sky, width, horizon, sun, radius);
  const texture = grain(ctx);
  sky.fillStyle = texture;
  sky.fillRect(0, 0, width, horizon);
  ctx.drawImage(back, 0, 0, width, horizon);

  // Smaller, more tightly packed brush strokes at the horizon. Each catches
  // sunlight at a different point of its oscillation.
  const waves = Array.from({ length: Math.round(width * 3.5) }, () => {
    const z = 1.55 * random() ** 2;
    const x = random() * width;
    const length = (3 + 56 * z) * (0.5 + random());
    const dark = random() < 0.54;
    return {
      x, z, length, phase: random() * 6.28, speed: 1.4 + random() * 2.6,
      color: dark ? "#081d49" : z < 0.22 ? "#ffc08e" : "#75acf0",
      alpha: (0.12 + random() * 0.5) * (1 - z / 1.55) ** 2,
      weight: (0.4 + random() * 1.4) * (0.4 + z * 1.7),
    };
  });
  const glints = Array.from({ length: 950 }, () => {
    const z = random() ** 2;
    return {
      z, x: sun + (random() + random() - 1) * radius * (1.7 + z * 3.6),
      length: (2 + random() * 12) * (0.65 + 2 * z),
      phase: random() * 6.28, speed: random() * 3 + 2,
    };
  });

  return (time: number) => {
    const boatX = ((width * 0.23 + time * Math.max(7, width / 70) + size) % (width + 2 * size)) - size;
    const boatY = horizon + depth * 0.48 + 1.3 * Math.sin(2.4 * time);
    // Restore only the band of sky crossed by the mast.
    const band = Math.min(horizon, size);
    ctx.drawImage(back, 0, back.height * (1 - band / horizon), back.width, back.height * band / horizon,
      0, horizon - band, width, band);
    ctx.fillStyle = sea;
    ctx.fillRect(0, horizon, width, height - horizon);
    for (const wave of waves) {
      const t = wave.phase + wave.speed * time;
      const dx = 0.15 * Math.sin(t);
      ctx.globalAlpha = wave.alpha * (0.65 + 0.35 * Math.cos(t));
      ctx.fillStyle = wave.color;
      ctx.fillRect(wave.x + wave.length * dx, horizon + wave.z * depth + dx * wave.weight * 3,
        wave.length, wave.weight);
    }
    for (const fleck of glints) {
      const t = fleck.phase + time * fleck.speed;
      const power = Math.max(0, Math.sin(t));
      if (!power) continue;
      ctx.globalAlpha = power * (1 - fleck.z) ** 2;
      ctx.fillStyle = power > 0.82 ? "#fffad5" : "#ffa360";
      ctx.fillRect(fleck.x + Math.cos(t) * 6, horizon + fleck.z * depth,
        fleck.length * power, 0.6 + fleck.z * 3);
    }
    // Reflect narrow strips of the sail, displacing them with the swell.
    for (let i = 0; i < 32; i++) {
      const sway = Math.sin(i * 7.2 + time * 2.6) * (i + 4) * 0.7;
      ctx.globalAlpha = 0.62 * (1 - i / 32) ** 2;
      ctx.drawImage(boat, 0, 432 - i * 13, 480, 10, boatX - size / 2 + sway, boatY + i * 2, size, 1.8);
    }
    ctx.globalAlpha = 1;
    ctx.save();
    ctx.translate(boatX, boatY);
    ctx.rotate(0.025 * Math.sin(time * 1.7));
    ctx.drawImage(boat, -size / 2, -size * 111 / 120, size, size);
    ctx.restore();
    ctx.globalAlpha = 0.5;
    ctx.fillStyle = texture;
    ctx.fillRect(0, horizon, width, height - horizon);
    ctx.globalAlpha = 1;
  };
}

export function sunset(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const section = canvas.parentElement!;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let draw: ((seconds: number) => void) | undefined;
  let visible = false;
  let seconds = 0;
  let last = 0;
  let frame = 0;

  function tick(now: number) {
    if (!last || now - last >= 1000 / 30 - 1) {
      if (last) seconds += Math.min(now - last, 100) / 1000;
      last = now;
      draw?.(seconds);
    }
    frame = requestAnimationFrame(tick);
  }

  function play() {
    cancelAnimationFrame(frame);
    last = 0;
    if (visible && draw && !document.hidden && !reduced.matches) frame = requestAnimationFrame(tick);
  }

  const resize = new ResizeObserver(() => {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    const space = parseFloat(getComputedStyle(section).paddingBottom);
    const scale = Math.min(devicePixelRatio, 2, 2400 / w);
    canvas.width = Math.round(w * scale);
    canvas.height = Math.round(h * scale);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    draw = painting(ctx, w, h, space, section.clientHeight - space * 0.54);
    draw(seconds);
    play();
  });

  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) resize.observe(canvas);
    else resize.unobserve(canvas);
    play();
  });
  observer.observe(canvas);
  reduced.addEventListener("change", play);
  document.addEventListener("visibilitychange", play);
}
