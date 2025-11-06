import { WebSocketServer, WebSocket } from "ws";
import { Game } from "./game"; // chess-core
import { v4 as uuidv4 } from "uuid";

interface PlayerConnection {
    ws: WebSocket;
    playerId: number;
    gameId?: string;
}

interface GameSession {
    id: string;
    white: PlayerConnection;
    black?: PlayerConnection;
    game: Game;
}

const wss = new WebSocketServer({ noServer: true });
const connections: Map<string, PlayerConnection> = new Map();
const games: Map<string, GameSession> = new Map();

// Simple matchmaking queue
const waitingPlayers: PlayerConnection[] = [];

export const setupWebSocketServer = (server: any) => {
    server.on("upgrade", (req: any, socket: any, head: any) => {
        wss.handleUpgrade(req, socket, head, (ws) => {
            wss.emit("connection", ws, req);
        });
    });

    wss.on("connection", (ws: WebSocket) => {
        let currentPlayer: PlayerConnection | null = null;

        ws.on("message", (message) => {
            try {
                const data = JSON.parse(message.toString());

                switch (data.type) {
                    case "register":
                        currentPlayer = { ws, playerId: data.playerId };
                        connections.set(data.playerId.toString(), currentPlayer);
                        matchPlayer(currentPlayer);
                        break;

                    case "move":
                        handleMove(currentPlayer!, data);
                        break;

                    default:
                        console.log("Unknown message type", data.type);
                }
            } catch (err) {
                console.error("WS error:", err);
            }
        });

        ws.on("close", () => {
            if (currentPlayer) {
                connections.delete(currentPlayer.playerId.toString());
            }
        });
    });
};

// Matchmaking function
function matchPlayer(player: PlayerConnection) {
    waitingPlayers.push(player);

    if (waitingPlayers.length >= 2) {
        const white = waitingPlayers.shift()!;
        const black = waitingPlayers.shift()!;

        const gameId = uuidv4();
        const game = new Game({}); // new chess game
        const session: GameSession = { id: gameId, white, black, game };
        games.set(gameId, session);

        white.gameId = gameId;
        black.gameId = gameId;

        const payload = JSON.stringify({ type: "start", gameId, color: "white" });
        white.ws.send(payload);
        black.ws.send(JSON.stringify({ type: "start", gameId, color: "black" }));
    }
}

// Handle move
function handleMove(player: PlayerConnection, data: any) {
    const session = games.get(player.gameId!);
    if (!session) return;

    const { from, to, promotion } = data;
    const game = session.game;

    const valid = game.move(from, to, promotion);
    if (!valid) return;

    // Broadcast move to both players
    const movePayload = JSON.stringify({ type: "move", from, to, promotion });
    session.white.ws.send(movePayload);
    session.black?.ws.send(movePayload);

    // Check for game over
    if (game.isCheckmate("white") || game.isCheckmate("black") || game.isDraw()) {
        const result = game.getResult(); // implement this in chess-core
        const endPayload = JSON.stringify({ type: "gameOver", result });
        session.white.ws.send(endPayload);
        session.black?.ws.send(endPayload);
        games.delete(session.id);
    }
}
