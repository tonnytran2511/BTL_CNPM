import "reflect-metadata";
import { checkT38 } from "./t38-check.mjs";
import { OperationsRepository } from "../apps/api/dist/operations/operations.repository.js";
import test from "node:test";
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { resolve } from "node:path";
import { createServer } from "node:net";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { performance } from "node:perf_hooks";
import EmbeddedPostgres from "embedded-postgres";
import pg from "pg";
import { root } from "../scripts/env.mjs";
async function freePort() {
  const server = createServer();
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const port = server.address().port;
  await new Promise((r) => server.close(r));
  return port;
}
async function command(file, env) {
  const child = spawn(process.execPath, [file], {
    cwd: root,
    env,
    stdio: ["ignore", "pipe", "pipe"],
  });
  let out = "";
  child.stdout.on("data", (c) => (out += c));
  child.stderr.on("data", (c) => (out += c));
  const [code] = await once(child, "exit");
  assert.equal(code, 0, out);
}
// Real HTTP + PostgreSQL regression coverage for T12, T21, T37 and rental integration.
test(
  "Operations and rental integration against real PostgreSQL",
  { timeout: 120_000 },
  async (t) => {
    const directory = await mkdtemp(resolve(tmpdir(), "emobility-operations-"));
    const dbPort = await freePort(),
      apiPort = await freePort();
    const password = randomBytes(24).toString("hex");
    const db = new EmbeddedPostgres({
      databaseDir: directory,
      user: "test_user",
      password,
      port: dbPort,
      persistent: false,
      authMethod: "scram-sha-256",
      postgresFlags: ["-h", "127.0.0.1"],
      initdbFlags: ["--encoding=UTF8"],
      onLog() {},
      onError() {},
    });
    const env = {
      ...process.env,
      DATABASE_URL: `postgresql://test_user:${password}@127.0.0.1:${dbPort}/operations`,
      API_PORT: String(apiPort),
      WEB_ORIGIN: "http://localhost:5173",
      APP_NAME: "Test",
      POLL_INTERVAL_MS: "3000",
      SESSION_TTL_SECONDS: "3600",
      COOKIE_SECURE: "false",
      LOGIN_WINDOW_MS: "60000",
      LOGIN_MAX_ATTEMPTS: "100",
      SEED_OPERATOR_EMAIL: "operator@example.test",
      SEED_OPERATOR_NAME: "Op",
      SEED_OPERATOR_PASSWORD: randomBytes(18).toString("hex"),
      SEED_STUDENT_EMAIL: "student@example.test",
      SEED_STUDENT_NAME: "St",
      SEED_STUDENT_PASSWORD: randomBytes(18).toString("hex"),
      SEED_DATA_FILE: "database/seed.example.json",
    };
    const base = `http://127.0.0.1:${apiPort}/api`;
    const call = async (method, path, cookie, body, extraHeaders = {}) => {
      const headers =
        body === undefined ? {} : { "Content-Type": "application/json" };
      Object.assign(headers, extraHeaders);
      if (cookie) {
        headers.Cookie = cookie;
        if (method !== "GET") headers.Origin = env.WEB_ORIGIN;
      }
      const r = await fetch(base + path, {
        method,
        headers,
        body: body === undefined ? undefined : JSON.stringify(body),
      });
      return { status: r.status, body: await r.json() };
    };
    let server, pool;
    try {
      await db.initialise();
      await db.start();
      await db.createDatabase("operations");
      await command("scripts/migrate.mjs", env);
      await command("scripts/seed.mjs", env);
      pool = new pg.Pool({ connectionString: env.DATABASE_URL });
      server = spawn(process.execPath, ["apps/api/dist/main.js"], {
        cwd: root,
        env,
        stdio: ["ignore", "pipe", "pipe"],
      });
      let serverLog = "";
      const appendLog = (chunk) => {
        serverLog = (serverLog + chunk).slice(-16_000);
      };
      server.stdout.on("data", appendLog);
      server.stderr.on("data", appendLog);
      let exited = null;
      let spawnError;
      server.on("error", (error) => (spawnError = error));
      server.on("exit", (code, signal) => {
        exited = signal ?? code;
      });
      let ready = false;
      let lastProbe = "chưa gọi được /health";
      // Allow cold dependency imports while bounding the whole readiness wait.
      const startupDeadline = performance.now() + 60_000;
      while (
        !ready &&
        exited === null &&
        !spawnError &&
        performance.now() < startupDeadline
      ) {
        try {
          const probe = await fetch(`${base}/health`, {
            signal: AbortSignal.timeout(1000),
          });
          lastProbe = `/health trả ${probe.status}`;
          ready = probe.status === 200;
          await probe.body?.cancel();
        } catch (error) {
          lastProbe = `gọi /health lỗi: ${error?.cause?.code ?? error?.message}`;
        }
        if (!ready) await new Promise((r) => setTimeout(r, 100));
      }
      assert.ok(
        ready,
        `API did not start within 60s (exit: ${exited}; spawn: ${spawnError?.message ?? "ok"}; ${lastProbe}; port ${apiPort}).\n${serverLog || "No startup output: the process may still be loading dependencies before Nest bootstrap. On macOS, ensure node_modules files are downloaded locally (not cloud placeholders). Reinstall locked dependencies with npm ci if needed. Rerun with NODE_DEBUG=module to trace imports."}`,
      );
      const login = async (email, pw) => {
        const r = await fetch(base + "/auth/login", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Origin: env.WEB_ORIGIN,
          },
          body: JSON.stringify({ email, password: pw }),
        });
        return r.headers.get("set-cookie").split(";")[0];
      };
      const student = await login(
        env.SEED_STUDENT_EMAIL,
        env.SEED_STUDENT_PASSWORD,
      );
      const operator = await login(
        env.SEED_OPERATOR_EMAIL,
        env.SEED_OPERATOR_PASSWORD,
      );
      const { randomUUID } = await import("node:crypto");
      const post = (path, body, cookie = operator) =>
        call("POST", path, cookie, body);
      const fleet = async () => {
        const source = (
          await pool.query(
            "INSERT INTO hubs(code,name,location) VALUES($1,'Source','Test') RETURNING id",
            [randomUUID()],
          )
        ).rows[0].id;
        const target = (
          await pool.query(
            "INSERT INTO hubs(code,name,location) VALUES($1,'Target','Test') RETURNING id",
            [randomUUID()],
          )
        ).rows[0].id;
        const ids = [];
        for (let i = 0; i < 2; i++) {
          const id = (
            await pool.query(
              "INSERT INTO vehicles(code,hub_id,type,battery_percent,status) VALUES($1,$2,'electric_bicycle',80,'available') RETURNING id",
              [randomUUID(), source],
            )
          ).rows[0].id;
          ids.push(id);
          await pool.query(
            "INSERT INTO parking_spaces(hub_id,code,status,vehicle_id) VALUES($1,$2,'occupied',$3)",
            [source, String(i), id],
          );
        }
        return { sourceHubId: source, targetHubId: target, vehicleIds: ids };
      };
      const states = async (ids) =>
        (
          await pool.query(
            "SELECT id,status,hub_id FROM vehicles WHERE id=ANY($1::uuid[]) ORDER BY id",
            [ids],
          )
        ).rows;
      const order = async (body) => {
        const r = await post("/redistributions", body);
        assert.equal(r.status, 201, JSON.stringify(r));
        return r.body;
      };
      await t.test(
        "operators only; invalid/blank/spoofed payloads rejected before writes",
        async () => {
          const f = await fleet();
          assert.equal(
            (await call("POST", "/redistributions", undefined, f)).status,
            401,
          );
          assert.equal(
            (await post("/redistributions", f, student)).status,
            403,
          );
          assert.equal(
            (
              await post(
                "/incidents",
                {
                  resourceType: "vehicle",
                  resourceId: f.vehicleIds[0],
                  description: "fault",
                },
                student,
              )
            ).status,
            403,
          );
          assert.equal(
            (await post("/redistributions", { ...f, createdBy: randomUUID() }))
              .status,
            400,
          );
          assert.equal(
            (await post("/redistributions", { ...f, vehicleIds: [] })).status,
            400,
          );
          assert.equal(
            (await post("/redistributions", { ...f, vehicleIds: ["bad"] }))
              .status,
            400,
          );
          assert.equal(
            (
              await post("/incidents", {
                resourceType: "vehicle",
                resourceId: f.vehicleIds[0],
                description: "   ",
              })
            ).status,
            400,
          );
          assert.equal(
            (
              await post("/incidents", {
                resourceType: "vehicle",
                resourceId: randomUUID(),
                description: "missing",
              })
            ).status,
            404,
          );
        },
      );
      await t.test(
        "incident actor/time, revalidation at start, resolve and terminal-state guards",
        async () => {
          const f = await fleet(),
            pending = await order(f);
          const incident = await post("/incidents", {
            resourceType: "vehicle",
            resourceId: f.vehicleIds[0],
            description: "  Check brake  ",
          });
          assert.equal(incident.status, 201);
          assert.equal(incident.body.description, "Check brake");
          const incidentList = await call("GET", "/incidents", operator);
          assert.ok(
            incidentList.body.some((entry) => entry.id === incident.body.id),
          );
          assert.equal((await call("GET", "/incidents", student)).status, 403);
          const actor = (
            await pool.query("SELECT id FROM users WHERE role='operator'")
          ).rows[0].id;
          assert.equal(incident.body.reportedBy, actor);
          assert.equal(incident.body.status, "open");
          assert.ok(Date.parse(incident.body.createdAt));
          assert.equal(
            (await call("GET", "/operations/log", student)).status,
            403,
          );
          const createdLog = await call("GET", "/operations/log", operator);
          assert.equal(createdLog.status, 200);
          assert.ok(
            createdLog.body.some(
              (entry) =>
                entry.commandId === incident.body.id &&
                entry.action === "created" &&
                entry.actorId === actor &&
                entry.toStatus === "open" &&
                entry.actorName === "Op" &&
                Date.parse(entry.occurredAt),
            ),
          );
          assert.equal(
            (await post(`/redistributions/${pending.id}/start`)).status,
            409,
          );
          assert.ok(
            (await states(f.vehicleIds)).every((v) => v.status === "available"),
          );
          const resolved = await post(`/incidents/${incident.body.id}/resolve`);
          assert.equal(resolved.status, 201);
          assert.equal(resolved.body.status, "resolved");
          assert.ok(Date.parse(resolved.body.resolvedAt));
          const resolvedLog = await call("GET", "/operations/log", operator);
          assert.ok(
            resolvedLog.body.some(
              (entry) =>
                entry.commandId === incident.body.id &&
                entry.action === "resolved" &&
                entry.fromStatus === "open" &&
                entry.toStatus === "resolved",
            ),
          );
          assert.equal(
            (await post(`/incidents/${incident.body.id}/resolve`)).status,
            409,
          );
          assert.equal(
            (await post(`/incidents/${randomUUID()}/resolve`)).status,
            404,
          );
          assert.equal(
            (await post(`/redistributions/${pending.id}/start`)).status,
            201,
          );
          assert.equal(
            (await post(`/redistributions/${pending.id}/start`)).status,
            409,
          );
          assert.equal(
            (await post(`/redistributions/${pending.id}/cancel`)).status,
            409,
          );
        },
      );
      await t.test(
        "pending/cancel does not move vehicles; active Hub/source/duplicate checks",
        async () => {
          const f = await fleet(),
            before = await states(f.vehicleIds);
          const pending = await order(f);
          assert.deepEqual(await states(f.vehicleIds), before);
          const cancelled = await post(`/redistributions/${pending.id}/cancel`);
          assert.equal(cancelled.status, 201);
          assert.equal(cancelled.body.status, "cancelled");
          assert.deepEqual(await states(f.vehicleIds), before);
          assert.equal(
            (await post(`/redistributions/${pending.id}/cancel`)).status,
            409,
          );
          assert.equal(
            (await post(`/redistributions/${pending.id}/start`)).status,
            409,
          );
          assert.equal(
            (
              await post("/redistributions", {
                ...f,
                targetHubId: f.sourceHubId,
              })
            ).status,
            422,
          );
          assert.equal(
            (
              await post("/redistributions", {
                ...f,
                vehicleIds: [f.vehicleIds[0], f.vehicleIds[0]],
              })
            ).status,
            422,
          );
          assert.equal(
            (
              await post("/redistributions", {
                ...f,
                sourceHubId: f.targetHubId,
                targetHubId: f.sourceHubId,
              })
            ).status,
            409,
          );
          await pool.query("UPDATE hubs SET status='inactive' WHERE id=$1", [
            f.targetHubId,
          ]);
          assert.equal((await post("/redistributions", f)).status, 409);
          assert.equal(
            (await post(`/redistributions/${randomUUID()}/start`)).status,
            404,
          );
        },
      );
      await t.test(
        "start rejects changed Hub or one busy vehicle without partial writes",
        async () => {
          const f = await fleet(),
            p = await order(f);
          const orders = await call("GET", "/redistributions", operator);
          assert.ok(orders.body.some((entry) => entry.id === p.id));
          await pool.query("UPDATE hubs SET status='inactive' WHERE id=$1", [
            f.targetHubId,
          ]);
          assert.equal(
            (await post(`/redistributions/${p.id}/start`)).status,
            409,
          );
          await pool.query("UPDATE hubs SET status='active' WHERE id=$1", [
            f.targetHubId,
          ]);
          await pool.query(
            "UPDATE vehicles SET status='maintenance' WHERE id=$1",
            [f.vehicleIds[1]],
          );
          const before = await states(f.vehicleIds);
          assert.equal(
            (await post(`/redistributions/${p.id}/start`)).status,
            409,
          );
          assert.deepEqual(await states(f.vehicleIds), before);
          assert.equal(
            (
              await pool.query(
                "SELECT status FROM redistributions WHERE id=$1",
                [p.id],
              )
            ).rows[0].status,
            "pending",
          );
        },
      );
      await t.test(
        "two orders race for the same fleet: one start succeeds",
        async () => {
          const f = await fleet(),
            a = await order(f),
            b = await order(f);
          const results = await Promise.all([
            post(`/redistributions/${a.id}/start`),
            post(`/redistributions/${b.id}/start`),
          ]);
          assert.deepEqual(results.map((r) => r.status).sort(), [201, 409]);
          assert.ok(
            (await states(f.vehicleIds)).every(
              (v) =>
                v.status === "redistributing" && v.hub_id === f.sourceHubId,
            ),
          );
        },
      );
      await t.test(
        "completion moves a vehicle and its parking allocation atomically",
        async () => {
          const f = await fleet();
          const vehicleId = f.vehicleIds[0];
          const sourceSpaceCode = String(f.vehicleIds.indexOf(vehicleId));
          const p = await order({ ...f, vehicleIds: [vehicleId] });
          assert.equal(
            (await post(`/redistributions/${p.id}/start`)).status,
            201,
          );
          assert.equal(
            (await post(`/redistributions/${p.id}/complete`)).status,
            409,
            "a full target must not complete",
          );
          const afterFullTarget = await states([vehicleId]);
          assert.equal(afterFullTarget.length, 1);
          assert.equal(afterFullTarget[0].hub_id, f.sourceHubId);
          assert.equal(afterFullTarget[0].status, "redistributing");
          assert.equal(
            (
              await pool.query(
                "SELECT status FROM redistributions WHERE id=$1",
                [p.id],
              )
            ).rows[0].status,
            "in_progress",
          );
          const sourceAfterRollback = (
            await pool.query(
              "SELECT status,vehicle_id FROM parking_spaces WHERE hub_id=$1 AND code=$2",
              [f.sourceHubId, sourceSpaceCode],
            )
          ).rows[0];
          assert.equal(
            sourceAfterRollback.status,
            "occupied",
            "failed destination allocation must restore the source space",
          );
          assert.equal(sourceAfterRollback.vehicle_id, vehicleId);
          const logsBeforeComplete = await call(
            "GET",
            "/operations/log",
            operator,
          );
          assert.equal(
            logsBeforeComplete.body.some(
              (entry) =>
                entry.commandId === p.id && entry.action === "completed",
            ),
            false,
            "failed completion must not produce an audit event",
          );

          await pool.query(
            "INSERT INTO parking_spaces(hub_id,code,status) VALUES($1,'target-space','available')",
            [f.targetHubId],
          );
          const completed = await post(`/redistributions/${p.id}/complete`);
          assert.equal(completed.status, 201);
          assert.equal(completed.body.status, "completed");
          assert.ok(Date.parse(completed.body.completedAt));
          const afterComplete = await states([vehicleId]);
          assert.equal(afterComplete.length, 1);
          assert.equal(afterComplete[0].hub_id, f.targetHubId);
          assert.equal(afterComplete[0].status, "available");
          const sourceAfterComplete = (
            await pool.query(
              "SELECT status,vehicle_id FROM parking_spaces WHERE hub_id=$1 AND code=$2",
              [f.sourceHubId, sourceSpaceCode],
            )
          ).rows[0];
          assert.equal(sourceAfterComplete.status, "available");
          assert.equal(sourceAfterComplete.vehicle_id, null);
          assert.equal(
            (
              await pool.query(
                "SELECT status,vehicle_id FROM parking_spaces WHERE hub_id=$1 AND vehicle_id=$2",
                [f.targetHubId, vehicleId],
              )
            ).rows[0].vehicle_id,
            vehicleId,
          );
          assert.equal(
            (await post(`/redistributions/${p.id}/complete`)).status,
            409,
          );
          const audit = await call("GET", "/operations/log", operator);
          const completedEvent = audit.body.find(
            (entry) =>
              entry.commandId === p.id &&
              entry.action === "completed" &&
              entry.fromStatus === "in_progress" &&
              entry.toStatus === "completed",
          );
          assert.ok(completedEvent);
          assert.equal(completedEvent.actorId, p.createdBy);
          assert.ok(Date.parse(completedEvent.occurredAt));
          assert.ok(
            audit.body.some(
              (entry) =>
                entry.commandId === p.id &&
                entry.action === "started" &&
                entry.fromStatus === "pending" &&
                entry.toStatus === "in_progress" &&
                entry.actorId === p.createdBy &&
                Date.parse(entry.occurredAt),
            ),
          );
        },
      );
      await t.test(
        "redistribution Hub locks allow concurrent reservation foreign-key checks",
        async () => {
          const f = await fleet();
          const locked = await pool.connect(),
            checking = await pool.connect();
          try {
            await locked.query("BEGIN");
            await checking.query("BEGIN");
            await checking.query("SET LOCAL lock_timeout='500ms'");
            await new OperationsRepository(null).lockHubs(locked, [
              f.sourceHubId,
              f.targetHubId,
            ]);
            // Reservation INSERT needs KEY SHARE on the source Hub after locking its vehicle.
            // Blocking that FK lock creates a cycle with redistribution waiting for the vehicle.
            await checking.query(
              "SELECT id FROM hubs WHERE id=$1 FOR KEY SHARE",
              [f.sourceHubId],
            );
          } finally {
            await checking.query("ROLLBACK");
            await locked.query("ROLLBACK");
            checking.release();
            locked.release();
          }
        },
      );
      await t.test(
        "rental reservation and redistribution start cannot both claim a vehicle",
        async () => {
          const f = await fleet(),
            p = await order(f);
          const results = await Promise.all([
            post(`/redistributions/${p.id}/start`),
            post(
              "/vehicle-reservations",
              { vehicleId: f.vehicleIds[0] },
              student,
            ),
          ]);
          assert.deepEqual(results.map((r) => r.status).sort(), [201, 409]);
          const rows = await states(f.vehicleIds);
          assert.ok(
            rows.some((v) => ["reserved", "redistributing"].includes(v.status)),
          );
        },
      );
      await t.test(
        "expired rental reservation releases its vehicle for redistribution",
        async () => {
          const f = await fleet();
          const vehicleIds = [f.vehicleIds[0]];
          const pending = await order({ ...f, vehicleIds });
          const reservation = await post(
            "/vehicle-reservations",
            { vehicleId: vehicleIds[0] },
            student,
          );
          assert.equal(reservation.status, 201, JSON.stringify(reservation));

          await pool.query(
            "UPDATE vehicle_reservations SET created_at=now()-interval '2 minutes', expires_at=now()-interval '1 minute' WHERE id=$1",
            [reservation.body.id],
          );

          const reservations = await call(
            "GET",
            "/vehicle-reservations",
            student,
          );
          assert.equal(reservations.status, 200);
          assert.equal(
            reservations.body.find((item) => item.id === reservation.body.id)
              ?.status,
            "expired",
          );
          assert.deepEqual(await states(vehicleIds), [
            {
              id: vehicleIds[0],
              status: "available",
              hub_id: f.sourceHubId,
            },
          ]);

          const started = await post(`/redistributions/${pending.id}/start`);
          assert.equal(started.status, 201, JSON.stringify(started));
          assert.deepEqual(await states(vehicleIds), [
            {
              id: vehicleIds[0],
              status: "redistributing",
              hub_id: f.sourceHubId,
            },
          ]);
        },
      );
      await t.test(
        "T28 incidents on reserved and rented vehicles preserve rental history",
        async () => {
          const f = await fleet();
          await pool.query(
            "INSERT INTO parking_spaces(hub_id,code,status) VALUES($1,'return','available')",
            [f.targetHubId],
          );

          const reservedVehicleId = f.vehicleIds[0];
          const reservation = await post(
            "/vehicle-reservations",
            { vehicleId: reservedVehicleId },
            student,
          );
          assert.equal(reservation.status, 201, JSON.stringify(reservation));

          const reservedIncident = await post("/incidents", {
            resourceType: "vehicle",
            resourceId: reservedVehicleId,
            description: "T28: incident after reservation",
          });
          assert.equal(reservedIncident.status, 201);
          assert.equal(
            (
              await post(
                `/vehicle-reservations/${reservation.body.id}/pickup`,
                undefined,
                student,
              )
            ).status,
            409,
          );
          assert.equal(
            (
              await pool.query(
                "SELECT status FROM vehicle_reservations WHERE id=$1",
                [reservation.body.id],
              )
            ).rows[0].status,
            "active",
          );
          assert.equal(
            (await states([reservedVehicleId]))[0].status,
            "reserved",
          );
          assert.equal(
            (await post(`/incidents/${reservedIncident.body.id}/resolve`))
              .status,
            201,
          );
          const pickedUp = await post(
            `/vehicle-reservations/${reservation.body.id}/pickup`,
            undefined,
            student,
          );
          assert.equal(pickedUp.status, 200, JSON.stringify(pickedUp));

          const activeVehicleId = f.vehicleIds[1];
          const activeReservation = await post(
            "/vehicle-reservations",
            { vehicleId: activeVehicleId },
            student,
          );
          assert.equal(activeReservation.status, 201);
          const trip = await post(
            `/vehicle-reservations/${activeReservation.body.id}/pickup`,
            undefined,
            student,
          );
          assert.equal(trip.status, 200, JSON.stringify(trip));

          const activeIncident = await post("/incidents", {
            resourceType: "vehicle",
            resourceId: activeVehicleId,
            description: "T28: incident during active rental",
          });
          assert.equal(activeIncident.status, 201);
          const trips = await call("GET", "/trips", student);
          assert.ok(
            trips.body.some(
              (item) => item.id === trip.body.id && item.status === "active",
            ),
          );
          assert.equal((await states([activeVehicleId]))[0].status, "in_use");

          const returned = await post(
            `/trips/${trip.body.id}/return`,
            { targetHubId: f.targetHubId },
            student,
          );
          assert.equal(returned.status, 200, JSON.stringify(returned));
          assert.equal(returned.body.status, "completed");
          assert.equal(
            (await states([activeVehicleId]))[0].hub_id,
            f.targetHubId,
          );
          assert.equal(
            (
              await pool.query("SELECT status FROM incidents WHERE id=$1", [
                activeIncident.body.id,
              ])
            ).rows[0].status,
            "open",
          );

          // Returning a vehicle closes the trip, not its unresolved incident.
          // Search and a direct/stale reservation must agree with pickup safety.
          const visible = async () =>
            (await call("GET", "/vehicles", student)).body.vehicles.some(
              (vehicle) => vehicle.id === activeVehicleId,
            );
          const retryKey = randomUUID();
          const reserveReturned = () =>
            call(
              "POST",
              "/vehicle-reservations",
              student,
              { vehicleId: activeVehicleId },
              { "Idempotency-Key": retryKey },
            );
          assert.equal((await reserveReturned()).status, 409);
          assert.equal(await visible(), false);
          assert.equal(
            (await states([activeVehicleId]))[0].status,
            "available",
          );
          assert.equal(
            (
              await pool.query(
                "SELECT count(*)::int AS count FROM vehicle_reservations WHERE vehicle_id=$1 AND status='active'",
                [activeVehicleId],
              )
            ).rows[0].count,
            0,
          );
          const secondIncident = await post("/incidents", {
            resourceType: "vehicle",
            resourceId: activeVehicleId,
            description: "T28: second unresolved incident after return",
          });
          assert.equal(secondIncident.status, 201);
          assert.equal(
            (await post(`/incidents/${activeIncident.body.id}/resolve`)).status,
            201,
          );
          assert.equal(await visible(), false);
          assert.equal((await reserveReturned()).status, 409);
          assert.equal(
            (await post(`/incidents/${secondIncident.body.id}/resolve`)).status,
            201,
          );
          assert.equal(await visible(), true);
          const rebooked = await reserveReturned();
          assert.equal(rebooked.status, 201);
          const history = await call("GET", "/trips", student);
          assert.equal(
            history.body.find((item) => item.id === trip.body.id)?.status,
            "completed",
          );

          // Force reserve to wait for an incident writer on the same vehicle.
          // Its incident query must run after the lock becomes available.
          const raceFleet = await fleet();
          const raceVehicle = raceFleet.vehicleIds[0];
          const writer = await pool.connect();
          let pending;
          try {
            await writer.query("BEGIN");
            const writerPid = (
              await writer.query("SELECT pg_backend_pid() AS pid")
            ).rows[0].pid;
            await writer.query(
              "SELECT id FROM vehicles WHERE id=$1 FOR UPDATE",
              [raceVehicle],
            );
            pending = post(
              "/vehicle-reservations",
              { vehicleId: raceVehicle },
              student,
            );
            const deadline = performance.now() + 5000;
            let waiting = false;
            while (performance.now() < deadline) {
              const blockers = await pool.query(
                "SELECT 1 FROM pg_stat_activity WHERE $1::int = ANY(pg_blocking_pids(pid))",
                [writerPid],
              );
              if (blockers.rowCount) {
                waiting = true;
                break;
              }
              await new Promise((done) => setTimeout(done, 20));
            }
            assert.ok(
              waiting,
              "reservation must be blocked by the incident writer",
            );
            await writer.query(
              "INSERT INTO incidents(resource_type,resource_id,description,reported_by) SELECT 'vehicle',$1,'T28 locked incident',id FROM users WHERE email=$2",
              [raceVehicle, env.SEED_OPERATOR_EMAIL],
            );
            await writer.query("COMMIT");
            assert.equal((await pending).status, 409);
            assert.equal((await states([raceVehicle]))[0].status, "available");
            assert.equal(
              (
                await pool.query(
                  "SELECT count(*)::int AS count FROM vehicle_reservations WHERE vehicle_id=$1",
                  [raceVehicle],
                )
              ).rows[0].count,
              0,
            );
          } finally {
            await writer.query("ROLLBACK");
            writer.release();
            await pending;
          }
        },
      );
      await t.test(
        "failure after claiming vehicles rolls back the complete start",
        async () => {
          const f = await fleet(),
            p = await order(f),
            before = await states(f.vehicleIds);
          await pool.query(`CREATE FUNCTION reject_operations_start() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN RAISE EXCEPTION 'test rollback'; END $$;
          CREATE TRIGGER reject_operations_start BEFORE UPDATE ON redistributions FOR EACH ROW WHEN (NEW.status='in_progress') EXECUTE FUNCTION reject_operations_start()`);
          try {
            assert.equal(
              (await post(`/redistributions/${p.id}/start`)).status,
              500,
            );
            assert.deepEqual(await states(f.vehicleIds), before);
            assert.equal(
              (
                await pool.query(
                  "SELECT status FROM redistributions WHERE id=$1",
                  [p.id],
                )
              ).rows[0].status,
              "pending",
            );
          } finally {
            await pool.query(
              "DROP TRIGGER reject_operations_start ON redistributions; DROP FUNCTION reject_operations_start()",
            );
          }
        },
      );
      await checkT38({
        t,
        pool,
        fleet,
        order,
        post,
        call,
        operator,
        student,
        states,
      });
    } finally {
      server?.kill();
      await pool?.end();
      await db.stop().catch(() => {});
      await rm(directory, { recursive: true, force: true });
    }
  },
);
