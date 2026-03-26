import { and, count, desc, eq, sql } from "drizzle-orm";
import { createDb } from "../db/client";
import {
  communities as communitiesTable,
  follows as followsTable,
  links as linksTable,
  nodes as nodesTable,
  pages as pagesTable,
  posts as postsTable,
  systems as systemsTable,
} from "../db/schema";
import { atlas, communities, nodes, pages, systems } from "./data";
import type {
  CommunityDetailRecord,
  CommunitySummaryRecord,
  ContentService,
  NodeRecord,
  PageRecord,
  SystemDetailRecord,
  SystemSummaryRecord,
} from "./content-types";

export function createContentService(): ContentService {
  if (!process.env.DATABASE_URL) {
    return createMockContentService();
  }

  return createDatabaseContentService();
}

function createMockContentService(): ContentService {
  return {
    async listSystems() {
      return systems.map(toSystemSummary);
    },
    async listFeaturedSystems() {
      return { systems: systems.map(toSystemSummary) };
    },
    async getSystemBySlug(slug) {
      return systems.find((item) => item.slug === slug) ?? null;
    },
    async getPageBySlug(slug) {
      return pages.find((item) => item.slug === slug) ?? null;
    },
    async getNodeById(id) {
      return nodes.find((item) => item.id === id) ?? null;
    },
    async listCommunities() {
      return communities.map(stripCommunityPosts);
    },
    async getCommunityBySlug(slug) {
      return communities.find((item) => item.slug === slug) ?? null;
    },
    async search(query) {
      const lowered = query.toLowerCase();
      const matches = (value: string) => value.toLowerCase().includes(lowered);

      return {
        query: lowered,
        systems: systems
          .filter((item) => matches(item.name) || matches(item.description))
          .map(toSystemSummary),
        pages: pages
          .filter((item) => matches(item.title) || matches(item.body))
          .map(({ slug, title }) => ({ slug, title })),
        nodes: nodes
          .filter((item) => matches(item.title) || matches(item.body))
          .map(({ id, title }) => ({ id, title })),
        communities: communities
          .filter((item) => matches(item.title) || matches(item.description))
          .map(stripCommunityPosts),
      };
    },
    async compare(left, right) {
      const leftSystem = systems.find((item) => item.slug === left);
      const rightSystem = systems.find((item) => item.slug === right);

      return {
        left: leftSystem ? toSystemSummary(leftSystem) : undefined,
        right: rightSystem ? toSystemSummary(rightSystem) : undefined,
        dimensions: [
          {
            label: "Governance",
            left: leftSystem?.governanceModel ?? "Unknown",
            right: rightSystem?.governanceModel ?? "Unknown",
          },
          {
            label: "Canonical emphasis",
            left: leftSystem?.canonicalSummary ?? "Unknown",
            right: rightSystem?.canonicalSummary ?? "Unknown",
          },
          {
            label: "Community size",
            left: leftSystem ? `${leftSystem.community.postCount} posts` : "Unknown",
            right: rightSystem ? `${rightSystem.community.postCount} posts` : "Unknown",
          },
        ],
      };
    },
    async getAtlasSummary() {
      return atlas;
    },
  };
}

function createDatabaseContentService(): ContentService {
  const db = createDb();

  return {
    async listSystems() {
      const rows = await db.select().from(systemsTable).orderBy(desc(systemsTable.createdAt));
      const systemIds = rows.map((row) => row.id);

      const [featuredNodeRows, communityCounts, followerCounts, pageCounts, nodeCounts] =
        await Promise.all([
          systemIds.length
            ? db
                .select({
                  systemId: nodesTable.systemId,
                  title: nodesTable.title,
                })
                .from(nodesTable)
                .where(eq(nodesTable.truthState, "canonical"))
                .orderBy(nodesTable.createdAt)
            : Promise.resolve([]),
          systemIds.length
            ? db
                .select({
                  systemId: communitiesTable.scopeId,
                  total: count(communitiesTable.id),
                })
                .from(communitiesTable)
                .where(eq(communitiesTable.scopeType, "system"))
                .groupBy(communitiesTable.scopeId)
            : Promise.resolve([]),
          systemIds.length
            ? db
                .select({
                  entityId: followsTable.entityId,
                  total: count(followsTable.id),
                })
                .from(followsTable)
                .where(eq(followsTable.entityType, "system"))
                .groupBy(followsTable.entityId)
            : Promise.resolve([]),
          systemIds.length
            ? db
                .select({
                  systemId: pagesTable.systemId,
                  total: count(pagesTable.id),
                })
                .from(pagesTable)
                .groupBy(pagesTable.systemId)
            : Promise.resolve([]),
          systemIds.length
            ? db
                .select({
                  systemId: nodesTable.systemId,
                  total: count(nodesTable.id),
                })
                .from(nodesTable)
                .groupBy(nodesTable.systemId)
            : Promise.resolve([]),
        ]);

      const featuredNodeMap = groupTitles(featuredNodeRows);
      const communityCountMap = toCountMap(communityCounts, "systemId");
      const followerCountMap = toCountMap(followerCounts, "entityId");
      const pageCountMap = toCountMap(pageCounts, "systemId");
      const nodeCountMap = toCountMap(nodeCounts, "systemId");

      return rows.map((row) => ({
        id: row.id,
        slug: row.slug,
        name: row.name,
        subtitle: row.subtitle ?? "",
        description: row.description,
        systemType: row.systemType,
        status: row.status,
        visibility: row.visibility,
        truthState: "canonical",
        featuredNodeTitles:
          featuredNodeMap.get(row.id) ??
          statsFallback({
            pages: pageCountMap.get(row.id) ?? 0,
            nodes: nodeCountMap.get(row.id) ?? 0,
            communities: communityCountMap.get(row.id) ?? 0,
            followers: followerCountMap.get(row.id) ?? 0,
          }),
      }));
    },
    async listFeaturedSystems() {
      return { systems: await this.listSystems() };
    },
    async getSystemBySlug(slug) {
      const system = await db.query.systems.findFirst({
        where: eq(systemsTable.slug, slug),
      });

      if (!system) {
        return null;
      }

      const [featuredPages, featuredNodes, community, pageCount, nodeCount, followerCount] =
        await Promise.all([
          db
            .select({
              slug: pagesTable.slug,
              title: pagesTable.title,
              pageType: pagesTable.pageType,
              truthState: pagesTable.truthState,
            })
            .from(pagesTable)
            .where(eq(pagesTable.systemId, system.id))
            .orderBy(desc(pagesTable.createdAt))
            .limit(3),
          db
            .select({
              id: nodesTable.id,
              title: nodesTable.title,
              nodeType: nodesTable.nodeType,
              truthState: nodesTable.truthState,
            })
            .from(nodesTable)
            .where(eq(nodesTable.systemId, system.id))
            .orderBy(desc(nodesTable.createdAt))
            .limit(3),
          db.query.communities.findFirst({
            where: and(
              eq(communitiesTable.scopeType, "system"),
              eq(communitiesTable.scopeId, system.id),
            ),
          }),
          db
            .select({ total: count(pagesTable.id) })
            .from(pagesTable)
            .where(eq(pagesTable.systemId, system.id)),
          db
            .select({ total: count(nodesTable.id) })
            .from(nodesTable)
            .where(eq(nodesTable.systemId, system.id)),
          db
            .select({ total: count(followsTable.id) })
            .from(followsTable)
            .where(
              and(eq(followsTable.entityType, "system"), eq(followsTable.entityId, system.id)),
            ),
        ]);

      const pageTotal = pageCount[0]?.total ?? 0;
      const nodeTotal = nodeCount[0]?.total ?? 0;
      const followerTotal = followerCount[0]?.total ?? 0;
      const communityPosts =
        community
          ? (
              await db
                .select({ total: count(postsTable.id) })
                .from(postsTable)
                .where(eq(postsTable.communityId, community.id))
            )[0]?.total ?? 0
          : 0;

      return {
        id: system.id,
        slug: system.slug,
        name: system.name,
        subtitle: system.subtitle ?? "",
        description: system.description,
        systemType: system.systemType,
        status: system.status,
        visibility: system.visibility,
        truthState: "canonical",
        featuredNodeTitles: featuredNodes.map((item) => item.title),
        canonicalSummary: system.canonicalSummary ?? "",
        originStory: system.originStory ?? "",
        governanceModel: system.governanceModel ?? "",
        stats: {
          pages: pageTotal,
          nodes: nodeTotal,
          communities: community ? 1 : 0,
          followers: followerTotal,
        },
        featuredPages: featuredPages.map((item) => ({
          slug: item.slug,
          title: item.title,
          pageType: item.pageType,
          truthState: normalizeTruthState(item.truthState),
        })),
        featuredNodes: featuredNodes.map((item) => ({
          id: item.id,
          title: item.title,
          nodeType: item.nodeType,
          truthState: normalizeTruthState(item.truthState),
        })),
        debates: [],
        community: {
          slug: community?.slug ?? "",
          title: community?.title ?? "No community yet",
          postCount: communityPosts,
        },
        atlasSnapshot: [],
      };
    },
    async getPageBySlug(slug) {
      const page = await db.query.pages.findFirst({
        where: eq(pagesTable.slug, slug),
      });

      if (!page) {
        return null;
      }

      const system = await db.query.systems.findFirst({
        where: eq(systemsTable.id, page.systemId),
      });

      return {
        slug: page.slug,
        title: page.title,
        body: page.body,
        pageType: page.pageType,
        truthState: normalizeTruthState(page.truthState),
        updatedAt: page.updatedAt.toISOString().slice(0, 10),
        system: {
          slug: system?.slug ?? "",
          name: system?.name ?? "",
        },
      };
    },
    async getNodeById(id) {
      const node = await db.query.nodes.findFirst({
        where: eq(nodesTable.id, id),
      });

      if (!node) {
        return null;
      }

      const [system, outgoingLinks] = await Promise.all([
        db.query.systems.findFirst({
          where: eq(systemsTable.id, node.systemId),
        }),
        db
          .select({
            id: linksTable.id,
            targetId: linksTable.targetEntityId,
            relationship: linksTable.linkType,
          })
          .from(linksTable)
          .where(and(eq(linksTable.sourceEntityType, "node"), eq(linksTable.sourceEntityId, id))),
      ]);

      const targetNodeIds = outgoingLinks
        .filter((item) => item.targetId)
        .map((item) => item.targetId);
      const linkedNodes = targetNodeIds.length
        ? await db
            .select({
              id: nodesTable.id,
              title: nodesTable.title,
              type: nodesTable.nodeType,
            })
            .from(nodesTable)
            .where(sql`${nodesTable.id} in ${sql.join(targetNodeIds.map((value) => sql`${value}`), sql`, `)}`)
        : [];

      const linkedNodeMap = new Map(linkedNodes.map((item) => [item.id, item]));

      return {
        id: node.id,
        title: node.title,
        body: node.body,
        nodeType: node.nodeType,
        truthState: normalizeTruthState(node.truthState),
        system: {
          slug: system?.slug ?? "",
          name: system?.name ?? "",
        },
        links: outgoingLinks.map((item) => {
          const target = linkedNodeMap.get(item.targetId);

          return {
            id: item.id,
            title: target?.title ?? item.targetId,
            type: target?.type ?? "node",
            relationship: item.relationship,
          };
        }),
      };
    },
    async listCommunities() {
      const rows = await db.select().from(communitiesTable).orderBy(desc(communitiesTable.createdAt));
      const postCounts = await db
        .select({
          communityId: postsTable.communityId,
          total: count(postsTable.id),
        })
        .from(postsTable)
        .groupBy(postsTable.communityId);
      const postCountMap = toCountMap(postCounts, "communityId");

      return rows.map((row) => ({
        id: row.id,
        slug: row.slug,
        title: row.title,
        description: row.description ?? "",
        scope: row.scopeType,
        postCount: postCountMap.get(row.id) ?? 0,
      }));
    },
    async getCommunityBySlug(slug) {
      const community = await db.query.communities.findFirst({
        where: eq(communitiesTable.slug, slug),
      });

      if (!community) {
        return null;
      }

      const rows = await db
        .select({
          id: postsTable.id,
          title: postsTable.title,
          excerpt: postsTable.body,
          author: sql<string>`'Unknown'`,
        })
        .from(postsTable)
        .where(eq(postsTable.communityId, community.id))
        .orderBy(desc(postsTable.createdAt))
        .limit(20);

      return {
        id: community.id,
        slug: community.slug,
        title: community.title,
        description: community.description ?? "",
        scope: community.scopeType,
        postCount: rows.length,
        posts: rows.map((item) => ({
          ...item,
          excerpt: item.excerpt.slice(0, 140),
        })),
      };
    },
    async search(query) {
      const lowered = query.toLowerCase();
      const systems = await this.listSystems();
      const pages = await db
        .select({
          slug: pagesTable.slug,
          title: pagesTable.title,
          body: pagesTable.body,
        })
        .from(pagesTable)
        .where(sql`lower(${pagesTable.title}) like ${`%${lowered}%`} or lower(${pagesTable.body}) like ${`%${lowered}%`}`)
        .limit(10);
      const nodes = await db
        .select({
          id: nodesTable.id,
          title: nodesTable.title,
          body: nodesTable.body,
        })
        .from(nodesTable)
        .where(sql`lower(${nodesTable.title}) like ${`%${lowered}%`} or lower(${nodesTable.body}) like ${`%${lowered}%`}`)
        .limit(10);
      const communities = await this.listCommunities();

      return {
        query: lowered,
        systems: systems.filter((item) =>
          `${item.name} ${item.description}`.toLowerCase().includes(lowered),
        ),
        pages: pages.map(({ slug, title }) => ({ slug, title })),
        nodes: nodes.map(({ id, title }) => ({ id, title })),
        communities: communities.filter((item) =>
          `${item.title} ${item.description}`.toLowerCase().includes(lowered),
        ),
      };
    },
    async compare(left, right) {
      const [leftSystem, rightSystem] = await Promise.all([
        this.getSystemBySlug(left),
        this.getSystemBySlug(right),
      ]);

      return {
        left: leftSystem ? toSystemSummary(leftSystem) : undefined,
        right: rightSystem ? toSystemSummary(rightSystem) : undefined,
        dimensions: [
          {
            label: "Governance",
            left: leftSystem?.governanceModel ?? "Unknown",
            right: rightSystem?.governanceModel ?? "Unknown",
          },
          {
            label: "Canonical emphasis",
            left: leftSystem?.canonicalSummary ?? "Unknown",
            right: rightSystem?.canonicalSummary ?? "Unknown",
          },
          {
            label: "Community size",
            left: leftSystem ? `${leftSystem.community.postCount} posts` : "Unknown",
            right: rightSystem ? `${rightSystem.community.postCount} posts` : "Unknown",
          },
        ],
      };
    },
    async getAtlasSummary() {
      return atlas;
    },
  };
}

function stripCommunityPosts(community: CommunityDetailRecord): CommunitySummaryRecord {
  const { posts: _posts, ...summary } = community;
  return summary;
}

function toSystemSummary(system: SystemDetailRecord): SystemSummaryRecord {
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
    featuredNodeTitles: system.featuredNodeTitles,
  };
}

function toCountMap<T extends Record<string, string | number | null>>(
  rows: T[],
  key: keyof T,
) {
  return new Map(
    rows
      .filter((row) => row[key] !== null)
      .map((row) => [String(row[key]), Number(row.total ?? 0)]),
  );
}

function groupTitles(rows: { systemId: string; title: string }[]) {
  const map = new Map<string, string[]>();

  for (const row of rows) {
    const current = map.get(row.systemId) ?? [];
    if (current.length < 3) {
      current.push(row.title);
    }
    map.set(row.systemId, current);
  }

  return map;
}

function statsFallback(stats: {
  pages: number;
  nodes: number;
  communities: number;
  followers: number;
}) {
  return [
    `${stats.pages} pages`,
    `${stats.nodes} nodes`,
    `${stats.communities} communities`,
  ];
}

function normalizeTruthState(value: string): NodeRecord["truthState"] {
  switch (value) {
    case "canonical":
    case "interpretive":
    case "speculative":
    case "contested":
    case "deprecated":
    case "comparative":
      return value;
    default:
      return "interpretive";
  }
}
