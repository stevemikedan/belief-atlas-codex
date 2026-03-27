import { and, count, desc, eq, inArray, or, sql } from "drizzle-orm";
import { createDb } from "../db/client";
import type { BeliefAtlasDb } from "../db/client";
import { loadEnvironment } from "../db/env";
import {
  branches as branchesTable,
  comments as commentsTable,
  communities as communitiesTable,
  follows as followsTable,
  links as linksTable,
  nodes as nodesTable,
  pages as pagesTable,
  posts as postsTable,
  profiles as profilesTable,
  revisions as revisionsTable,
  systems as systemsTable,
  systemMemberships as systemMembershipsTable,
  votes as votesTable,
} from "../db/schema";
import { atlas, communities, nodes, pages, systems } from "./data";
import type {
  AtlasSummaryRecord,
  CreateLinkInput,
  CreateCommentInput,
  CreateForkSystemInput,
  CommunityDetailRecord,
  CommunitySummaryRecord,
  ContentService,
  CreatePostInput,
  CreateNodeInput,
  CreatePageInput,
  CreateSystemInput,
  NodeRecord,
  PageRecord,
  PostDetailRecord,
  UpdateLinkInput,
  UpdateNodeInput,
  UpdatePageInput,
  SystemDetailRecord,
  SystemSummaryRecord,
  VoteOnPostInput,
} from "./content-types";

export function createContentService(): ContentService {
  loadEnvironment();

  if (!process.env.DATABASE_URL) {
    return createMockContentService();
  }

  return createDatabaseContentService();
}

export function getContentServiceMode() {
  loadEnvironment();
  return process.env.DATABASE_URL ? "database" : "mock";
}

function createMockContentService(): ContentService {
  const mockComments = new Map<
    string,
    { id: string; parentCommentId: string | null; author: string; authorHandle: string | null; body: string }[]
  >();
  const mockPostVotes = new Map<string, Map<string, -1 | 1>>();
  const mockSystemFollowers = new Map<string, Set<string>>();
  const mockCommunityFollowers = new Map<string, Set<string>>();
  const mockBranches = new Map<string, { childSystemId: string; relationshipLabel: string }[]>();

  return {
    async listSystems() {
      return systems.map(toSystemSummary);
    },
    async listFeaturedSystems() {
      return { systems: systems.map(toSystemSummary) };
    },
    async createSystem(input, _actorUserId) {
      const existing = systems.find((item) => item.slug === input.slug);
      if (existing) {
        throw new Error("A system with that slug already exists.");
      }

      const id = crypto.randomUUID();
      const created: SystemDetailRecord = {
        id,
        slug: input.slug,
        name: input.name,
        subtitle: input.subtitle,
        description: input.description,
        systemType: input.systemType,
        status: "draft",
        visibility: input.visibility,
        truthState: "canonical",
        canonicalSummary: input.canonicalSummary,
        originStory: input.originStory,
        governanceModel: input.governanceModel,
        featuredNodeTitles: [],
        stats: {
          pages: 0,
          nodes: 0,
          communities: 0,
          followers: 0,
        },
        featuredPages: [],
        pageIndex: [],
        featuredNodes: [],
        nodeIndex: [],
        debates: [],
        atlasGraph: emptyAtlasGraph(),
        history: [],
        branches: [],
        viewerFollowing: false,
        community: {
          slug: `${input.slug}-community`,
          title: `${input.name} Community`,
          postCount: 0,
        },
        atlasSnapshot: [],
      };

      systems.unshift(created);

      return {
        system: {
          id,
          slug: created.slug,
          name: created.name,
        },
        membership: {
          role: "steward",
        },
      };
    },
    async createForkSystem(input, _actorUserId) {
      const parent = systems.find((item) => item.id === input.parentSystemId);
      if (!parent) {
        throw new Error("Parent system not found.");
      }

      const existing = systems.find((item) => item.slug === input.slug);
      if (existing) {
        throw new Error("A system with that slug already exists.");
      }

      const id = crypto.randomUUID();
      const created: SystemDetailRecord = {
        id,
        slug: input.slug,
        name: input.name,
        subtitle: input.subtitle,
        description: input.description,
        systemType: input.systemType,
        status: "draft",
        visibility: input.visibility,
        truthState: "canonical",
        canonicalSummary: input.canonicalSummary,
        originStory: input.originStory,
        governanceModel: input.governanceModel,
        featuredNodeTitles: [],
        stats: {
          pages: 0,
          nodes: 0,
          communities: 0,
          followers: 0,
        },
        featuredPages: [],
        pageIndex: [],
        featuredNodes: [],
        nodeIndex: [],
        debates: [],
        atlasGraph: emptyAtlasGraph(),
        history: [],
        branches: [],
        viewerFollowing: false,
        community: {
          slug: `${input.slug}-community`,
          title: `${input.name} Community`,
          postCount: 0,
        },
        atlasSnapshot: [],
      };

      systems.unshift(created);
      const current = mockBranches.get(parent.id) ?? [];
      current.push({ childSystemId: created.id, relationshipLabel: input.relationshipLabel });
      mockBranches.set(parent.id, current);

      return {
        system: {
          id,
          slug: created.slug,
          name: created.name,
        },
        membership: {
          role: "steward",
        },
        branch: {
          parentSystemId: parent.id,
          childSystemId: created.id,
          relationshipLabel: input.relationshipLabel,
        },
      };
    },
    async createPage(input, _actorUserId) {
      const existing = pages.find(
        (item) => item.slug === input.slug && item.system.slug === systems.find((s) => s.id === input.systemId)?.slug,
      );
      if (existing) {
        throw new Error("A page with that slug already exists.");
      }

      const system = systems.find((item) => item.id === input.systemId);
      if (!system) {
        throw new Error("System not found.");
      }

      const id = crypto.randomUUID();
      const today = new Date().toISOString().slice(0, 10);
      pages.unshift({
        id,
        slug: input.slug,
        title: input.title,
        body: input.body,
        pageType: input.pageType,
        truthState: normalizeTruthState(input.truthState),
        status: input.status,
        updatedAt: today,
        system: {
          id: system.id,
          slug: system.slug,
          name: system.name,
        },
        revisions: [
          {
            id: crypto.randomUUID(),
            editorDisplayName: resolveMockEditorName(_actorUserId),
            changeSummary: "Initial page draft",
            createdAt: today,
          },
        ],
      });

      system.stats.pages += 1;
      system.featuredPages.unshift({
        slug: input.slug,
        title: input.title,
        pageType: input.pageType,
        truthState: normalizeTruthState(input.truthState),
      });
      system.featuredPages = system.featuredPages.slice(0, 3);
      system.pageIndex.unshift({
        id,
        slug: input.slug,
        title: input.title,
        pageType: input.pageType,
        truthState: normalizeTruthState(input.truthState),
        status: input.status,
        updatedAt: today,
      });

      return {
        page: {
          id,
          slug: input.slug,
          status: input.status,
          truthState: input.truthState,
        },
      };
    },
    async updatePage(input, actorUserId) {
      const page = pages.find((item) => item.id === input.id);
      if (!page) {
        throw new Error("Page not found.");
      }

      const today = new Date().toISOString().slice(0, 10);
      page.title = input.title;
      page.body = input.body;
      page.truthState = normalizeTruthState(input.truthState);
      page.status = input.status;
      page.updatedAt = today;
      page.revisions.unshift({
        id: crypto.randomUUID(),
        editorDisplayName: resolveMockEditorName(actorUserId),
        changeSummary: input.changeSummary,
        createdAt: today,
      });

      const system = systems.find((item) => item.id === page.system.id);
      const pageIndexEntry = system?.pageIndex.find((item) => item.id === page.id);
      if (pageIndexEntry) {
        pageIndexEntry.title = input.title;
        pageIndexEntry.pageType = page.pageType;
        pageIndexEntry.truthState = page.truthState;
        pageIndexEntry.status = input.status;
        pageIndexEntry.updatedAt = today;
      }

      return {
        page: {
          id: page.id,
          slug: page.slug,
          updatedAt: page.updatedAt,
          revisionId: page.revisions[0].id,
        },
      };
    },
    async createNode(input, _actorUserId) {
      const system = systems.find((item) => item.id === input.systemId);
      if (!system) {
        throw new Error("System not found.");
      }

      const existing = nodes.find(
        (item) =>
          item.system.slug === system.slug &&
          item.title.toLowerCase().replace(/\s+/g, "-") === input.slug,
      );
      if (existing) {
        throw new Error("A node with that slug already exists.");
      }

      const id = crypto.randomUUID();
      const today = new Date().toISOString().slice(0, 10);
      nodes.unshift({
        id,
        slug: input.slug,
        title: input.title,
        summary: input.summary,
        body: input.body,
        nodeType: input.nodeType,
        truthState: normalizeTruthState(input.truthState),
        status: input.status,
        system: {
          id: system.id,
          slug: system.slug,
          name: system.name,
        },
        revisions: [
          {
            id: crypto.randomUUID(),
            editorDisplayName: resolveMockEditorName(_actorUserId),
            changeSummary: "Initial node draft",
            createdAt: today,
          },
        ],
        links: [],
      });

      system.stats.nodes += 1;
      system.featuredNodes.unshift({
        id,
        title: input.title,
        nodeType: input.nodeType,
        truthState: normalizeTruthState(input.truthState),
      });
      system.featuredNodes = system.featuredNodes.slice(0, 3);
      system.featuredNodeTitles = system.featuredNodes.map((item) => item.title);
      system.nodeIndex.unshift({
        id,
        title: input.title,
        nodeType: input.nodeType,
        truthState: normalizeTruthState(input.truthState),
        summary: input.summary,
      });

      return {
        node: {
          id,
          slug: input.slug,
          status: input.status,
          truthState: input.truthState,
        },
      };
    },
    async updateNode(input, actorUserId) {
      const node = nodes.find((item) => item.id === input.id);
      if (!node) {
        throw new Error("Node not found.");
      }

      const today = new Date().toISOString().slice(0, 10);
      node.title = input.title;
      node.summary = input.summary;
      node.body = input.body;
      node.truthState = normalizeTruthState(input.truthState);
      node.status = input.status;
      node.revisions.unshift({
        id: crypto.randomUUID(),
        editorDisplayName: resolveMockEditorName(actorUserId),
        changeSummary: input.changeSummary,
        createdAt: today,
      });

      return {
        node: {
          id: node.id,
          slug: node.slug,
          updatedAt: today,
          revisionId: node.revisions[0].id,
        },
      };
    },
    async createLink(input, _actorUserId) {
      const source = nodes.find((item) => item.id === input.sourceNodeId);
      const target = nodes.find((item) => item.id === input.targetNodeId);

      if (!source || !target) {
        throw new Error("Node not found.");
      }

      validateLinkEndpoints(input.sourceNodeId, input.targetNodeId);
      assertNoConflictingMockLink(input.sourceNodeId, input.targetNodeId);

      const linkId = crypto.randomUUID();
      source.links.unshift({
        id: linkId,
        nodeId: target.id,
        slug: target.slug,
        title: target.title,
        type: target.nodeType,
        truthState: target.truthState,
        systemSlug: target.system.slug,
        systemName: target.system.name,
        crossSystem: source.system.id !== target.system.id,
        relationship: input.relationship,
        rationale: input.rationale || null,
        weight: input.weight,
        confidence: input.confidence,
      });
      appendMockLinkHistoryEvent({
        source,
        target,
        actorUserId: _actorUserId,
        summary: buildLinkChangeSummary("created", input.relationship, target.title),
        relationship: input.relationship,
        rationale: input.rationale || null,
        weight: input.weight,
        confidence: input.confidence,
        href: `/nodes/${source.id}`,
      });

      return {
        link: {
          id: linkId,
          sourceNodeId: source.id,
          targetNodeId: target.id,
          relationship: input.relationship,
          rationale: input.rationale || null,
          weight: input.weight,
          confidence: input.confidence,
        },
      };
    },
    async updateLink(input: UpdateLinkInput, _actorUserId: string) {
      const source = nodes.find((item) => item.id === input.sourceNodeId);
      if (!source) {
        throw new Error("Node not found.");
      }

      const existing = source.links.find((link) => link.id === input.linkId);
      if (!existing) {
        throw new Error("Relationship not found.");
      }

      const target = nodes.find((item) => item.id === existing.nodeId);

      existing.relationship = input.relationship;
      existing.rationale = input.rationale || null;
      existing.weight = input.weight;
      existing.confidence = input.confidence;
      appendMockLinkHistoryEvent({
        source,
        target,
        actorUserId: _actorUserId,
        summary: buildLinkChangeSummary(
          "updated",
          input.relationship,
          target?.title ?? "linked node",
        ),
        relationship: input.relationship,
        rationale: input.rationale || null,
        weight: input.weight,
        confidence: input.confidence,
        href: `/nodes/${source.id}`,
      });

      return {
        link: {
          id: existing.id,
          sourceNodeId: source.id,
          targetNodeId: existing.nodeId,
          relationship: existing.relationship,
          rationale: existing.rationale,
          weight: existing.weight,
          confidence: existing.confidence,
        },
      };
    },
    async deleteLink(linkId, sourceNodeId, actorUserId) {
      const source = nodes.find((item) => item.id === sourceNodeId);
      if (!source) {
        throw new Error("Node not found.");
      }

      const existing = source.links.find((link) => link.id === linkId);
      if (!existing) {
        throw new Error("Relationship not found.");
      }

      const target = nodes.find((item) => item.id === existing.nodeId);
      appendMockLinkHistoryEvent({
        source,
        target,
        actorUserId,
        summary: buildLinkChangeSummary(
          "deleted",
          existing.relationship,
          target?.title ?? "linked node",
        ),
        relationship: existing.relationship,
        rationale: existing.rationale,
        weight: existing.weight,
        confidence: existing.confidence,
        href: `/nodes/${source.id}`,
      });

      source.links = source.links.filter((link) => link.id !== linkId);

      return {
        link: {
          id: linkId,
          sourceNodeId,
          deleted: true as const,
        },
      };
    },
    async createPost(input, _actorUserId) {
      const community = communities.find((item) => item.id === input.communityId);
      if (!community) {
        throw new Error("Community not found.");
      }

      const id = crypto.randomUUID();
      community.posts.unshift({
        id,
        title: input.title,
        excerpt: input.body.slice(0, 140),
        author: "Belief Atlas Admin",
        authorHandle: "atlasadmin",
        score: 0,
      });
      community.postCount = community.posts.length;

      return {
        post: {
          id,
          title: input.title,
          postType: input.postType,
        },
      };
    },
    async createComment(input, _actorUserId) {
      const community = communities.find((item) => item.posts.some((post) => post.id === input.postId));
      const post = community?.posts.find((item) => item.id === input.postId);

      if (!community || !post) {
        throw new Error("Post not found.");
      }

      const comment = {
        id: crypto.randomUUID(),
        parentCommentId: null,
        author: "Authenticated User",
        authorHandle: "authenticated_user",
        body: input.body,
      };
      const existing = mockComments.get(input.postId) ?? [];
      existing.unshift(comment);
      mockComments.set(input.postId, existing);

      return {
        comment: { ...comment, postId: input.postId },
        notifyUserId: post.author === "Belief Atlas Admin" ? "00000000-0000-4000-8000-000000000001" : null,
      };
    },
    async voteOnPost(input, actorUserId) {
      const community = communities.find((item) => item.posts.some((post) => post.id === input.postId));
      const post = community?.posts.find((item) => item.id === input.postId);

      if (!community || !post) {
        throw new Error("Post not found.");
      }

      const votesForPost = mockPostVotes.get(input.postId) ?? new Map<string, -1 | 1>();
      const previousVote = votesForPost.get(actorUserId) ?? 0;
      const nextVote = input.value;
      votesForPost.set(actorUserId, nextVote);
      mockPostVotes.set(input.postId, votesForPost);
      post.score = (post.score ?? 0) + (nextVote - previousVote);

      return {
        postId: input.postId,
        score: post.score,
        viewerVote: nextVote,
      };
    },
    async followSystem(systemId, actorUserId) {
      const system = systems.find((item) => item.id === systemId);
      if (!system) {
        throw new Error("System not found.");
      }

      const followers = mockSystemFollowers.get(systemId) ?? new Set<string>();
      if (!followers.has(actorUserId)) {
        followers.add(actorUserId);
        system.stats.followers += 1;
      }
      mockSystemFollowers.set(systemId, followers);

      return {
        systemId,
        followers: system.stats.followers,
        viewerFollowing: true as const,
      };
    },
    async unfollowSystem(systemId, actorUserId) {
      const system = systems.find((item) => item.id === systemId);
      if (!system) {
        throw new Error("System not found.");
      }

      const followers = mockSystemFollowers.get(systemId) ?? new Set<string>();
      if (followers.delete(actorUserId)) {
        system.stats.followers = Math.max(0, system.stats.followers - 1);
      }
      mockSystemFollowers.set(systemId, followers);

      return {
        systemId,
        followers: system.stats.followers,
        viewerFollowing: false as const,
      };
    },
    async getSystemBySlug(slug, actorUserId) {
      const system = systems.find((item) => item.slug === slug) ?? null;
      if (!system) {
        return null;
      }

      const pageHistory = pages
        .filter((page) => page.system.id === system.id)
        .flatMap((page) =>
          page.revisions.map((revision) => ({
            id: revision.id,
            eventType: "page_revision" as const,
            title: page.title,
            summary: revision.changeSummary,
            actorDisplayName: revision.editorDisplayName,
            createdAt: revision.createdAt,
            href: `/pages/${page.slug}`,
          })),
        );

      const nodeHistory = nodes
        .filter((node) => node.system.id === system.id)
        .flatMap((node) =>
          node.revisions.map((revision) => ({
            id: revision.id,
            eventType: "node_revision" as const,
            title: node.title,
            summary: revision.changeSummary,
            actorDisplayName: revision.editorDisplayName,
            createdAt: revision.createdAt,
            href: `/nodes/${node.id}`,
          })),
        );

      return {
        ...system,
        atlasGraph: scopeAtlasGraph(atlas.graph, system.slug),
        history: [...system.history, ...pageHistory, ...nodeHistory]
          .sort((left, right) => right.createdAt.localeCompare(left.createdAt))
          .slice(0, 12),
        branches: (mockBranches.get(system.id) ?? [])
          .map((item) => {
            const child = systems.find((candidate) => candidate.id === item.childSystemId);
            return child
              ? {
                  systemId: child.id,
                  slug: child.slug,
                  name: child.name,
                  relationshipLabel: item.relationshipLabel,
                }
              : null;
          })
          .filter((item): item is NonNullable<typeof item> => Boolean(item)),
        viewerFollowing: actorUserId
          ? (mockSystemFollowers.get(system.id)?.has(actorUserId) ?? false)
          : false,
      };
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
    async followCommunity(communityId, actorUserId) {
      const community = communities.find((item) => item.id === communityId);
      if (!community) {
        throw new Error("Community not found.");
      }

      const followers = mockCommunityFollowers.get(communityId) ?? new Set<string>();
      if (!followers.has(actorUserId)) {
        followers.add(actorUserId);
        community.followerCount += 1;
      }
      mockCommunityFollowers.set(communityId, followers);

      return {
        communityId,
        followerCount: community.followerCount,
        viewerFollowing: true as const,
      };
    },
    async unfollowCommunity(communityId, actorUserId) {
      const community = communities.find((item) => item.id === communityId);
      if (!community) {
        throw new Error("Community not found.");
      }

      const followers = mockCommunityFollowers.get(communityId) ?? new Set<string>();
      if (followers.delete(actorUserId)) {
        community.followerCount = Math.max(0, community.followerCount - 1);
      }
      mockCommunityFollowers.set(communityId, followers);

      return {
        communityId,
        followerCount: community.followerCount,
        viewerFollowing: false as const,
      };
    },
    async getCommunityBySlug(slug, actorUserId) {
      const community = communities.find((item) => item.slug === slug) ?? null;
      if (!community) {
        return null;
      }

      return {
        ...community,
        viewerFollowing: actorUserId
          ? (mockCommunityFollowers.get(community.id)?.has(actorUserId) ?? false)
          : false,
        posts: community.posts.map((post) => ({
          ...post,
          score: post.score ?? 0,
        })),
      };
    },
    async getPostById(id, actorUserId) {
      const community = communities.find((item) => item.posts.some((post) => post.id === id));
      const post = community?.posts.find((item) => item.id === id);

      if (!community || !post) {
        return null;
      }

      return {
        id: post.id,
        title: post.title,
        body: post.excerpt,
        postType: "discussion",
        author: post.author,
        authorUserId: post.author === "Belief Atlas Admin" ? "00000000-0000-4000-8000-000000000001" : null,
        authorHandle: post.authorHandle ?? null,
        score: post.score ?? 0,
        viewerVote: mockPostVotes.get(post.id)?.get(actorUserId ?? "") ?? 0,
        community: {
          slug: community.slug,
          title: community.title,
        },
        comments: mockComments.get(post.id) ?? [],
      };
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
      return {
        highlights: atlas.highlights,
        graph: buildAtlasGraphFromNodeRecords(nodes),
      };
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
    async createSystem(input: CreateSystemInput, actorUserId: string) {
      const existing = await db.query.systems.findFirst({
        where: eq(systemsTable.slug, input.slug),
      });

      if (existing) {
        throw new Error("A system with that slug already exists.");
      }

      const inserted = await db
        .insert(systemsTable)
        .values({
          slug: input.slug,
          name: input.name,
          subtitle: input.subtitle,
          description: input.description,
          founderUserId: actorUserId,
          status: "draft",
          visibility: input.visibility,
          systemType: input.systemType,
          canonicalSummary: input.canonicalSummary,
          originStory: input.originStory,
          governanceModel: input.governanceModel,
        })
        .returning({
          id: systemsTable.id,
          slug: systemsTable.slug,
          name: systemsTable.name,
        });

      const system = inserted[0];

      await db.insert(systemMembershipsTable).values({
        systemId: system.id,
        userId: actorUserId,
        role: "steward",
      });

      return {
        system,
        membership: {
          role: "steward",
        },
      };
    },
    async createForkSystem(input: CreateForkSystemInput, actorUserId: string) {
      const parent = await db.query.systems.findFirst({
        where: eq(systemsTable.id, input.parentSystemId),
      });

      if (!parent) {
        throw new Error("Parent system not found.");
      }

      const existing = await db.query.systems.findFirst({
        where: eq(systemsTable.slug, input.slug),
      });

      if (existing) {
        throw new Error("A system with that slug already exists.");
      }

      const inserted = await db
        .insert(systemsTable)
        .values({
          slug: input.slug,
          name: input.name,
          subtitle: input.subtitle,
          description: input.description,
          founderUserId: actorUserId,
          status: "draft",
          visibility: input.visibility,
          systemType: input.systemType,
          canonicalSummary: input.canonicalSummary,
          originStory: input.originStory,
          governanceModel: input.governanceModel,
        })
        .returning({
          id: systemsTable.id,
          slug: systemsTable.slug,
          name: systemsTable.name,
        });

      const system = inserted[0];

      await Promise.all([
        db.insert(systemMembershipsTable).values({
          systemId: system.id,
          userId: actorUserId,
          role: "steward",
        }),
        db.insert(branchesTable).values({
          parentSystemId: input.parentSystemId,
          childSystemId: system.id,
          relationshipLabel: input.relationshipLabel,
          reason: input.reason || null,
          createdBy: actorUserId,
        }),
      ]);

      return {
        system,
        membership: {
          role: "steward",
        },
        branch: {
          parentSystemId: input.parentSystemId,
          childSystemId: system.id,
          relationshipLabel: input.relationshipLabel,
        },
      };
    },
    async createPage(input: CreatePageInput, actorUserId: string) {
      const existing = await db.query.pages.findFirst({
        where: and(eq(pagesTable.systemId, input.systemId), eq(pagesTable.slug, input.slug)),
      });

      if (existing) {
        throw new Error("A page with that slug already exists.");
      }

      const inserted = await db
        .insert(pagesTable)
        .values({
          systemId: input.systemId,
          title: input.title,
          slug: input.slug,
          pageType: input.pageType,
          body: input.body,
          truthState: input.truthState,
          status: input.status,
          authoredBy: actorUserId,
          updatedBy: actorUserId,
        })
        .returning({
          id: pagesTable.id,
          slug: pagesTable.slug,
          status: pagesTable.status,
          truthState: pagesTable.truthState,
        });

      const page = inserted[0];
      const revisionInserted = await db
        .insert(revisionsTable)
        .values({
          targetType: "page",
          targetId: page.id,
          editorId: actorUserId,
          changeSummary: "Initial page draft",
          bodySnapshot: input.body,
          metadataSnapshot: {
            title: input.title,
            truthState: input.truthState,
            status: input.status,
            pageType: input.pageType,
          },
        })
        .returning({
          id: revisionsTable.id,
        });

      await db
        .update(pagesTable)
        .set({
          currentRevisionId: revisionInserted[0].id,
        })
        .where(eq(pagesTable.id, page.id));

      return { page };
    },
    async updatePage(input: UpdatePageInput, actorUserId: string) {
      const page = await db.query.pages.findFirst({
        where: eq(pagesTable.id, input.id),
      });

      if (!page) {
        throw new Error("Page not found.");
      }

      const revisionInserted = await db
        .insert(revisionsTable)
        .values({
          targetType: "page",
          targetId: page.id,
          previousRevisionId: page.currentRevisionId,
          editorId: actorUserId,
          changeSummary: input.changeSummary,
          bodySnapshot: input.body,
          metadataSnapshot: {
            title: input.title,
            truthState: input.truthState,
            status: input.status,
            pageType: page.pageType,
          },
        })
        .returning({
          id: revisionsTable.id,
        });

      const updated = await db
        .update(pagesTable)
        .set({
          title: input.title,
          body: input.body,
          truthState: input.truthState,
          status: input.status,
          updatedBy: actorUserId,
          currentRevisionId: revisionInserted[0].id,
          updatedAt: new Date(),
        })
        .where(eq(pagesTable.id, page.id))
        .returning({
          id: pagesTable.id,
          slug: pagesTable.slug,
          updatedAt: pagesTable.updatedAt,
        });

      return {
        page: {
          id: updated[0].id,
          slug: updated[0].slug,
          updatedAt: updated[0].updatedAt.toISOString().slice(0, 10),
          revisionId: revisionInserted[0].id,
        },
      };
    },
    async createNode(input: CreateNodeInput, actorUserId: string) {
      const existing = await db.query.nodes.findFirst({
        where: and(eq(nodesTable.systemId, input.systemId), eq(nodesTable.slug, input.slug)),
      });

      if (existing) {
        throw new Error("A node with that slug already exists.");
      }

      const inserted = await db
        .insert(nodesTable)
        .values({
          systemId: input.systemId,
          nodeType: input.nodeType,
          title: input.title,
          slug: input.slug,
          summary: input.summary,
          body: input.body,
          truthState: input.truthState,
          status: input.status,
          createdBy: actorUserId,
          updatedBy: actorUserId,
        })
        .returning({
          id: nodesTable.id,
          slug: nodesTable.slug,
          status: nodesTable.status,
          truthState: nodesTable.truthState,
        });

      const node = inserted[0];
      const revisionInserted = await db
        .insert(revisionsTable)
        .values({
          targetType: "node",
          targetId: node.id,
          editorId: actorUserId,
          changeSummary: "Initial node draft",
          bodySnapshot: input.body,
          metadataSnapshot: {
            title: input.title,
            summary: input.summary,
            truthState: input.truthState,
            status: input.status,
            nodeType: input.nodeType,
          },
        })
        .returning({
          id: revisionsTable.id,
        });

      await db
        .update(nodesTable)
        .set({
          currentRevisionId: revisionInserted[0].id,
        })
        .where(eq(nodesTable.id, node.id));

      return { node };
    },
    async updateNode(input: UpdateNodeInput, actorUserId: string) {
      const node = await db.query.nodes.findFirst({
        where: eq(nodesTable.id, input.id),
      });

      if (!node) {
        throw new Error("Node not found.");
      }

      const revisionInserted = await db
        .insert(revisionsTable)
        .values({
          targetType: "node",
          targetId: node.id,
          previousRevisionId: node.currentRevisionId,
          editorId: actorUserId,
          changeSummary: input.changeSummary,
          bodySnapshot: input.body,
          metadataSnapshot: {
            title: input.title,
            summary: input.summary,
            truthState: input.truthState,
            status: input.status,
            nodeType: node.nodeType,
          },
        })
        .returning({
          id: revisionsTable.id,
        });

      const updated = await db
        .update(nodesTable)
        .set({
          title: input.title,
          summary: input.summary,
          body: input.body,
          truthState: input.truthState,
          status: input.status,
          updatedBy: actorUserId,
          currentRevisionId: revisionInserted[0].id,
          updatedAt: new Date(),
        })
        .where(eq(nodesTable.id, node.id))
        .returning({
          id: nodesTable.id,
          slug: nodesTable.slug,
          updatedAt: nodesTable.updatedAt,
        });

      return {
        node: {
          id: updated[0].id,
          slug: updated[0].slug,
          updatedAt: updated[0].updatedAt.toISOString().slice(0, 10),
          revisionId: revisionInserted[0].id,
        },
      };
    },
    async createLink(input: CreateLinkInput, actorUserId: string) {
      const [source, target] = await Promise.all([
        db.query.nodes.findFirst({ where: eq(nodesTable.id, input.sourceNodeId) }),
        db.query.nodes.findFirst({ where: eq(nodesTable.id, input.targetNodeId) }),
      ]);

      if (!source || !target) {
        throw new Error("Node not found.");
      }

      validateLinkEndpoints(input.sourceNodeId, input.targetNodeId);
      await assertNoConflictingDatabaseLink(db, input.sourceNodeId, input.targetNodeId);

      const inserted = await db
        .insert(linksTable)
        .values({
          sourceEntityType: "node",
          sourceEntityId: input.sourceNodeId,
          targetEntityType: "node",
          targetEntityId: input.targetNodeId,
          linkType: input.relationship,
          weight: input.weight,
          confidence: input.confidence === null ? null : String(input.confidence),
          rationale: input.rationale || null,
          createdBy: actorUserId,
        })
        .returning({
          id: linksTable.id,
        });
      await insertLinkRevision(db, {
        linkId: inserted[0].id,
        actorUserId,
        source,
        target,
        relationship: input.relationship,
        rationale: input.rationale || null,
        weight: input.weight,
        confidence: input.confidence,
        summary: buildLinkChangeSummary("created", input.relationship, target.title),
      });

      return {
        link: {
          id: inserted[0].id,
          sourceNodeId: input.sourceNodeId,
          targetNodeId: input.targetNodeId,
          relationship: input.relationship,
          rationale: input.rationale || null,
          weight: input.weight,
          confidence: input.confidence,
        },
      };
    },
    async updateLink(input: UpdateLinkInput, actorUserId: string) {
      const existing = await db.query.links.findFirst({
        where: and(
          eq(linksTable.id, input.linkId),
          eq(linksTable.sourceEntityType, "node"),
          eq(linksTable.sourceEntityId, input.sourceNodeId),
          eq(linksTable.targetEntityType, "node"),
        ),
      });

      if (!existing) {
        throw new Error("Relationship not found.");
      }

      const [source, target] = await Promise.all([
        db.query.nodes.findFirst({ where: eq(nodesTable.id, existing.sourceEntityId) }),
        db.query.nodes.findFirst({ where: eq(nodesTable.id, existing.targetEntityId) }),
      ]);

      if (!source || !target) {
        throw new Error("Node not found.");
      }

      const updated = await db
        .update(linksTable)
        .set({
          linkType: input.relationship,
          weight: input.weight,
          confidence: input.confidence === null ? null : String(input.confidence),
          rationale: input.rationale || null,
        })
        .where(eq(linksTable.id, input.linkId))
        .returning({
          id: linksTable.id,
          sourceNodeId: linksTable.sourceEntityId,
          targetNodeId: linksTable.targetEntityId,
          relationship: linksTable.linkType,
          rationale: linksTable.rationale,
          weight: linksTable.weight,
          confidence: linksTable.confidence,
        });
      await insertLinkRevision(db, {
        linkId: input.linkId,
        actorUserId,
        source,
        target,
        relationship: input.relationship,
        rationale: input.rationale || null,
        weight: input.weight,
        confidence: input.confidence,
        summary: buildLinkChangeSummary("updated", input.relationship, target.title),
      });

      return {
        link: {
          ...updated[0],
          confidence: updated[0].confidence === null ? null : Number(updated[0].confidence),
        },
      };
    },
    async deleteLink(linkId: string, sourceNodeId: string, actorUserId: string) {
      const existing = await db.query.links.findFirst({
        where: and(
          eq(linksTable.id, linkId),
          eq(linksTable.sourceEntityType, "node"),
          eq(linksTable.sourceEntityId, sourceNodeId),
          eq(linksTable.targetEntityType, "node"),
        ),
      });

      if (!existing) {
        throw new Error("Relationship not found.");
      }

      const [source, target] = await Promise.all([
        db.query.nodes.findFirst({ where: eq(nodesTable.id, sourceNodeId) }),
        db.query.nodes.findFirst({ where: eq(nodesTable.id, existing.targetEntityId) }),
      ]);

      if (!source || !target) {
        throw new Error("Node not found.");
      }

      await insertLinkRevision(db, {
        linkId,
        actorUserId,
        source,
        target,
        relationship: existing.linkType,
        rationale: existing.rationale,
        weight: existing.weight,
        confidence: existing.confidence === null ? null : Number(existing.confidence),
        summary: buildLinkChangeSummary("deleted", existing.linkType, target.title),
      });

      const deleted = await db
        .delete(linksTable)
        .where(
          and(
            eq(linksTable.id, linkId),
            eq(linksTable.sourceEntityType, "node"),
            eq(linksTable.sourceEntityId, sourceNodeId),
          ),
        )
        .returning({ id: linksTable.id });

      if (!deleted.length) {
        throw new Error("Relationship not found.");
      }

      return {
        link: {
          id: linkId,
          sourceNodeId,
          deleted: true as const,
        },
      };
    },
    async createPost(input: CreatePostInput, actorUserId: string) {
      const community = await db.query.communities.findFirst({
        where: eq(communitiesTable.id, input.communityId),
      });

      if (!community) {
        throw new Error("Community not found.");
      }

      const inserted = await db
        .insert(postsTable)
        .values({
          communityId: input.communityId,
          authorId: actorUserId,
          title: input.title,
          body: input.body,
          postType: input.postType,
          status: "published",
        })
        .returning({
          id: postsTable.id,
          title: postsTable.title,
          postType: postsTable.postType,
        });

      return { post: inserted[0] };
    },
    async createComment(input: CreateCommentInput, actorUserId: string) {
      const post = await db.query.posts.findFirst({
        where: eq(postsTable.id, input.postId),
      });

      if (!post) {
        throw new Error("Post not found.");
      }

      const profile = await db.query.profiles.findFirst({
        where: eq(profilesTable.userId, actorUserId),
      });

      const inserted = await db
        .insert(commentsTable)
        .values({
          postId: input.postId,
          authorId: actorUserId,
          body: input.body,
          status: "published",
        })
        .returning({
          id: commentsTable.id,
          postId: commentsTable.postId,
          body: commentsTable.body,
        });

      return {
        comment: {
          id: inserted[0].id,
          postId: inserted[0].postId,
          author: profile?.displayName ?? "Unknown author",
          body: inserted[0].body,
        },
        notifyUserId: post.authorId === actorUserId ? null : post.authorId,
      };
    },
    async followSystem(systemId: string, actorUserId: string) {
      const system = await db.query.systems.findFirst({
        where: eq(systemsTable.id, systemId),
      });

      if (!system) {
        throw new Error("System not found.");
      }

      await db
        .insert(followsTable)
        .values({
          userId: actorUserId,
          entityType: "system",
          entityId: systemId,
        })
        .onConflictDoNothing();

      const followerCount = await db
        .select({ total: count(followsTable.id) })
        .from(followsTable)
        .where(and(eq(followsTable.entityType, "system"), eq(followsTable.entityId, systemId)));

      return {
        systemId,
        followers: followerCount[0]?.total ?? 0,
        viewerFollowing: true as const,
      };
    },
    async unfollowSystem(systemId: string, actorUserId: string) {
      const system = await db.query.systems.findFirst({
        where: eq(systemsTable.id, systemId),
      });

      if (!system) {
        throw new Error("System not found.");
      }

      await db
        .delete(followsTable)
        .where(
          and(
            eq(followsTable.userId, actorUserId),
            eq(followsTable.entityType, "system"),
            eq(followsTable.entityId, systemId),
          ),
        );

      const followerCount = await db
        .select({ total: count(followsTable.id) })
        .from(followsTable)
        .where(and(eq(followsTable.entityType, "system"), eq(followsTable.entityId, systemId)));

      return {
        systemId,
        followers: followerCount[0]?.total ?? 0,
        viewerFollowing: false as const,
      };
    },
    async getSystemBySlug(slug, actorUserId) {
      const system = await db.query.systems.findFirst({
        where: eq(systemsTable.slug, slug),
      });

      if (!system) {
        return null;
      }

      const [featuredPages, pageIndex, featuredNodes, nodeIndex, community, pageCount, nodeCount, followerCount, viewerFollow, branchRows, pageHistoryRows, nodeHistoryRows, linkHistoryRows] =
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
              id: pagesTable.id,
              slug: pagesTable.slug,
              title: pagesTable.title,
              pageType: pagesTable.pageType,
              truthState: pagesTable.truthState,
              status: pagesTable.status,
              updatedAt: pagesTable.updatedAt,
            })
            .from(pagesTable)
            .where(eq(pagesTable.systemId, system.id))
            .orderBy(pagesTable.title),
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
          db
            .select({
              id: nodesTable.id,
              title: nodesTable.title,
              nodeType: nodesTable.nodeType,
              truthState: nodesTable.truthState,
              summary: nodesTable.summary,
            })
            .from(nodesTable)
            .where(eq(nodesTable.systemId, system.id))
            .orderBy(nodesTable.title),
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
          actorUserId
            ? db.query.follows.findFirst({
                where: and(
                  eq(followsTable.userId, actorUserId),
                  eq(followsTable.entityType, "system"),
                  eq(followsTable.entityId, system.id),
                ),
              })
            : Promise.resolve(undefined),
          db
            .select({
              systemId: systemsTable.id,
              slug: systemsTable.slug,
              name: systemsTable.name,
              relationshipLabel: branchesTable.relationshipLabel,
              reason: branchesTable.reason,
              createdAt: branchesTable.createdAt,
              createdByDisplayName: profilesTable.displayName,
            })
            .from(branchesTable)
            .innerJoin(systemsTable, eq(systemsTable.id, branchesTable.childSystemId))
            .leftJoin(profilesTable, eq(profilesTable.userId, branchesTable.createdBy))
            .where(eq(branchesTable.parentSystemId, system.id)),
          db
            .select({
              id: revisionsTable.id,
              changeSummary: revisionsTable.changeSummary,
              createdAt: revisionsTable.createdAt,
              editorDisplayName: profilesTable.displayName,
              pageTitle: pagesTable.title,
              pageSlug: pagesTable.slug,
            })
            .from(revisionsTable)
            .innerJoin(pagesTable, eq(pagesTable.id, revisionsTable.targetId))
            .leftJoin(profilesTable, eq(profilesTable.userId, revisionsTable.editorId))
            .where(and(eq(revisionsTable.targetType, "page"), eq(pagesTable.systemId, system.id)))
            .orderBy(desc(revisionsTable.createdAt))
            .limit(8),
          db
            .select({
              id: revisionsTable.id,
              changeSummary: revisionsTable.changeSummary,
              createdAt: revisionsTable.createdAt,
              editorDisplayName: profilesTable.displayName,
              nodeTitle: nodesTable.title,
              nodeId: nodesTable.id,
            })
            .from(revisionsTable)
            .innerJoin(nodesTable, eq(nodesTable.id, revisionsTable.targetId))
            .leftJoin(profilesTable, eq(profilesTable.userId, revisionsTable.editorId))
            .where(and(eq(revisionsTable.targetType, "node"), eq(nodesTable.systemId, system.id)))
            .orderBy(desc(revisionsTable.createdAt))
            .limit(8),
          db
            .select({
              id: revisionsTable.id,
              changeSummary: revisionsTable.changeSummary,
              createdAt: revisionsTable.createdAt,
              editorDisplayName: profilesTable.displayName,
              sourceNodeId: sql<string>`${revisionsTable.metadataSnapshot}->>'sourceNodeId'`,
              sourceNodeTitle: sql<string>`${revisionsTable.metadataSnapshot}->>'sourceNodeTitle'`,
              targetNodeTitle: sql<string>`${revisionsTable.metadataSnapshot}->>'targetNodeTitle'`,
            })
            .from(revisionsTable)
            .leftJoin(profilesTable, eq(profilesTable.userId, revisionsTable.editorId))
            .where(
              and(
                eq(revisionsTable.targetType, "link"),
                sql`${revisionsTable.metadataSnapshot}->>'systemId' = ${system.id}`,
              ),
            )
            .orderBy(desc(revisionsTable.createdAt))
            .limit(8),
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

      const history = [
        ...pageHistoryRows.map((item) => ({
          id: item.id,
          eventType: "page_revision" as const,
          title: item.pageTitle,
          summary: item.changeSummary ?? "Updated page",
          actorDisplayName: item.editorDisplayName ?? "Unknown editor",
          createdAt: item.createdAt.toISOString().slice(0, 10),
          href: `/pages/${item.pageSlug}`,
        })),
        ...nodeHistoryRows.map((item) => ({
          id: item.id,
          eventType: "node_revision" as const,
          title: item.nodeTitle,
          summary: item.changeSummary ?? "Updated node",
          actorDisplayName: item.editorDisplayName ?? "Unknown editor",
          createdAt: item.createdAt.toISOString().slice(0, 10),
          href: `/nodes/${item.nodeId}`,
        })),
        ...linkHistoryRows.map((item) => ({
          id: item.id,
          eventType: "link_revision" as const,
          title: `${item.sourceNodeTitle ?? "Unknown node"} -> ${item.targetNodeTitle ?? "Unknown node"}`,
          summary: item.changeSummary ?? "Updated relationship",
          actorDisplayName: item.editorDisplayName ?? "Unknown editor",
          createdAt: item.createdAt.toISOString().slice(0, 10),
          href: item.sourceNodeId ? `/nodes/${item.sourceNodeId}` : `/systems/${system.slug}/history`,
        })),
        ...branchRows.map((item, index) => ({
          id: `${item.systemId}-${index}`,
          eventType: "branch_event" as const,
          title: item.name,
          summary: item.reason ?? `Branch recorded as ${item.relationshipLabel}.`,
          actorDisplayName: item.createdByDisplayName ?? "Unknown steward",
          createdAt: item.createdAt.toISOString().slice(0, 10),
          href: `/systems/${item.slug}`,
        })),
      ]
        .sort((left, right) => right.createdAt.localeCompare(left.createdAt))
        .slice(0, 12);

      const scopedAtlasGraph = await buildDatabaseScopedAtlasGraph(db, system.id, system.slug);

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
        viewerFollowing: Boolean(viewerFollow),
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
        pageIndex: pageIndex.map((item) => ({
          id: item.id,
          slug: item.slug,
          title: item.title,
          pageType: item.pageType,
          truthState: normalizeTruthState(item.truthState),
          status: item.status,
          updatedAt: item.updatedAt.toISOString().slice(0, 10),
        })),
        featuredNodes: featuredNodes.map((item) => ({
          id: item.id,
          title: item.title,
          nodeType: item.nodeType,
          truthState: normalizeTruthState(item.truthState),
        })),
        nodeIndex: nodeIndex.map((item) => ({
          id: item.id,
          title: item.title,
          nodeType: item.nodeType,
          truthState: normalizeTruthState(item.truthState),
          summary: item.summary,
        })),
        debates: [],
        atlasGraph: scopedAtlasGraph,
        history,
        branches: branchRows.map((item) => ({
          systemId: item.systemId,
          slug: item.slug,
          name: item.name,
          relationshipLabel: item.relationshipLabel,
        })),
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

      const [system, revisions] = await Promise.all([
        db.query.systems.findFirst({
          where: eq(systemsTable.id, page.systemId),
        }),
        db
          .select({
            id: revisionsTable.id,
            changeSummary: revisionsTable.changeSummary,
            createdAt: revisionsTable.createdAt,
            editorDisplayName: profilesTable.displayName,
          })
          .from(revisionsTable)
          .leftJoin(profilesTable, eq(profilesTable.userId, revisionsTable.editorId))
          .where(and(eq(revisionsTable.targetType, "page"), eq(revisionsTable.targetId, page.id)))
          .orderBy(desc(revisionsTable.createdAt))
          .limit(10),
      ]);

      return {
        id: page.id,
        slug: page.slug,
        title: page.title,
        body: page.body,
        pageType: page.pageType,
        truthState: normalizeTruthState(page.truthState),
        status: page.status,
        updatedAt: page.updatedAt.toISOString().slice(0, 10),
        system: {
          id: system?.id ?? "",
          slug: system?.slug ?? "",
          name: system?.name ?? "",
        },
        revisions: revisions.map((revision) => ({
          id: revision.id,
          editorDisplayName: revision.editorDisplayName ?? "Unknown editor",
          changeSummary: revision.changeSummary ?? "Updated page",
          createdAt: revision.createdAt.toISOString().slice(0, 10),
        })),
      };
    },
    async getNodeById(id) {
      const node = await db.query.nodes.findFirst({
        where: eq(nodesTable.id, id),
      });

      if (!node) {
        return null;
      }

      const [system, outgoingLinks, revisions] = await Promise.all([
        db.query.systems.findFirst({
          where: eq(systemsTable.id, node.systemId),
        }),
        db
          .select({
            id: linksTable.id,
            targetId: linksTable.targetEntityId,
            relationship: linksTable.linkType,
            rationale: linksTable.rationale,
            weight: linksTable.weight,
            confidence: linksTable.confidence,
          })
          .from(linksTable)
          .where(and(eq(linksTable.sourceEntityType, "node"), eq(linksTable.sourceEntityId, id))),
        db
          .select({
            id: revisionsTable.id,
            changeSummary: revisionsTable.changeSummary,
            createdAt: revisionsTable.createdAt,
            editorDisplayName: profilesTable.displayName,
          })
          .from(revisionsTable)
          .leftJoin(profilesTable, eq(profilesTable.userId, revisionsTable.editorId))
          .where(and(eq(revisionsTable.targetType, "node"), eq(revisionsTable.targetId, node.id)))
          .orderBy(desc(revisionsTable.createdAt))
          .limit(10),
      ]);

      const targetNodeIds = outgoingLinks
        .filter((item) => item.targetId)
        .map((item) => item.targetId);
      const linkedNodes = targetNodeIds.length
        ? await db
            .select({
              id: nodesTable.id,
              slug: nodesTable.slug,
              title: nodesTable.title,
              type: nodesTable.nodeType,
              truthState: nodesTable.truthState,
              systemId: nodesTable.systemId,
              systemSlug: systemsTable.slug,
              systemName: systemsTable.name,
            })
            .from(nodesTable)
            .innerJoin(systemsTable, eq(systemsTable.id, nodesTable.systemId))
            .where(inArray(nodesTable.id, targetNodeIds))
        : [];

      const linkedNodeMap = new Map(linkedNodes.map((item) => [item.id, item]));

      return {
        id: node.id,
        slug: node.slug,
        title: node.title,
        summary: node.summary,
        body: node.body,
        nodeType: node.nodeType,
        truthState: normalizeTruthState(node.truthState),
        status: node.status,
        system: {
          id: system?.id ?? "",
          slug: system?.slug ?? "",
          name: system?.name ?? "",
        },
        revisions: revisions.map((revision) => ({
          id: revision.id,
          editorDisplayName: revision.editorDisplayName ?? "Unknown editor",
          changeSummary: revision.changeSummary ?? "Updated node",
          createdAt: revision.createdAt.toISOString().slice(0, 10),
        })),
        links: outgoingLinks.map((item) => {
          const target = linkedNodeMap.get(item.targetId);

          return {
            id: item.id,
            nodeId: item.targetId,
            slug: target?.slug ?? item.targetId,
            title: target?.title ?? item.targetId,
            type: target?.type ?? "node",
            truthState: target?.truthState ? normalizeTruthState(target.truthState) : "interpretive",
            systemSlug: target?.systemSlug ?? "",
            systemName: target?.systemName ?? "",
            crossSystem: (target?.systemId ?? "") !== node.systemId,
            relationship: item.relationship,
            rationale: item.rationale,
            weight: item.weight,
            confidence: item.confidence === null ? null : Number(item.confidence),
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
    async followCommunity(communityId: string, actorUserId: string) {
      const community = await db.query.communities.findFirst({
        where: eq(communitiesTable.id, communityId),
      });

      if (!community) {
        throw new Error("Community not found.");
      }

      await db
        .insert(followsTable)
        .values({
          userId: actorUserId,
          entityType: "community",
          entityId: communityId,
        })
        .onConflictDoNothing();

      const followerCount = await db
        .select({ total: count(followsTable.id) })
        .from(followsTable)
        .where(and(eq(followsTable.entityType, "community"), eq(followsTable.entityId, communityId)));

      return {
        communityId,
        followerCount: followerCount[0]?.total ?? 0,
        viewerFollowing: true as const,
      };
    },
    async unfollowCommunity(communityId: string, actorUserId: string) {
      const community = await db.query.communities.findFirst({
        where: eq(communitiesTable.id, communityId),
      });

      if (!community) {
        throw new Error("Community not found.");
      }

      await db
        .delete(followsTable)
        .where(
          and(
            eq(followsTable.userId, actorUserId),
            eq(followsTable.entityType, "community"),
            eq(followsTable.entityId, communityId),
          ),
        );

      const followerCount = await db
        .select({ total: count(followsTable.id) })
        .from(followsTable)
        .where(and(eq(followsTable.entityType, "community"), eq(followsTable.entityId, communityId)));

      return {
        communityId,
        followerCount: followerCount[0]?.total ?? 0,
        viewerFollowing: false as const,
      };
    },
    async getCommunityBySlug(slug, actorUserId) {
      const community = await db.query.communities.findFirst({
        where: eq(communitiesTable.slug, slug),
      });

      if (!community) {
        return null;
      }

      const [rows, followerCount, viewerFollow] = await Promise.all([
        db
          .select({
            id: postsTable.id,
            title: postsTable.title,
            excerpt: postsTable.body,
            author: sql<string>`coalesce(${profilesTable.displayName}, 'Unknown')`,
            authorHandle: profilesTable.handle,
            score: postsTable.score,
          })
          .from(postsTable)
          .leftJoin(profilesTable, eq(profilesTable.userId, postsTable.authorId))
          .where(eq(postsTable.communityId, community.id))
          .orderBy(desc(postsTable.createdAt))
          .limit(20),
        db
          .select({ total: count(followsTable.id) })
          .from(followsTable)
          .where(and(eq(followsTable.entityType, "community"), eq(followsTable.entityId, community.id))),
        actorUserId
          ? db.query.follows.findFirst({
              where: and(
                eq(followsTable.userId, actorUserId),
                eq(followsTable.entityType, "community"),
                eq(followsTable.entityId, community.id),
              ),
            })
          : Promise.resolve(undefined),
      ]);

      return {
        id: community.id,
        slug: community.slug,
        title: community.title,
        description: community.description ?? "",
        scope: community.scopeType,
        postCount: rows.length,
        followerCount: followerCount[0]?.total ?? 0,
        viewerFollowing: Boolean(viewerFollow),
        posts: rows.map((item) => ({
          ...item,
          excerpt: item.excerpt.slice(0, 140),
        })),
      };
    },
    async getPostById(id, actorUserId) {
      const post = await db.query.posts.findFirst({
        where: eq(postsTable.id, id),
      });

      if (!post) {
        return null;
      }

      const [community, authorProfile, comments, existingVote] = await Promise.all([
        db.query.communities.findFirst({
          where: eq(communitiesTable.id, post.communityId),
        }),
        db.query.profiles.findFirst({
          where: eq(profilesTable.userId, post.authorId),
        }),
        db
          .select({
            id: commentsTable.id,
            body: commentsTable.body,
            author: sql<string>`coalesce(${profilesTable.displayName}, 'Unknown')`,
            authorHandle: profilesTable.handle,
          })
          .from(commentsTable)
          .leftJoin(profilesTable, eq(profilesTable.userId, commentsTable.authorId))
          .where(eq(commentsTable.postId, post.id))
          .orderBy(desc(commentsTable.createdAt)),
        actorUserId
          ? db.query.votes.findFirst({
              where: and(
                eq(votesTable.userId, actorUserId),
                eq(votesTable.targetType, "post"),
                eq(votesTable.targetId, post.id),
              ),
            })
          : Promise.resolve(undefined),
      ]);

      return {
        id: post.id,
        title: post.title,
        body: post.body,
        postType: post.postType,
        author: authorProfile?.displayName ?? "Unknown",
        authorUserId: post.authorId,
        authorHandle: authorProfile?.handle ?? null,
        score: post.score,
        viewerVote: existingVote?.value === -1 ? -1 : existingVote?.value === 1 ? 1 : 0,
        community: {
          slug: community?.slug ?? "",
          title: community?.title ?? "",
        },
        comments: comments.map((item) => ({
          id: item.id,
          parentCommentId: null,
          author: item.author,
          authorHandle: item.authorHandle ?? null,
          body: item.body,
        })),
      };
    },
    async voteOnPost(input: VoteOnPostInput, actorUserId: string) {
      const post = await db.query.posts.findFirst({
        where: eq(postsTable.id, input.postId),
      });

      if (!post) {
        throw new Error("Post not found.");
      }

      const existingVote = await db.query.votes.findFirst({
        where: and(
          eq(votesTable.userId, actorUserId),
          eq(votesTable.targetType, "post"),
          eq(votesTable.targetId, input.postId),
        ),
      });

      const previousVote = existingVote?.value ?? 0;
      const delta = input.value - previousVote;

      if (!existingVote) {
        await db.insert(votesTable).values({
          userId: actorUserId,
          targetType: "post",
          targetId: input.postId,
          value: input.value,
        });
      } else if (existingVote.value !== input.value) {
        await db
          .update(votesTable)
          .set({
            value: input.value,
            updatedAt: new Date(),
          })
          .where(eq(votesTable.id, existingVote.id));
      }

      const nextScore = post.score + delta;

      if (delta !== 0) {
        await db
          .update(postsTable)
          .set({
            score: nextScore,
            updatedAt: new Date(),
          })
          .where(eq(postsTable.id, input.postId));
      }

      return {
        postId: input.postId,
        score: nextScore,
        viewerVote: input.value,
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
      const [systemRows, nodeRows, linkRows] = await Promise.all([
        db
          .select({
            id: systemsTable.id,
            slug: systemsTable.slug,
            name: systemsTable.name,
          })
          .from(systemsTable)
          .orderBy(systemsTable.name),
        db
          .select({
            id: nodesTable.id,
            slug: nodesTable.slug,
            title: nodesTable.title,
            summary: nodesTable.summary,
            nodeType: nodesTable.nodeType,
            truthState: nodesTable.truthState,
            systemId: nodesTable.systemId,
            systemSlug: systemsTable.slug,
            systemName: systemsTable.name,
          })
          .from(nodesTable)
          .innerJoin(systemsTable, eq(systemsTable.id, nodesTable.systemId))
          .orderBy(systemsTable.name, nodesTable.title),
        db
          .select({
            id: linksTable.id,
            sourceId: linksTable.sourceEntityId,
            targetId: linksTable.targetEntityId,
            relationship: linksTable.linkType,
            rationale: linksTable.rationale,
            weight: linksTable.weight,
            confidence: linksTable.confidence,
          })
          .from(linksTable)
          .orderBy(linksTable.createdAt),
      ]);

      const systemIdByNodeId = new Map(nodeRows.map((row) => [row.id, row.systemId]));

      const graph = buildAtlasGraph({
        systems: systemRows.map((row, index) => ({
          ...row,
          color: colorForIndex(index),
        })),
        nodes: nodeRows.map((row) => ({
          id: row.id,
          slug: row.slug,
          label: row.title,
          systemId: row.systemId,
          systemSlug: row.systemSlug,
          systemName: row.systemName,
          nodeType: row.nodeType,
          truthState: row.truthState,
          summary: row.summary,
        })),
        edges: linkRows.map((row) => ({
          id: row.id,
          sourceId: row.sourceId,
          targetId: row.targetId,
          relationship: row.relationship,
          rationale: row.rationale,
          crossSystem: systemIdByNodeId.get(row.sourceId) !== systemIdByNodeId.get(row.targetId),
          weight: row.weight,
          confidence: row.confidence === null ? null : Number(row.confidence),
        })),
      });

      return {
        highlights: atlas.highlights,
        graph,
      };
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

function buildAtlasGraphFromNodeRecords(records: NodeRecord[]): AtlasSummaryRecord["graph"] {
  const systemsById = new Map(
    systems.map((system, index) => [
      system.id,
      {
        id: system.id,
        slug: system.slug,
        name: system.name,
        color: colorForIndex(index),
      },
    ]),
  );

  const titleToNode = new Map(records.map((node) => [node.title, node]));
  const edgeMap = new Map<
    string,
    {
      id: string;
      sourceId: string;
      targetId: string;
      relationship: string;
      rationale: string | null;
      crossSystem: boolean;
      weight: number | null;
      confidence: number | null;
    }
  >();

  for (const node of records) {
    for (const link of node.links) {
      const target = titleToNode.get(link.title);
      if (!target) {
        continue;
      }

      const pairKey = [node.id, target.id].sort().join(":");
      if (edgeMap.has(pairKey)) {
        continue;
      }

      edgeMap.set(pairKey, {
        id: link.id,
        sourceId: node.id,
        targetId: target.id,
        relationship: link.relationship,
        rationale: link.rationale,
        crossSystem: node.system.id !== target.system.id,
        weight: link.weight,
        confidence: link.confidence,
      });
    }
  }

  return buildAtlasGraph({
    systems: Array.from(systemsById.values()),
    nodes: records.map((node) => ({
      id: node.id,
      slug: node.slug,
      label: node.title,
      systemId: node.system.id,
      systemSlug: node.system.slug,
      systemName: node.system.name,
      nodeType: node.nodeType,
      truthState: node.truthState,
      summary: node.summary,
    })),
    edges: Array.from(edgeMap.values()),
  });
}

function buildAtlasGraph(input: {
  systems: { id: string; slug: string; name: string; color: string }[];
  nodes: {
    id: string;
    slug: string;
    label: string;
    systemId: string;
    systemSlug: string;
    systemName: string;
    nodeType: string;
    truthState: string;
    summary: string | null;
  }[];
  edges: {
    id: string;
    sourceId: string;
    targetId: string;
    relationship: string;
    rationale: string | null;
    crossSystem: boolean;
    weight: number | null;
    confidence: number | null;
  }[];
}): AtlasSummaryRecord["graph"] {
  const systemsById = new Map(input.systems.map((system) => [system.id, system]));
  const nodeCountBySystem = new Map<string, number>();
  const degreeByNode = new Map<string, number>();
  const crossSystemDegreeByNode = new Map<string, number>();

  for (const node of input.nodes) {
    nodeCountBySystem.set(node.systemId, (nodeCountBySystem.get(node.systemId) ?? 0) + 1);
    degreeByNode.set(node.id, 0);
    crossSystemDegreeByNode.set(node.id, 0);
  }

  for (const edge of input.edges) {
    degreeByNode.set(edge.sourceId, (degreeByNode.get(edge.sourceId) ?? 0) + 1);
    degreeByNode.set(edge.targetId, (degreeByNode.get(edge.targetId) ?? 0) + 1);
    if (edge.crossSystem) {
      crossSystemDegreeByNode.set(
        edge.sourceId,
        (crossSystemDegreeByNode.get(edge.sourceId) ?? 0) + 1,
      );
      crossSystemDegreeByNode.set(
        edge.targetId,
        (crossSystemDegreeByNode.get(edge.targetId) ?? 0) + 1,
      );
    }
  }

  const systemOrder = input.systems.map((system) => system.id);
  const grouped = new Map<string, typeof input.nodes>();

  for (const node of input.nodes) {
    const current = grouped.get(node.systemId) ?? [];
    current.push(node);
    grouped.set(node.systemId, current);
  }

  const positionedNodes = input.nodes.map((node) => {
    const group = grouped.get(node.systemId) ?? [];
    const systemIndex = Math.max(systemOrder.indexOf(node.systemId), 0);
    const nodeIndex = Math.max(
      group.findIndex((item) => item.id === node.id),
      0,
    );
    const yStep = 72 / Math.max(group.length, 1);

    return {
      ...node,
      degree: degreeByNode.get(node.id) ?? 0,
      crossSystemDegree: crossSystemDegreeByNode.get(node.id) ?? 0,
      clusterKey: clusterKeyForNodeType(node.nodeType),
      clusterLabel: clusterLabelForNodeType(node.nodeType),
      x: Math.round(18 + systemIndex * (systemOrder.length > 1 ? 64 / (systemOrder.length - 1) : 0)),
      y: Math.round(14 + yStep / 2 + nodeIndex * yStep),
    };
  });

  const clusterMetrics = new Map<
    string,
    { clusterKey: string; clusterLabel: string; nodeCount: number; totalDegree: number }
  >();

  for (const node of positionedNodes) {
    const existing = clusterMetrics.get(node.clusterKey) ?? {
      clusterKey: node.clusterKey,
      clusterLabel: node.clusterLabel,
      nodeCount: 0,
      totalDegree: 0,
    };
    existing.nodeCount += 1;
    existing.totalDegree += node.degree;
    clusterMetrics.set(node.clusterKey, existing);
  }

  return {
    totals: {
      systems: input.systems.length,
      nodes: input.nodes.length,
      edges: input.edges.length,
      crossSystemEdges: input.edges.filter((edge) => edge.crossSystem).length,
    },
    systems: input.systems.map((system) => ({
      ...system,
      nodeCount: nodeCountBySystem.get(system.id) ?? 0,
    })),
    nodes: positionedNodes,
    edges: input.edges,
    analytics: {
      bridgeNodes: [...positionedNodes]
        .filter((node) => node.crossSystemDegree > 0)
        .sort((left, right) => {
          if (right.crossSystemDegree !== left.crossSystemDegree) {
            return right.crossSystemDegree - left.crossSystemDegree;
          }
          return right.degree - left.degree;
        })
        .slice(0, 4)
        .map((node) => ({
          id: node.id,
          label: node.label,
          systemSlug: node.systemSlug,
          systemName: node.systemName,
          degree: node.degree,
          crossSystemDegree: node.crossSystemDegree,
        })),
      influentialNodes: [...positionedNodes]
        .sort((left, right) => right.degree - left.degree)
        .slice(0, 4)
        .map((node) => ({
          id: node.id,
          label: node.label,
          systemSlug: node.systemSlug,
          systemName: node.systemName,
          degree: node.degree,
        })),
      clusters: Array.from(clusterMetrics.values())
        .sort((left, right) => right.nodeCount - left.nodeCount)
        .map((cluster) => ({
          clusterKey: cluster.clusterKey,
          clusterLabel: cluster.clusterLabel,
          nodeCount: cluster.nodeCount,
          averageDegree: Number((cluster.totalDegree / Math.max(cluster.nodeCount, 1)).toFixed(1)),
        })),
    },
  };
}

function emptyAtlasGraph(): AtlasSummaryRecord["graph"] {
  return {
    totals: {
      systems: 0,
      nodes: 0,
      edges: 0,
      crossSystemEdges: 0,
    },
    systems: [],
    nodes: [],
    edges: [],
    analytics: {
      bridgeNodes: [],
      influentialNodes: [],
      clusters: [],
    },
  };
}

function validateLinkEndpoints(sourceNodeId: string, targetNodeId: string) {
  if (sourceNodeId === targetNodeId) {
    throw new Error("A node cannot relate to itself.");
  }
}

function hasConflictingLinkPair(
  links: { sourceNodeId: string; targetNodeId: string }[],
  sourceNodeId: string,
  targetNodeId: string,
) {
  return links.some(
    (link) =>
      (link.sourceNodeId === sourceNodeId && link.targetNodeId === targetNodeId) ||
      (link.sourceNodeId === targetNodeId && link.targetNodeId === sourceNodeId),
  );
}

function assertNoConflictingMockLink(sourceNodeId: string, targetNodeId: string) {
  const pairs = nodes.flatMap((node) =>
    node.links.map((link) => ({
      sourceNodeId: node.id,
      targetNodeId: link.nodeId,
    })),
  );

  if (hasConflictingLinkPair(pairs, sourceNodeId, targetNodeId)) {
    throw new Error("A relationship between these nodes already exists.");
  }
}

async function assertNoConflictingDatabaseLink(
  db: BeliefAtlasDb,
  sourceNodeId: string,
  targetNodeId: string,
) {
  const existing = await db.query.links.findFirst({
    where: and(
      eq(linksTable.sourceEntityType, "node"),
      eq(linksTable.targetEntityType, "node"),
      or(
        and(
          eq(linksTable.sourceEntityId, sourceNodeId),
          eq(linksTable.targetEntityId, targetNodeId),
        ),
        and(
          eq(linksTable.sourceEntityId, targetNodeId),
          eq(linksTable.targetEntityId, sourceNodeId),
        ),
      ),
    ),
  });

  if (existing) {
    throw new Error("A relationship between these nodes already exists.");
  }
}

function scopeAtlasGraph(graph: AtlasSummaryRecord["graph"], systemSlug: string): AtlasSummaryRecord["graph"] {
  const localNodeIds = new Set(
    graph.nodes.filter((node) => node.systemSlug === systemSlug).map((node) => node.id),
  );

  if (!localNodeIds.size) {
    return emptyAtlasGraph();
  }

  const edges = graph.edges.filter(
    (edge) => localNodeIds.has(edge.sourceId) || localNodeIds.has(edge.targetId),
  );
  const includedNodeIds = new Set<string>(Array.from(localNodeIds));
  for (const edge of edges) {
    includedNodeIds.add(edge.sourceId);
    includedNodeIds.add(edge.targetId);
  }

  const nodes = graph.nodes.filter((node) => includedNodeIds.has(node.id));
  const includedSystemIds = new Set(nodes.map((node) => node.systemId));
  const systems = graph.systems.filter((system) => includedSystemIds.has(system.id));

  return buildAtlasGraph({ systems, nodes, edges });
}

async function buildDatabaseScopedAtlasGraph(
  db: BeliefAtlasDb,
  systemId: string,
  systemSlug: string,
): Promise<AtlasSummaryRecord["graph"]> {
  const localNodes = await db
    .select({
      id: nodesTable.id,
      slug: nodesTable.slug,
      title: nodesTable.title,
      summary: nodesTable.summary,
      nodeType: nodesTable.nodeType,
      truthState: nodesTable.truthState,
      systemId: nodesTable.systemId,
      systemSlug: systemsTable.slug,
      systemName: systemsTable.name,
    })
    .from(nodesTable)
    .innerJoin(systemsTable, eq(systemsTable.id, nodesTable.systemId))
    .where(eq(nodesTable.systemId, systemId));

  if (!localNodes.length) {
    return emptyAtlasGraph();
  }

  const localNodeIds = localNodes.map((node) => node.id);
  const edgeRows = await db
    .select({
      id: linksTable.id,
      sourceId: linksTable.sourceEntityId,
      targetId: linksTable.targetEntityId,
      relationship: linksTable.linkType,
      rationale: linksTable.rationale,
      weight: linksTable.weight,
      confidence: linksTable.confidence,
    })
    .from(linksTable)
    .where(
      and(
        eq(linksTable.sourceEntityType, "node"),
        eq(linksTable.targetEntityType, "node"),
        or(
          inArray(linksTable.sourceEntityId, localNodeIds),
          inArray(linksTable.targetEntityId, localNodeIds),
        ),
      ),
    );

  const includedNodeIds = new Set<string>(localNodeIds);
  for (const edge of edgeRows) {
    includedNodeIds.add(edge.sourceId);
    includedNodeIds.add(edge.targetId);
  }

  const graphNodes = await db
    .select({
      id: nodesTable.id,
      slug: nodesTable.slug,
      title: nodesTable.title,
      summary: nodesTable.summary,
      nodeType: nodesTable.nodeType,
      truthState: nodesTable.truthState,
      systemId: nodesTable.systemId,
      systemSlug: systemsTable.slug,
      systemName: systemsTable.name,
    })
    .from(nodesTable)
    .innerJoin(systemsTable, eq(systemsTable.id, nodesTable.systemId))
    .where(inArray(nodesTable.id, Array.from(includedNodeIds)));

  const systemIds = Array.from(new Set(graphNodes.map((node) => node.systemId)));
  const graphSystems = await db
    .select({
      id: systemsTable.id,
      slug: systemsTable.slug,
      name: systemsTable.name,
    })
    .from(systemsTable)
    .where(inArray(systemsTable.id, systemIds));

  return buildAtlasGraph({
    systems: graphSystems
      .sort((left, right) => {
        if (left.slug === systemSlug) {
          return -1;
        }
        if (right.slug === systemSlug) {
          return 1;
        }
        return left.name.localeCompare(right.name);
      })
      .map((system, index) => ({
        ...system,
        color: colorForIndex(index),
      })),
    nodes: graphNodes.map((node) => ({
      id: node.id,
      slug: node.slug,
      label: node.title,
      systemId: node.systemId,
      systemSlug: node.systemSlug,
      systemName: node.systemName,
      nodeType: node.nodeType,
      truthState: normalizeTruthState(node.truthState),
      summary: node.summary,
    })),
    edges: edgeRows.map((edge) => {
      const source = graphNodes.find((node) => node.id === edge.sourceId);
      const target = graphNodes.find((node) => node.id === edge.targetId);

      return {
        id: edge.id,
        sourceId: edge.sourceId,
        targetId: edge.targetId,
        relationship: edge.relationship,
        rationale: edge.rationale,
        crossSystem: source?.systemId !== target?.systemId,
        weight: edge.weight,
        confidence: edge.confidence === null ? null : Number(edge.confidence),
      };
    }),
  });
}

function colorForIndex(index: number) {
  const palette = ["#d98324", "#2f7f6d", "#8e5bd9", "#b8483a", "#3e6bd1"];
  return palette[index % palette.length];
}

function resolveMockEditorName(actorUserId: string) {
  return actorUserId === "00000000-0000-4000-8000-000000000001"
    ? "Belief Atlas Admin"
    : "Authenticated Editor";
}

function clusterKeyForNodeType(nodeType: string) {
  if (["concept", "principle", "claim", "interpretation", "objection", "question"].includes(nodeType)) {
    return "ideas";
  }

  if (["practice", "ritual", "event"].includes(nodeType)) {
    return "practices";
  }

  if (["entity", "person", "place", "text", "value"].includes(nodeType)) {
    return "anchors";
  }

  return "other";
}

function clusterLabelForNodeType(nodeType: string) {
  switch (clusterKeyForNodeType(nodeType)) {
    case "ideas":
      return "Claims and concepts";
    case "practices":
      return "Practices and rituals";
    case "anchors":
      return "Texts, people, and places";
    default:
      return "Other nodes";
  }
}

function appendMockLinkHistoryEvent(input: {
  source: NodeRecord;
  target: NodeRecord | undefined;
  actorUserId: string;
  summary: string;
  relationship: string;
  rationale: string | null;
  weight: number | null;
  confidence: number | null;
  href: string;
}) {
  const system = systems.find((item) => item.id === input.source.system.id);
  if (!system) {
    return;
  }

  system.history.unshift({
    id: crypto.randomUUID(),
    eventType: "link_revision",
    title: `${input.source.title} -> ${input.target?.title ?? "Unknown node"}`,
    summary: input.summary,
    actorDisplayName: resolveMockEditorName(input.actorUserId),
    createdAt: new Date().toISOString().slice(0, 10),
    href: input.href,
  });
  system.history = system.history.slice(0, 20);
}

function buildLinkChangeSummary(
  action: "created" | "updated" | "deleted",
  relationship: string,
  targetTitle: string,
) {
  if (action === "created") {
    return `Created ${relationship} relationship to ${targetTitle}.`;
  }

  if (action === "updated") {
    return `Updated relationship to ${relationship} with ${targetTitle}.`;
  }

  return `Removed ${relationship} relationship to ${targetTitle}.`;
}

async function insertLinkRevision(
  db: BeliefAtlasDb,
  input: {
    linkId: string;
    actorUserId: string;
    source: {
      id: string;
      title: string;
      slug: string;
      systemId: string;
    };
    target: {
      id: string;
      title: string;
      slug: string;
      systemId: string;
    };
    relationship: string;
    rationale: string | null;
    weight: number | null;
    confidence: number | null;
    summary: string;
  },
) {
  const previous = await db.query.revisions.findFirst({
    where: and(eq(revisionsTable.targetType, "link"), eq(revisionsTable.targetId, input.linkId)),
    orderBy: (revisions, { desc }) => [desc(revisions.createdAt)],
  });

  await db.insert(revisionsTable).values({
    targetType: "link",
    targetId: input.linkId,
    previousRevisionId: previous?.id ?? null,
    editorId: input.actorUserId,
    changeSummary: input.summary,
    bodySnapshot: input.summary,
    metadataSnapshot: {
      systemId: input.source.systemId,
      sourceNodeId: input.source.id,
      sourceNodeSlug: input.source.slug,
      sourceNodeTitle: input.source.title,
      targetNodeId: input.target.id,
      targetNodeSlug: input.target.slug,
      targetNodeTitle: input.target.title,
      relationship: input.relationship,
      rationale: input.rationale,
      weight: input.weight,
      confidence: input.confidence,
    },
  });
}
