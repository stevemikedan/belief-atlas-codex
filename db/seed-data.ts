export const seedIds = {
  users: {
    admin: "00000000-0000-4000-8000-000000000001",
    anika: "00000000-0000-4000-8000-000000000002",
    jules: "00000000-0000-4000-8000-000000000003",
    mira: "00000000-0000-4000-8000-000000000004",
  },
  systems: {
    altTheism: "11111111-1111-4111-8111-111111111111",
    civicPluralism: "22222222-2222-4222-8222-222222222222",
    altTheismReform: "99999999-9999-4999-8999-999999999999",
  },
  communities: {
    altTheismForum: "33333333-3333-4333-8333-333333333333",
    civicPluralismHall: "44444444-4444-4444-8444-444444444444",
    altTheismReformCircle: "88888888-8888-4888-8888-888888888888",
  },
  pages: {
    altTheismOverview: "55555555-5555-4555-8555-555555555555",
    civicPluralismOverview: "66666666-6666-4666-8666-666666666666",
    altTheismReformOverview: "77777777-7777-4777-8777-777777777777",
  },
  nodes: {
    recursiveSelfhood: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    ritualMemory: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
    reciprocity: "cccccccc-cccc-4ccc-8ccc-cccccccccccc",
    protectedDissent: "dddddddd-dddd-4ddd-8ddd-dddddddddddd",
    ritualBoundary: "eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee",
  },
  posts: {
    ritualMemoryEdit: "10000000-0000-4000-8000-000000000001",
    branchingDoctrine: "10000000-0000-4000-8000-000000000002",
    toleranceThresholds: "10000000-0000-4000-8000-000000000003",
  },
  comments: {
    editorialFraming: "11000000-0000-4000-8000-000000000001",
    branchReply: "11000000-0000-4000-8000-000000000002",
  },
  reports: {
    branchClaimReview: "15000000-0000-4000-8000-000000000001",
  },
  notifications: {
    adminReply: "17000000-0000-4000-8000-000000000001",
    miraModeration: "17000000-0000-4000-8000-000000000002",
    julesBranch: "17000000-0000-4000-8000-000000000003",
  },
} as const;

const timestamps = {
  march24: new Date("2026-03-24T14:00:00.000Z"),
  march25: new Date("2026-03-25T14:00:00.000Z"),
  march26: new Date("2026-03-26T14:00:00.000Z"),
  march27: new Date("2026-03-27T14:00:00.000Z"),
};

export const seedUsers = [
  {
    id: seedIds.users.admin,
    email: "admin@beliefatlas.local",
    passwordHash: "development-only",
    platformRole: "admin" as const,
    lastLoginAt: timestamps.march27,
  },
  {
    id: seedIds.users.anika,
    email: "anika@beliefatlas.local",
    passwordHash: "development-only",
    platformRole: "user" as const,
    lastLoginAt: timestamps.march26,
  },
  {
    id: seedIds.users.jules,
    email: "jules@beliefatlas.local",
    passwordHash: "development-only",
    platformRole: "user" as const,
    lastLoginAt: timestamps.march26,
  },
  {
    id: seedIds.users.mira,
    email: "mira@beliefatlas.local",
    passwordHash: "development-only",
    platformRole: "user" as const,
    lastLoginAt: timestamps.march25,
  },
];

export const seedProfiles = [
  {
    userId: seedIds.users.admin,
    handle: "atlasadmin",
    displayName: "Belief Atlas Admin",
    bio: "Platform steward and canonical editor for the initial Belief Atlas seed.",
    allowGeoAffinity: false,
    geoPrecision: "region",
  },
  {
    userId: seedIds.users.anika,
    handle: "anika",
    displayName: "Anika",
    bio: "Editorial participant focused on ritual framing and canon boundaries.",
    allowGeoAffinity: true,
    geoPrecision: "city",
  },
  {
    userId: seedIds.users.jules,
    handle: "jules",
    displayName: "Jules",
    bio: "Branch steward tracking splinter interpretations and revision history.",
    allowGeoAffinity: false,
    geoPrecision: "region",
  },
  {
    userId: seedIds.users.mira,
    handle: "mira",
    displayName: "Mira",
    bio: "Political theory contributor focused on pluralism and institutional limits.",
    allowGeoAffinity: true,
    geoPrecision: "region",
  },
];

export const seedSystems = [
  {
    id: seedIds.systems.altTheism,
    slug: "alt-theism",
    name: "Alt-Theism",
    subtitle: "A recursive spiritual framework",
    description:
      "Builds a layered worldview from self-reflection, ritual, and comparative metaphysics.",
    founderUserId: seedIds.users.admin,
    status: "active" as const,
    visibility: "public" as const,
    systemType: "hybrid" as const,
    canonicalSummary:
      "Alt-Theism treats belief as a layered atlas of practices, claims, and interpretive branches.",
    originStory:
      "Alt-Theism emerged from attempts to reconcile ritual continuity with a modern, recursive theory of meaning.",
    governanceModel: "founder-stewarded",
  },
  {
    id: seedIds.systems.civicPluralism,
    slug: "civic-pluralism",
    name: "Civic Pluralism",
    subtitle: "A public ethics of overlap and coexistence",
    description:
      "Frames political belonging around negotiated pluralism, civic duty, and institutional humility.",
    founderUserId: seedIds.users.admin,
    status: "active" as const,
    visibility: "public" as const,
    systemType: "political" as const,
    canonicalSummary:
      "Civic Pluralism treats shared life as an ongoing negotiation across irreducible differences.",
    originStory:
      "It grew from attempts to formalize coexistence in multi-belief democratic societies.",
    governanceModel: "editorial council",
  },
  {
    id: seedIds.systems.altTheismReform,
    slug: "alt-theism-reform",
    name: "Alt-Theism Reform",
    subtitle: "A branch emphasizing tighter editorial boundaries",
    description:
      "A reformist branch that narrows ritual canon and promotes more explicit stewardship review.",
    founderUserId: seedIds.users.jules,
    status: "active" as const,
    visibility: "public" as const,
    systemType: "hybrid" as const,
    canonicalSummary:
      "Alt-Theism Reform formalizes a branch that distinguishes ritual archive from canonical doctrine.",
    originStory:
      "It emerged after prolonged debate over whether ritual memory should be interpreted as doctrine or commentary.",
    governanceModel: "editorial steward",
  },
];

export const seedMemberships = [
  {
    id: "50000000-0000-4000-8000-000000000001",
    systemId: seedIds.systems.altTheism,
    userId: seedIds.users.admin,
    role: "steward" as const,
  },
  {
    id: "50000000-0000-4000-8000-000000000002",
    systemId: seedIds.systems.civicPluralism,
    userId: seedIds.users.admin,
    role: "steward" as const,
  },
  {
    id: "50000000-0000-4000-8000-000000000003",
    systemId: seedIds.systems.altTheism,
    userId: seedIds.users.anika,
    role: "editor" as const,
  },
  {
    id: "50000000-0000-4000-8000-000000000004",
    systemId: seedIds.systems.altTheismReform,
    userId: seedIds.users.jules,
    role: "steward" as const,
  },
  {
    id: "50000000-0000-4000-8000-000000000005",
    systemId: seedIds.systems.civicPluralism,
    userId: seedIds.users.mira,
    role: "contributor" as const,
  },
];

export const seedPages = [
  {
    id: seedIds.pages.altTheismOverview,
    systemId: seedIds.systems.altTheism,
    slug: "alt-theism-overview",
    title: "Alt-Theism Overview",
    pageType: "overview" as const,
    body:
      "Alt-Theism begins with the claim that beliefs form navigable structures rather than isolated propositions. Ritual, memory, and interpretation stabilize those structures over time.",
    status: "published" as const,
    truthState: "canonical" as const,
    authoredBy: seedIds.users.admin,
    updatedBy: seedIds.users.admin,
    publishedAt: timestamps.march26,
  },
  {
    id: seedIds.pages.civicPluralismOverview,
    systemId: seedIds.systems.civicPluralism,
    slug: "civic-pluralism-overview",
    title: "Civic Pluralism Overview",
    pageType: "overview" as const,
    body:
      "Civic Pluralism argues that legitimacy arises from institutions capable of protecting coexistence without flattening difference.",
    status: "published" as const,
    truthState: "comparative" as const,
    authoredBy: seedIds.users.admin,
    updatedBy: seedIds.users.mira,
    publishedAt: timestamps.march26,
  },
  {
    id: seedIds.pages.altTheismReformOverview,
    systemId: seedIds.systems.altTheismReform,
    slug: "alt-theism-reform-overview",
    title: "Alt-Theism Reform Overview",
    pageType: "overview" as const,
    body:
      "Alt-Theism Reform narrows canonical doctrine and relocates contested ritual memory to an explicitly interpretive archive.",
    status: "published" as const,
    truthState: "interpretive" as const,
    authoredBy: seedIds.users.jules,
    updatedBy: seedIds.users.jules,
    publishedAt: timestamps.march27,
  },
];

export const seedNodes = [
  {
    id: seedIds.nodes.recursiveSelfhood,
    systemId: seedIds.systems.altTheism,
    nodeType: "concept" as const,
    slug: "recursive-selfhood",
    title: "Recursive selfhood",
    summary: "The self as both observer and participant in belief formation.",
    body: "A concept describing the self as both observer and participant in belief formation.",
    truthState: "canonical" as const,
    status: "published" as const,
    createdBy: seedIds.users.admin,
    updatedBy: seedIds.users.admin,
  },
  {
    id: seedIds.nodes.ritualMemory,
    systemId: seedIds.systems.altTheism,
    nodeType: "practice" as const,
    slug: "ritual-memory",
    title: "Ritual memory",
    summary: "The archive of repeated forms that stabilizes interpretive identity.",
    body:
      "A practice-level node describing how repeated ritual forms preserve memory without always becoming formal doctrine.",
    truthState: "interpretive" as const,
    status: "published" as const,
    createdBy: seedIds.users.anika,
    updatedBy: seedIds.users.anika,
  },
  {
    id: seedIds.nodes.reciprocity,
    systemId: seedIds.systems.civicPluralism,
    nodeType: "principle" as const,
    slug: "reciprocity",
    title: "Reciprocity",
    summary: "Mutual obligation as a constraint on legitimate power.",
    body:
      "A principle that mutual obligation constrains legitimate power in plural settings.",
    truthState: "canonical" as const,
    status: "published" as const,
    createdBy: seedIds.users.mira,
    updatedBy: seedIds.users.mira,
  },
  {
    id: seedIds.nodes.protectedDissent,
    systemId: seedIds.systems.civicPluralism,
    nodeType: "claim" as const,
    slug: "protected-dissent",
    title: "Protected dissent",
    summary: "Institutions need protected channels for principled disagreement.",
    body:
      "A claim that legitimate plural institutions must preserve dissent channels even when consensus is politically costly.",
    truthState: "contested" as const,
    status: "published" as const,
    createdBy: seedIds.users.mira,
    updatedBy: seedIds.users.admin,
  },
  {
    id: seedIds.nodes.ritualBoundary,
    systemId: seedIds.systems.altTheismReform,
    nodeType: "interpretation" as const,
    slug: "ritual-boundary",
    title: "Ritual boundary",
    summary: "A branch node defining which rituals can enter formal canon.",
    body:
      "A branch interpretation arguing that ritual memory must pass a tighter review threshold before entering canonical doctrine.",
    truthState: "interpretive" as const,
    status: "published" as const,
    createdBy: seedIds.users.jules,
    updatedBy: seedIds.users.jules,
  },
];

export const seedRevisions = [
  {
    id: "90000000-0000-4000-8000-000000000001",
    targetType: "page",
    targetId: seedIds.pages.altTheismOverview,
    editorId: seedIds.users.admin,
    changeSummary: "Seeded canonical overview",
    bodySnapshot: seedPages[0].body,
    metadataSnapshot: { title: seedPages[0].title, truthState: seedPages[0].truthState },
    createdAt: timestamps.march26,
  },
  {
    id: "90000000-0000-4000-8000-000000000002",
    targetType: "page",
    targetId: seedIds.pages.civicPluralismOverview,
    editorId: seedIds.users.mira,
    changeSummary: "Seeded comparative overview",
    bodySnapshot: seedPages[1].body,
    metadataSnapshot: { title: seedPages[1].title, truthState: seedPages[1].truthState },
    createdAt: timestamps.march26,
  },
  {
    id: "90000000-0000-4000-8000-000000000003",
    targetType: "page",
    targetId: seedIds.pages.altTheismReformOverview,
    editorId: seedIds.users.jules,
    changeSummary: "Seeded branch overview",
    bodySnapshot: seedPages[2].body,
    metadataSnapshot: { title: seedPages[2].title, truthState: seedPages[2].truthState },
    createdAt: timestamps.march27,
  },
  {
    id: "90000000-0000-4000-8000-000000000004",
    targetType: "node",
    targetId: seedIds.nodes.recursiveSelfhood,
    editorId: seedIds.users.admin,
    changeSummary: "Seeded canonical concept",
    bodySnapshot: seedNodes[0].body,
    metadataSnapshot: { title: seedNodes[0].title, truthState: seedNodes[0].truthState },
    createdAt: timestamps.march26,
  },
  {
    id: "90000000-0000-4000-8000-000000000005",
    targetType: "node",
    targetId: seedIds.nodes.ritualMemory,
    editorId: seedIds.users.anika,
    changeSummary: "Seeded ritual archive node",
    bodySnapshot: seedNodes[1].body,
    metadataSnapshot: { title: seedNodes[1].title, truthState: seedNodes[1].truthState },
    createdAt: timestamps.march26,
  },
  {
    id: "90000000-0000-4000-8000-000000000006",
    targetType: "node",
    targetId: seedIds.nodes.reciprocity,
    editorId: seedIds.users.mira,
    changeSummary: "Seeded principle node",
    bodySnapshot: seedNodes[2].body,
    metadataSnapshot: { title: seedNodes[2].title, truthState: seedNodes[2].truthState },
    createdAt: timestamps.march26,
  },
  {
    id: "90000000-0000-4000-8000-000000000007",
    targetType: "node",
    targetId: seedIds.nodes.protectedDissent,
    editorId: seedIds.users.admin,
    changeSummary: "Seeded contested claim",
    bodySnapshot: seedNodes[3].body,
    metadataSnapshot: { title: seedNodes[3].title, truthState: seedNodes[3].truthState },
    createdAt: timestamps.march26,
  },
  {
    id: "90000000-0000-4000-8000-000000000008",
    targetType: "node",
    targetId: seedIds.nodes.ritualBoundary,
    editorId: seedIds.users.jules,
    changeSummary: "Seeded branch interpretation",
    bodySnapshot: seedNodes[4].body,
    metadataSnapshot: { title: seedNodes[4].title, truthState: seedNodes[4].truthState },
    createdAt: timestamps.march27,
  },
];

export const seedLinks = [
  {
    id: "91000000-0000-4000-8000-000000000001",
    sourceEntityType: "node",
    sourceEntityId: seedIds.nodes.recursiveSelfhood,
    targetEntityType: "node",
    targetEntityId: seedIds.nodes.ritualMemory,
    linkType: "supports" as const,
    rationale: "Ritual memory stabilizes recursive selfhood in practice.",
    createdBy: seedIds.users.admin,
  },
  {
    id: "91000000-0000-4000-8000-000000000002",
    sourceEntityType: "node",
    sourceEntityId: seedIds.nodes.recursiveSelfhood,
    targetEntityType: "node",
    targetEntityId: seedIds.nodes.reciprocity,
    linkType: "analogous_to" as const,
    rationale: "Both concepts constrain how identity persists through relational obligations.",
    createdBy: seedIds.users.admin,
  },
  {
    id: "91000000-0000-4000-8000-000000000003",
    sourceEntityType: "node",
    sourceEntityId: seedIds.nodes.reciprocity,
    targetEntityType: "node",
    targetEntityId: seedIds.nodes.protectedDissent,
    linkType: "depends_on" as const,
    rationale: "Reciprocity depends on protected channels for disagreement.",
    createdBy: seedIds.users.mira,
  },
  {
    id: "91000000-0000-4000-8000-000000000004",
    sourceEntityType: "node",
    sourceEntityId: seedIds.nodes.ritualBoundary,
    targetEntityType: "node",
    targetEntityId: seedIds.nodes.ritualMemory,
    linkType: "critiques" as const,
    rationale: "The branch questions whether ritual memory should directly shape canon.",
    createdBy: seedIds.users.jules,
  },
];

export const seedCommunities = [
  {
    id: seedIds.communities.altTheismForum,
    slug: "alt-theism-forum",
    title: "Alt-Theism Forum",
    description: "Discussion around practice, canon revisions, and branch interpretation.",
    scopeType: "system",
    scopeId: seedIds.systems.altTheism,
    createdBy: seedIds.users.admin,
    visibility: "public" as const,
  },
  {
    id: seedIds.communities.civicPluralismHall,
    slug: "civic-pluralism-hall",
    title: "Civic Pluralism Hall",
    description: "Debates and comparative discussion around public ethics and institutions.",
    scopeType: "system",
    scopeId: seedIds.systems.civicPluralism,
    createdBy: seedIds.users.admin,
    visibility: "public" as const,
  },
  {
    id: seedIds.communities.altTheismReformCircle,
    slug: "alt-theism-reform-circle",
    title: "Alt-Theism Reform Circle",
    description: "A branch forum for canon review, critique, and stewardship proposals.",
    scopeType: "system",
    scopeId: seedIds.systems.altTheismReform,
    createdBy: seedIds.users.jules,
    visibility: "public" as const,
  },
];

export const seedPosts = [
  {
    id: seedIds.posts.ritualMemoryEdit,
    communityId: seedIds.communities.altTheismForum,
    authorId: seedIds.users.anika,
    title: "How should ritual memory be edited?",
    body:
      "Debating whether ritual descriptions belong in canon or commentary. I think the current overview blurs the line too quickly.",
    postType: "discussion" as const,
    status: "published" as const,
    score: 2,
    commentCount: 2,
    createdAt: timestamps.march26,
    updatedAt: timestamps.march26,
  },
  {
    id: seedIds.posts.branchingDoctrine,
    communityId: seedIds.communities.altTheismForum,
    authorId: seedIds.users.jules,
    title: "Branching doctrine or core revision?",
    body:
      "A thread on when a new interpretation becomes a new branch rather than a canonical revision.",
    postType: "theory" as const,
    status: "published" as const,
    score: 1,
    commentCount: 0,
    createdAt: timestamps.march26,
    updatedAt: timestamps.march26,
  },
  {
    id: seedIds.posts.toleranceThresholds,
    communityId: seedIds.communities.civicPluralismHall,
    authorId: seedIds.users.mira,
    title: "Tolerance and enforcement thresholds",
    body:
      "Where should institutions draw lines without losing legitimacy? I want sharper criteria for protected dissent.",
    postType: "question" as const,
    status: "published" as const,
    score: 1,
    commentCount: 0,
    createdAt: timestamps.march25,
    updatedAt: timestamps.march25,
  },
];

export const seedComments = [
  {
    id: seedIds.comments.editorialFraming,
    postId: seedIds.posts.ritualMemoryEdit,
    parentCommentId: null,
    authorId: seedIds.users.admin,
    body: "Editorially, I want a clearer split between canonical doctrine and ritual archive.",
    status: "published" as const,
    score: 1,
    createdAt: timestamps.march26,
    updatedAt: timestamps.march26,
  },
  {
    id: seedIds.comments.branchReply,
    postId: seedIds.posts.ritualMemoryEdit,
    parentCommentId: seedIds.comments.editorialFraming,
    authorId: seedIds.users.jules,
    body: "That split is exactly why the reform branch ended up formalizing its own criteria.",
    status: "published" as const,
    score: 0,
    createdAt: timestamps.march27,
    updatedAt: timestamps.march27,
  },
];

export const seedBranches = [
  {
    id: "12000000-0000-4000-8000-000000000001",
    parentSystemId: seedIds.systems.altTheism,
    childSystemId: seedIds.systems.altTheismReform,
    relationshipLabel: "branch_of",
    reason: "Formalizing a sustained interpretive split around ritual canon boundaries.",
    createdBy: seedIds.users.jules,
    createdAt: timestamps.march27,
  },
];

export const seedFollows = [
  {
    id: "13000000-0000-4000-8000-000000000001",
    userId: seedIds.users.mira,
    entityType: "system",
    entityId: seedIds.systems.altTheism,
    createdAt: timestamps.march27,
  },
  {
    id: "13000000-0000-4000-8000-000000000002",
    userId: seedIds.users.anika,
    entityType: "community",
    entityId: seedIds.communities.altTheismForum,
    createdAt: timestamps.march27,
  },
  {
    id: "13000000-0000-4000-8000-000000000003",
    userId: seedIds.users.jules,
    entityType: "system",
    entityId: seedIds.systems.altTheism,
    createdAt: timestamps.march27,
  },
];

export const seedVotes = [
  {
    id: "14000000-0000-4000-8000-000000000001",
    userId: seedIds.users.admin,
    targetType: "post",
    targetId: seedIds.posts.ritualMemoryEdit,
    value: 1 as const,
  },
  {
    id: "14000000-0000-4000-8000-000000000002",
    userId: seedIds.users.mira,
    targetType: "post",
    targetId: seedIds.posts.ritualMemoryEdit,
    value: 1 as const,
  },
  {
    id: "14000000-0000-4000-8000-000000000003",
    userId: seedIds.users.admin,
    targetType: "post",
    targetId: seedIds.posts.toleranceThresholds,
    value: 1 as const,
  },
];

export const seedReports = [
  {
    id: seedIds.reports.branchClaimReview,
    reporterId: seedIds.users.mira,
    targetType: "post",
    targetId: seedIds.posts.branchingDoctrine,
    reasonCode: "misinformation",
    details: "This post overstates branch separation as settled canon.",
    status: "resolved" as const,
    assignedTo: seedIds.users.admin,
    createdAt: timestamps.march27,
    updatedAt: timestamps.march27,
  },
];

export const seedModerationActions = [
  {
    id: "16000000-0000-4000-8000-000000000001",
    targetType: "post",
    targetId: seedIds.posts.branchingDoctrine,
    actionType: "warn" as const,
    reason: "Requested more careful sourcing for branch claims.",
    performedBy: seedIds.users.admin,
    reportId: seedIds.reports.branchClaimReview,
    metadata: {},
    createdAt: timestamps.march27,
  },
];

export const seedNotifications = [
  {
    id: seedIds.notifications.adminReply,
    userId: seedIds.users.anika,
    notificationType: "reply" as const,
    entityType: "post",
    entityId: seedIds.posts.ritualMemoryEdit,
    payload: {
      message: "Belief Atlas Admin replied to your post.",
      href: `/posts/${seedIds.posts.ritualMemoryEdit}`,
    },
    readAt: null,
    createdAt: timestamps.march27,
  },
  {
    id: seedIds.notifications.miraModeration,
    userId: seedIds.users.mira,
    notificationType: "moderation_notice" as const,
    entityType: "post",
    entityId: seedIds.posts.branchingDoctrine,
    payload: {
      message: "Your report on post was marked resolved.",
      href: `/posts/${seedIds.posts.branchingDoctrine}`,
    },
    readAt: null,
    createdAt: timestamps.march27,
  },
  {
    id: seedIds.notifications.julesBranch,
    userId: seedIds.users.jules,
    notificationType: "branch_event" as const,
    entityType: "system",
    entityId: seedIds.systems.altTheismReform,
    payload: {
      message: "Alt-Theism Reform is now listed as a branch on Alt-Theism.",
      href: "/systems/alt-theism",
    },
    readAt: timestamps.march27,
    createdAt: timestamps.march27,
  },
];

export const defaultAdminSeed = {
  email: seedUsers[0].email,
  handle: seedProfiles[0].handle,
  displayName: seedProfiles[0].displayName,
};
