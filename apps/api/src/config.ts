import { resolve } from "node:path";
import { isIP } from "node:net";
import dotenv from "dotenv";
dotenv.config({ path: resolve(__dirname, "../../../.env"), quiet: true });
function required(name: string): string {
  const value = process.env[name];
  if (!value || value.startsWith("REPLACE_"))
    throw new Error(`Configure ${name} in .env`);
  return value;
}
function positiveInteger(name: string): number {
  const value = Number(required(name));
  if (!Number.isSafeInteger(value) || value <= 0)
    throw new Error(`${name} must be a positive integer`);
  return value;
}
function optionalInteger(
  name: string,
  fallback: number,
  minimum: number,
): number {
  if (process.env[name] === undefined) return fallback;
  const value = Number(required(name));
  if (!Number.isSafeInteger(value) || value < minimum)
    throw new Error(`${name} must be an integer >= ${minimum}`);
  return value;
}
const portName = process.env.PORT === undefined ? "API_PORT" : "PORT";
const apiPort = positiveInteger(portName);
if (apiPort > 65535) throw new Error(`${portName} must be <= 65535`);
const apiHost = process.env.API_HOST ?? "127.0.0.1";
if (!isIP(apiHost) && apiHost !== "localhost")
  throw new Error("API_HOST must be an IP address or localhost");
const secure = required("COOKIE_SECURE");
if (!["true", "false"].includes(secure))
  throw new Error("COOKIE_SECURE must be true or false");
const origin =
  process.env.WEB_ORIGIN ??
  process.env.RENDER_EXTERNAL_URL ??
  required("WEB_ORIGIN");
if (new URL(origin).origin !== origin)
  throw new Error("WEB_ORIGIN must be an origin without a path");
export const config = Object.freeze({
  databaseUrl: required("DATABASE_URL"),
  apiPort,
  apiHost,
  trustProxyHops: optionalInteger("TRUST_PROXY_HOPS", 0, 0),
  databasePoolMax: optionalInteger("DATABASE_POOL_MAX", 10, 1),
  webDistDirectory: process.env.WEB_DIST_DIR?.trim() || undefined,
  webOrigin: origin,
  appName: required("APP_NAME"),
  pollIntervalMs: positiveInteger("POLL_INTERVAL_MS"),
  sessionTtlSeconds: positiveInteger("SESSION_TTL_SECONDS"),
  cookieSecure: secure === "true",
  loginWindowMs: positiveInteger("LOGIN_WINDOW_MS"),
  loginMaxAttempts: positiveInteger("LOGIN_MAX_ATTEMPTS"),
});
