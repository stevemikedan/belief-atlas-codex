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
    pageIndex: [
      {
        id: "55555555-5555-4555-8555-555555555555",
        slug: "alt-theism-overview",
        title: "Alt-Theism Overview",
        pageType: "overview",
        truthState: "canonical",
        status: "published",
        updatedAt: "2026-03-26",
      },
      {
        id: "77777777-7777-4777-8777-777777777777",
        slug: "alt-theism-doctrine",
        title: "Alt-Theism Doctrine",
        pageType: "doctrine",
        truthState: "interpretive",
        status: "published",
        updatedAt: "2026-03-26",
      },
    ],
    featuredNodes: [
      { id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa", title: "Recursive selfhood", nodeType: "concept", truthState: "canonical" },
      { id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb", title: "Ritual memory", nodeType: "practice", truthState: "interpretive" }
    ],
    nodeIndex: [
      {
        id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
        title: "Recursive selfhood",
        nodeType: "concept",
        truthState: "canonical",
        summary: "The self as both observer and participant in belief formation.",
      },
      {
        id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
        title: "Ritual memory",
        nodeType: "practice",
        truthState: "interpretive",
        summary: "The archive of repeated forms that stabilizes interpretive identity.",
      },
    ],
    debates: [
      { id: "debate-1", title: "Does ritual create truth or reveal it?", summary: "Core debate on whether ritual has generative or descriptive authority." }
    ],
    atlasGraph: {
      totals: {
        systems: 2,
        nodes: 3,
        edges: 2,
        crossSystemEdges: 1,
      },
      systems: [
        { id: "11111111-1111-4111-8111-111111111111", slug: "alt-theism", name: "Alt-Theism", nodeCount: 2, color: "#d98324" },
        { id: "22222222-2222-4222-8222-222222222222", slug: "civic-pluralism", name: "Civic Pluralism", nodeCount: 1, color: "#2f7f6d" },
      ],
      nodes: [
        {
          id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
          slug: "recursive-selfhood",
          label: "Recursive selfhood",
          systemId: "11111111-1111-4111-8111-111111111111",
          systemSlug: "alt-theism",
          systemName: "Alt-Theism",
          nodeType: "concept",
          truthState: "canonical",
          summary: "The self as both observer and participant in belief formation.",
          degree: 2,
          crossSystemDegree: 1,
          clusterKey: "ideas",
          clusterLabel: "Claims and concepts",
          x: 20,
          y: 25,
        },
        {
          id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
          slug: "ritual-memory",
          label: "Ritual memory",
          systemId: "11111111-1111-4111-8111-111111111111",
          systemSlug: "alt-theism",
          systemName: "Alt-Theism",
          nodeType: "practice",
          truthState: "interpretive",
          summary: "The archive of repeated forms that stabilizes interpretive identity.",
          degree: 1,
          crossSystemDegree: 0,
          clusterKey: "practices",
          clusterLabel: "Practices and rituals",
          x: 32,
          y: 70,
        },
        {
          id: "cccccccc-cccc-4ccc-8ccc-cccccccccccc",
          slug: "reciprocity",
          label: "Reciprocity",
          systemId: "22222222-2222-4222-8222-222222222222",
          systemSlug: "civic-pluralism",
          systemName: "Civic Pluralism",
          nodeType: "principle",
          truthState: "canonical",
          summary: "Mutual obligation as a constraint on legitimate power.",
          degree: 1,
          crossSystemDegree: 1,
          clusterKey: "ideas",
          clusterLabel: "Claims and concepts",
          x: 72,
          y: 32,
        },
      ],
      edges: [
        { id: "link-1", sourceId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa", targetId: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb", relationship: "supports", rationale: null, crossSystem: false, weight: 3, confidence: 0.72 },
        { id: "link-2", sourceId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa", targetId: "cccccccc-cccc-4ccc-8ccc-cccccccccccc", relationship: "analogous_to", rationale: null, crossSystem: true, weight: 2, confidence: 0.58 },
      ],
      analytics: {
        bridgeNodes: [
          {
            id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
            label: "Recursive selfhood",
            systemSlug: "alt-theism",
            systemName: "Alt-Theism",
            degree: 2,
            crossSystemDegree: 1,
          },
        ],
        influentialNodes: [
          {
            id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
            label: "Recursive selfhood",
            systemSlug: "alt-theism",
            systemName: "Alt-Theism",
            degree: 2,
          },
        ],
        clusters: [
          {
            clusterKey: "ideas",
            clusterLabel: "Claims and concepts",
            nodeCount: 2,
            averageDegree: 1.5,
          },
          {
            clusterKey: "practices",
            clusterLabel: "Practices and rituals",
            nodeCount: 1,
            averageDegree: 1,
          },
        ],
      },
    },
    history: [
      {
        id: "history-alt-page-1",
        eventType: "page_revision",
        title: "Alt-Theism Overview",
        summary: "Seeded canonical overview",
        actorDisplayName: "Belief Atlas Admin",
        createdAt: "2026-03-26",
        href: "/pages/alt-theism-overview",
      },
      {
        id: "history-alt-node-1",
        eventType: "node_revision",
        title: "Recursive selfhood",
        summary: "Seeded canonical concept",
        actorDisplayName: "Belief Atlas Admin",
        createdAt: "2026-03-26",
        href: "/nodes/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
      },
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
    pageIndex: [
      {
        id: "66666666-6666-4666-8666-666666666666",
        slug: "civic-pluralism-overview",
        title: "Civic Pluralism Overview",
        pageType: "overview",
        truthState: "comparative",
        status: "published",
        updatedAt: "2026-03-26",
      },
      {
        id: "88888888-8888-4888-8888-888888888888",
        slug: "civic-pluralism-faq",
        title: "Civic Pluralism FAQ",
        pageType: "faq",
        truthState: "interpretive",
        status: "published",
        updatedAt: "2026-03-26",
      },
    ],
    featuredNodes: [
      { id: "cccccccc-cccc-4ccc-8ccc-cccccccccccc", title: "Reciprocity", nodeType: "principle", truthState: "canonical" },
      { id: "dddddddd-dddd-4ddd-8ddd-dddddddddddd", title: "Protected dissent", nodeType: "claim", truthState: "contested" }
    ],
    nodeIndex: [
      {
        id: "cccccccc-cccc-4ccc-8ccc-cccccccccccc",
        title: "Reciprocity",
        nodeType: "principle",
        truthState: "canonical",
        summary: "Mutual obligation as a constraint on legitimate power.",
      },
      {
        id: "dddddddd-dddd-4ddd-8ddd-dddddddddddd",
        title: "Protected dissent",
        nodeType: "claim",
        truthState: "contested",
        summary: "Institutions need protected channels for principled disagreement.",
      },
    ],
    debates: [
      { id: "debate-2", title: "Can pluralism defend itself without becoming coercive?", summary: "Debate on limits of tolerance and civic enforcement." }
    ],
    atlasGraph: {
      totals: {
        systems: 1,
        nodes: 2,
        edges: 1,
        crossSystemEdges: 0,
      },
      systems: [
        { id: "22222222-2222-4222-8222-222222222222", slug: "civic-pluralism", name: "Civic Pluralism", nodeCount: 2, color: "#2f7f6d" },
      ],
      nodes: [
        {
          id: "cccccccc-cccc-4ccc-8ccc-cccccccccccc",
          slug: "reciprocity",
          label: "Reciprocity",
          systemId: "22222222-2222-4222-8222-222222222222",
          systemSlug: "civic-pluralism",
          systemName: "Civic Pluralism",
          nodeType: "principle",
          truthState: "canonical",
          summary: "Mutual obligation as a constraint on legitimate power.",
          degree: 1,
          crossSystemDegree: 0,
          clusterKey: "ideas",
          clusterLabel: "Claims and concepts",
          x: 30,
          y: 30,
        },
        {
          id: "dddddddd-dddd-4ddd-8ddd-dddddddddddd",
          slug: "protected-dissent",
          label: "Protected dissent",
          systemId: "22222222-2222-4222-8222-222222222222",
          systemSlug: "civic-pluralism",
          systemName: "Civic Pluralism",
          nodeType: "claim",
          truthState: "contested",
          summary: "Institutions need protected channels for principled disagreement.",
          degree: 1,
          crossSystemDegree: 0,
          clusterKey: "ideas",
          clusterLabel: "Claims and concepts",
          x: 70,
          y: 68,
        },
      ],
      edges: [
        { id: "link-3", sourceId: "cccccccc-cccc-4ccc-8ccc-cccccccccccc", targetId: "dddddddd-dddd-4ddd-8ddd-dddddddddddd", relationship: "depends_on", rationale: null, crossSystem: false, weight: 4, confidence: 0.81 },
      ],
      analytics: {
        bridgeNodes: [],
        influentialNodes: [
          {
            id: "cccccccc-cccc-4ccc-8ccc-cccccccccccc",
            label: "Reciprocity",
            systemSlug: "civic-pluralism",
            systemName: "Civic Pluralism",
            degree: 1,
          },
          {
            id: "dddddddd-dddd-4ddd-8ddd-dddddddddddd",
            label: "Protected dissent",
            systemSlug: "civic-pluralism",
            systemName: "Civic Pluralism",
            degree: 1,
          },
        ],
        clusters: [
          {
            clusterKey: "ideas",
            clusterLabel: "Claims and concepts",
            nodeCount: 2,
            averageDegree: 1,
          },
        ],
      },
    },
    history: [
      {
        id: "history-civic-page-1",
        eventType: "page_revision",
        title: "Civic Pluralism Overview",
        summary: "Seeded comparative overview",
        actorDisplayName: "Belief Atlas Admin",
        createdAt: "2026-03-26",
        href: "/pages/civic-pluralism-overview",
      },
      {
        id: "history-civic-node-1",
        eventType: "node_revision",
        title: "Protected dissent",
        summary: "Seeded protected dissent claim",
        actorDisplayName: "Mira",
        createdAt: "2026-03-26",
        href: "/nodes/dddddddd-dddd-4ddd-8ddd-dddddddddddd",
      },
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
  },
  {
    id: "77777777-7777-4777-8777-777777777777",
    slug: "alt-theism-doctrine",
    title: "Alt-Theism Doctrine",
    body: "Alt-Theist doctrine frames ritual recursion as a means of stabilizing interpretive continuity without collapsing disagreement.",
    pageType: "doctrine",
    truthState: "interpretive",
    status: "published",
    updatedAt: "2026-03-26",
    system: {
      id: "11111111-1111-4111-8111-111111111111",
      slug: "alt-theism",
      name: "Alt-Theism"
    },
    revisions: [
      {
        id: "rev-page-3",
        editorDisplayName: "Anika",
        changeSummary: "Seeded doctrine page",
        createdAt: "2026-03-26",
      },
    ],
  },
  {
    id: "88888888-8888-4888-8888-888888888888",
    slug: "civic-pluralism-faq",
    title: "Civic Pluralism FAQ",
    body: "A compact orientation to civic pluralism, institutional restraint, and how disagreement is treated inside the system.",
    pageType: "faq",
    truthState: "interpretive",
    status: "published",
    updatedAt: "2026-03-26",
    system: {
      id: "22222222-2222-4222-8222-222222222222",
      slug: "civic-pluralism",
      name: "Civic Pluralism"
    },
    revisions: [
      {
        id: "rev-page-4",
        editorDisplayName: "Mira",
        changeSummary: "Seeded FAQ page",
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
      {
        id: "link-1",
        nodeId: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
        slug: "ritual-memory",
        title: "Ritual memory",
        type: "practice",
        truthState: "interpretive",
        systemSlug: "alt-theism",
        systemName: "Alt-Theism",
        crossSystem: false,
        relationship: "supports",
        rationale: null,
        weight: 3,
        confidence: 0.72,
      },
      {
        id: "link-2",
        nodeId: "cccccccc-cccc-4ccc-8ccc-cccccccccccc",
        slug: "reciprocity",
        title: "Reciprocity",
        type: "principle",
        truthState: "canonical",
        systemSlug: "civic-pluralism",
        systemName: "Civic Pluralism",
        crossSystem: true,
        relationship: "analogous_to",
        rationale: null,
        weight: 2,
        confidence: 0.58,
      },
    ]
  },
  {
    id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
    slug: "ritual-memory",
    title: "Ritual memory",
    summary: "The archive of repeated forms that stabilizes interpretive identity.",
    body: "A practice-level node describing how repeated ritual forms preserve memory without always becoming formal doctrine.",
    nodeType: "practice",
    truthState: "interpretive",
    status: "published",
    system: {
      id: "11111111-1111-4111-8111-111111111111",
      slug: "alt-theism",
      name: "Alt-Theism"
    },
    revisions: [
      {
        id: "rev-node-ritual-memory",
        editorDisplayName: "Anika",
        changeSummary: "Seeded ritual memory practice",
        createdAt: "2026-03-26",
      },
    ],
    links: [
      {
        id: "link-4",
        nodeId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
        slug: "recursive-selfhood",
        title: "Recursive selfhood",
        type: "concept",
        truthState: "canonical",
        systemSlug: "alt-theism",
        systemName: "Alt-Theism",
        crossSystem: false,
        relationship: "supports",
        rationale: null,
        weight: 3,
        confidence: 0.72,
      },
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
      {
        id: "link-3",
        nodeId: "dddddddd-dddd-4ddd-8ddd-dddddddddddd",
        slug: "protected-dissent",
        title: "Protected dissent",
        type: "claim",
        truthState: "contested",
        systemSlug: "civic-pluralism",
        systemName: "Civic Pluralism",
        crossSystem: false,
        relationship: "depends_on",
        rationale: null,
        weight: 4,
        confidence: 0.81,
      },
    ]
  },
  {
    id: "dddddddd-dddd-4ddd-8ddd-dddddddddddd",
    slug: "protected-dissent",
    title: "Protected dissent",
    summary: "Institutions need protected channels for principled disagreement.",
    body: "A claim that legitimate plural institutions must preserve dissent channels even when consensus is politically costly.",
    nodeType: "claim",
    truthState: "contested",
    status: "published",
    system: {
      id: "22222222-2222-4222-8222-222222222222",
      slug: "civic-pluralism",
      name: "Civic Pluralism"
    },
    revisions: [
      {
        id: "rev-node-protected-dissent",
        editorDisplayName: "Mira",
        changeSummary: "Seeded protected dissent claim",
        createdAt: "2026-03-26",
      },
    ],
    links: [
      {
        id: "link-5",
        nodeId: "cccccccc-cccc-4ccc-8ccc-cccccccccccc",
        slug: "reciprocity",
        title: "Reciprocity",
        type: "principle",
        truthState: "canonical",
        systemSlug: "civic-pluralism",
        systemName: "Civic Pluralism",
        crossSystem: false,
        relationship: "depends_on",
        rationale: null,
        weight: 4,
        confidence: 0.81,
      },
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
  ],
  graph: {
    totals: {
      systems: 2,
      nodes: 4,
      edges: 3,
      crossSystemEdges: 1,
    },
    systems: [
      {
        id: "11111111-1111-4111-8111-111111111111",
        slug: "alt-theism",
        name: "Alt-Theism",
        nodeCount: 2,
        color: "#d98324",
      },
      {
        id: "22222222-2222-4222-8222-222222222222",
        slug: "civic-pluralism",
        name: "Civic Pluralism",
        nodeCount: 2,
        color: "#2f7f6d",
      },
    ],
    nodes: [
      {
        id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
        slug: "recursive-selfhood",
        label: "Recursive selfhood",
        systemId: "11111111-1111-4111-8111-111111111111",
        systemSlug: "alt-theism",
        systemName: "Alt-Theism",
        nodeType: "concept",
        truthState: "canonical",
        summary: "The self as both observer and participant in belief formation.",
        degree: 2,
        crossSystemDegree: 1,
        clusterKey: "ideas",
        clusterLabel: "Claims and concepts",
        x: 20,
        y: 22,
      },
      {
        id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
        slug: "ritual-memory",
        label: "Ritual memory",
        systemId: "11111111-1111-4111-8111-111111111111",
        systemSlug: "alt-theism",
        systemName: "Alt-Theism",
        nodeType: "practice",
        truthState: "interpretive",
        summary: "The archive of repeated forms that stabilizes interpretive identity.",
        degree: 1,
        crossSystemDegree: 0,
        clusterKey: "practices",
        clusterLabel: "Practices and rituals",
        x: 34,
        y: 70,
      },
      {
        id: "cccccccc-cccc-4ccc-8ccc-cccccccccccc",
        slug: "reciprocity",
        label: "Reciprocity",
        systemId: "22222222-2222-4222-8222-222222222222",
        systemSlug: "civic-pluralism",
        systemName: "Civic Pluralism",
        nodeType: "principle",
        truthState: "canonical",
        summary: "Mutual obligation as a constraint on legitimate power.",
        degree: 2,
        crossSystemDegree: 1,
        clusterKey: "ideas",
        clusterLabel: "Claims and concepts",
        x: 68,
        y: 30,
      },
      {
        id: "dddddddd-dddd-4ddd-8ddd-dddddddddddd",
        slug: "protected-dissent",
        label: "Protected dissent",
        systemId: "22222222-2222-4222-8222-222222222222",
        systemSlug: "civic-pluralism",
        systemName: "Civic Pluralism",
        nodeType: "claim",
        truthState: "contested",
        summary: "Institutions need protected channels for principled disagreement.",
        degree: 1,
        crossSystemDegree: 0,
        clusterKey: "ideas",
        clusterLabel: "Claims and concepts",
        x: 82,
        y: 68,
      },
    ],
    edges: [
      {
        id: "link-1",
        sourceId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
        targetId: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
        relationship: "supports",
        rationale: null,
        crossSystem: false,
        weight: 3,
        confidence: 0.72,
      },
      {
        id: "link-2",
        sourceId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
        targetId: "cccccccc-cccc-4ccc-8ccc-cccccccccccc",
        relationship: "analogous_to",
        rationale: null,
        crossSystem: true,
        weight: 2,
        confidence: 0.58,
      },
      {
        id: "link-3",
        sourceId: "cccccccc-cccc-4ccc-8ccc-cccccccccccc",
        targetId: "dddddddd-dddd-4ddd-8ddd-dddddddddddd",
        relationship: "depends_on",
        rationale: null,
        crossSystem: false,
        weight: 4,
        confidence: 0.81,
      },
    ],
    analytics: {
      bridgeNodes: [
        {
          id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
          label: "Recursive selfhood",
          systemSlug: "alt-theism",
          systemName: "Alt-Theism",
          degree: 2,
          crossSystemDegree: 1,
        },
        {
          id: "cccccccc-cccc-4ccc-8ccc-cccccccccccc",
          label: "Reciprocity",
          systemSlug: "civic-pluralism",
          systemName: "Civic Pluralism",
          degree: 2,
          crossSystemDegree: 1,
        },
      ],
      influentialNodes: [
        {
          id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
          label: "Recursive selfhood",
          systemSlug: "alt-theism",
          systemName: "Alt-Theism",
          degree: 2,
        },
        {
          id: "cccccccc-cccc-4ccc-8ccc-cccccccccccc",
          label: "Reciprocity",
          systemSlug: "civic-pluralism",
          systemName: "Civic Pluralism",
          degree: 2,
        },
      ],
      clusters: [
        {
          clusterKey: "ideas",
          clusterLabel: "Claims and concepts",
          nodeCount: 3,
          averageDegree: 1.7,
        },
        {
          clusterKey: "practices",
          clusterLabel: "Practices and rituals",
          nodeCount: 1,
          averageDegree: 1,
        },
      ],
    },
  },
};
