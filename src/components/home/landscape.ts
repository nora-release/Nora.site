// The product tour uses crops of the opening painting. The first two
// numbers locate the upper left of the crop in the drawing's coordinates.
const shots = {
  projects: [584, 234, 442],
  changes: [598, 431, 260],
  model: [224, 195, 437],
} as const;

export function showRidge(paper: HTMLCanvasElement) {
  const resize = new ResizeObserver((entries) => {
    for (const entry of entries) {
      const canvas = entry.target as HTMLCanvasElement;
      const { width: w, height: h } = entry.contentRect;
      if (!w || !h) continue;
      const scene = canvas.dataset.ridge!;
      const aspect = w / h;
      const ratio = Math.min(window.devicePixelRatio, 2, 2400 / w);
      canvas.width = Math.round(w * ratio);
      canvas.height = Math.round(h * ratio);
      const ctx = canvas.getContext("2d", { alpha: false });
      if (!ctx) continue;

      const shot = shots[scene as keyof typeof shots];
      if (shot) {
        const [x, y, rows] = shot;
        ctx.drawImage(paper, x * 2, y * 2, rows * aspect * 2, rows * 2, 0, 0, canvas.width, canvas.height);
      } else if (scene === "terminal") {
        // Keep the trail below the copy and to the left of the command.
        const rows = Math.min(520, 710 / aspect);
        const columns = rows * aspect;
        const left = 725 - columns * 0.23;
        const top = 388 - rows * 0.72;
        ctx.drawImage(paper, left * 2, top * 2, columns * 2, rows * 2, 0, 0, canvas.width, canvas.height);
      }
    }
  });
  const reveal = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      reveal.unobserve(entry.target);
      resize.observe(entry.target);
    }
  }, { rootMargin: "600px 0px" });
  document.querySelectorAll("[data-ridge]").forEach((canvas) => reveal.observe(canvas));
}
