import type {
  AtlasSummaryRecord,
  CommunityDetailRecord,
  NodeRecord,
  PageRecord,
  SystemDetailRecord,
} from "./content-types";

export const systems: SystemDetailRecord[] = [
  {
    id: "11111111-1111-4111-8111-111111111111",
    slug: "alt-theism",
    name: "Alt-Theism",
    subtitle: "A recursive spiritual framework",
    description: "Builds a layered worldview from self-reflection, ritual, and comparative metaphysics.",
    systemType: "hybrid",
    status: "active",
    visibility: "public",
    truthState: "canonical",
    canonicalSummary: "Alt-Theism treats belief as a layered atlas of practices, claims, and interpretive branches.",
    originStory: "Alt-Theism emerged from attempts to reconcile ritual continuity with a modern, recursive theory of meaning.",
    governanceModel: "founder-stewarded",
    viewerFollowing: false,
    featuredNodeTitles: ["Recursive selfhood", "Ritual memory", "Comparative ethics"],
    stats: {
      pages: 12,
      nodes: 47,
      communities: 2,
      followers: 184
    },
    featuredPages: [
      { slug: "alt-theism-overview", title: "Overview", pageType: "overview", truthState: "canonical" },
      { slug: "alt-theism-doctrine", title: "Doctrine", pageType: "doctrine", truthState: "interpretive" }
    ],
    featuredNodes: [
      { id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa", title: "Recursive selfhood", nodeType: "concept", truthState: "canonical" },
      { id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb", title: "Ritual memory", nodeType: "practice", truthState: "interpretive" }
    ],
    debates: [
      { id: "debate-1", title: "Does ritual create truth or reveal it?", summary: "Core debate on whether ritual has generative or descriptive authority." }
    ],
    branches: [],
    community: {
      slug: "alt-theism-forum",
      title: "Alt-Theism Forum",
      postCount: 28
    },
    atlasSnapshot: [
      { label: "Affinity", value: "Regional clusters in North America" },
      { label: "Historical", value: "Annotated roots across South Asia" }
    ]
  },
  {
    id: "22222222-2222-4222-8222-222222222222",
    slug: "civic-pluralism",
    name: "Civic Pluralism",
    subtitle: "A public ethics of overlap and coexistence",
    description: "Frames political belonging around negotiated pluralism, civic duty, and institutional humility.",
    systemType: "political",
    status: "active",
    visibility: "public",
    truthState: "comparative",
    canonicalSummary: "Civic Pluralism treats shared life as an ongoing negotiation across irreducible differences.",
    originStory: "It grew from attempts to formalize coexistence in multi-belief democratic societies.",
    governanceModel: "editorial council",
    viewerFollowing: false,
    featuredNodeTitles: ["Reciprocity", "Institutional restraint", "Protected dissent"],
    stats: {
      pages: 9,
      nodes: 31,
      communities: 1,
      followers: 121
    },
    featuredPages: [
      { slug: "civic-pluralism-overview", title: "Overview", pageType: "overview", truthState: "comparative" },
      { slug: "civic-pluralism-faq", title: "FAQ", pageType: "faq", truthState: "interpretive" }
    ],
    featuredNodes: [
      { id: "cccccccc-cccc-4ccc-8ccc-cccccccccccc", title: "Reciprocity", nodeType: "principle", truthState: "canonical" },
      { id: "dddddddd-dddd-4ddd-8ddd-dddddddddddd", title: "Protected dissent", nodeType: "claim", truthState: "contested" }
    ],
    debates: [
      { id: "debate-2", title: "Can pluralism defend itself without becoming coercive?", summary: "Debate on limits of tolerance and civic enforcement." }
    ],
    branches: [],
    community: {
      slug: "civic-pluralism-hall",
      title: "Civic Pluralism Hall",
      postCount: 16
    },
    atlasSnapshot: [
      { label: "Activity", value: "Discussion peaks in university cities" },
      { label: "Research", value: "Growing imported dataset coverage" }
    ]
  }
];

export const pages: PageRecord[] = [
  {
    id: "55555555-5555-4555-8555-555555555555",
    slug: "alt-theism-overview",
    title: "Alt-Theism Overview",
    body: "Alt-Theism begins with the claim that beliefs form navigable structures rather than isolated propositions. Ritual, memory, and interpretation stabilize those structures over time.",
    pageType: "overview",
    truthState: "canonical",
    status: "published",
    updatedAt: "2026-03-26",
    system: {
      id: "11111111-1111-4111-8111-111111111111",
      slug: "alt-theism",
      name: "Alt-Theism"
    },
    revisions: [
      {
        id: "rev-page-1",
        editorDisplayName: "Belief Atlas Admin",
        changeSummary: "Seeded canonical overview",
        createdAt: "2026-03-26",
      },
    ],
  },
  {
    id: "66666666-6666-4666-8666-666666666666",
    slug: "civic-pluralism-overview",
    title: "Civic Pluralism Overview",
    body: "Civic Pluralism argues that legitimacy arises from institutions capable of protecting coexistence without flattening difference.",
    pageType: "overview",
    truthState: "comparative",
    status: "published",
    updatedAt: "2026-03-26",
    system: {
      id: "22222222-2222-4222-8222-222222222222",
      slug: "civic-pluralism",
      name: "Civic Pluralism"
    },
    revisions: [
      {
        id: "rev-page-2",
        editorDisplayName: "Belief Atlas Admin",
        changeSummary: "Seeded comparative overview",
        createdAt: "2026-03-26",
      },
    ],
  }
];

export const nodes: NodeRecord[] = [
  {
    id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    slug: "recursive-selfhood",
    title: "Recursive selfhood",
    summary: "The self as both observer and participant in belief formation.",
    body: "A concept describing the self as both observer and participant in belief formation.",
    nodeType: "concept",
    truthState: "canonical",
    status: "published",
    system: {
      id: "11111111-1111-4111-8111-111111111111",
      slug: "alt-theism",
      name: "Alt-Theism"
    },
    revisions: [
      {
        id: "rev-node-1",
        editorDisplayName: "Belief Atlas Admin",
        changeSummary: "Seeded canonical concept",
        createdAt: "2026-03-26",
      },
    ],
    links: [
      { id: "link-1", title: "Ritual memory", type: "practice", relationship: "supports" },
      { id: "link-2", title: "Reciprocity", type: "principle", relationship: "analogous_to" }
    ]
  },
  {
    id: "cccccccc-cccc-4ccc-8ccc-cccccccccccc",
    slug: "reciprocity",
    title: "Reciprocity",
    summary: "Mutual obligation as a constraint on legitimate power.",
    body: "A principle that mutual obligation constrains legitimate power in plural settings.",
    nodeType: "principle",
    truthState: "canonical",
    status: "published",
    system: {
      id: "22222222-2222-4222-8222-222222222222",
      slug: "civic-pluralism",
      name: "Civic Pluralism"
    },
    revisions: [
      {
        id: "rev-node-2",
        editorDisplayName: "Belief Atlas Admin",
        changeSummary: "Seeded principle node",
        createdAt: "2026-03-26",
      },
    ],
    links: [
      { id: "link-3", title: "Protected dissent", type: "claim", relationship: "depends_on" }
    ]
  }
];

export const communities: CommunityDetailRecord[] = [
  {
    id: "33333333-3333-4333-8333-333333333333",
    slug: "alt-theism-forum",
    title: "Alt-Theism Forum",
    description: "Discussion around practice, canon revisions, and branch interpretation.",
    scope: "system",
    postCount: 28,
    followerCount: 72,
    viewerFollowing: false,
    posts: [
      { id: "post-1", title: "How should ritual memory be edited?", excerpt: "Debating whether ritual descriptions belong in canon or commentary.", author: "Anika", authorHandle: "anika", score: 4 },
      { id: "post-2", title: "Branching doctrine or core revision?", excerpt: "A thread on when a new interpretation becomes a new branch.", author: "Jules", authorHandle: "jules", score: 2 }
    ]
  },
  {
    id: "44444444-4444-4444-8444-444444444444",
    slug: "civic-pluralism-hall",
    title: "Civic Pluralism Hall",
    description: "Debates and comparative discussion around public ethics and institutions.",
    scope: "system",
    postCount: 16,
    followerCount: 41,
    viewerFollowing: false,
    posts: [
      { id: "post-3", title: "Tolerance and enforcement thresholds", excerpt: "Where should institutions draw lines without losing legitimacy?", author: "Mira", authorHandle: "mira", score: 1 }
    ]
  }
];

export const atlas: AtlasSummaryRecord = {
  highlights: [
    {
      region: "North America",
      signal: "High self-reported affinity for hybrid metaphysical systems in urban clusters.",
      provenance: "self_reported"
    },
    {
      region: "South Asia",
      signal: "Historical annotation ties ritual lineages to contemporary interpretive branches.",
      provenance: "historical_annotation"
    },
    {
      region: "Western Europe",
      signal: "Research and discussion activity concentrate around comparative political systems.",
      provenance: "discussion_activity"
    }
  ]
};
