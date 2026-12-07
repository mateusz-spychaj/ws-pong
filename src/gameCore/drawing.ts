// ---------------------------------------------------------------------------
// Game Drawing - Canvas rendering functions
// ---------------------------------------------------------------------------

import { GameState } from "./types";
import { COLORS } from "./constants";

export function draw(
  canvas: HTMLCanvasElement,
  ctx: CanvasRenderingContext2D,
  game: GameState,
): void {
  const px = 4;
  const snap = (v: number) => Math.round(v / px) * px;

  // Background
  ctx.fillStyle = COLORS.background;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle 16px pixel-art court dots
  ctx.fillStyle = "rgba(0, 255, 136, 0.08)";
  for (let gx = 16; gx < canvas.width; gx += 32) {
    for (let gy = 16; gy < canvas.height; gy += 32) {
      ctx.fillRect(gx, gy, 2, 2);
    }
  }

  // Pixel-art dashed center line (chunky blocks)
  const midY = snap(canvas.height / 2) - 4;
  ctx.fillStyle = COLORS.fieldLine;
  for (let x = 8; x < canvas.width - 8; x += 24) {
    ctx.fillRect(x, midY, 12, 6);
  }

  // Corner pixel brackets
  const corner = 16;
  ctx.fillStyle = "rgba(0, 255, 136, 0.45)";
  ctx.fillRect(8, 8, corner, 4);
  ctx.fillRect(8, 8, 4, corner);
  ctx.fillRect(canvas.width - 8 - corner, 8, corner, 4);
  ctx.fillRect(canvas.width - 12, 8, 4, corner);
  ctx.fillRect(8, canvas.height - 12, corner, 4);
  ctx.fillRect(8, canvas.height - 8 - corner, 4, corner);
  ctx.fillRect(canvas.width - 8 - corner, canvas.height - 12, corner, 4);
  ctx.fillRect(canvas.width - 12, canvas.height - 8 - corner, 4, corner);

  // Pixelated bevelled paddle helper
  const drawPixelPaddle = (
    rawX: number,
    rawY: number,
    w: number,
    h: number,
    baseColor: string,
    highlightColor: string,
    shadowColor: string,
  ) => {
    const x = snap(rawX);
    const y = snap(rawY);
    const pw = snap(w);
    const ph = snap(h);

    ctx.fillStyle = baseColor;
    ctx.fillRect(x, y, pw, ph);
    // Top pixel highlight
    ctx.fillStyle = highlightColor;
    ctx.fillRect(x + 4, y, pw - 8, 3);
    // Bottom pixel shadow
    ctx.fillStyle = shadowColor;
    ctx.fillRect(x + 4, y + ph - 3, pw - 8, 3);
    // Stepped pixel end caps
    ctx.fillStyle = highlightColor;
    ctx.fillRect(x, y + 3, 4, ph - 6);
    ctx.fillRect(x + pw - 4, y + 3, 4, ph - 6);
  };

  drawPixelPaddle(
    game.paddle1.x,
    game.paddle1.y,
    game.paddle1.width,
    game.paddle1.height,
    COLORS.player1,
    "#ff8888",
    "#991111",
  );

  drawPixelPaddle(
    game.paddle2.x,
    game.paddle2.y,
    game.paddle2.width,
    game.paddle2.height,
    COLORS.player2,
    "#88aaff",
    "#112299",
  );

  // Classic square pixel-art ball with corner shine
  const size = Math.max(12, snap(game.ball.radius * 2));
  const bx = snap(game.ball.x - size / 2);
  const by = snap(game.ball.y - size / 2);

  ctx.fillStyle = "rgba(0, 255, 136, 0.25)";
  ctx.fillRect(bx - 2, by - 2, size + 4, size + 4);
  ctx.fillStyle = COLORS.ball;
  ctx.fillRect(bx, by, size, size);
  ctx.fillStyle = "#a7f3d0";
  ctx.fillRect(bx + 2, by + 2, 4, 4);
}
