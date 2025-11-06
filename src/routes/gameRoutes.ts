import { Router } from "express";
import { submitGame, getGameHistory, getOngoingGames } from "../controllers/gameController";
import { authenticateJWT } from "../middleware/authMiddleware";
import { saveGameState } from "../controllers/gameController";

const router = Router();

router.post("/submit", authenticateJWT, submitGame);
router.post("/save", authenticateJWT, saveGameState);
router.get("/history/:playerId", authenticateJWT, getGameHistory);
router.get("/ongoing", authenticateJWT, getOngoingGames);

export default router;
