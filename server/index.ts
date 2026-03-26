import cors from "cors";
import express from "express";
import { fileURLToPath } from "node:url";
import { loadEnvironment } from "../db/env";
import {
  createPostSchema,
  createNodeSchema,
  createPageSchema,
  createSystemSchema,
} from "../src/lib/validation";
import { createContentService, getContentServiceMode } from "./content-service";

export function createApp() {
  loadEnvironment();
  const app = express();
  const contentService = createContentService();
  const contentMode = getContentServiceMode();

  app.use(cors());
  app.use(express.json());

  app.get("/api/v1/health", (_req, res) => {
    res.json({ data: { ok: true, service: "belief-atlas-api", contentMode } });
  });

  app.get("/api/v1/systems", (_req, res) => {
    contentService.listSystems().then((data) => {
      res.json({ data, meta: { total: data.length } });
    });
  });

  app.get("/api/v1/systems/featured", (_req, res) => {
    contentService.listFeaturedSystems().then((data) => {
      res.json({ data });
    });
  });

  app.post("/api/v1/systems", async (req, res) => {
    const parsed = createSystemSchema.safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json({
        error: {
          code: "VALIDATION_ERROR",
          message: "Invalid system payload.",
          details: parsed.error.flatten(),
        },
      });
    }

    try {
      const data = await contentService.createSystem(parsed.data);
      return res.status(201).json({ data });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to create system.";
      const code = message.includes("already exists") ? "CONFLICT" : "INTERNAL_ERROR";
      const status = code === "CONFLICT" ? 409 : 500;

      return res.status(status).json({
        error: {
          code,
          message,
          details: {},
        },
      });
    }
  });

  app.post("/api/v1/systems/:systemId/pages", async (req, res) => {
    const parsed = createPageSchema.safeParse({
      ...req.body,
      systemId: req.params.systemId,
    });

    if (!parsed.success) {
      return res.status(400).json({
        error: {
          code: "VALIDATION_ERROR",
          message: "Invalid page payload.",
          details: parsed.error.flatten(),
        },
      });
    }

    try {
      const data = await contentService.createPage(parsed.data);
      return res.status(201).json({ data });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to create page.";
      const code =
        message.includes("already exists")
          ? "CONFLICT"
          : message.includes("not found")
            ? "NOT_FOUND"
            : "INTERNAL_ERROR";
      const status = code === "CONFLICT" ? 409 : code === "NOT_FOUND" ? 404 : 500;

      return res.status(status).json({
        error: {
          code,
          message,
          details: {},
        },
      });
    }
  });

  app.post("/api/v1/systems/:systemId/nodes", async (req, res) => {
    const parsed = createNodeSchema.safeParse({
      ...req.body,
      systemId: req.params.systemId,
    });

    if (!parsed.success) {
      return res.status(400).json({
        error: {
          code: "VALIDATION_ERROR",
          message: "Invalid node payload.",
          details: parsed.error.flatten(),
        },
      });
    }

    try {
      const data = await contentService.createNode(parsed.data);
      return res.status(201).json({ data });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to create node.";
      const code =
        message.includes("already exists")
          ? "CONFLICT"
          : message.includes("not found")
            ? "NOT_FOUND"
            : "INTERNAL_ERROR";
      const status = code === "CONFLICT" ? 409 : code === "NOT_FOUND" ? 404 : 500;

      return res.status(status).json({
        error: {
          code,
          message,
          details: {},
        },
      });
    }
  });

  app.get("/api/v1/systems/:slug", (req, res) => {
    contentService.getSystemBySlug(req.params.slug).then((system) => {
      if (!system) {
        return res
          .status(404)
          .json({ error: { code: "NOT_FOUND", message: "System not found." } });
      }

      return res.json({ data: system });
    });
  });

  app.get("/api/v1/pages/:slug", (req, res) => {
    contentService.getPageBySlug(req.params.slug).then((page) => {
      if (!page) {
        return res
          .status(404)
          .json({ error: { code: "NOT_FOUND", message: "Page not found." } });
      }

      return res.json({ data: page });
    });
  });

  app.get("/api/v1/nodes/:id", (req, res) => {
    contentService.getNodeById(req.params.id).then((node) => {
      if (!node) {
        return res
          .status(404)
          .json({ error: { code: "NOT_FOUND", message: "Node not found." } });
      }

      return res.json({ data: node });
    });
  });

  app.get("/api/v1/communities", (_req, res) => {
    contentService.listCommunities().then((data) => {
      res.json({
        data,
        meta: { total: data.length },
      });
    });
  });

  app.get("/api/v1/communities/:slug", (req, res) => {
    contentService.getCommunityBySlug(req.params.slug).then((community) => {
      if (!community) {
        return res
          .status(404)
          .json({ error: { code: "NOT_FOUND", message: "Community not found." } });
      }

      return res.json({ data: community });
    });
  });

  app.post("/api/v1/communities/:communityId/posts", async (req, res) => {
    const parsed = createPostSchema.safeParse({
      ...req.body,
      communityId: req.params.communityId,
    });

    if (!parsed.success) {
      return res.status(400).json({
        error: {
          code: "VALIDATION_ERROR",
          message: "Invalid post payload.",
          details: parsed.error.flatten(),
        },
      });
    }

    try {
      const data = await contentService.createPost(parsed.data);
      return res.status(201).json({ data });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to create post.";
      const code = message.includes("not found") ? "NOT_FOUND" : "INTERNAL_ERROR";
      const status = code === "NOT_FOUND" ? 404 : 500;

      return res.status(status).json({
        error: {
          code,
          message,
          details: {},
        },
      });
    }
  });

  app.get("/api/v1/posts/:id", (req, res) => {
    contentService.getPostById(req.params.id).then((post) => {
      if (!post) {
        return res
          .status(404)
          .json({ error: { code: "NOT_FOUND", message: "Post not found." } });
      }

      return res.json({ data: post });
    });
  });

  app.get("/api/v1/search", (req, res) => {
    contentService.search(String(req.query.q ?? "")).then((data) => {
      res.json({
        data,
      });
    });
  });

  app.get("/api/v1/compare", (req, res) => {
    contentService
      .compare(String(req.query.left ?? ""), String(req.query.right ?? ""))
      .then((data) => {
        res.json({
          data,
        });
      });
  });

  app.get("/api/v1/atlas", (_req, res) => {
    contentService.getAtlasSummary().then((data) => {
      res.json({ data });
    });
  });

  return app;
}

const port = Number(process.env.PORT ?? 8787);
const isDirectRun = process.argv[1] === fileURLToPath(import.meta.url);

if (isDirectRun) {
  const app = createApp();
  app.listen(port, () => {
    console.log(`Belief Atlas API running on http://localhost:${port}`);
  });
}
