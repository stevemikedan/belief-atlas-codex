import request from "supertest";
import { vi } from "vitest";
import { createApp } from "./index";

vi.mock("../db/env", () => ({
  loadEnvironment: () => {},
}));

describe("Belief Atlas API", () => {
  const originalDatabaseUrl = process.env.DATABASE_URL;

  beforeAll(() => {
    delete process.env.DATABASE_URL;
  });

  afterAll(() => {
    if (originalDatabaseUrl) {
      process.env.DATABASE_URL = originalDatabaseUrl;
    } else {
      delete process.env.DATABASE_URL;
    }
  });

  it("returns health information", async () => {
    const response = await request(createApp()).get("/api/v1/health");

    expect(response.status).toBe(200);
    expect(response.body.data).toEqual({
      ok: true,
      service: "belief-atlas-api",
      contentMode: "mock",
    });
  });

  it("returns systems and summary metadata", async () => {
    const response = await request(createApp()).get("/api/v1/systems");

    expect(response.status).toBe(200);
    expect(response.body.meta.total).toBeGreaterThan(0);
    expect(response.body.data[0]).toHaveProperty("slug");
    expect(response.body.data[0]).not.toHaveProperty("canonicalSummary");
  });

  it("returns a not found envelope for missing systems", async () => {
    const response = await request(createApp()).get("/api/v1/systems/does-not-exist");

    expect(response.status).toBe(404);
    expect(response.body.error.code).toBe("NOT_FOUND");
  });

  it("filters search results by query", async () => {
    const response = await request(createApp()).get("/api/v1/search?q=ritual");

    expect(response.status).toBe(200);
    expect(response.body.data.pages.length).toBeGreaterThan(0);
    expect(response.body.data.query).toBe("ritual");
  });

  it("returns community detail with seeded posts", async () => {
    const response = await request(createApp()).get("/api/v1/communities/alt-theism-forum");

    expect(response.status).toBe(200);
    expect(response.body.data.slug).toBe("alt-theism-forum");
    expect(response.body.data.posts.length).toBeGreaterThan(0);
  });

  it("returns page detail for a known page", async () => {
    const response = await request(createApp()).get("/api/v1/pages/alt-theism-overview");

    expect(response.status).toBe(200);
    expect(response.body.data.title).toContain("Alt-Theism");
    expect(response.body.data.system.slug).toBe("alt-theism");
    expect(response.body.data.revisions.length).toBeGreaterThan(0);
  });

  it("returns node detail for a known node", async () => {
    const response = await request(createApp()).get(
      "/api/v1/nodes/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    );

    expect(response.status).toBe(200);
    expect(response.body.data.title).toBe("Recursive selfhood");
    expect(Array.isArray(response.body.data.links)).toBe(true);
    expect(response.body.data.revisions.length).toBeGreaterThan(0);
  });

  it("returns atlas graph data with nodes and edges", async () => {
    const response = await request(createApp()).get("/api/v1/atlas");

    expect(response.status).toBe(200);
    expect(response.body.data.graph.nodes.length).toBeGreaterThan(0);
    expect(response.body.data.graph.edges.length).toBeGreaterThan(0);
    expect(response.body.data.graph.totals.crossSystemEdges).toBeGreaterThanOrEqual(0);
  });

  it("creates a system from a valid payload", async () => {
    const app = createApp();
    const registerResponse = await request(app).post("/api/v1/auth/register").send({
      email: "creator@example.com",
      password: "strongpass1",
      handle: "creator",
      displayName: "Creator",
    });

    const response = await request(app)
      .post("/api/v1/systems")
      .set("x-session-token", registerResponse.body.data.token)
      .send({
      name: "Test System",
      slug: "test-system",
      subtitle: "A test worldview",
      description: "This is a valid description for a newly created test system.",
      systemType: "custom",
      visibility: "public",
      canonicalSummary: "A concise summary",
      originStory: "A simple origin story",
      governanceModel: "founder-stewarded",
      });

    expect(response.status).toBe(201);
    expect(response.body.data.system.slug).toBe("test-system");
    expect(response.body.data.membership.role).toBe("steward");
  });

  it("rejects anonymous system creation", async () => {
    const response = await request(createApp()).post("/api/v1/systems").send({
      name: "Anonymous System",
      slug: "anonymous-system",
      subtitle: "A test worldview",
      description: "This is a valid description for a newly created test system.",
      systemType: "custom",
      visibility: "public",
      canonicalSummary: "A concise summary",
      originStory: "A simple origin story",
      governanceModel: "founder-stewarded",
    });

    expect(response.status).toBe(401);
    expect(response.body.error.code).toBe("UNAUTHORIZED");
  });

  it("rejects invalid system payloads", async () => {
    const registerResponse = await request(createApp()).post("/api/v1/auth/register").send({
      email: "invalidpayload@example.com",
      password: "strongpass1",
      handle: "invalidpayload",
      displayName: "Invalid Payload",
    });

    const response = await request(createApp())
      .post("/api/v1/systems")
      .set("x-session-token", registerResponse.body.data.token)
      .send({
      name: "X",
      slug: "Bad Slug",
      subtitle: "",
      description: "short",
      systemType: "custom",
      visibility: "public",
      canonicalSummary: "",
      originStory: "",
      governanceModel: "",
      });

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe("VALIDATION_ERROR");
  });

  it("creates a page from a valid payload", async () => {
    const registerResponse = await request(createApp()).post("/api/v1/auth/register").send({
      email: "pagewriter@example.com",
      password: "strongpass1",
      handle: "pagewriter",
      displayName: "Page Writer",
    });

    const response = await request(createApp())
      .post("/api/v1/systems/11111111-1111-4111-8111-111111111111/pages")
      .set("x-session-token", registerResponse.body.data.token)
      .send({
        title: "Founder Note",
        slug: "founder-note",
        pageType: "founder_note",
        body: "This is a sufficiently long founder note body for the test payload.",
        truthState: "interpretive",
        status: "draft",
      });

    expect(response.status).toBe(201);
    expect(response.body.data.page.slug).toBe("founder-note");
  });

  it("creates a node from a valid payload", async () => {
    const registerResponse = await request(createApp()).post("/api/v1/auth/register").send({
      email: "nodewriter@example.com",
      password: "strongpass1",
      handle: "nodewriter",
      displayName: "Node Writer",
    });

    const response = await request(createApp())
      .post("/api/v1/systems/11111111-1111-4111-8111-111111111111/nodes")
      .set("x-session-token", registerResponse.body.data.token)
      .send({
        nodeType: "concept",
        title: "Ritual Memory Draft",
        slug: "ritual-memory-draft",
        summary: "A concise definition",
        body: "This is a sufficiently long node body for the ritual memory test concept.",
        truthState: "canonical",
        status: "draft",
      });

    expect(response.status).toBe(201);
    expect(response.body.data.node.slug).toBe("ritual-memory-draft");
  });

  it("updates a page and appends a revision", async () => {
    const registerResponse = await request(createApp()).post("/api/v1/auth/register").send({
      email: "editor@example.com",
      password: "strongpass1",
      handle: "editor",
      displayName: "Editor",
    });

    const token = registerResponse.body.data.token;
    const updateResponse = await request(createApp())
      .patch("/api/v1/pages/55555555-5555-4555-8555-555555555555")
      .set("x-session-token", token)
      .send({
        title: "Alt-Theism Overview Revised",
        body: "Alt-Theism begins with the claim that beliefs form navigable structures rather than isolated propositions. This revision adds clearer editorial framing for canon readers.",
        truthState: "canonical",
        status: "published",
        changeSummary: "Clarified the opening overview framing",
      });

    expect(updateResponse.status).toBe(200);
    expect(updateResponse.body.data.page.slug).toBe("alt-theism-overview");

    const detailResponse = await request(createApp()).get("/api/v1/pages/alt-theism-overview");

    expect(detailResponse.status).toBe(200);
    expect(detailResponse.body.data.title).toBe("Alt-Theism Overview Revised");
    expect(detailResponse.body.data.revisions[0].changeSummary).toBe(
      "Clarified the opening overview framing",
    );
  });

  it("updates a node and appends a revision", async () => {
    const registerResponse = await request(createApp()).post("/api/v1/auth/register").send({
      email: "nodeeditor@example.com",
      password: "strongpass1",
      handle: "nodeeditor",
      displayName: "Node Editor",
    });

    const token = registerResponse.body.data.token;
    const updateResponse = await request(createApp())
      .patch("/api/v1/nodes/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa")
      .set("x-session-token", token)
      .send({
        title: "Recursive selfhood revised",
        summary: "A clearer account of recursive identity.",
        body: "A concept describing the self as both observer and participant in belief formation, now revised with more explicit canonical framing.",
        truthState: "canonical",
        status: "published",
        changeSummary: "Clarified the core selfhood definition",
      });

    expect(updateResponse.status).toBe(200);
    expect(updateResponse.body.data.node.slug).toBe("recursive-selfhood");

    const detailResponse = await request(createApp()).get(
      "/api/v1/nodes/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    );

    expect(detailResponse.status).toBe(200);
    expect(detailResponse.body.data.title).toBe("Recursive selfhood revised");
    expect(detailResponse.body.data.revisions[0].changeSummary).toBe(
      "Clarified the core selfhood definition",
    );
  });

  it("creates a relationship between nodes", async () => {
    const registerResponse = await request(createApp()).post("/api/v1/auth/register").send({
      email: "linker@example.com",
      password: "strongpass1",
      handle: "linker",
      displayName: "Linker",
    });

    const token = registerResponse.body.data.token;
    const createResponse = await request(createApp())
      .post("/api/v1/nodes/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa/links")
      .set("x-session-token", token)
      .send({
        targetNodeId: "dddddddd-dddd-4ddd-8ddd-dddddddddddd",
        relationship: "influenced_by",
        rationale: "Cross-system comparison",
        weight: 4,
        confidence: 0.66,
      });

    expect(createResponse.status).toBe(201);
    expect(createResponse.body.data.link.relationship).toBe("influenced_by");
    expect(createResponse.body.data.link.rationale).toBe("Cross-system comparison");
    expect(createResponse.body.data.link.weight).toBe(4);
    expect(createResponse.body.data.link.confidence).toBe(0.66);

    const detailResponse = await request(createApp()).get(
      "/api/v1/nodes/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    );

    expect(detailResponse.status).toBe(200);
    expect(
      detailResponse.body.data.links.some(
        (link: { relationship: string; rationale: string | null; nodeId: string }) =>
          link.relationship === "influenced_by" &&
          link.rationale === "Cross-system comparison" &&
          link.nodeId === "dddddddd-dddd-4ddd-8ddd-dddddddddddd",
      ),
    ).toBe(true);

    const systemResponse = await request(createApp()).get("/api/v1/systems/alt-theism");
    expect(systemResponse.status).toBe(200);
    expect(
      systemResponse.body.data.history.some(
        (entry: { eventType: string; summary: string; title: string }) =>
          entry.eventType === "link_revision" &&
          entry.summary === "Created influenced_by relationship to Protected dissent." &&
          entry.title.includes("Protected dissent"),
      ),
    ).toBe(true);
  });

  it("updates a relationship between nodes", async () => {
    const registerResponse = await request(createApp()).post("/api/v1/auth/register").send({
      email: "linkeditor@example.com",
      password: "strongpass1",
      handle: "linkeditor",
      displayName: "Link Editor",
    });

    const token = registerResponse.body.data.token;
    const response = await request(createApp())
      .patch("/api/v1/nodes/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa/links/link-1")
      .set("x-session-token", token)
      .send({
        relationship: "expands_on",
        rationale: "Reframed after editorial review.",
        weight: 5,
        confidence: 0.9,
      });

    expect(response.status).toBe(200);
    expect(response.body.data.link.relationship).toBe("expands_on");
    expect(response.body.data.link.rationale).toBe("Reframed after editorial review.");
    expect(response.body.data.link.weight).toBe(5);
    expect(response.body.data.link.confidence).toBe(0.9);

    const detailResponse = await request(createApp()).get("/api/v1/nodes/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa");
    expect(detailResponse.status).toBe(200);
    expect(
      detailResponse.body.data.links.some(
        (link: { id: string; relationship: string; rationale: string | null; weight: number | null; confidence: number | null }) =>
          link.id === "link-1" &&
          link.relationship === "expands_on" &&
          link.rationale === "Reframed after editorial review." &&
          link.weight === 5 &&
          link.confidence === 0.9,
      ),
    ).toBe(true);

    const systemResponse = await request(createApp()).get("/api/v1/systems/alt-theism");
    expect(systemResponse.status).toBe(200);
    expect(
      systemResponse.body.data.history.some(
        (entry: { eventType: string; summary: string }) =>
          entry.eventType === "link_revision" &&
          entry.summary === "Updated relationship to expands_on with Ritual memory.",
      ),
    ).toBe(true);
  });

  it("rejects self-links and duplicate reverse links", async () => {
    const registerResponse = await request(createApp()).post("/api/v1/auth/register").send({
      email: "linkvalidator@example.com",
      password: "strongpass1",
      handle: "linkvalidator",
      displayName: "Link Validator",
    });

    const token = registerResponse.body.data.token;

    const selfLink = await request(createApp())
      .post("/api/v1/nodes/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa/links")
      .set("x-session-token", token)
      .send({
        targetNodeId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
        relationship: "supports",
        rationale: "Should not work.",
      });

    expect(selfLink.status).toBe(400);
    expect(selfLink.body.error.message).toContain("cannot relate to itself");

    const duplicateReverse = await request(createApp())
      .post("/api/v1/nodes/bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb/links")
      .set("x-session-token", token)
      .send({
        targetNodeId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
        relationship: "supports",
        rationale: "Reverse duplicate of existing seed relation.",
      });

    expect(duplicateReverse.status).toBe(400);
    expect(duplicateReverse.body.error.message).toContain("already exists");
  });

  it("deletes a relationship between nodes", async () => {
    const registerResponse = await request(createApp()).post("/api/v1/auth/register").send({
      email: "linkremover@example.com",
      password: "strongpass1",
      handle: "linkremover",
      displayName: "Link Remover",
    });

    const token = registerResponse.body.data.token;
    const response = await request(createApp())
      .delete("/api/v1/nodes/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa/links/link-1")
      .set("x-session-token", token);

    expect(response.status).toBe(200);
    expect(response.body.data.link.deleted).toBe(true);

    const detailResponse = await request(createApp()).get("/api/v1/nodes/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa");
    expect(detailResponse.status).toBe(200);
    expect(
      detailResponse.body.data.links.some((link: { id: string }) => link.id === "link-1"),
    ).toBe(false);

    const systemResponse = await request(createApp()).get("/api/v1/systems/alt-theism");
    expect(systemResponse.status).toBe(200);
    expect(
      systemResponse.body.data.history.some(
        (entry: { eventType: string; summary: string }) =>
          entry.eventType === "link_revision" &&
          entry.summary.includes("relationship to Ritual memory."),
      ),
    ).toBe(true);
  });

  it("creates a post in a community and exposes it by id", async () => {
    const registerResponse = await request(createApp()).post("/api/v1/auth/register").send({
      email: "poster@example.com",
      password: "strongpass1",
      handle: "poster",
      displayName: "Poster",
    });

    const createResponse = await request(createApp())
      .post("/api/v1/communities/33333333-3333-4333-8333-333333333333/posts")
      .set("x-session-token", registerResponse.body.data.token)
      .send({
        title: "New Community Thread",
        body: "This is a valid post body for the community thread creation test.",
        postType: "discussion",
      });

    expect(createResponse.status).toBe(201);
    expect(createResponse.body.data.post.title).toBe("New Community Thread");

    const detailResponse = await request(createApp()).get(
      `/api/v1/posts/${createResponse.body.data.post.id}`,
    );

    expect(detailResponse.status).toBe(200);
    expect(detailResponse.body.data.title).toBe("New Community Thread");
  });

  it("creates a report and allows an admin to resolve it", async () => {
    const reporterResponse = await request(createApp()).post("/api/v1/auth/register").send({
      email: "reporter@example.com",
      password: "strongpass1",
      handle: "reporter",
      displayName: "Reporter",
    });

    const reportResponse = await request(createApp())
      .post("/api/v1/reports")
      .set("x-session-token", reporterResponse.body.data.token)
      .send({
        targetType: "post",
        targetId: "post-1",
        reasonCode: "misinformation",
        details: "This post makes unsupported canonical claims.",
      });

    expect(reportResponse.status).toBe(201);
    expect(reportResponse.body.data.report.status).toBe("open");

    const adminLogin = await request(createApp()).post("/api/v1/auth/login").send({
      email: "admin@beliefatlas.local",
      password: "development-only",
    });

    const listResponse = await request(createApp())
      .get("/api/v1/reports")
      .set("x-session-token", adminLogin.body.data.token);

    expect(listResponse.status).toBe(200);
    expect(listResponse.body.data.length).toBeGreaterThan(0);

    const actionResponse = await request(createApp())
      .post(`/api/v1/reports/${reportResponse.body.data.report.id}/actions`)
      .set("x-session-token", adminLogin.body.data.token)
      .send({
        status: "resolved",
        actionType: "remove",
        reason: "Handled in moderation review",
      });

    expect(actionResponse.status).toBe(200);
    expect(actionResponse.body.data.report.status).toBe("resolved");
  });

  it("creates a comment on a post and exposes it in the thread", async () => {
    const app = createApp();
    const registerResponse = await request(app).post("/api/v1/auth/register").send({
      email: "commenter@example.com",
      password: "strongpass1",
      handle: "commenter",
      displayName: "Commenter",
    });

    const token = registerResponse.body.data.token;
    const commentResponse = await request(app)
      .post("/api/v1/posts/post-1/comments")
      .set("x-session-token", token)
      .send({
        body: "This is a useful follow-up reply on the thread.",
      });

    expect(commentResponse.status).toBe(201);
    expect(commentResponse.body.data.comment.body).toContain("follow-up");

    const detailResponse = await request(app).get("/api/v1/posts/post-1");
    expect(detailResponse.status).toBe(200);
    expect(detailResponse.body.data.comments.length).toBeGreaterThan(0);
  });

  it("votes on a post and returns the updated score", async () => {
    const app = createApp();
    const registerResponse = await request(app).post("/api/v1/auth/register").send({
      email: "voter@example.com",
      password: "strongpass1",
      handle: "voter",
      displayName: "Voter",
    });

    const token = registerResponse.body.data.token;
    const voteResponse = await request(app)
      .post("/api/v1/posts/post-1/votes")
      .set("x-session-token", token)
      .send({
        value: 1,
      });

    expect(voteResponse.status).toBe(200);
    expect(voteResponse.body.data.viewerVote).toBe(1);
    expect(voteResponse.body.data.score).toBeGreaterThan(0);

    const detailResponse = await request(app)
      .get("/api/v1/posts/post-1")
      .set("x-session-token", token);

    expect(detailResponse.status).toBe(200);
    expect(detailResponse.body.data.score).toBe(voteResponse.body.data.score);
    expect(detailResponse.body.data.viewerVote).toBe(1);
  });

  it("follows and unfollows a system", async () => {
    const app = createApp();
    const registerResponse = await request(app).post("/api/v1/auth/register").send({
      email: "follower@example.com",
      password: "strongpass1",
      handle: "follower",
      displayName: "Follower",
    });

    const token = registerResponse.body.data.token;
    const followResponse = await request(app)
      .post("/api/v1/systems/11111111-1111-4111-8111-111111111111/follow")
      .set("x-session-token", token)
      .send({});

    expect(followResponse.status).toBe(200);
    expect(followResponse.body.data.viewerFollowing).toBe(true);

    const detailAfterFollow = await request(app)
      .get("/api/v1/systems/alt-theism")
      .set("x-session-token", token);

    expect(detailAfterFollow.status).toBe(200);
    expect(detailAfterFollow.body.data.viewerFollowing).toBe(true);

    const unfollowResponse = await request(app)
      .delete("/api/v1/systems/11111111-1111-4111-8111-111111111111/follow")
      .set("x-session-token", token)
      .send({});

    expect(unfollowResponse.status).toBe(200);
    expect(unfollowResponse.body.data.viewerFollowing).toBe(false);
  });

  it("follows and unfollows a community", async () => {
    const app = createApp();
    const registerResponse = await request(app).post("/api/v1/auth/register").send({
      email: "communityfollower@example.com",
      password: "strongpass1",
      handle: "communityfollower",
      displayName: "Community Follower",
    });

    const token = registerResponse.body.data.token;
    const followResponse = await request(app)
      .post("/api/v1/communities/33333333-3333-4333-8333-333333333333/follow")
      .set("x-session-token", token)
      .send({});

    expect(followResponse.status).toBe(200);
    expect(followResponse.body.data.viewerFollowing).toBe(true);

    const detailAfterFollow = await request(app)
      .get("/api/v1/communities/alt-theism-forum")
      .set("x-session-token", token);

    expect(detailAfterFollow.status).toBe(200);
    expect(detailAfterFollow.body.data.viewerFollowing).toBe(true);

    const unfollowResponse = await request(app)
      .delete("/api/v1/communities/33333333-3333-4333-8333-333333333333/follow")
      .set("x-session-token", token)
      .send({});

    expect(unfollowResponse.status).toBe(200);
    expect(unfollowResponse.body.data.viewerFollowing).toBe(false);
  });

  it("updates the current profile", async () => {
    const app = createApp();
    const registerResponse = await request(app).post("/api/v1/auth/register").send({
      email: "profileedit@example.com",
      password: "strongpass1",
      handle: "profileedit",
      displayName: "Profile Edit",
    });

    const token = registerResponse.body.data.token;
    const updateResponse = await request(app)
      .patch("/api/v1/me/profile")
      .set("x-session-token", token)
      .send({
        handle: "edited_handle",
        displayName: "Edited Name",
        bio: "Short updated bio.",
      });

    expect(updateResponse.status).toBe(200);
    expect(updateResponse.body.data.profile.handle).toBe("edited_handle");

    const meResponse = await request(app).get("/api/v1/me").set("x-session-token", token);
    expect(meResponse.status).toBe(200);
    expect(meResponse.body.data.profile.displayName).toBe("Edited Name");
  });

  it("updates privacy settings", async () => {
    const app = createApp();
    const registerResponse = await request(app).post("/api/v1/auth/register").send({
      email: "privacyedit@example.com",
      password: "strongpass1",
      handle: "privacyedit",
      displayName: "Privacy Edit",
    });

    const token = registerResponse.body.data.token;
    const updateResponse = await request(app)
      .patch("/api/v1/me/privacy")
      .set("x-session-token", token)
      .send({
        allowGeoAffinity: true,
        geoPrecision: "city",
      });

    expect(updateResponse.status).toBe(200);
    expect(updateResponse.body.data.profile.allowGeoAffinity).toBe(true);
    expect(updateResponse.body.data.profile.geoPrecision).toBe("city");
  });

  it("creates a forked system from an existing parent", async () => {
    const app = createApp();
    const registerResponse = await request(app).post("/api/v1/auth/register").send({
      email: "forker@example.com",
      password: "strongpass1",
      handle: "forker",
      displayName: "Forker",
    });

    const token = registerResponse.body.data.token;
    const createResponse = await request(app)
      .post("/api/v1/systems/11111111-1111-4111-8111-111111111111/forks")
      .set("x-session-token", token)
      .send({
        name: "Alt-Theism Reform",
        slug: "alt-theism-reform",
        subtitle: "A branch interpretation",
        description: "A reformist branch that restructures ritual memory and canon boundaries.",
        systemType: "hybrid",
        visibility: "public",
        canonicalSummary: "A branch summary",
        originStory: "A branch origin story",
        governanceModel: "editorial steward",
        relationshipLabel: "branch_of",
        reason: "Formalizing a sustained interpretive split.",
      });

    expect(createResponse.status).toBe(201);
    expect(createResponse.body.data.branch.parentSystemId).toBe(
      "11111111-1111-4111-8111-111111111111",
    );

    const detailResponse = await request(app).get("/api/v1/systems/alt-theism");
    expect(detailResponse.status).toBe(200);
    expect(detailResponse.body.data.branches.length).toBeGreaterThan(0);
    expect(detailResponse.body.data.history.length).toBeGreaterThan(0);
  });

  it("returns a public profile by handle", async () => {
    const app = createApp();
    const registerResponse = await request(app).post("/api/v1/auth/register").send({
      email: "publicprofile@example.com",
      password: "strongpass1",
      handle: "publicprofile",
      displayName: "Public Profile",
    });

    const token = registerResponse.body.data.token;
    await request(app)
      .post("/api/v1/systems")
      .set("x-session-token", token)
      .send({
        name: "Profile Steward System",
        slug: "profile-steward-system",
        subtitle: "A test worldview",
        description: "This is a valid description for a newly created test system.",
        systemType: "custom",
        visibility: "public",
        canonicalSummary: "A concise summary",
        originStory: "A simple origin story",
        governanceModel: "founder-stewarded",
      });

    const response = await request(app).get("/api/v1/profiles/publicprofile");

    expect(response.status).toBe(200);
    expect(response.body.data.displayName).toBe("Public Profile");
    expect(response.body.data.memberships.length).toBeGreaterThan(0);
  });

  it("registers, logs in, and returns the current session user", async () => {
    const registerResponse = await request(createApp()).post("/api/v1/auth/register").send({
      email: "newuser@example.com",
      password: "strongpass1",
      handle: "newuser",
      displayName: "New User",
    });

    expect(registerResponse.status).toBe(201);
    expect(registerResponse.body.data.token).toBeTruthy();

    const meResponse = await request(createApp())
      .get("/api/v1/me")
      .set("x-session-token", registerResponse.body.data.token);

    expect(meResponse.status).toBe(200);
    expect(meResponse.body.data.profile.handle).toBe("newuser");

    const loginResponse = await request(createApp()).post("/api/v1/auth/login").send({
      email: "newuser@example.com",
      password: "strongpass1",
    });

    expect(loginResponse.status).toBe(200);
    expect(loginResponse.body.data.user.email).toBe("newuser@example.com");
  });

  it("adds a stewardship membership after system creation", async () => {
    const registerResponse = await request(createApp()).post("/api/v1/auth/register").send({
      email: "steward@example.com",
      password: "strongpass1",
      handle: "steward",
      displayName: "Steward",
    });

    const token = registerResponse.body.data.token;
    const createResponse = await request(createApp())
      .post("/api/v1/systems")
      .set("x-session-token", token)
      .send({
        name: "Stewarded System",
        slug: "stewarded-system",
        subtitle: "A test worldview",
        description: "This is a valid description for a newly created test system.",
        systemType: "custom",
        visibility: "public",
        canonicalSummary: "A concise summary",
        originStory: "A simple origin story",
        governanceModel: "founder-stewarded",
      });

    const meResponse = await request(createApp()).get("/api/v1/me").set("x-session-token", token);

    expect(createResponse.status).toBe(201);
    expect(meResponse.status).toBe(200);
    expect(meResponse.body.data.memberships).toContainEqual({
      systemId: createResponse.body.data.system.id,
      role: "steward",
    });
  });
});
