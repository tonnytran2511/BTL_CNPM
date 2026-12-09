import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";

// Only the foundation suite's disposable PostgreSQL and HTTP server are used.
export async function checkCommunity({ t, request, pool, env }) {
  const id = randomUUID();
  const email = `community-${id}@example.test`;
  const saved = {
    name: "Community integration fixture",
    phone: "+84000000000",
    university: "Test university",
    studentNumber: "TEST",
    contactEmail: `contact-${id}@example.test`,
    avatar: null,
  };
  await pool.query(
    `INSERT INTO users(id,email,name,role,password_hash)
     SELECT $1,$2,$3,'student',password_hash FROM users WHERE email=$4`,
    [id, email, saved.name, env.SEED_STUDENT_EMAIL],
  );
  const login = async () => {
    const response = await request("/auth/login", {
      method: "POST",
      body: { email, password: env.SEED_STUDENT_PASSWORD },
    });
    assert.equal(response.status, 201);
    return response.cookie;
  };
  const cookie = await login();
  const otherSession = await login();
  let hubId;
  let postId;

  await t.test(
    "Campus profile requires ownership, origin and valid input",
    async () => {
      assert.equal((await request("/account/profile")).status, 401);
      assert.equal(
        (
          await request("/account/profile", {
            method: "PUT",
            cookie,
            origin: "https://other.example",
            body: saved,
          })
        ).status,
        403,
      );
      for (const body of [
        { ...saved, phone: "invalid" },
        { ...saved, avatar: "https://example.test/avatar.png" },
        { ...saved, userId: randomUUID() },
      ]) {
        assert.equal(
          (await request("/account/profile", { method: "PUT", cookie, body }))
            .status,
          400,
        );
      }
      const response = await request("/account/profile", {
        method: "PUT",
        cookie,
        body: saved,
      });
      assert.equal(response.status, 200);
      assert.deepEqual(
        (await request("/account/profile", { cookie })).body,
        saved,
      );
      assert.equal(
        (await request("/auth/me", { cookie })).body.name,
        saved.name,
      );
    },
  );

  await t.test(
    "Campus support is publicly readable without exposing profile data",
    async () => {
      hubId = (await request("/hubs", { cookie })).body[0].id;
      const body = { hubId, content: `Integration request ${id}` };
      assert.equal(
        (await request("/support/posts", { method: "POST", body })).status,
        401,
      );
      assert.equal(
        (
          await request("/support/posts", {
            method: "POST",
            cookie,
            body: { ...body, content: "  " },
          })
        ).status,
        400,
      );
      assert.equal(
        (
          await request("/support/posts", {
            method: "POST",
            cookie,
            body: { ...body, hubId: randomUUID() },
          })
        ).status,
        404,
      );
      const created = await request("/support/posts", {
        method: "POST",
        cookie,
        body,
      });
      assert.equal(created.status, 201);
      postId = created.body.id;
      const publicRead = await request("/support/posts");
      assert.equal(publicRead.status, 200);
      const post = publicRead.body.find((item) => item.id === postId);
      assert.equal(post.content, body.content);
      assert.deepEqual(
        Object.keys(post).sort(),
        [
          "id",
          "hubId",
          "hubName",
          "hubLocation",
          "content",
          "createdAt",
        ].sort(),
      );
      assert.ok(!JSON.stringify(publicRead.body).includes(saved.contactEmail));
      assert.ok(!JSON.stringify(publicRead.body).includes(saved.phone));
    },
  );

  await t.test(
    "Campus account closure blocks live reservations and revokes all sessions",
    async () => {
      const vehicle = (await request("/vehicles", { cookie })).body.vehicles[0];
      assert.ok(vehicle);
      const reservation = await request("/vehicle-reservations", {
        method: "POST",
        cookie,
        body: { vehicleId: vehicle.id },
        headers: { "Idempotency-Key": randomUUID() },
      });
      assert.equal(reservation.status, 201, JSON.stringify(reservation.body));
      assert.equal(
        (await request("/account", { method: "DELETE", cookie })).status,
        409,
      );
      assert.equal((await request("/auth/me", { cookie })).status, 200);
      assert.equal(
        (
          await request(`/vehicle-reservations/${reservation.body.id}/cancel`, {
            method: "POST",
            cookie,
            body: {},
          })
        ).status,
        200,
      );
      assert.equal(
        (await request("/account", { method: "DELETE", cookie })).status,
        200,
      );
      for (const session of [cookie, otherSession])
        assert.equal(
          (await request("/account/profile", { cookie: session })).status,
          401,
        );
      assert.equal(
        (
          await request("/auth/login", {
            method: "POST",
            body: { email, password: env.SEED_STUDENT_PASSWORD },
          })
        ).status,
        401,
      );
      const user = (
        await pool.query("SELECT active,email FROM users WHERE id=$1", [id])
      ).rows[0];
      assert.equal(user.active, false);
      assert.notEqual(user.email, email);
      assert.equal(
        (await pool.query("SELECT 1 FROM user_profiles WHERE user_id=$1", [id]))
          .rowCount,
        0,
      );
      assert.equal(
        (await pool.query("SELECT 1 FROM sessions WHERE user_id=$1", [id]))
          .rowCount,
        0,
      );
      assert.equal(
        (
          await pool.query("SELECT author_id FROM support_posts WHERE id=$1", [
            postId,
          ])
        ).rows[0].author_id,
        null,
      );
      assert.equal(
        (
          await pool.query(
            "SELECT user_id FROM vehicle_reservations WHERE id=$1",
            [reservation.body.id],
          )
        ).rows[0].user_id,
        id,
      );
    },
  );
}
