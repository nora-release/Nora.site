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
