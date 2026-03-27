/** @vitest-environment node */

import request from "supertest";
import { createDbConnection } from "../db/client";
import { loadEnvironment } from "../db/env";
import { resetDatabase, seedDatabase } from "../db/seed-runner";
import { seedIds } from "../db/seed-data";
import { createApp } from "./index";

loadEnvironment();

const shouldRunDbTests =
  process.env.BELIEF_ATLAS_DB_TESTS === "1" && Boolean(process.env.DATABASE_URL);

const describeDb = shouldRunDbTests ? describe : describe.skip;

describeDb("Belief Atlas API database mode", () => {
  const originalDatabaseUrl = process.env.DATABASE_URL;
  let cleanupConnection: Awaited<ReturnType<typeof createDbConnection>> | null = null;

  beforeAll(async () => {
    cleanupConnection = createDbConnection(process.env.DATABASE_URL);
    await resetDatabase(cleanupConnection.db);
    await seedDatabase(cleanupConnection.db);
  });

  afterAll(async () => {
    if (cleanupConnection) {
      await resetDatabase(cleanupConnection.db);
      await cleanupConnection.client.end();
    }

    process.env.DATABASE_URL = originalDatabaseUrl;
  });

  it("reports database mode and returns seeded profile data", async () => {
    const app = createApp();

    const health = await request(app).get("/api/v1/health");
    expect(health.status).toBe(200);
    expect(health.body.data.contentMode).toBe("database");

    const profile = await request(app).get("/api/v1/profiles/anika");
    expect(profile.status).toBe(200);
    expect(profile.body.data.displayName).toBe("Anika");
    expect(profile.body.data.memberships).toContainEqual({
      systemId: seedIds.systems.altTheism,
      role: "editor",
    });
  });

  it("returns seeded system branches, community posts, and notification links", async () => {
    const app = createApp();

    const login = await request(app).post("/api/v1/auth/login").send({
      email: "anika@beliefatlas.local",
      password: "development-only",
    });

    expect(login.status).toBe(200);
    const token = login.body.data.token as string;

    const system = await request(app)
      .get("/api/v1/systems/alt-theism")
      .set("x-session-token", token);
    expect(system.status).toBe(200);
    expect(system.body.data.branches.some((branch: { slug: string }) => branch.slug === "alt-theism-reform")).toBe(true);

    const community = await request(app)
      .get("/api/v1/communities/alt-theism-forum")
      .set("x-session-token", token);
    expect(community.status).toBe(200);
    expect(community.body.data.posts[0].authorHandle).toBeTruthy();

    const notifications = await request(app)
      .get("/api/v1/notifications")
      .set("x-session-token", token);
    expect(notifications.status).toBe(200);
    expect(notifications.body.data[0].href).toBe(`/posts/${seedIds.posts.ritualMemoryEdit}`);
  });
});
