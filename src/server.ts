import express from "express";
import { WebSocketServer, WebSocket } from "ws";
import { createServer } from "http";
import { randomBytes } from "crypto";
import QRCode from "qrcode";
import { networkInterfaces } from "os";
import "dotenv/config";

interface ExtendedWebSocket extends WebSocket {
  playerId?: "player1" | "player2";
  roomId?: string;
}

interface MessageData {
  type: string;
  player?: string;
  direction?: string;
  origin?: string;
  roomId?: string;
}

interface Room {
  id: string;
  gameScreen: ExtendedWebSocket | null;
  players: {
    player1: ExtendedWebSocket | null;
    player2: ExtendedWebSocket | null;
  };
  aiMode: boolean;
}

const app = express();
const server = createServer(app);
const wss = new WebSocketServer({ server });

const isProduction = process.env.NODE_ENV === "production";
const publicDir = "public";

// CSP headers for production
if (isProduction) {
  app.use((_req, res, next) => {
    res.setHeader(
      "Content-Security-Policy",
      "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; connect-src 'self' ws: wss: http: https:; img-src 'self' data:;",
    );
    next();
  });
}

app.use(express.static(publicDir));

const rooms = new Map<string, Room>();

function safeParseMessage(raw: string): MessageData | null {
  try {
    const parsed: unknown = JSON.parse(raw);
    if (
      typeof parsed === "object" &&
      parsed !== null &&
      "type" in parsed &&
      typeof (parsed as { type: unknown }).type === "string"
    ) {
      return parsed as MessageData;
    }
    return null;
  } catch {
    return null;
  }
}

function safeSend(target: ExtendedWebSocket | null | undefined, payload: unknown): void {
  if (target && target.readyState === WebSocket.OPEN) {
    target.send(JSON.stringify(payload));
  }
}

function getRoomForSocket(ws: ExtendedWebSocket): Room | undefined {
  return ws.roomId ? rooms.get(ws.roomId) : undefined;
}

function resolveRoomForPlayer(requestedRoomId?: string): Room | undefined {
  if (requestedRoomId) {
    return rooms.get(requestedRoomId);
  }
  if (rooms.size === 1) {
    return rooms.values().next().value;
  }
  return undefined;
}

function getLocalIP(): string {
  const nets = networkInterfaces();
  for (const name of Object.keys(nets)) {
    const netList = nets[name];
    if (!netList) continue;

    for (const net of netList) {
      if (net.family === "IPv4" && !net.internal) {
        return net.address;
      }
    }
  }
  return "localhost";
}

wss.on("connection", (ws: ExtendedWebSocket) => {
  ws.on("message", (message: Buffer) => {
    const data = safeParseMessage(message.toString());
    if (!data) {
      safeSend(ws, { type: "error", message: "Invalid message format" });
      return;
    }

    if (data.type === "register_screen") {
      const roomId = data.roomId || randomBytes(4).toString("hex");
      const room: Room = {
        id: roomId,
        gameScreen: ws,
        players: { player1: null, player2: null },
        aiMode: false,
      };
      rooms.set(roomId, room);
      ws.roomId = roomId;

      const addr = server.address();
      const port = addr && typeof addr !== "string" ? addr.port : 3000;
      const ip = getLocalIP();

      const controllerPort = isProduction ? port : 5174;
      const domain =
        isProduction && process.env.BACKEND_URL
          ? process.env.BACKEND_URL
          : `http://${ip}:${controllerPort}`;
      const url = `${domain}/controller.html?room=${encodeURIComponent(roomId)}`;

      QRCode.toDataURL(url, { width: 300 }, (_err, qrCode) => {
        safeSend(ws, { type: "qr_code", qrCode, url });
      });
      return;
    }

    if (data.type === "register_player") {
      const room = resolveRoomForPlayer(data.roomId);
      if (!room) {
        safeSend(ws, { type: "error", message: "Room not found or expired" });
        return;
      }

      const playerId = !room.players.player1
        ? "player1"
        : !room.players.player2 && !room.aiMode
          ? "player2"
          : null;

      if (!playerId) {
        safeSend(ws, { type: "error", message: "Game is full" });
        return;
      }

      room.players[playerId] = ws;
      ws.playerId = playerId;
      ws.roomId = room.id;
      safeSend(ws, { type: "assigned", player: playerId });

      if (playerId === "player1") {
        safeSend(room.gameScreen, { type: "player1_connected" });
      } else {
        safeSend(room.gameScreen, { type: "start_game" });
        safeSend(room.players.player1, { type: "game_start" });
      }
      return;
    }

    const room = getRoomForSocket(ws);
    if (!room) return;

    if (data.type === "game_ended") {
      safeSend(room.players.player1, { type: "game_ended" });
      safeSend(room.players.player2, { type: "game_ended" });
      return;
    }

    if (data.type === "start_vs_ai") {
      room.aiMode = true;
      safeSend(room.gameScreen, { type: "enable_ai" });
      safeSend(room.gameScreen, { type: "start_game" });
      return;
    }

    if (data.type === "move") {
      safeSend(room.gameScreen, {
        type: "player_move",
        player: ws.playerId,
        direction: data.direction,
      });
      return;
    }

    if (data.type === "restart_game") {
      safeSend(room.gameScreen, { type: "restart_game", aiMode: room.aiMode });
      safeSend(room.players.player1, { type: "game_restarted" });
      safeSend(room.players.player2, { type: "game_restarted" });
      return;
    }

    if (data.type === "wait_for_players") {
      room.aiMode = false;
      safeSend(room.gameScreen, { type: "show_qr" });
      safeSend(room.players.player1, { type: "game_restarted" });
      safeSend(room.players.player2, { type: "game_restarted" });
    }
  });

  ws.on("close", () => {
    const room = getRoomForSocket(ws);
    if (!room) return;

    const playerId = ws.playerId;
    if (playerId && room.players[playerId] === ws) {
      room.players[playerId] = null;
      safeSend(room.gameScreen, { type: "player_disconnected", player: playerId });
    }

    if (ws === room.gameScreen) {
      safeSend(room.players.player1, { type: "error", message: "Game screen disconnected" });
      safeSend(room.players.player2, { type: "error", message: "Game screen disconnected" });
      rooms.delete(room.id);
      return;
    }

    if (!room.players.player1 && !room.players.player2 && room.gameScreen) {
      safeSend(room.gameScreen, { type: "all_players_disconnected" });
      room.aiMode = false;
    }
  });
});

const PORT = process.env.PORT || 3000;

server.listen(PORT, () => {
  const ip = getLocalIP();
  const env = isProduction ? "production" : "development";
  console.log(`🎮 Server running at http://${ip}:${PORT}`);

  if (!isProduction) {
    console.log(
      `📱 Open http://${ip}:5173 on your computer (Vite dev server with hot reload)`,
    );
  } else {
    console.log(`📱 Open https://${process.env.BACKEND_URL} on your computer`);
  }

  console.log(`🔧 Environment: ${env}`);
});
