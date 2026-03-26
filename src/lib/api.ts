export type ApiEnvelope<T> = {
  data: T;
  meta?: Record<string, unknown>;
};

async function request<T>(path: string): Promise<T> {
  const response = await fetch(path);
  if (!response.ok) {
    throw new Error(`Request failed: ${response.status}`);
  }

  const json = (await response.json()) as ApiEnvelope<T>;
  return json.data;
}

export const api = {
  getFeaturedSystems: () =>
    request<{ systems: SystemSummary[] }>("/api/v1/systems/featured"),
  getSystems: () => request<SystemSummary[]>("/api/v1/systems"),
  getSystem: (slug: string) => request<SystemDetail>(`/api/v1/systems/${slug}`),
  getPage: (slug: string) => request<PageDetail>(`/api/v1/pages/${slug}`),
  getNode: (id: string) => request<NodeDetail>(`/api/v1/nodes/${id}`),
  getCommunities: () => request<CommunitySummary[]>("/api/v1/communities"),
  getCommunity: (slug: string) => request<CommunityDetail>(`/api/v1/communities/${slug}`),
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
  title: string;
  type: string;
  relationship: string;
};

export type SystemDetail = SystemSummary & {
  canonicalSummary: string;
  originStory: string;
  governanceModel: string;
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
  featuredNodes: {
    id: string;
    title: string;
    nodeType: string;
    truthState: TruthState;
  }[];
  debates: {
    id: string;
    title: string;
    summary: string;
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
  slug: string;
  title: string;
  body: string;
  pageType: string;
  truthState: TruthState;
  updatedAt: string;
  system: {
    slug: string;
    name: string;
  };
};

export type NodeDetail = {
  id: string;
  title: string;
  body: string;
  nodeType: string;
  truthState: TruthState;
  system: {
    slug: string;
    name: string;
  };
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
  posts: {
    id: string;
    title: string;
    excerpt: string;
    author: string;
  }[];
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
};
