// ---------------------------------------------------------------------------
// GameCanvas Component - Canvas wrapper with proper sizing
// ---------------------------------------------------------------------------

import { forwardRef } from "react";
import { CANVAS_WIDTH, CANVAS_HEIGHT } from "../gameCore";

interface GameCanvasProps {
  className?: string;
}

const GameCanvas = forwardRef<HTMLCanvasElement, GameCanvasProps>(
  ({ className }, ref) => {
    return (
      <canvas
        ref={ref}
        width={CANVAS_WIDTH}
        height={CANVAS_HEIGHT}
        className={
          className ||
          "pixel-canvas pixel-box mx-auto my-[16px] bg-[#0b0c18] w-full max-w-[800px] h-auto"
        }
      />
    );
  },
);

GameCanvas.displayName = "GameCanvas";

export default GameCanvas;
