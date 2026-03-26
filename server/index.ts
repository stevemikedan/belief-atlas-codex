import cors from "cors";
import express from "express";
import { fileURLToPath } from "node:url";
import { createContentService } from "./content-service";

export function createApp() {
  const app = express();
  const contentService = createContentService();

  app.use(cors());
  app.use(express.json());

  app.get("/api/v1/health", (_req, res) => {
    res.json({ data: { ok: true, service: "belief-atlas-api" } });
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
