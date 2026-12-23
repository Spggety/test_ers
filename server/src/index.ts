import "dotenv/config";
import express from "express";
import cors from "cors";
import path from "node:path";
import fs from "node:fs";
import "./db";
import { authRouter } from "./routes/auth";
import { employeesRouter } from "./routes/employees";
const app = express();
app.use(cors());
app.use(express.json());
app.get("/api/health", (_req, res) => res.json({ ok: true }));
app.use("/api/auth", authRouter);
app.use("/api/employees", employeesRouter);
app.use(
  (
    err: unknown,
    _req: express.Request,
    res: express.Response,
    _next: express.NextFunction,
  ) => {
    console.error(err);
    res.status(500).json({ error: "Внутренняя ошибка сервера" });
  },
);
const clientDist = path.resolve(process.cwd(), "../client/dist");
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.use((_req, res) => res.sendFile(path.join(clientDist, "index.html")));
}
const port = Number(process.env.PORT ?? 3001);
if (process.env.NODE_ENV !== "test")
  app.listen(port, () =>
    console.log(`API listening on http://localhost:${port}`),
  );
export { app };
