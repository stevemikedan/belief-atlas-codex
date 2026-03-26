import cors from "cors";
import express from "express";
import { fileURLToPath } from "node:url";
import { atlas, communities, nodes, pages, systems } from "./data";

export function createApp() {
  const app = express();

  app.use(cors());
  app.use(express.json());

  app.get("/api/v1/health", (_req, res) => {
    res.json({ data: { ok: true, service: "belief-atlas-api" } });
  });

  app.get("/api/v1/systems", (_req, res) => {
    res.json({ data: systems.map(stripSystemDetail), meta: { total: systems.length } });
  });

  app.get("/api/v1/systems/featured", (_req, res) => {
    res.json({ data: { systems: systems.map(stripSystemDetail) } });
  });

  app.get("/api/v1/systems/:slug", (req, res) => {
    const system = systems.find((item) => item.slug === req.params.slug);
    if (!system) {
      return res.status(404).json({ error: { code: "NOT_FOUND", message: "System not found." } });
    }

    return res.json({ data: system });
  });

  app.get("/api/v1/pages/:slug", (req, res) => {
    const page = pages.find((item) => item.slug === req.params.slug);
    if (!page) {
      return res.status(404).json({ error: { code: "NOT_FOUND", message: "Page not found." } });
    }

    return res.json({ data: page });
  });

  app.get("/api/v1/nodes/:id", (req, res) => {
    const node = nodes.find((item) => item.id === req.params.id);
    if (!node) {
      return res.status(404).json({ error: { code: "NOT_FOUND", message: "Node not found." } });
    }

    return res.json({ data: node });
  });

  app.get("/api/v1/communities", (_req, res) => {
    res.json({
      data: communities.map(({ posts, ...community }) => community),
      meta: { total: communities.length }
    });
  });

  app.get("/api/v1/communities/:slug", (req, res) => {
    const community = communities.find((item) => item.slug === req.params.slug);
    if (!community) {
      return res.status(404).json({ error: { code: "NOT_FOUND", message: "Community not found." } });
    }

    return res.json({ data: community });
  });

  app.get("/api/v1/search", (req, res) => {
    const query = String(req.query.q ?? "").toLowerCase();
    const matches = (value: string) => value.toLowerCase().includes(query);

    res.json({
      data: {
        query,
        systems: systems.filter((item) => matches(item.name) || matches(item.description)).map(stripSystemDetail),
        pages: pages.filter((item) => matches(item.title) || matches(item.body)).map(({ slug, title }) => ({ slug, title })),
        nodes: nodes.filter((item) => matches(item.title) || matches(item.body)).map(({ id, title }) => ({ id, title })),
        communities: communities.filter((item) => matches(item.title) || matches(item.description)).map(({ posts, ...community }) => community)
      }
    });
  });

  app.get("/api/v1/compare", (req, res) => {
    const left = systems.find((item) => item.slug === req.query.left);
    const right = systems.find((item) => item.slug === req.query.right);

    res.json({
      data: {
        left: left ? stripSystemDetail(left) : undefined,
        right: right ? stripSystemDetail(right) : undefined,
        dimensions: [
          {
            label: "Governance",
            left: left?.governanceModel ?? "Unknown",
            right: right?.governanceModel ?? "Unknown"
          },
          {
            label: "Canonical emphasis",
            left: left?.canonicalSummary ?? "Unknown",
            right: right?.canonicalSummary ?? "Unknown"
          },
          {
            label: "Community size",
            left: left ? `${left.community.postCount} posts` : "Unknown",
            right: right ? `${right.community.postCount} posts` : "Unknown"
          }
        ]
      }
    });
  });

  app.get("/api/v1/atlas", (_req, res) => {
    res.json({ data: atlas });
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

function stripSystemDetail(system: (typeof systems)[number]) {
  return {
    id: system.id,
    slug: system.slug,
    name: system.name,
    subtitle: system.subtitle,
    description: system.description,
    systemType: system.systemType,
    status: system.status,
    visibility: system.visibility,
    truthState: system.truthState,
    featuredNodeTitles: system.featuredNodeTitles
  };
}
