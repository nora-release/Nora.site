import { type Brush, dab, fill, generator, paperGrain, stroke } from "./paint";

function wash(ctx: Brush, top: number, bottom: number, stops: [number, string][]) {
  const colors = ctx.createLinearGradient(0, top, 0, bottom);
  for (const [position, color] of stops) colors.addColorStop(position, color);
  return colors;
}

// The paths are a colour map for the dots, never painted directly on the sea.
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
  stroke(ctx, navy, 0.6, "M-41 -6L0 -102L46 -7");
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

  // Fit a denser patch of the ridge's grain into the small silhouette so
  // there are enough points to pick out the mast and rigging.
  const colors = ctx.getImageData(0, 0, image.width, image.height).data;
  const random = generator();
  const { points, tile } = paperGrain(random, 210);
  const scale = image.width / tile;
  ctx.resetTransform();
  ctx.clearRect(0, 0, image.width, image.height);
  ctx.scale(scale, scale);
  for (let i = 0; i < points.length; i += 2) {
    const x = points[i];
    const y = points[i + 1];
    const drift = 1.6 + random() ** 6 * 7;
    const sx = Math.floor((x + (random() - 0.5) * drift) * scale);
    const sy = Math.floor((y + (random() - 0.5) * drift) * scale);
    if (sx < 0 || sx >= image.width || sy < 0 || sy >= image.height) continue;
    const offset = 4 * (sy * image.width + sx);
    if (colors[offset + 3] < 100) continue;
    const tint = Math.round((random() - 0.5) * 50);
    const radius = (colors[offset] < 100 ? 1.17 : 1.1) + random() * 0.4;
    dab(ctx, `rgb(${colors[offset] + tint} ${colors[offset + 1] + tint} ${colors[offset + 2] + tint})`, x, y, radius);
  }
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
    const size = radius * (0.4 + random() * 2.1);
    for (let j = 0; j < 35; j++) {
      const t = random() * 2 - 1;
      const thickness = (1 - t * t) * size * 0.08;
      ctx.fillStyle = j < 26 ? "#79598337" : "#ffd3a976";
      ctx.fillRect(x + t * size, top + t * size * 0.034 + thickness * (random() - (j < 26 ? 0.9 : 0.1)),
        size * random() * 0.5, 0.65 + random() * 1.65);
    }
  }
}

function measure(canvas: HTMLCanvasElement) {
  const { clientWidth: width, clientHeight: height } = canvas;
  const section = canvas.parentElement!;
  const space = parseFloat(getComputedStyle(section).paddingBottom);
  const depth = space * 0.54;
  return {
    width, height, depth,
    scale: Math.min(devicePixelRatio, 2, 2400 / width),
    sun: width * (width < 640 ? 0.64 : 0.59),
    radius: Math.min(width * 0.078, space * 0.125),
    horizon: section.clientHeight - depth,
    size: Math.min(space * 0.48, width * 0.245),
  };
}

type Scene = ReturnType<typeof measure>;

// Sample the colours of the sky and water just once. The sun, the cloud
// edges and the horizon all break up into the same marks as the sails.
async function seascape(scene: Scene, signal: AbortSignal) {
  const { width, height, scale, horizon, depth, sun, radius } = scene;
  const back = document.createElement("canvas");
  back.width = Math.round(width * scale);
  back.height = Math.round(height * scale);
  const paper = back.getContext("2d", { alpha: false })!;
  paper.scale(scale, scale);
  paintSky(paper, width, horizon, sun, radius);
  const bottom = horizon + depth * 1.7;
  paper.fillStyle = wash(paper, horizon, bottom, [
    [0, "#c69191"], [0.07, "#8179a0"], [0.22, "#385e95"],
    [0.45, "#184477"], [0.77, "#0d2d54"], [1, "#0a1c34"],
  ]);
  paper.fillRect(0, horizon, width, back.height / scale);
  const reflection = paper.createRadialGradient(sun, horizon, 0, sun, horizon, radius * 2.6);
  reflection.addColorStop(0, "#ffbe6eec");
  reflection.addColorStop(0.5, "#ff986436");
  reflection.addColorStop(1, "#ff926000");
  paper.fillStyle = reflection;
  paper.fillRect(0, horizon, width, depth);
  const colors = paper.getImageData(0, 0, back.width, back.height).data;

  // A darker ground peeks through the small gaps between the dots.
  paper.fillStyle = wash(paper, 0, bottom, [
    [0, "#0e305e"], [0.65 * horizon / bottom, "#2a5998"],
    [0.9 * horizon / bottom, "#c58088"], [horizon / bottom, "#ff9657"],
    [(horizon + depth * 0.16) / bottom, "#56538d"], [1, "#0a1c34"],
  ]);
  paper.fillRect(0, 0, width, back.height / scale);
  const glow = paper.createRadialGradient(sun, horizon - radius, 0, sun, horizon - radius, 1.8 * radius);
  glow.addColorStop(0, "#ffefac");
  glow.addColorStop(0.6, "#ffbb50cb");
  glow.addColorStop(1, "#ffae3b00");
  paper.fillStyle = glow;
  paper.fillRect(0, 0, width, bottom);
  const random = generator();
  const { points, tile } = paperGrain(random);
  const unit = Math.max(1, width / 1130, bottom / 685);
  let start = performance.now();
  for (let top = 0; top < bottom; top += tile * unit) {
    for (let left = 0; left < width; left += tile * unit) {
      // Leave time for scrolling, and drop an outdated painting on resize.
      if (performance.now() - start > 7) {
        await new Promise(requestAnimationFrame);
        if (signal.aborted) return;
        start = performance.now();
      }
      for (let i = 0; i < points.length; i += 2) {
        const x = left + points[i] * unit;
        const y = top + points[i + 1] * unit;
        if (x > width || y > bottom) continue;
        const drift = unit * (2 + random() ** 5 * 9);
        const sx = Math.floor((x + (random() - 0.5) * drift) * scale);
        const sy = Math.floor((y + (random() - 0.5) * drift) * scale);
        if (sx < 0 || sx >= back.width || sy < 0 || sy >= back.height) continue;
        const offset = 4 * (sy * back.width + sx);
        const light = Math.max(0, 1 - Math.abs(horizon - y) / depth);
        const fade = Math.min(1, (bottom - y) / depth);
        const tint = (random() - 0.5) * (15 + 28 * light) * fade;
        const warmth = (random() - 0.5) * (8 + 28 * light) * fade;
        const r = Math.round(colors[offset] + tint + warmth);
        const g = Math.round(colors[offset + 1] + tint);
        const b = Math.round(colors[offset + 2] + tint - warmth);
        const dot = (colors[offset + 1] > 231 ? 1.13 : 0.96) + random() * 0.4;
        dab(paper, `rgb(${r} ${g} ${b})`, x, y, dot * unit);
      }
    }
  }
  return back;
}

// A ripple is a short cluster of dots. Stamp it at different depths, varying
// its brightness with the swell instead of regenerating the grain every frame.
function ripple(color: string, count: number) {
  const image = document.createElement("canvas");
  image.width = count * 4 + 4;
  image.height = 10;
  const ctx = image.getContext("2d")!;
  const random = generator();
  for (let i = 0; i < count; i++) {
    dab(ctx, color, 4 + i * 4, 3 + random() * 4, 1.1 + random() * 1.8);
  }
  return image;
}

function painting(ctx: Brush, scene: Scene, back: HTMLCanvasElement, boat: HTMLCanvasElement) {
  const { width, scale, horizon, depth, sun, radius, size } = scene;
  const random = generator();
  ctx.canvas.width = back.width;
  ctx.canvas.height = back.height;
  ctx.drawImage(back, 0, 0);
  ctx.scale(scale, scale);

  const ink = ripple("#081d49", 12);
  const sky = ripple("#8cbafa", 9);
  const peach = ripple("#ffc597", 7);
  const gold = ripple("#ffae60", 4);
  const glint = ripple("#fffbd0", 3);
  const waves = Array.from({ length: Math.round(width * 1.65) }, () => {
    const z = 1.55 * random() ** 1.8;
    const brush = random() < 0.55 ? ink : z < 0.22 ? peach : sky;
    return {
      brush, x: random() * width, y: horizon + z * depth,
      phase: random() * 6.28, speed: 0.8 + random() * 2,
      alpha: (0.22 + random() * 0.7) * (1 - z / 1.55) ** 2,
      scale: (0.32 + z * 0.9) * (0.6 + random() * 0.8),
    };
  });
  const glints = Array.from({ length: 720 }, () => {
    const z = random() ** 2;
    return {
      brush: random() < 0.6 ? glint : gold,
      x: sun + (random() + random() - 1) * radius * (1.5 + z * 3.4),
      y: horizon + z * depth, alpha: (1 - z) ** 1.55,
      scale: (0.45 + z * 0.78) * (0.5 + random()),
      phase: random() * 6.28, speed: random() * 2.5 + 1.8,
    };
  });

  // Only the band crossed by the sails and moving water needs repainting.
  const top = Math.floor((horizon - size) * scale);
  const rows = Math.ceil((horizon + depth * 1.65) * scale) - top;
  const waterline = horizon + depth * 0.48;
  const stripHeight = 2;
  return (time: number) => {
    const boatX = ((width * 0.23 + time * Math.max(7, width / 70) + size) % (width + 2 * size)) - size;
    const boatY = waterline + 1.3 * Math.sin(2.4 * time);
    ctx.drawImage(back, 0, top, back.width, rows, 0, top / scale, back.width / scale, rows / scale);
    ctx.save();
    for (const wave of waves) {
      const t = wave.phase + wave.speed * time;
      const dx = Math.sin(t) * wave.scale;
      ctx.globalAlpha = wave.alpha * (0.65 + 0.35 * Math.cos(t));
      ctx.drawImage(wave.brush, wave.x + dx * 5, wave.y + dx,
        wave.brush.width * wave.scale, 8 * wave.scale);
    }
    for (const fleck of glints) {
      const t = fleck.phase + time * fleck.speed;
      const power = (Math.sin(t) + 1) / 2;
      ctx.globalAlpha = power ** 2 * fleck.alpha;
      ctx.drawImage(fleck.brush, fleck.x + Math.cos(t) * 4 - fleck.brush.width * fleck.scale / 2, fleck.y,
        fleck.brush.width * fleck.scale, 9 * fleck.scale);
    }
    // Anchor the strips to the water and keep them touching. Subpixel gaps
    // would otherwise open and close in unison as the boat bobs.
    ctx.imageSmoothingQuality = "high";
    for (let i = 0; i < 32; i++) {
      const sway = Math.sin(i * 7.2 + time * 2.6) * (i + 4) * 0.7;
      ctx.globalAlpha = 0.56 * (1 - i / 32) ** 2;
      ctx.drawImage(boat, 0, 432 - i * 13, 480, 10,
        boatX - size / 2 + sway, waterline + i * stripHeight, size, stripHeight);
    }
    ctx.globalAlpha = 1;
    ctx.translate(boatX, boatY);
    ctx.rotate(0.025 * Math.sin(time * 1.7));
    ctx.drawImage(boat, -size / 2, -size * 111 / 120, size, size);
    ctx.restore();
  };
}

export function sunset(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  // Generate the dots once so they move with the boat and its reflection.
  let boat: HTMLCanvasElement | undefined;
  let pending: AbortController | undefined;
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

  const resize = new ResizeObserver(async () => {
    pending?.abort();
    const scene = measure(canvas);
    if (!scene.width || !scene.height) return;
    pending = new AbortController();
    const back = await seascape(scene, pending.signal);
    if (!back) return;
    boat ??= sailboat();
    draw = painting(ctx, scene, back, boat);
    draw(seconds);
    play();
  });

  // Start the painting just before the footer enters view. Keep it on
  // return visits, and animate only while it is actually visible.
  const prepare = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    prepare.disconnect();
    resize.observe(canvas);
  }, { rootMargin: "800px 0px" });
  prepare.observe(canvas);

  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    play();
  });
  observer.observe(canvas);
  reduced.addEventListener("change", play);
  document.addEventListener("visibilitychange", play);
}
