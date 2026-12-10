import githubRoutes from "./routes/githubRoutes.js";
import aiRoutes from "./routes/aiRoutes.js";
import express from "express";
import cors from "cors";
import analysisRoutes from "./routes/analysisRoutes.js";
import patchRoutes from "./routes/patchRoutes.js";
import healthRoutes from "./routes/healthRoutes.js";

const app = express();

app.use(cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173"
}));

app.use(express.json({ limit: "10mb" }));
app.use("/api/github", githubRoutes);
app.use("/api/patch", patchRoutes);
app.use("/api/health", healthRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/analyses", analysisRoutes);

export default app;
