import { Request, Response } from "express";
import { pool } from "../db";
import { calculateElo } from "../services/eloService";
import { AuthRequest } from "../middleware/authMiddleware";

export const submitGame = async (req: Request, res: Response) => {
    const { playerWhiteId, playerBlackId, moves, result } = req.body;

    try {
        const insertGame = await pool.query(
            `INSERT INTO games (player_white, player_black, moves, result) VALUES ($1,$2,$3,$4) RETURNING *`,
            [playerWhiteId, playerBlackId, moves, result]
        );

        const playerWhite = await pool.query(`SELECT elo FROM players WHERE id=$1`, [playerWhiteId]);
        const playerBlack = await pool.query(`SELECT elo FROM players WHERE id=$1`, [playerBlackId]);

        let scoreWhite = result === "1-0" ? 1 : result === "1/2-1/2" ? 0.5 : 0;
        let scoreBlack = 1 - scoreWhite;

        const newWhiteElo = calculateElo(playerWhite.rows[0].elo, playerBlack.rows[0].elo, scoreWhite);
        const newBlackElo = calculateElo(playerBlack.rows[0].elo, playerWhite.rows[0].elo, scoreBlack);

        await pool.query(`UPDATE players SET elo=$1 WHERE id=$2`, [newWhiteElo, playerWhiteId]);
        await pool.query(`UPDATE players SET elo=$1 WHERE id=$2`, [newBlackElo, playerBlackId]);

        res.json({ game: insertGame.rows[0], newWhiteElo, newBlackElo });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Server error" });
    }
};

export const saveGameState = async (req: AuthRequest, res: Response) => {
    const { gameId, moves, result, status } = req.body;

    try {
        if (gameId) {
            // Update existing game
            const update = await pool.query(
                `UPDATE games SET moves=$1, result=$2, status=$3 WHERE id=$4 RETURNING *`,
                [moves, result || null, status || "ongoing", gameId]
            );
            res.json(update.rows[0]);
        } else {
            // Create new game (e.g., when starting a PvP match)
            const { playerWhiteId, playerBlackId } = req.body;
            const insert = await pool.query(
                `INSERT INTO games (player_white, player_black, moves, status) VALUES ($1, $2, $3, $4) RETURNING *`,
                [playerWhiteId, playerBlackId, moves, status || "ongoing"]
            );
            res.json(insert.rows[0]);
        }
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Server error" });
    }
};

// Fetch ongoing games for the authenticated player
export const getOngoingGames = async (req: AuthRequest, res: Response) => {
    const playerId = req.user!.id;

    try {
        const result = await pool.query(
            `SELECT * FROM games WHERE (player_white=$1 OR player_black=$1) AND status='ongoing'`,
            [playerId]
        );
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Server error" });
    }
};

export const getGameHistory = async (req: Request, res: Response) => {
    const { playerId } = req.params;

    try {
        const result = await pool.query(
            `SELECT * FROM games WHERE player_white=$1 OR player_black=$1 ORDER BY created_at DESC`,
            [playerId]
        );
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Server error" });
    }
};
