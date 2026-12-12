type Paint = string | CanvasGradient;
export type Brush = CanvasRenderingContext2D;

export function gradient(ctx: Brush, x: number, y: number, x2: number, y2: number, ...colors: string[]) {
  const ramp = ctx.createLinearGradient(x, y, x2, y2);
  colors.forEach((color, i) => ramp.addColorStop(i / (colors.length - 1), color));
  return ramp;
}

export function fill(ctx: Brush, color: Paint, d: string) {
  ctx.fillStyle = color;
  ctx.fill(new Path2D(d));
}

export function stroke(ctx: Brush, color: Paint, size: number, d: string) {
  ctx.lineWidth = size;
  ctx.strokeStyle = color;
  ctx.stroke(new Path2D(d));
}

export function generator() {
  let seed = 682;
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

// Keep the dots far enough apart to stay distinct. Wrap both axes so the
// same pattern works for a single object or a tiled landscape.
export function paperGrain(random: () => number, tile = 128) {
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
  return { points, tile };
}

export function dab(ctx: Brush, color: Paint, x: number, y: number, radius: number) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
}
