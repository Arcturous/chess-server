import { Router } from "express";
import { getPlayer } from "../controllers/playerController";
import { authenticateJWT } from "../middleware/authMiddleware";

const router = Router();

router.get("/:id", authenticateJWT, getPlayer); // JWT protected

export default router;
