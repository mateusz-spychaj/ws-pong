// ---------------------------------------------------------------------------
// ScoreBoard Component - Displays player scores
// ---------------------------------------------------------------------------

interface ScoreBoardProps {
  player1Score: number;
  player2Score: number;
  showPlayer1?: boolean;
  showPlayer2?: boolean;
  className?: string;
}

export default function ScoreBoard({
  player1Score,
  player2Score,
  showPlayer1 = true,
  showPlayer2 = true,
  className,
}: ScoreBoardProps) {
  return (
    <div className={className || "my-[10px] text-[28px] tracking-wider"}>
      {showPlayer1 && (
        <span className="font-bold text-[#ff4444] drop-shadow-[3px_3px_0_#000]">
          P1:{String(player1Score).padStart(2, "0")}
        </span>
      )}
      {showPlayer1 && showPlayer2 && <span className="mx-4 text-white">-</span>}
      {showPlayer2 && (
        <span className="font-bold text-[#4477ff] drop-shadow-[3px_3px_0_#000]">
          P2:{String(player2Score).padStart(2, "0")}
        </span>
      )}
    </div>
  );
}
