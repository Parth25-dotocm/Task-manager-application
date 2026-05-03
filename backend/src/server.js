import "dotenv/config";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import morgan from "morgan";
import authRoutes from "./routes/auth.js";
import dashboardRoutes from "./routes/dashboard.js";
import projectRoutes from "./routes/projects.js";
import taskRoutes from "./routes/tasks.js";

const app = express();
const port = process.env.PORT || 4000;

if (!process.env.JWT_SECRET) {
  throw new Error("JWT_SECRET is required");
}

app.use(helmet());
app.use(cors({ origin: process.env.FRONTEND_URL?.split(",") || "http://localhost:5173", credentials: true }));
app.use(express.json({ limit: "1mb" }));
app.use(morgan("dev"));

app.get("/health", (_req, res) => res.json({ status: "ok" }));
app.use("/api/auth", authRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/dashboard", dashboardRoutes);

app.use((_req, _res, next) => {
  const err = new Error("Route not found");
  err.status = 404;
  next(err);
});

app.use((err, _req, res, _next) => {
  const status = err.status || (err.code === "P2025" ? 404 : err.code === "P2002" ? 409 : 500);
  res.status(status).json({
    message: err.status ? err.message : err.code === "P2025" ? "Resource not found" : err.code === "P2002" ? "Unique constraint failed" : "Internal server error",
    details: err.details || undefined
  });
});

app.listen(port, () => {
  console.log(`Team Task Manager API listening on port ${port}`);
});
