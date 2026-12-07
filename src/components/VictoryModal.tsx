// ---------------------------------------------------------------------------
// VictoryModal Component - Displays winner overlay
// ---------------------------------------------------------------------------

import ScoreBoard from "./ScoreBoard";

interface VictoryModalProps {
  winner: "player1" | "player2";
  player1Score: number;
  player2Score: number;
  onPlayAgain?: () => void;
}

export default function VictoryModal({
  winner,
  player1Score,
  player2Score,
  onPlayAgain,
}: VictoryModalProps) {
  return (
    <div className="fixed left-0 top-0 z-50 flex h-full w-full items-center justify-center bg-black/85">
      <div
        className="pixel-box bg-[#14162b] text-center"
        style={{ padding: "48px 56px" }}
      >
        <h1 className="mb-8 text-4xl font-bold text-fieldline drop-shadow-[4px_4px_0_#000]">
          VICTORY!
        </h1>
        <p className="mb-4 text-xl text-[#eeeeee]">
          PLAYER{" "}
          <span
            className={
              winner === "player1" ? "text-[#ff4444]" : "text-[#4477ff]"
            }
          >
            {winner === "player1" ? "RED" : "BLUE"}
          </span>{" "}
          WINS!
        </p>
        <div className="mt-8 text-3xl font-bold">
          <ScoreBoard player1Score={player1Score} player2Score={player2Score} />
        </div>
        {onPlayAgain && (
          <button
            onClick={onPlayAgain}
            className="pixel-btn mt-8 bg-fieldline px-8 py-4 text-lg font-bold text-[#0b0c18] hover:bg-[#00dd77]"
          >
            PLAY AGAIN
          </button>
        )}
      </div>
    </div>
  );
}
