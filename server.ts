import "dotenv/config";
import { spawn, type ChildProcess } from "child_process";
import express from "express";
import fs from "fs";
import http from "http";
import { createProxyMiddleware } from "http-proxy-middleware";
import path from "path";
import { createServer as createViteServer } from "vite";

const PORT = Number(process.env.PORT || 3000);
const MLFLOW_PORT = Number(process.env.MLFLOW_PORT || 5000);
const FASTAPI_PORT = Number(process.env.FASTAPI_PORT || 8001);
const ROOT_DIR = process.cwd();

function resolvePythonBin(): string {
  const venvPy = path.join(ROOT_DIR, ".venv", "bin", "python");
  if (fs.existsSync(venvPy)) {
    return venvPy;
  }
  return "python3";
}

function checkHttpReady(url: string): Promise<boolean> {
  return new Promise((resolve) => {
    const req = http.get(url, (res) => {
      res.resume();
      resolve(res.statusCode === 200);
    });
    req.on("error", () => resolve(false));
    req.setTimeout(1200, () => {
      req.destroy();
      resolve(false);
    });
  });
}

async function waitForService(url: string, retries = 45, delayMs = 500): Promise<boolean> {
  for (let i = 0; i < retries; i++) {
    if (await checkHttpReady(url)) return true;
    await new Promise((r) => setTimeout(r, delayMs));
  }
  return false;
}

const managedProcesses: ChildProcess[] = [];

async function ensurePythonServices() {
  const pythonBin = resolvePythonBin();
  const mlflowDir = path.join(ROOT_DIR, "mlflow");
  const artifactsDir = path.join(mlflowDir, "artifacts");
  fs.mkdirSync(artifactsDir, { recursive: true });

  const mlflowHealthUrl = `http://127.0.0.1:${MLFLOW_PORT}/health`;
  const fastapiHealthUrl = `http://127.0.0.1:${FASTAPI_PORT}/api/health`;

  const startMlflow = async () => {
    if (await checkHttpReady(mlflowHealthUrl)) return;
    const mlflowDb = path.join(mlflowDir, "mlflow.db");
    const mlflowProc = spawn(
      pythonBin,
      [
        "-m",
        "mlflow",
        "server",
        "--backend-store-uri",
        `sqlite:///${mlflowDb}`,
        "--default-artifact-root",
        artifactsDir,
        "--host",
        "127.0.0.1",
        "--port",
        String(MLFLOW_PORT),
        "--workers",
        "1",
      ],
      {
        cwd: ROOT_DIR,
        env: {
          ...process.env,
          MLFLOW_SERVER_ENABLE_JOB_EXECUTION: "false",
          PYTHONUNBUFFERED: "1",
        },
        stdio: ["ignore", "pipe", "pipe"],
      }
    );
    mlflowProc.stdout?.on("data", (d) => process.stdout.write(`[mlflow] ${d}`));
    mlflowProc.stderr?.on("data", (d) => process.stderr.write(`[mlflow] ${d}`));
    managedProcesses.push(mlflowProc);
    await waitForService(mlflowHealthUrl, 30, 500);
  };

  const startFastApi = async () => {
    if (await checkHttpReady(fastapiHealthUrl)) return;
    const fastapiProc = spawn(
      pythonBin,
      [
        "-m",
        "uvicorn",
        "backend.app.main:app",
        "--host",
        "127.0.0.1",
        "--port",
        String(FASTAPI_PORT),
      ],
      {
        cwd: ROOT_DIR,
        env: {
          ...process.env,
          MLFLOW_TRACKING_URI: `http://127.0.0.1:${MLFLOW_PORT}`,
          PYTHONUNBUFFERED: "1",
        },
        stdio: ["ignore", "pipe", "pipe"],
      }
    );
    fastapiProc.stdout?.on("data", (d) => process.stdout.write(`[fastapi] ${d}`));
    fastapiProc.stderr?.on("data", (d) => process.stderr.write(`[fastapi] ${d}`));
    managedProcesses.push(fastapiProc);
    await waitForService(fastapiHealthUrl, 60, 500);
  };

  await Promise.all([startMlflow(), startFastApi()]);
}

function cleanupProcesses() {
  for (const proc of managedProcesses) {
    if (!proc.killed) {
      proc.kill("SIGTERM");
    }
  }
}

process.on("SIGINT", () => {
  cleanupProcesses();
  process.exit(0);
});
process.on("SIGTERM", () => {
  cleanupProcesses();
  process.exit(0);
});

async function startServer() {
  // Start MLflow and FastAPI in parallel in the background so port 3000 opens immediately.
  void ensurePythonServices().catch((err) => {
    console.error("Failed to start Python services:", err);
  });

  const app = express();

  app.use(
    "/api",
    createProxyMiddleware({
      target: `http://127.0.0.1:${FASTAPI_PORT}`,
      changeOrigin: true,
      pathRewrite: (p) => `/api${p}`,
    })
  );

  const isProd = process.env.NODE_ENV === "production";
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.join(ROOT_DIR, "dist");
    app.use(express.static(distDir));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distDir, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`StrataML gateway listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start StrataML server:", err);
  cleanupProcesses();
  process.exit(1);
});
