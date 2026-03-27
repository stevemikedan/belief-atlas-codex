export type TruthState =
  | "canonical"
  | "interpretive"
  | "speculative"
  | "contested"
  | "deprecated"
  | "comparative";

export type SystemSummaryRecord = {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  description: string;
  systemType: string;
  status: string;
  visibility: string;
  truthState: TruthState;
  featuredNodeTitles: string[];
};

export type SystemDetailRecord = SystemSummaryRecord & {
  canonicalSummary: string;
  originStory: string;
  governanceModel: string;
  viewerFollowing: boolean;
  stats: {
    pages: number;
    nodes: number;
    communities: number;
    followers: number;
  };
  featuredPages: {
    slug: string;
    title: string;
    pageType: string;
    truthState: TruthState;
  }[];
  pageIndex: {
    id: string;
    slug: string;
    title: string;
    pageType: string;
    truthState: TruthState;
    status: string;
    updatedAt: string;
  }[];
  featuredNodes: {
    id: string;
    title: string;
    nodeType: string;
    truthState: TruthState;
  }[];
  nodeIndex: {
    id: string;
    title: string;
    nodeType: string;
    truthState: TruthState;
    summary: string | null;
  }[];
  debates: {
    id: string;
    title: string;
    summary: string;
  }[];
  atlasGraph: AtlasGraphRecord;
  history: {
    id: string;
    eventType: "page_revision" | "node_revision" | "link_revision" | "branch_event";
    title: string;
    summary: string;
    actorDisplayName: string;
    createdAt: string;
    href: string;
  }[];
  branches: {
    systemId: string;
    slug: string;
    name: string;
    relationshipLabel: string;
  }[];
  community: {
    slug: string;
    title: string;
    postCount: number;
  };
  atlasSnapshot: {
    label: string;
    value: string;
  }[];
};

export type PageRecord = {
  id: string;
  slug: string;
  title: string;
  body: string;
  pageType: string;
  truthState: TruthState;
  status: string;
  updatedAt: string;
  system: {
    id: string;
    slug: string;
    name: string;
  };
  revisions: RevisionRecord[];
};

export type NodeRecord = {
  id: string;
  slug: string;
  title: string;
  summary: string | null;
  body: string;
  nodeType: string;
  truthState: TruthState;
  status: string;
  system: {
    id: string;
    slug: string;
    name: string;
  };
  revisions: RevisionRecord[];
  links: {
    id: string;
    nodeId: string;
    slug: string;
    title: string;
    type: string;
    truthState: TruthState;
    systemSlug: string;
    systemName: string;
    crossSystem: boolean;
    relationship: string;
    rationale: string | null;
    weight: number | null;
    confidence: number | null;
  }[];
};

export type CommunitySummaryRecord = {
  id: string;
  slug: string;
  title: string;
  description: string;
  scope: string;
  postCount: number;
};

export type CommunityDetailRecord = CommunitySummaryRecord & {
  followerCount: number;
  viewerFollowing: boolean;
  posts: {
    id: string;
    title: string;
    excerpt: string;
    author: string;
    authorHandle: string | null;
    score: number;
  }[];
};

export type AtlasSummaryRecord = {
  highlights: {
    region: string;
    signal: string;
    provenance: string;
  }[];
  graph: {
    totals: {
      systems: number;
      nodes: number;
      edges: number;
      crossSystemEdges: number;
    };
    systems: {
      id: string;
      slug: string;
      name: string;
      nodeCount: number;
      color: string;
    }[];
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
      degree: number;
      crossSystemDegree: number;
      clusterKey: string;
      clusterLabel: string;
      x: number;
      y: number;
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
    analytics: {
      bridgeNodes: {
        id: string;
        label: string;
        systemSlug: string;
        systemName: string;
        degree: number;
        crossSystemDegree: number;
      }[];
      influentialNodes: {
        id: string;
        label: string;
        systemSlug: string;
        systemName: string;
        degree: number;
      }[];
      clusters: {
        clusterKey: string;
        clusterLabel: string;
        nodeCount: number;
        averageDegree: number;
      }[];
    };
  };
};

export type AtlasGraphRecord = AtlasSummaryRecord["graph"];

export type CreateSystemInput = {
  name: string;
  slug: string;
  subtitle: string;
  description: string;
  systemType:
    | "religious"
    | "philosophical"
    | "hybrid"
    | "political"
    | "speculative"
    | "fictional"
    | "custom";
  visibility: "public" | "private" | "unlisted";
  canonicalSummary: string;
  originStory: string;
  governanceModel: string;
};

export type CreateForkSystemInput = CreateSystemInput & {
  parentSystemId: string;
  relationshipLabel: string;
  reason: string;
};

export type CreatePageInput = {
  systemId: string;
  title: string;
  slug: string;
  pageType:
    | "overview"
    | "doctrine"
    | "glossary"
    | "timeline"
    | "debate"
    | "founder_note"
    | "faq"
    | "essay"
    | "comparison";
  body: string;
  truthState:
    | "canonical"
    | "interpretive"
    | "speculative"
    | "contested"
    | "deprecated"
    | "comparative";
  status:
    | "draft"
    | "submitted"
    | "in_review"
    | "approved"
    | "published"
    | "archived"
    | "removed";
};

export type CreateNodeInput = {
  systemId: string;
  nodeType:
    | "concept"
    | "claim"
    | "principle"
    | "entity"
    | "practice"
    | "ritual"
    | "text"
    | "value"
    | "event"
    | "person"
    | "place"
    | "question"
    | "objection"
    | "interpretation";
  title: string;
  slug: string;
  summary: string;
  body: string;
  truthState:
    | "canonical"
    | "interpretive"
    | "speculative"
    | "contested"
    | "deprecated"
    | "comparative";
  status:
    | "draft"
    | "submitted"
    | "in_review"
    | "approved"
    | "published"
    | "archived"
    | "removed";
};

export type CreatePostInput = {
  communityId: string;
  title: string;
  body: string;
  postType:
    | "discussion"
    | "question"
    | "theory"
    | "critique"
    | "announcement"
    | "evidence"
    | "poll";
};

export type CreateCommentInput = {
  postId: string;
  body: string;
};

export type VoteOnPostInput = {
  postId: string;
  value: -1 | 1;
};

export type UpdatePageInput = {
  id: string;
  title: string;
  body: string;
  truthState:
    | "canonical"
    | "interpretive"
    | "speculative"
    | "contested"
    | "deprecated"
    | "comparative";
  status:
    | "draft"
    | "submitted"
    | "in_review"
    | "approved"
    | "published"
    | "archived"
    | "removed";
  changeSummary: string;
};

export type UpdateNodeInput = {
  id: string;
  title: string;
  summary: string;
  body: string;
  truthState:
    | "canonical"
    | "interpretive"
    | "speculative"
    | "contested"
    | "deprecated"
    | "comparative";
  status:
    | "draft"
    | "submitted"
    | "in_review"
    | "approved"
    | "published"
    | "archived"
    | "removed";
  changeSummary: string;
};

export type CreateLinkInput = {
  sourceNodeId: string;
  targetNodeId: string;
  relationship:
    | "supports"
    | "contradicts"
    | "derives_from"
    | "analogous_to"
    | "expands_on"
    | "depends_on"
    | "part_of"
    | "branch_of"
    | "critiques"
    | "influenced_by"
    | "geographically_associated_with"
    | "historically_associated_with";
  rationale: string;
  weight: number | null;
  confidence: number | null;
};

export type UpdateLinkInput = {
  linkId: string;
  sourceNodeId: string;
  relationship:
    | "supports"
    | "contradicts"
    | "derives_from"
    | "analogous_to"
    | "expands_on"
    | "depends_on"
    | "part_of"
    | "branch_of"
    | "critiques"
    | "influenced_by"
    | "geographically_associated_with"
    | "historically_associated_with";
  rationale: string;
  weight: number | null;
  confidence: number | null;
};

export type RevisionRecord = {
  id: string;
  editorDisplayName: string;
  changeSummary: string;
  createdAt: string;
};

export type PostDetailRecord = {
  id: string;
  title: string;
  body: string;
  postType: string;
  author: string;
  authorUserId: string | null;
  authorHandle: string | null;
  score: number;
  viewerVote: -1 | 0 | 1;
  community: {
    slug: string;
    title: string;
  };
  comments: {
    id: string;
    parentCommentId: string | null;
    author: string;
    authorHandle: string | null;
    body: string;
  }[];
};

export interface ContentService {
  listSystems(): Promise<SystemSummaryRecord[]>;
  listFeaturedSystems(): Promise<{ systems: SystemSummaryRecord[] }>;
  createSystem(input: CreateSystemInput, actorUserId: string): Promise<{
    system: Pick<SystemSummaryRecord, "id" | "slug" | "name">;
    membership: { role: "steward" };
  }>;
  createForkSystem(input: CreateForkSystemInput, actorUserId: string): Promise<{
    system: Pick<SystemSummaryRecord, "id" | "slug" | "name">;
    membership: { role: "steward" };
    branch: {
      parentSystemId: string;
      childSystemId: string;
      relationshipLabel: string;
    };
  }>;
  createPage(input: CreatePageInput, actorUserId: string): Promise<{
    page: {
      id: string;
      slug: string;
      status: string;
      truthState: string;
    };
  }>;
  updatePage(input: UpdatePageInput, actorUserId: string): Promise<{
    page: {
      id: string;
      slug: string;
      updatedAt: string;
      revisionId: string;
    };
  }>;
  createNode(input: CreateNodeInput, actorUserId: string): Promise<{
    node: {
      id: string;
      slug: string;
      status: string;
      truthState: string;
    };
  }>;
  updateNode(input: UpdateNodeInput, actorUserId: string): Promise<{
    node: {
      id: string;
      slug: string;
      updatedAt: string;
      revisionId: string;
    };
  }>;
  createLink(input: CreateLinkInput, actorUserId: string): Promise<{
    link: {
      id: string;
      sourceNodeId: string;
      targetNodeId: string;
      relationship: string;
      rationale: string | null;
      weight: number | null;
      confidence: number | null;
    };
  }>;
  updateLink(input: UpdateLinkInput, actorUserId: string): Promise<{
    link: {
      id: string;
      sourceNodeId: string;
      targetNodeId: string;
      relationship: string;
      rationale: string | null;
      weight: number | null;
      confidence: number | null;
    };
  }>;
  deleteLink(linkId: string, sourceNodeId: string, actorUserId: string): Promise<{
    link: {
      id: string;
      sourceNodeId: string;
      deleted: true;
    };
  }>;
  createPost(input: CreatePostInput, actorUserId: string): Promise<{
    post: {
      id: string;
      title: string;
      postType: string;
    };
  }>;
  createComment(input: CreateCommentInput, actorUserId: string): Promise<{
    comment: {
      id: string;
      postId: string;
      author: string;
      body: string;
    };
    notifyUserId: string | null;
  }>;
  voteOnPost(input: VoteOnPostInput, actorUserId: string): Promise<{
    postId: string;
    score: number;
    viewerVote: -1 | 0 | 1;
  }>;
  followSystem(systemId: string, actorUserId: string): Promise<{
    systemId: string;
    followers: number;
    viewerFollowing: true;
  }>;
  unfollowSystem(systemId: string, actorUserId: string): Promise<{
    systemId: string;
    followers: number;
    viewerFollowing: false;
  }>;
  getSystemBySlug(slug: string, actorUserId?: string | null): Promise<SystemDetailRecord | null>;
  getPageBySlug(slug: string): Promise<PageRecord | null>;
  getNodeById(id: string): Promise<NodeRecord | null>;
  followCommunity(communityId: string, actorUserId: string): Promise<{
    communityId: string;
    followerCount: number;
    viewerFollowing: true;
  }>;
  unfollowCommunity(communityId: string, actorUserId: string): Promise<{
    communityId: string;
    followerCount: number;
    viewerFollowing: false;
  }>;
  listCommunities(): Promise<CommunitySummaryRecord[]>;
  getCommunityBySlug(slug: string, actorUserId?: string | null): Promise<CommunityDetailRecord | null>;
  getPostById(id: string, actorUserId?: string | null): Promise<PostDetailRecord | null>;
  search(query: string): Promise<{
    query: string;
    systems: SystemSummaryRecord[];
    pages: { slug: string; title: string }[];
    nodes: { id: string; title: string }[];
    communities: CommunitySummaryRecord[];
  }>;
  compare(left: string, right: string): Promise<{
    left?: SystemSummaryRecord;
    right?: SystemSummaryRecord;
    dimensions: {
      label: string;
      left: string;
      right: string;
    }[];
  }>;
  getAtlasSummary(): Promise<AtlasSummaryRecord>;
}
