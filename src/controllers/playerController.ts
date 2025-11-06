import { Request, Response } from "express";
import { pool } from "../db";

export const getPlayer = async (req: Request, res: Response) => {
    const { id } = req.params;

    try {
        const result = await pool.query("SELECT id, username, elo, created_at FROM players WHERE id=$1", [id]);
        if (result.rows.length === 0) return res.status(404).json({ error: "Player not found" });

        res.json(result.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Server error" });
    }
};
