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
    expect(
      system.body.data.history.some(
        (entry: { eventType: string; href: string; title: string }) =>
          entry.eventType === "branch_event" &&
          entry.href === "/systems/alt-theism-reform" &&
          entry.title === "Alt-Theism Reform",
      ),
    ).toBe(true);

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

  it("creates a system and grants stewardship in database mode", async () => {
    const app = createApp();

    const register = await request(app).post("/api/v1/auth/register").send({
      email: "dbcreator@beliefatlas.local",
      password: "development-only",
      handle: "dbcreator",
      displayName: "DB Creator",
    });

    expect(register.status).toBe(201);

    const token = register.body.data.token as string;

    const createSystem = await request(app)
      .post("/api/v1/systems")
      .set("x-session-token", token)
      .send({
        name: "Database Created System",
        slug: "database-created-system",
        subtitle: "Created inside the DB integration suite",
        description: "This system is created during the Postgres-backed integration test to verify writes and memberships.",
        systemType: "custom",
        visibility: "public",
        canonicalSummary: "A short summary for the database integration suite.",
        originStory: "Created during automated verification.",
        governanceModel: "founder-stewarded",
      });

    expect(createSystem.status).toBe(201);
    expect(createSystem.body.data.system.slug).toBe("database-created-system");
    expect(createSystem.body.data.membership.role).toBe("steward");

    const me = await request(app).get("/api/v1/me").set("x-session-token", token);
    expect(me.status).toBe(200);
    expect(
      me.body.data.memberships.some(
        (membership: { systemId: string; role: string }) =>
          membership.systemId === createSystem.body.data.system.id && membership.role === "steward",
      ),
    ).toBe(true);
  });

  it("updates a seeded page and appends a revision in database mode", async () => {
    const app = createApp();

    const login = await request(app).post("/api/v1/auth/login").send({
      email: "anika@beliefatlas.local",
      password: "development-only",
    });

    expect(login.status).toBe(200);
    const token = login.body.data.token as string;

    const update = await request(app)
      .patch(`/api/v1/pages/${seedIds.pages.altTheismOverview}`)
      .set("x-session-token", token)
      .send({
        title: "Alt-Theism Overview Updated In DB Test",
        body: "Alt-Theism remains a navigable system of belief and practice. This database-backed test revision confirms page editing and revision persistence.",
        truthState: "canonical",
        status: "published",
        changeSummary: "Verified DB-backed editorial revision flow",
      });

    expect(update.status).toBe(200);
    expect(update.body.data.page.slug).toBe("alt-theism-overview");

    const detail = await request(app).get("/api/v1/pages/alt-theism-overview");
    expect(detail.status).toBe(200);
    expect(detail.body.data.title).toBe("Alt-Theism Overview Updated In DB Test");
    expect(detail.body.data.revisions[0].changeSummary).toBe("Verified DB-backed editorial revision flow");
  });

  it("creates, updates, and validates node relationships in database mode", async () => {
    const app = createApp();

    const login = await request(app).post("/api/v1/auth/login").send({
      email: "anika@beliefatlas.local",
      password: "development-only",
    });

    expect(login.status).toBe(200);
    const token = login.body.data.token as string;

    const createLink = await request(app)
      .post(`/api/v1/nodes/${seedIds.nodes.recursiveSelfhood}/links`)
      .set("x-session-token", token)
      .send({
        targetNodeId: seedIds.nodes.protectedDissent,
        relationship: "critiques",
        rationale: "Testing DB-backed relationship creation.",
        weight: 4,
        confidence: 0.68,
      });

    expect(createLink.status).toBe(201);
    expect(createLink.body.data.link.rationale).toBe("Testing DB-backed relationship creation.");
    expect(createLink.body.data.link.weight).toBe(4);
    expect(createLink.body.data.link.confidence).toBe(0.68);

    const updatedLink = await request(app)
      .patch(`/api/v1/nodes/${seedIds.nodes.recursiveSelfhood}/links/${createLink.body.data.link.id}`)
      .set("x-session-token", token)
      .send({
        relationship: "analogous_to",
        rationale: "Adjusted after graph review.",
        weight: 5,
        confidence: 0.9,
      });

    expect(updatedLink.status).toBe(200);
    expect(updatedLink.body.data.link.relationship).toBe("analogous_to");

    const duplicateReverse = await request(app)
      .post(`/api/v1/nodes/${seedIds.nodes.protectedDissent}/links`)
      .set("x-session-token", token)
      .send({
        targetNodeId: seedIds.nodes.recursiveSelfhood,
        relationship: "supports",
        rationale: "Should fail because the pair already exists.",
      });

    expect(duplicateReverse.status).toBe(400);

    const detail = await request(app).get(`/api/v1/nodes/${seedIds.nodes.recursiveSelfhood}`);
    expect(detail.status).toBe(200);
    expect(
      detail.body.data.links.some(
        (link: { id: string; relationship: string; rationale: string | null; weight: number | null; confidence: number | null }) =>
          link.id === createLink.body.data.link.id &&
          link.relationship === "analogous_to" &&
          link.rationale === "Adjusted after graph review." &&
          link.weight === 5 &&
          link.confidence === 0.9,
      ),
    ).toBe(true);

    const systemHistory = await request(app)
      .get("/api/v1/systems/alt-theism")
      .set("x-session-token", token);
    expect(systemHistory.status).toBe(200);
    expect(
      systemHistory.body.data.history.some(
        (entry: { eventType: string; summary: string; title: string }) =>
          entry.eventType === "link_revision" &&
          entry.summary === "Updated relationship to analogous_to with Protected dissent." &&
          entry.title === "Recursive selfhood -> Protected dissent",
      ),
    ).toBe(true);

    const deletedLink = await request(app)
      .delete(`/api/v1/nodes/${seedIds.nodes.recursiveSelfhood}/links/${createLink.body.data.link.id}`)
      .set("x-session-token", token);
    expect(deletedLink.status).toBe(200);

    const historyAfterDelete = await request(app)
      .get("/api/v1/systems/alt-theism")
      .set("x-session-token", token);
    expect(historyAfterDelete.status).toBe(200);
    expect(
      historyAfterDelete.body.data.history.some(
        (entry: { eventType: string; summary: string }) =>
          entry.eventType === "link_revision" &&
          entry.summary === "Removed analogous_to relationship to Protected dissent.",
      ),
    ).toBe(true);
  });

  it("persists follows, votes, comments, and reply notifications in database mode", async () => {
    const app = createApp();

    const anikaLogin = await request(app).post("/api/v1/auth/login").send({
      email: "anika@beliefatlas.local",
      password: "development-only",
    });
    expect(anikaLogin.status).toBe(200);
    const anikaToken = anikaLogin.body.data.token as string;

    const systemBefore = await request(app)
      .get("/api/v1/systems/civic-pluralism")
      .set("x-session-token", anikaToken);
    expect(systemBefore.status).toBe(200);
    const systemFollowersBefore = systemBefore.body.data.stats.followers as number;

    const followSystem = await request(app)
      .post(`/api/v1/systems/${seedIds.systems.civicPluralism}/follow`)
      .set("x-session-token", anikaToken);
    expect(followSystem.status).toBe(200);
    expect(followSystem.body.data.viewerFollowing).toBe(true);
    expect(followSystem.body.data.followers).toBe(systemFollowersBefore + 1);

    const systemAfter = await request(app)
      .get("/api/v1/systems/civic-pluralism")
      .set("x-session-token", anikaToken);
    expect(systemAfter.status).toBe(200);
    expect(systemAfter.body.data.viewerFollowing).toBe(true);

    const communityBefore = await request(app)
      .get("/api/v1/communities/civic-pluralism-hall")
      .set("x-session-token", anikaToken);
    expect(communityBefore.status).toBe(200);
    const communityFollowerCountBefore = communityBefore.body.data.followerCount as number;

    const followCommunity = await request(app)
      .post(`/api/v1/communities/${seedIds.communities.civicPluralismHall}/follow`)
      .set("x-session-token", anikaToken);
    expect(followCommunity.status).toBe(200);
    expect(followCommunity.body.data.viewerFollowing).toBe(true);
    expect(followCommunity.body.data.followerCount).toBe(communityFollowerCountBefore + 1);

    const vote = await request(app)
      .post(`/api/v1/posts/${seedIds.posts.toleranceThresholds}/votes`)
      .set("x-session-token", anikaToken)
      .send({ value: 1 });
    expect(vote.status).toBe(200);
    expect(vote.body.data.postId).toBe(seedIds.posts.toleranceThresholds);
    expect(vote.body.data.viewerVote).toBe(1);

    const comment = await request(app)
      .post(`/api/v1/posts/${seedIds.posts.toleranceThresholds}/comments`)
      .set("x-session-token", anikaToken)
      .send({
        body: "This DB-backed reply verifies that discussion writes persist and generate notifications for the post author.",
      });
    expect(comment.status).toBe(201);
    expect(comment.body.data.comment.author).toBe("Anika");

    const postAfter = await request(app)
      .get(`/api/v1/posts/${seedIds.posts.toleranceThresholds}`)
      .set("x-session-token", anikaToken);
    expect(postAfter.status).toBe(200);
    expect(postAfter.body.data.viewerVote).toBe(1);
    expect(postAfter.body.data.score).toBeGreaterThan(0);
    expect(
      postAfter.body.data.comments.some(
        (entry: { body: string; author: string }) =>
          entry.author === "Anika" && entry.body.includes("DB-backed reply verifies"),
      ),
    ).toBe(true);

    const miraLogin = await request(app).post("/api/v1/auth/login").send({
      email: "mira@beliefatlas.local",
      password: "development-only",
    });
    expect(miraLogin.status).toBe(200);
    const miraToken = miraLogin.body.data.token as string;

    const miraNotifications = await request(app)
      .get("/api/v1/notifications")
      .set("x-session-token", miraToken);
    expect(miraNotifications.status).toBe(200);
    expect(
      miraNotifications.body.data.some(
        (item: { notificationType: string; href: string | null; message: string }) =>
          item.notificationType === "reply" &&
          item.href === `/posts/${seedIds.posts.toleranceThresholds}` &&
          item.message.includes("Anika replied to your post"),
      ),
    ).toBe(true);
  });

  it("creates a report, resolves it as admin, and records moderation notifications in database mode", async () => {
    const app = createApp();

    const anikaLogin = await request(app).post("/api/v1/auth/login").send({
      email: "anika@beliefatlas.local",
      password: "development-only",
    });
    expect(anikaLogin.status).toBe(200);
    const anikaToken = anikaLogin.body.data.token as string;

    const report = await request(app)
      .post("/api/v1/reports")
      .set("x-session-token", anikaToken)
      .send({
        targetType: "post",
        targetId: seedIds.posts.branchingDoctrine,
        reasonCode: "misinformation",
        details: "This report is created during the DB integration suite to validate moderation actions.",
      });
    expect(report.status).toBe(201);
    const reportId = report.body.data.report.id as string;

    const adminLogin = await request(app).post("/api/v1/auth/login").send({
      email: "admin@beliefatlas.local",
      password: "development-only",
    });
    expect(adminLogin.status).toBe(200);
    const adminToken = adminLogin.body.data.token as string;

    const resolve = await request(app)
      .post(`/api/v1/reports/${reportId}/actions`)
      .set("x-session-token", adminToken)
      .send({
        status: "resolved",
        actionType: "remove",
        reason: "Resolved during DB-backed moderation verification.",
      });
    expect(resolve.status).toBe(200);
    expect(resolve.body.data.report.status).toBe("resolved");

    const anikaNotifications = await request(app)
      .get("/api/v1/notifications")
      .set("x-session-token", anikaToken);
    expect(anikaNotifications.status).toBe(200);
    expect(
      anikaNotifications.body.data.some(
        (item: { notificationType: string; href: string | null; message: string }) =>
          item.notificationType === "moderation_notice" &&
          item.href === `/posts/${seedIds.posts.branchingDoctrine}` &&
          item.message.includes("marked resolved"),
      ),
    ).toBe(true);

    const markRead = await request(app)
      .post("/api/v1/notifications/read-all")
      .set("x-session-token", anikaToken)
      .send({});
    expect(markRead.status).toBe(200);
    expect(markRead.body.data.updated).toBeGreaterThan(0);

    const anikaNotificationsAfterRead = await request(app)
      .get("/api/v1/notifications")
      .set("x-session-token", anikaToken);
    expect(anikaNotificationsAfterRead.status).toBe(200);
    expect(
      anikaNotificationsAfterRead.body.data.every((item: { readAt: string | null }) => item.readAt !== null),
    ).toBe(true);
  });
});
