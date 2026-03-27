import type {
  CreateCommentInput,
  CreateForkSystemInput,
  CreateReportInput,
  CreateLinkInput,
  CreateNodeInput,
  CreatePageInput,
  CreatePostInput,
  CreateSystemInput,
  LoginInput,
  RegisterInput,
  UpdatePrivacyInput,
  UpdateProfileInput,
  UpdateLinkInput,
  UpdateReportStatusInput,
  UpdateNodeInput,
  UpdatePageInput,
  VoteOnPostInput,
} from "./validation";
import { getSessionToken } from "./session";

export type ApiEnvelope<T> = {
  data: T;
  meta?: Record<string, unknown>;
};

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
  }
}

async function request<T>(path: string): Promise<T> {
  const token = getSessionToken();
  const response = await fetch(path, {
    headers: token ? { "x-session-token": token } : undefined,
  });
  if (!response.ok) {
    let message = `Request failed: ${response.status}`;

    try {
      const json = await response.json();
      message = json.error?.message ?? message;
    } catch {
      // Fall back to the status-based message when no JSON error envelope is available.
    }

    throw new ApiError(message, response.status);
  }

  const json = (await response.json()) as ApiEnvelope<T>;
  return json.data;
}

async function mutate<T>(path: string, options: RequestInit): Promise<T> {
  const token = getSessionToken();
  const response = await fetch(path, {
    headers: {
      "Content-Type": "application/json",
      ...(token ? { "x-session-token": token } : {}),
      ...(options.headers ?? {}),
    },
    ...options,
  });

  const json = await response.json();

  if (!response.ok) {
    throw new ApiError(json.error?.message ?? `Request failed: ${response.status}`, response.status);
  }

  return (json as ApiEnvelope<T>).data;
}

export const api = {
  register: (input: RegisterInput) =>
    mutate<{
      token: string;
      user: { id: string; email: string };
      profile: { handle: string; displayName: string };
    }>("/api/v1/auth/register", {
      method: "POST",
      body: JSON.stringify(input),
    }),
  login: (input: LoginInput) =>
    mutate<{
      token: string;
      user: { id: string; email: string };
    }>("/api/v1/auth/login", {
      method: "POST",
      body: JSON.stringify(input),
    }),
  logout: () =>
    mutate<{ ok: true }>("/api/v1/auth/logout", {
      method: "POST",
    }),
  getMe: () =>
    request<{
      user: { id: string; email: string; platformRole: string };
      profile: {
        handle: string;
        displayName: string;
        bio: string | null;
        allowGeoAffinity: boolean;
        geoPrecision: string;
      };
      memberships: { systemId: string; role: string }[];
    }>("/api/v1/me"),
  updateProfile: (input: UpdateProfileInput) =>
    mutate<{
      profile: {
        handle: string;
        displayName: string;
        bio: string | null;
        allowGeoAffinity: boolean;
        geoPrecision: string;
      };
    }>("/api/v1/me/profile", {
      method: "PATCH",
      body: JSON.stringify(input),
    }),
  updatePrivacy: (input: UpdatePrivacyInput) =>
    mutate<{
      profile: {
        handle: string;
        displayName: string;
        bio: string | null;
        allowGeoAffinity: boolean;
        geoPrecision: string;
      };
    }>("/api/v1/me/privacy", {
      method: "PATCH",
      body: JSON.stringify(input),
    }),
  getFeaturedSystems: () =>
    request<{ systems: SystemSummary[] }>("/api/v1/systems/featured"),
  getSystems: () => request<SystemSummary[]>("/api/v1/systems"),
  followSystem: (systemId: string) =>
    mutate<{
      systemId: string;
      followers: number;
      viewerFollowing: true;
    }>(`/api/v1/systems/${systemId}/follow`, {
      method: "POST",
      body: JSON.stringify({}),
    }),
  unfollowSystem: (systemId: string) =>
    mutate<{
      systemId: string;
      followers: number;
      viewerFollowing: false;
    }>(`/api/v1/systems/${systemId}/follow`, {
      method: "DELETE",
      body: JSON.stringify({}),
    }),
  followCommunity: (communityId: string) =>
    mutate<{
      communityId: string;
      followerCount: number;
      viewerFollowing: true;
    }>(`/api/v1/communities/${communityId}/follow`, {
      method: "POST",
      body: JSON.stringify({}),
    }),
  unfollowCommunity: (communityId: string) =>
    mutate<{
      communityId: string;
      followerCount: number;
      viewerFollowing: false;
    }>(`/api/v1/communities/${communityId}/follow`, {
      method: "DELETE",
      body: JSON.stringify({}),
    }),
  createSystem: (input: CreateSystemInput) =>
    mutate<{
      system: Pick<SystemSummary, "id" | "slug" | "name">;
      membership: { role: "steward" };
    }>("/api/v1/systems", {
      method: "POST",
      body: JSON.stringify(input),
    }),
  createForkSystem: (input: CreateForkSystemInput) =>
    mutate<{
      system: Pick<SystemSummary, "id" | "slug" | "name">;
      membership: { role: "steward" };
      branch: {
        parentSystemId: string;
        childSystemId: string;
        relationshipLabel: string;
      };
    }>(`/api/v1/systems/${input.parentSystemId}/forks`, {
      method: "POST",
      body: JSON.stringify(input),
    }),
  createPage: (input: CreatePageInput) =>
    mutate<{
      page: { id: string; slug: string; status: string; truthState: string };
    }>(`/api/v1/systems/${input.systemId}/pages`, {
      method: "POST",
      body: JSON.stringify(input),
    }),
  updatePage: (input: UpdatePageInput) =>
    mutate<{
      page: { id: string; slug: string; updatedAt: string; revisionId: string };
    }>(`/api/v1/pages/${input.id}`, {
      method: "PATCH",
      body: JSON.stringify(input),
    }),
  createNode: (input: CreateNodeInput) =>
    mutate<{
      node: { id: string; slug: string; status: string; truthState: string };
    }>(`/api/v1/systems/${input.systemId}/nodes`, {
      method: "POST",
      body: JSON.stringify(input),
    }),
  updateNode: (input: UpdateNodeInput) =>
    mutate<{
      node: { id: string; slug: string; updatedAt: string; revisionId: string };
    }>(`/api/v1/nodes/${input.id}`, {
      method: "PATCH",
      body: JSON.stringify(input),
    }),
  createLink: (input: CreateLinkInput) =>
    mutate<{
      link: {
        id: string;
        sourceNodeId: string;
        targetNodeId: string;
        relationship: string;
        rationale: string | null;
        weight: number | null;
        confidence: number | null;
      };
    }>(`/api/v1/nodes/${input.sourceNodeId}/links`, {
      method: "POST",
      body: JSON.stringify(input),
    }),
  updateLink: (input: UpdateLinkInput) =>
    mutate<{
      link: {
        id: string;
        sourceNodeId: string;
        targetNodeId: string;
        relationship: string;
        rationale: string | null;
        weight: number | null;
        confidence: number | null;
      };
    }>(`/api/v1/nodes/${input.sourceNodeId}/links/${input.linkId}`, {
      method: "PATCH",
      body: JSON.stringify(input),
    }),
  deleteLink: (sourceNodeId: string, linkId: string) =>
    mutate<{
      link: {
        id: string;
        sourceNodeId: string;
        deleted: true;
      };
    }>(`/api/v1/nodes/${sourceNodeId}/links/${linkId}`, {
      method: "DELETE",
      body: JSON.stringify({}),
    }),
  createReport: (input: CreateReportInput) =>
    mutate<{
      report: ModerationReport;
    }>("/api/v1/reports", {
      method: "POST",
      body: JSON.stringify(input),
    }),
  createComment: (input: CreateCommentInput) =>
    mutate<{
      comment: { id: string; postId: string; author: string; body: string };
    }>(`/api/v1/posts/${input.postId}/comments`, {
      method: "POST",
      body: JSON.stringify(input),
    }),
  voteOnPost: (input: VoteOnPostInput) =>
    mutate<{
      postId: string;
      score: number;
      viewerVote: -1 | 0 | 1;
    }>(`/api/v1/posts/${input.postId}/votes`, {
      method: "POST",
      body: JSON.stringify(input),
    }),
  getReports: () => request<ModerationReport[]>("/api/v1/reports"),
  updateReportStatus: (input: UpdateReportStatusInput) =>
    mutate<{
      report: ModerationReport;
    }>(`/api/v1/reports/${input.reportId}/actions`, {
      method: "POST",
      body: JSON.stringify(input),
    }),
  getNotifications: () => request<NotificationItem[]>("/api/v1/notifications"),
  markNotificationsRead: () =>
    mutate<{ updated: number }>("/api/v1/notifications/read-all", {
      method: "POST",
      body: JSON.stringify({}),
    }),
  createPost: (input: CreatePostInput) =>
    mutate<{
      post: { id: string; title: string; postType: string };
    }>(`/api/v1/communities/${input.communityId}/posts`, {
      method: "POST",
      body: JSON.stringify(input),
    }),
  getSystem: (slug: string) => request<SystemDetail>(`/api/v1/systems/${slug}`),
  getPage: (slug: string) => request<PageDetail>(`/api/v1/pages/${slug}`),
  getNode: (id: string) => request<NodeDetail>(`/api/v1/nodes/${id}`),
  getCommunities: () => request<CommunitySummary[]>("/api/v1/communities"),
  getCommunity: (slug: string) => request<CommunityDetail>(`/api/v1/communities/${slug}`),
  getPost: (id: string) => request<PostDetail>(`/api/v1/posts/${id}`),
  getProfile: (handle: string) => request<PublicProfile>(`/api/v1/profiles/${handle}`),
  search: (q: string) => request<SearchResult>(`/api/v1/search?q=${encodeURIComponent(q)}`),
  compare: (left: string, right: string) =>
    request<CompareResult>(`/api/v1/compare?left=${encodeURIComponent(left)}&right=${encodeURIComponent(right)}`),
  getAtlas: () => request<AtlasSummary>("/api/v1/atlas"),
};

export type TruthState =
  | "canonical"
  | "interpretive"
  | "speculative"
  | "contested"
  | "deprecated"
  | "comparative";

export type SystemSummary = {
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

export type LinkedItem = {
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
};

export type SystemDetail = SystemSummary & {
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
  atlasGraph: AtlasSummary["graph"];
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

export type PageDetail = {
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
  revisions: {
    id: string;
    editorDisplayName: string;
    changeSummary: string;
    createdAt: string;
  }[];
};

export type NodeDetail = {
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
  revisions: {
    id: string;
    editorDisplayName: string;
    changeSummary: string;
    createdAt: string;
  }[];
  links: LinkedItem[];
};

export type CommunitySummary = {
  id: string;
  slug: string;
  title: string;
  description: string;
  scope: string;
  postCount: number;
};

export type CommunityDetail = CommunitySummary & {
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

export type PostDetail = {
  id: string;
  title: string;
  body: string;
  postType: string;
  author: string;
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

export type PublicProfile = {
  handle: string;
  displayName: string;
  bio: string | null;
  memberships: { systemId: string; role: string }[];
};

export type SearchResult = {
  query: string;
  systems: SystemSummary[];
  pages: { slug: string; title: string }[];
  nodes: { id: string; title: string }[];
  communities: CommunitySummary[];
};

export type CompareResult = {
  left?: SystemSummary;
  right?: SystemSummary;
  dimensions: {
    label: string;
    left: string;
    right: string;
  }[];
};

export type AtlasSummary = {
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
      truthState: TruthState | "unresolved";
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

export type ModerationReport = {
  id: string;
  targetType: string;
  targetId: string;
  reasonCode: string;
  details: string | null;
  status: string;
  reporterDisplayName: string;
  createdAt: string;
};

export type NotificationItem = {
  id: string;
  notificationType: string;
  entityType: string | null;
  entityId: string | null;
  href?: string | null;
  message: string;
  readAt: string | null;
  createdAt: string;
};
