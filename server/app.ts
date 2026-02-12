import express, { type Request, Response, NextFunction } from "express";
import cors from "cors";
import { registerRoutes } from "./routes";
import { setupVite, log } from "./vite";

const app = express();

const defaultAllowedOrigins = new Set([
  "capacitor://localhost",
  "ionic://localhost",
  "http://localhost",
  "https://localhost",
  "http://127.0.0.1",
  "https://127.0.0.1",
]);

function parseAllowedOriginsFromEnv() {
  return (process.env.CORS_ORIGINS ?? "")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);
}

function parseAutoAllowedOriginsFromEnv() {
  return [
    process.env.RENDER_EXTERNAL_URL,
    process.env.APP_URL,
    process.env.PUBLIC_URL,
  ]
    .map((origin) => (origin ?? "").trim())
    .filter(Boolean);
}

function isPrivateNetworkOrigin(origin: string) {
  return /^https?:\/\/(localhost|127\.0\.0\.1|10(?:\.\d{1,3}){3}|192\.168(?:\.\d{1,3}){2}|172\.(1[6-9]|2\d|3[0-1])(?:\.\d{1,3}){2})(:\d+)?$/i.test(
    origin,
  );
}

function isRenderOrigin(origin: string) {
  return /^https:\/\/[a-z0-9-]+\.onrender\.com$/i.test(origin);
}

const corsOptions: cors.CorsOptions = {
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization", "Accept", "Origin", "X-Requested-With"],
  origin(origin, callback) {
    // Native webviews and curl-like requests can send no Origin.
    if (!origin) return callback(null, true);
    if (origin === "null") return callback(null, true);

    const allowedOrigins = new Set([
      ...Array.from(defaultAllowedOrigins),
      ...parseAllowedOriginsFromEnv(),
      ...parseAutoAllowedOriginsFromEnv(),
    ]);
    const isDev = process.env.NODE_ENV !== "production";
    if (
      isDev ||
      allowedOrigins.has(origin) ||
      isPrivateNetworkOrigin(origin) ||
      isRenderOrigin(origin)
    ) {
      return callback(null, true);
    }

    return callback(new Error(`CORS blocked for origin: ${origin}`));
  },
};

app.use(cors(corsOptions));
app.options("*", cors(corsOptions));

app.use(express.json());
app.use(express.urlencoded({ extended: false }));

app.use((req, res, next) => {
  const start = Date.now();
  const path = req.path;

  const originalJson = res.json.bind(res);
  let captured: any = undefined;

  res.json = ((body: any) => {
    captured = body;
    return originalJson(body);
  }) as any;

  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path.startsWith("/api")) {
      let line = `${req.method} ${path} ${res.statusCode} in ${duration}ms`;
      if (captured) line += ` :: ${JSON.stringify(captured)}`;
      if (line.length > 120) line = line.slice(0, 119) + "…";
      log(line);
    }
  });

  next();
});

(async () => {
  const server = await registerRoutes(app);

  app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";
    res.status(status).json({ message });
    throw err;
  });

  // ✅ DEV/PROD ayrımı: DEV'de setupVite, PROD'da dist/public
  const isProd = process.env.NODE_ENV === "production";

  if (!isProd) {
    await setupVite(app, server);
  } else {
    app.use(express.static("dist/public"));
    app.get("*", (_req, res) => {
      res.sendFile("dist/public/index.html", { root: process.cwd() });
    });
  }

  const port = parseInt(process.env.PORT || "5001", 10);
  server.listen(port, () => {
    log(`serving on http://localhost:${port} (NODE_ENV=${process.env.NODE_ENV || "development"})`);
  });
})();
