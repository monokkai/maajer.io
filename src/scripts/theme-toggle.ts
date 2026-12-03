// Navbar invert toggle with a pixel-wave transition: square "pixels" ripple out from the icon
// in a dithered order (bright leading edge in the new text colour), cover the page in the new
// background, the theme flips underneath, then the same wave dissolves to reveal it.

type Theme = "light" | "invert";

const KEY = "theme";
const COLORS: Record<Theme, { bg: string; fg: string }> = {
  light: { bg: "#fdfcf9", fg: "#1e3a5f" },
  invert: { bg: "#202023", fg: "rgba(255, 255, 255, 0.92)" },
};
const BAYER4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const PIXEL = 16;
const SPREAD = 340;
const JITTER = 90;
const EDGE = 60;

const root = document.documentElement;
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
let running = false;

const current = (): Theme =>
  root.classList.contains("theme-invert") ? "invert" : "light";

function syncButtons() {
  const inverted = current() === "invert";
  const label = inverted ? "Switch back to light colors" : "Invert colors";
  document
    .querySelectorAll<HTMLButtonElement>("[data-theme-toggle]")
    .forEach(button => {
      button.setAttribute("aria-pressed", String(inverted));
      button.setAttribute("aria-label", label);
      button.title = label;
    });
}

function apply(theme: Theme) {
  root.classList.toggle("theme-invert", theme === "invert");
  try {
    localStorage.setItem(KEY, theme);
  } catch {
    /* private mode: still switches for this page view */
  }
  syncButtons();
}

function pixelWave(
  originX: number,
  originY: number,
  next: Theme,
  onCovered: () => void
) {
  const width = window.innerWidth;
  const height = window.innerHeight;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(width * dpr);
  canvas.height = Math.ceil(height * dpr);
  canvas.setAttribute("aria-hidden", "true");
  Object.assign(canvas.style, {
    position: "fixed",
    inset: "0",
    width: `${width}px`,
    height: `${height}px`,
    zIndex: "9999",
    pointerEvents: "none",
  });
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    onCovered();
    running = false;
    return;
  }
  document.body.appendChild(canvas);
  ctx.scale(dpr, dpr);

  const cols = Math.ceil(width / PIXEL);
  const rows = Math.ceil(height / PIXEL);
  const maxDist = Math.max(
    Math.hypot(originX, originY),
    Math.hypot(width - originX, originY),
    Math.hypot(originX, height - originY),
    Math.hypot(width - originX, height - originY)
  );
  const blocks: { x: number; y: number; delay: number }[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = c * PIXEL;
      const y = r * PIXEL;
      const dist =
        Math.hypot(x + PIXEL / 2 - originX, y + PIXEL / 2 - originY) / maxDist;
      const dither = (BAYER4[(r % 4) * 4 + (c % 4)] ?? 0) / 16;
      blocks.push({ x, y, delay: dist * SPREAD + dither * JITTER });
    }
  }
  blocks.sort((a, b) => a.delay - b.delay);

  const { bg, fg } = COLORS[next];
  let phase: "cover" | "reveal" = "cover";
  let start = performance.now();
  let edge = 0;
  let settled = 0;
  let done = false;

  const finish = () => {
    if (done) return;
    done = true;
    if (phase === "cover") onCovered();
    canvas.remove();
    running = false;
  };
  // Safety net: if frames stop (background tab, power saving), still switch the theme.
  const fallback = window.setTimeout(
    finish,
    2 * (SPREAD + JITTER + EDGE) + 500
  );

  const frame = (now: number) => {
    if (done) return;
    const t = now - start;
    ctx.fillStyle = fg;
    while (edge < blocks.length && (blocks[edge]?.delay ?? Infinity) <= t) {
      const b = blocks[edge++]!;
      ctx.fillRect(b.x, b.y, PIXEL, PIXEL);
    }
    ctx.fillStyle = bg;
    while (
      settled < blocks.length &&
      (blocks[settled]?.delay ?? Infinity) + EDGE <= t
    ) {
      const b = blocks[settled++]!;
      if (phase === "cover") ctx.fillRect(b.x, b.y, PIXEL, PIXEL);
      else ctx.clearRect(b.x, b.y, PIXEL, PIXEL);
    }
    if (settled >= blocks.length) {
      if (phase === "cover") {
        onCovered();
        phase = "reveal";
        start = now;
        edge = 0;
        settled = 0;
      } else {
        window.clearTimeout(fallback);
        finish();
        return;
      }
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

function onToggle(event: MouseEvent) {
  if (running) return;
  const next: Theme = current() === "invert" ? "light" : "invert";
  if (reducedMotion.matches) {
    apply(next);
    return;
  }
  running = true;
  const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
  pixelWave(rect.left + rect.width / 2, rect.top + rect.height / 2, next, () =>
    apply(next)
  );
}

document
  .querySelectorAll<HTMLButtonElement>("[data-theme-toggle]")
  .forEach(button => {
    button.addEventListener("click", onToggle);
  });
syncButtons();
