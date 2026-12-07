// ---------------------------------------------------------------------------
// Controller Page - Mobile controller with WebSocket integration
// ---------------------------------------------------------------------------

import { useEffect, useState, useCallback } from "react";
import { useWebSocket } from "../hooks";
import { ControllerMessage } from "../network";
import Button from "../components/Button";

const PLAYER_CONFIG = {
  player1: { name: "Red", color: "#ff4444" },
  player2: { name: "Blue", color: "#4444ff" },
};

export default function Controller() {
  const [status, setStatus] = useState("Connecting...");
  const [showControls, setShowControls] = useState(false);
  const [showModeSelection, setShowModeSelection] = useState(false);
  const [playerColor, setPlayerColor] = useState("");
  const [playerName, setPlayerName] = useState("");
  const [gameEnded, setGameEnded] = useState(false);
  const [isDisconnected, setIsDisconnected] = useState(false);
  const [isLandscape, setIsLandscape] = useState(
    () => window.innerWidth > window.innerHeight,
  );

  useEffect(() => {
    const checkOrientation = () =>
      setIsLandscape(window.innerWidth > window.innerHeight);

    window.addEventListener("resize", checkOrientation);
    window.addEventListener("orientationchange", checkOrientation);

    return () => {
      window.removeEventListener("resize", checkOrientation);
      window.removeEventListener("orientationchange", checkOrientation);
    };
  }, []);

  const handleMessage = useCallback((data: ControllerMessage) => {
    switch (data.type) {
      case "assigned": {
        const config = PLAYER_CONFIG[data.player];
        setStatus("You are ");
        setPlayerName(config.name);
        setPlayerColor(config.color);
        if (data.player === "player1") {
          setShowModeSelection(true);
        } else {
          setShowControls(true);
        }
        break;
      }
      case "error":
        setStatus(data.message || "Error occurred ");
        break;
      case "game_ended":
        setGameEnded(true);
        break;
      case "game_restarted":
        setGameEnded(false);
        break;
      case "game_start":
        setShowControls(true);
        setStatus("You are ");
        break;
    }
  }, []);

  const { send, disconnect } = useWebSocket({
    type: "player",
    onMessage: handleMessage,
  });

  const sendMove = (direction: "left" | "right" | "stop") => {
    send({ type: "move", direction });
  };

  const handleExit = () => {
    disconnect();
    setStatus("Disconnected ");
    setShowControls(false);
    setIsDisconnected(true);
  };

  const handlePlayVsPC = () => {
    send({ type: "start_vs_ai" });
    setShowModeSelection(false);
    setShowControls(true);
  };

  const handleWaitForPlayer = () => {
    setShowModeSelection(false);
    setStatus("Waiting for second player... ");
  };

  const handlePlayAgain = () => {
    send({ type: "restart_game" });
  };

  const handleWaitForPlayers = () => {
    send({ type: "wait_for_players" });
    setGameEnded(false);
    setShowControls(false);
    setShowModeSelection(true);
  };

  const renderActionButton = (
    text: string,
    onClick: () => void,
    variant: "default" | "secondary" = "default",
    landscape = true,
  ) => (
    <Button
      onClick={onClick}
      variant={variant}
      size="lg"
      className={`pixel-btn ${landscape ? "h-full" : "py-8"} flex-1 ${variant === "default" ? "bg-fieldline text-[#0b0c18] hover:bg-[#00dd77]" : "bg-[#252748] text-white hover:bg-[#353864]"} text-${landscape ? "2xl" : "lg"} font-bold`}
    >
      {text}
    </Button>
  );

  return (
    <div
      className="pixel-grid-bg p-4 flex h-[100dvh] select-none flex-col items-center justify-center text-fieldline"
      style={{ touchAction: "none" }}
    >
      {!isLandscape && (
        <div className="left-0 top-0 z-10 flex h-2/3 w-2/3 flex-col items-center justify-center p-4">
          <svg
            className="pixel-canvas animate-gentle-rotate mb-5 h-20 w-20 text-fieldline"
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="currentColor"
            shapeRendering="crispEdges"
          >
            {/* Pixel-art rotating smartphone */}
            <rect x="7" y="2" width="10" height="2" />
            <rect x="7" y="20" width="10" height="2" />
            <rect x="5" y="4" width="2" height="16" />
            <rect x="17" y="4" width="2" height="16" />
            <rect x="10" y="5" width="4" height="1" opacity="0.7" />
            <rect x="8" y="7" width="8" height="10" opacity="0.18" />
            <rect x="11" y="18" width="2" height="1" />
          </svg>
          <p className="text-center text-sm sm:text-base leading-relaxed text-fieldline drop-shadow-[2px_2px_0_#000]">
            ROTATE DEVICE TO LANDSCAPE
          </p>
        </div>
      )}

      <div className="mb-4 text-center text-sm sm:text-lg text-indigo-300 drop-shadow-[2px_2px_0_#000]">
        {status}
        {playerName && <span style={{ color: playerColor }}>{playerName}</span>}
        {playerName && " Player"}
      </div>

      {showModeSelection && isLandscape && (
        <div className="flex h-1/2 w-full flex-col items-center gap-6">
          <div className="mb-2 text-center text-base text-white">
            CHOOSE MODE:
          </div>
          <div className="flex h-full w-full gap-4">
            <Button
              onClick={handlePlayVsPC}
              variant="default"
              size="lg"
              className="pixel-btn h-full flex-1 bg-fieldline text-lg sm:text-2xl font-bold text-[#0b0c18] hover:bg-[#00dd77]"
            >
              PLAY VS PC
            </Button>
            <Button
              onClick={handleWaitForPlayer}
              variant="secondary"
              size="lg"
              className="pixel-btn h-full flex-1 bg-[#252748] text-lg sm:text-2xl font-bold text-white hover:bg-[#353864]"
            >
              WAIT FOR P2
            </Button>
          </div>
        </div>
      )}

      {showControls && isLandscape && !gameEnded && (
        <div className="flex w-full flex-grow flex-col gap-4 px-8">
          <div className="flex flex-grow gap-4">
            {["left", "right"].map((dir) => (
              <Button
                key={dir}
                onTouchStart={(e) => {
                  e.preventDefault();
                  sendMove(dir as "left" | "right");
                }}
                onTouchEnd={(e) => {
                  e.preventDefault();
                  sendMove("stop");
                }}
                onMouseDown={() => sendMove(dir as "left" | "right")}
                onMouseUp={() => sendMove("stop")}
                variant="outline"
                size="lg"
                className="pixel-btn h-full flex-1 text-6xl"
                style={{ backgroundColor: playerColor, borderColor: "#000000" }}
              >
                {dir === "left" ? "◀" : "▶"}
              </Button>
            ))}
          </div>

          <Button
            onClick={handleExit}
            variant="destructive"
            size="lg"
            className="pixel-btn h-[10vh] w-full bg-[#FF0000] text-sm font-bold hover:bg-[#dd0000]"
          >
            EXIT
          </Button>
        </div>
      )}

      {gameEnded && (
        <div className={`${isLandscape ? "flex h-1/2 w-full flex-grow items-center justify-center" : "mt-8 flex w-full"} gap-4 px-8`}>
          {renderActionButton("Play Again", handlePlayAgain, "default", isLandscape)}

        </div>
      )}

      {isDisconnected && (
        <div className={`${isLandscape ? "flex h-1/2 w-full flex-grow items-center justify-center" : "mt-8 flex w-full"} gap-4 px-8`}>
          {renderActionButton("Play Again", () => window.location.reload(), "default", isLandscape)}
        </div>
      )}
    </div>
  );
}
