import request from "supertest";
import { createApp } from "./index";

describe("Belief Atlas API", () => {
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
  });

  it("returns node detail for a known node", async () => {
    const response = await request(createApp()).get(
      "/api/v1/nodes/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    );

    expect(response.status).toBe(200);
    expect(response.body.data.title).toBe("Recursive selfhood");
    expect(Array.isArray(response.body.data.links)).toBe(true);
  });

  it("creates a system from a valid payload", async () => {
    const response = await request(createApp()).post("/api/v1/systems").send({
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

  it("rejects invalid system payloads", async () => {
    const response = await request(createApp()).post("/api/v1/systems").send({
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
    const response = await request(createApp())
      .post("/api/v1/systems/11111111-1111-4111-8111-111111111111/pages")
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
    const response = await request(createApp())
      .post("/api/v1/systems/11111111-1111-4111-8111-111111111111/nodes")
      .send({
        nodeType: "concept",
        title: "Ritual Memory",
        slug: "ritual-memory",
        summary: "A concise definition",
        body: "This is a sufficiently long node body for the ritual memory test concept.",
        truthState: "canonical",
        status: "draft",
      });

    expect(response.status).toBe(201);
    expect(response.body.data.node.slug).toBe("ritual-memory");
  });

  it("creates a post in a community and exposes it by id", async () => {
    const createResponse = await request(createApp())
      .post("/api/v1/communities/33333333-3333-4333-8333-333333333333/posts")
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
});
