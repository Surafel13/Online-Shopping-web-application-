// shared-kernel/logger/morgan.middleware.ts
import morgan from "morgan";
import type { Request } from "express";
import type { StreamOptions } from "morgan";
import { logger } from "./logger.winston.js";

const stream: StreamOptions = {
  write: (message) => logger.http(message.trim()),
};

const skip = () => {
  const env = process.env.NODE_ENV || "development";
  return env === "test";
};

morgan.token("safe-url", (req: Request) => {
  const url = req.originalUrl || req.url || "";
  if (url.startsWith("/api/auth/google/callback")) {
    return "/api/auth/google/callback?[REDACTED]";
  }
  return url;
});

const morganMiddleware = morgan(
  ":remote-addr :method :safe-url :status :res[content-length] - :response-time ms",
  { stream, skip },
);

export default morganMiddleware;
