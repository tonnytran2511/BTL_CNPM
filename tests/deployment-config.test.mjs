import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const base = {
  ...process.env,
  PORT: undefined,
  API_PORT: "3001",
  API_HOST: "127.0.0.1",
  TRUST_PROXY_HOPS: "0",
  DATABASE_POOL_MAX: "10",
  DATABASE_URL: "postgresql://test:local@localhost/test",
  WEB_ORIGIN: "https://emobility.example.test",
  APP_NAME: "Deployment configuration test",
  POLL_INTERVAL_MS: "10000",
  SESSION_TTL_SECONDS: "3600",
  COOKIE_SECURE: "true",
  LOGIN_WINDOW_MS: "60000",
  LOGIN_MAX_ATTEMPTS: "20",
};
const load = (overrides) =>
  spawnSync(
    process.execPath,
    [
      "-e",
      'const {config}=require("./apps/api/dist/config.js"); console.log(JSON.stringify({port:config.apiPort,host:config.apiHost,proxy:config.trustProxyHops,pool:config.databasePoolMax}))',
    ],
    { cwd: root, env: { ...base, ...overrides }, encoding: "utf8" },
  );

test("cloud configuration uses PORT without requiring a local API_PORT", () => {
  const result = load({ PORT: "8080", API_PORT: "" });
  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual(JSON.parse(result.stdout), {
    port: 8080,
    host: "127.0.0.1",
    proxy: 0,
    pool: 10,
  });
});

test("invalid cloud network/pool settings fail before serving requests", () => {
  for (const [key, values] of Object.entries({
    PORT: ["0", "65536", "1.5", ""],
    API_HOST: ["", "https://example.test", "0.0.0.0/path"],
    TRUST_PROXY_HOPS: ["-1", "true", "1.5", ""],
    DATABASE_POOL_MAX: ["0", "1.5", ""],
  })) {
    for (const value of values) {
      const result = load({ [key]: value });
      assert.notEqual(result.status, 0, `${key}=${value} must be rejected`);
      assert.match(result.stderr, new RegExp(key));
    }
  }
});
