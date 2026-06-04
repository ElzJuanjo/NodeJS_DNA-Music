import "dotenv/config";

function requireEnv(key: string): string {
  const value = process.env[key];
  if (!value) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
}

export const env = {
  port: parseInt(process.env["PORT"] ?? "3000", 10),
  nodeEnv: process.env["NODE_ENV"] ?? "development",
  databaseUrl: requireEnv("DATABASE_URL"),
  jwtSecret: requireEnv("JWT_SECRET"),
  jwtExpiresIn: process.env["JWT_EXPIRES_IN"] ?? "1h",
  rateLimitWindowMs: parseInt(process.env["RATE_LIMIT_WINDOW_MS"] ?? "900000", 10),
  rateLimitMax: parseInt(process.env["RATE_LIMIT_MAX_REQUESTS"] ?? "10", 10),
} as const;
