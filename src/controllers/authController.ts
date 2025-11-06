import { Request, Response } from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { pool } from "../db";

const JWT_SECRET = process.env.JWT_SECRET || "change_this_secret";

export const register = async (req: Request, res: Response) => {
    const { username, password } = req.body;
    const password_hash = await bcrypt.hash(password, 10);

    try {
        const result = await pool.query(
            "INSERT INTO players (username, password_hash) VALUES ($1, $2) RETURNING id, username, elo",
            [username, password_hash]
        );
        res.json(result.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(400).json({ error: "Username already exists" });
    }
};

export const login = async (req: Request, res: Response) => {
    const { username, password } = req.body;

    try {
        const result = await pool.query("SELECT * FROM players WHERE username=$1", [username]);
        if (result.rows.length === 0) return res.status(400).json({ error: "Invalid credentials" });

        const player = result.rows[0];
        const match = await bcrypt.compare(password, player.password_hash);
        if (!match) return res.status(400).json({ error: "Invalid credentials" });

        const token = jwt.sign({ id: player.id, username: player.username }, JWT_SECRET, { expiresIn: "7d" });
        res.json({ token, player: { id: player.id, username: player.username, elo: player.elo } });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Server error" });
    }
};
