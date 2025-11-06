import http from "http";
import app from "./app";
import { setupWebSocketServer } from "./wsServer";

const PORT = process.env.PORT || 4000;

const server = http.createServer(app);
setupWebSocketServer(server);

server.listen(PORT, () => {
    console.log(`Server running on port ${PORT} with WebSocket support`);
});
