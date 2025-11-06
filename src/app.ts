import express from "express";
import dotenv from "dotenv";
import authRoutes from "./routes/authRoutes";
import playerRoutes from "./routes/playerRoutes";
import gameRoutes from "./routes/gameRoutes";

dotenv.config();
const app = express();
app.use(express.json());

app.use("/auth", authRoutes);
app.use("/players", playerRoutes);
app.use("/games", gameRoutes);

export default app;
