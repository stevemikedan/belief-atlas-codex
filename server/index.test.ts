import request from "supertest";
import { createApp } from "./index";

describe("Belief Atlas API", () => {
  it("returns health information", async () => {
    const response = await request(createApp()).get("/api/v1/health");

    expect(response.status).toBe(200);
    expect(response.body.data).toEqual({
      ok: true,
      service: "belief-atlas-api",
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
      "/api/v1/nodes/aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa",
    );

    expect(response.status).toBe(200);
    expect(response.body.data.title).toBe("Recursive selfhood");
    expect(Array.isArray(response.body.data.links)).toBe(true);
  });
});
