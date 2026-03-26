import {
  boolean,
  check,
  date,
  index,
  integer,
  jsonb,
  numeric,
  pgEnum,
  pgTable,
  primaryKey,
  smallint,
  text,
  timestamp,
  unique,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

const timestamps = {
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
};

export const systemRoleEnum = pgEnum("system_role", [
  "member",
  "contributor",
  "editor",
  "moderator",
  "steward",
]);

export const platformRoleEnum = pgEnum("platform_role", ["user", "admin"]);
export const visibilityEnum = pgEnum("visibility", ["public", "private", "unlisted"]);
export const systemStatusEnum = pgEnum("system_status", ["draft", "active", "archived"]);
export const systemTypeEnum = pgEnum("system_type", [
  "religious",
  "philosophical",
  "hybrid",
  "political",
  "speculative",
  "fictional",
  "custom",
]);
export const truthStateEnum = pgEnum("truth_state", [
  "canonical",
  "interpretive",
  "speculative",
  "contested",
  "deprecated",
  "unresolved",
  "comparative",
]);
export const contentStatusEnum = pgEnum("content_status", [
  "draft",
  "submitted",
  "in_review",
  "approved",
  "published",
  "archived",
  "removed",
]);
export const nodeTypeEnum = pgEnum("node_type", [
  "concept",
  "claim",
  "principle",
  "entity",
  "practice",
  "ritual",
  "text",
  "value",
  "event",
  "person",
  "place",
  "question",
  "objection",
  "interpretation",
]);
export const pageTypeEnum = pgEnum("page_type", [
  "overview",
  "doctrine",
  "glossary",
  "timeline",
  "debate",
  "founder_note",
  "faq",
  "essay",
  "comparison",
]);
export const postTypeEnum = pgEnum("post_type", [
  "discussion",
  "question",
  "theory",
  "critique",
  "announcement",
  "evidence",
  "poll",
]);
export const linkTypeEnum = pgEnum("link_type", [
  "supports",
  "contradicts",
  "derives_from",
  "analogous_to",
  "expands_on",
  "depends_on",
  "part_of",
  "branch_of",
  "critiques",
  "influenced_by",
  "geographically_associated_with",
  "historically_associated_with",
]);
export const geoSignalTypeEnum = pgEnum("geo_signal_type", [
  "affinity",
  "activity",
  "historical",
  "research",
  "event",
]);
export const geographyTypeEnum = pgEnum("geography_type", [
  "country",
  "region",
  "city",
  "polygon",
]);
export const provenanceTypeEnum = pgEnum("provenance_type", [
  "self_reported",
  "discussion_activity",
  "imported_dataset",
  "historical_annotation",
  "event_attendance",
  "chapter_registration",
]);
export const reportStatusEnum = pgEnum("report_status", [
  "open",
  "triaged",
  "resolved",
  "dismissed",
]);
export const moderationActionTypeEnum = pgEnum("moderation_action_type", [
  "warn",
  "lock",
  "hide",
  "remove",
  "suspend",
  "restore",
  "escalate",
]);
export const notificationTypeEnum = pgEnum("notification_type", [
  "reply",
  "mention",
  "review_request",
  "moderation_notice",
  "follow_update",
  "branch_event",
]);

export const users = pgTable(
  "users",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    email: text("email").notNull(),
    passwordHash: text("password_hash"),
    platformRole: platformRoleEnum("platform_role").notNull().default("user"),
    emailVerifiedAt: timestamp("email_verified_at", { withTimezone: true }),
    createdAt: timestamps.createdAt,
    updatedAt: timestamps.updatedAt,
    lastLoginAt: timestamp("last_login_at", { withTimezone: true }),
    isActive: boolean("is_active").notNull().default(true),
  },
  (table) => ({
    emailUnique: unique("users_email_unique").on(table.email),
    createdAtIdx: index("users_created_at_idx").on(table.createdAt),
  }),
);

export const profiles = pgTable(
  "profiles",
  {
    userId: uuid("user_id")
      .primaryKey()
      .references(() => users.id, { onDelete: "cascade" }),
    handle: text("handle").notNull(),
    displayName: text("display_name").notNull(),
    bio: text("bio"),
    avatarUrl: text("avatar_url"),
    locationLabel: text("location_label"),
    profileVisibility: visibilityEnum("profile_visibility").notNull().default("public"),
    allowGeoAffinity: boolean("allow_geo_affinity").notNull().default(false),
    geoPrecision: varchar("geo_precision", { length: 16 }).notNull().default("region"),
    createdAt: timestamps.createdAt,
    updatedAt: timestamps.updatedAt,
  },
  (table) => ({
    handleUnique: unique("profiles_handle_unique").on(table.handle),
  }),
);

export const systems = pgTable(
  "systems",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    slug: text("slug").notNull(),
    name: text("name").notNull(),
    subtitle: text("subtitle"),
    description: text("description").notNull(),
    founderUserId: uuid("founder_user_id")
      .notNull()
      .references(() => users.id),
    status: systemStatusEnum("status").notNull().default("draft"),
    visibility: visibilityEnum("visibility").notNull().default("public"),
    systemType: systemTypeEnum("system_type").notNull().default("custom"),
    canonicalSummary: text("canonical_summary"),
    originStory: text("origin_story"),
    governanceModel: text("governance_model"),
    defaultLanguage: varchar("default_language", { length: 8 }).notNull().default("en"),
    createdAt: timestamps.createdAt,
    updatedAt: timestamps.updatedAt,
  },
  (table) => ({
    slugUnique: unique("systems_slug_unique").on(table.slug),
    founderIdx: index("systems_founder_user_id_idx").on(table.founderUserId),
    visibilityStatusIdx: index("systems_visibility_status_idx").on(
      table.visibility,
      table.status,
    ),
  }),
);

export const systemMemberships = pgTable(
  "system_memberships",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    systemId: uuid("system_id")
      .notNull()
      .references(() => systems.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    role: systemRoleEnum("role").notNull().default("member"),
    createdAt: timestamps.createdAt,
    updatedAt: timestamps.updatedAt,
  },
  (table) => ({
    systemUserUnique: unique("system_memberships_system_user_unique").on(
      table.systemId,
      table.userId,
    ),
    userIdx: index("system_memberships_user_id_idx").on(table.userId),
    systemIdx: index("system_memberships_system_id_idx").on(table.systemId),
    systemRoleIdx: index("system_memberships_system_role_idx").on(table.systemId, table.role),
  }),
);

export const revisions = pgTable(
  "revisions",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    targetType: varchar("target_type", { length: 16 }).notNull(),
    targetId: uuid("target_id").notNull(),
    previousRevisionId: uuid("previous_revision_id").references((): any => revisions.id),
    editorId: uuid("editor_id")
      .notNull()
      .references(() => users.id),
    changeSummary: text("change_summary"),
    bodySnapshot: text("body_snapshot").notNull(),
    metadataSnapshot: jsonb("metadata_snapshot").notNull().default(sql`'{}'::jsonb`),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => ({
    targetIdx: index("revisions_target_idx").on(
      table.targetType,
      table.targetId,
      table.createdAt,
    ),
    editorIdx: index("revisions_editor_id_idx").on(table.editorId),
  }),
);

export const pages = pgTable(
  "pages",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    systemId: uuid("system_id")
      .notNull()
      .references(() => systems.id, { onDelete: "cascade" }),
    slug: text("slug").notNull(),
    title: text("title").notNull(),
    pageType: pageTypeEnum("page_type").notNull(),
    body: text("body").notNull(),
    status: contentStatusEnum("status").notNull().default("draft"),
    truthState: truthStateEnum("truth_state").notNull().default("interpretive"),
    authoredBy: uuid("authored_by")
      .notNull()
      .references(() => users.id),
    updatedBy: uuid("updated_by")
      .notNull()
      .references(() => users.id),
    currentRevisionId: uuid("current_revision_id").references(() => revisions.id),
    publishedAt: timestamp("published_at", { withTimezone: true }),
    createdAt: timestamps.createdAt,
    updatedAt: timestamps.updatedAt,
  },
  (table) => ({
    systemSlugUnique: unique("pages_system_slug_unique").on(table.systemId, table.slug),
    systemIdx: index("pages_system_id_idx").on(table.systemId),
    systemPageTypeIdx: index("pages_system_page_type_idx").on(table.systemId, table.pageType),
    statusTruthIdx: index("pages_status_truth_state_idx").on(table.status, table.truthState),
  }),
);

export const nodes = pgTable(
  "nodes",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    systemId: uuid("system_id")
      .notNull()
      .references(() => systems.id, { onDelete: "cascade" }),
    nodeType: nodeTypeEnum("node_type").notNull(),
    slug: text("slug").notNull(),
    title: text("title").notNull(),
    summary: text("summary"),
    body: text("body").notNull(),
    truthState: truthStateEnum("truth_state").notNull().default("interpretive"),
    canonicalityLevel: varchar("canonicality_level", { length: 32 })
      .notNull()
      .default("community"),
    status: contentStatusEnum("status").notNull().default("draft"),
    createdBy: uuid("created_by")
      .notNull()
      .references(() => users.id),
    updatedBy: uuid("updated_by")
      .notNull()
      .references(() => users.id),
    currentRevisionId: uuid("current_revision_id").references(() => revisions.id),
    createdAt: timestamps.createdAt,
    updatedAt: timestamps.updatedAt,
  },
  (table) => ({
    systemSlugUnique: unique("nodes_system_slug_unique").on(table.systemId, table.slug),
    systemIdx: index("nodes_system_id_idx").on(table.systemId),
    systemNodeTypeIdx: index("nodes_system_node_type_idx").on(table.systemId, table.nodeType),
    truthStatusIdx: index("nodes_truth_status_idx").on(table.truthState, table.status),
  }),
);

export const links = pgTable(
  "links",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    sourceEntityType: varchar("source_entity_type", { length: 16 }).notNull(),
    sourceEntityId: uuid("source_entity_id").notNull(),
    targetEntityType: varchar("target_entity_type", { length: 16 }).notNull(),
    targetEntityId: uuid("target_entity_id").notNull(),
    linkType: linkTypeEnum("link_type").notNull(),
    weight: integer("weight"),
    confidence: numeric("confidence", { precision: 5, scale: 2 }),
    rationale: text("rationale"),
    createdBy: uuid("created_by")
      .notNull()
      .references(() => users.id),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => ({
    sourceIdx: index("links_source_idx").on(table.sourceEntityType, table.sourceEntityId),
    targetIdx: index("links_target_idx").on(table.targetEntityType, table.targetEntityId),
    typePairIdx: index("links_type_pair_idx").on(
      table.linkType,
      table.sourceEntityId,
      table.targetEntityId,
    ),
  }),
);

export const communities = pgTable(
  "communities",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    slug: text("slug").notNull(),
    title: text("title").notNull(),
    description: text("description"),
    scopeType: varchar("scope_type", { length: 16 }).notNull(),
    scopeId: uuid("scope_id"),
    createdBy: uuid("created_by")
      .notNull()
      .references(() => users.id),
    visibility: visibilityEnum("visibility").notNull().default("public"),
    createdAt: timestamps.createdAt,
    updatedAt: timestamps.updatedAt,
  },
  (table) => ({
    slugUnique: unique("communities_slug_unique").on(table.slug),
    scopeIdx: index("communities_scope_idx").on(table.scopeType, table.scopeId),
  }),
);

export const posts = pgTable(
  "posts",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    communityId: uuid("community_id")
      .notNull()
      .references(() => communities.id, { onDelete: "cascade" }),
    authorId: uuid("author_id")
      .notNull()
      .references(() => users.id),
    title: text("title").notNull(),
    body: text("body").notNull(),
    postType: postTypeEnum("post_type").notNull().default("discussion"),
    status: contentStatusEnum("status").notNull().default("published"),
    score: integer("score").notNull().default(0),
    commentCount: integer("comment_count").notNull().default(0),
    createdAt: timestamps.createdAt,
    updatedAt: timestamps.updatedAt,
  },
  (table) => ({
    communityIdx: index("posts_community_id_idx").on(table.communityId),
    authorIdx: index("posts_author_id_idx").on(table.authorId),
    communityCreatedIdx: index("posts_community_created_at_idx").on(
      table.communityId,
      table.createdAt,
    ),
  }),
);

export const comments = pgTable(
  "comments",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    postId: uuid("post_id")
      .notNull()
      .references(() => posts.id, { onDelete: "cascade" }),
    parentCommentId: uuid("parent_comment_id").references((): any => comments.id),
    authorId: uuid("author_id")
      .notNull()
      .references(() => users.id),
    body: text("body").notNull(),
    status: contentStatusEnum("status").notNull().default("published"),
    score: integer("score").notNull().default(0),
    createdAt: timestamps.createdAt,
    updatedAt: timestamps.updatedAt,
  },
  (table) => ({
    postIdx: index("comments_post_id_idx").on(table.postId),
    parentIdx: index("comments_parent_comment_id_idx").on(table.parentCommentId),
    postCreatedIdx: index("comments_post_created_at_idx").on(table.postId, table.createdAt),
  }),
);

export const branches = pgTable(
  "branches",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    parentSystemId: uuid("parent_system_id")
      .notNull()
      .references(() => systems.id, { onDelete: "cascade" }),
    childSystemId: uuid("child_system_id")
      .notNull()
      .references(() => systems.id, { onDelete: "cascade" }),
    relationshipLabel: text("relationship_label").notNull().default("branch_of"),
    reason: text("reason"),
    createdBy: uuid("created_by")
      .notNull()
      .references(() => users.id),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => ({
    parentChildUnique: unique("branches_parent_child_unique").on(
      table.parentSystemId,
      table.childSystemId,
    ),
    parentIdx: index("branches_parent_system_id_idx").on(table.parentSystemId),
    childIdx: index("branches_child_system_id_idx").on(table.childSystemId),
  }),
);

export const geoSignals = pgTable(
  "geo_signals",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    systemId: uuid("system_id")
      .notNull()
      .references(() => systems.id, { onDelete: "cascade" }),
    nodeId: uuid("node_id").references(() => nodes.id, { onDelete: "set null" }),
    signalType: geoSignalTypeEnum("signal_type").notNull(),
    geographyType: geographyTypeEnum("geography_type").notNull(),
    geographyId: text("geography_id"),
    latitude: numeric("latitude", { precision: 9, scale: 6 }),
    longitude: numeric("longitude", { precision: 9, scale: 6 }),
    weight: integer("weight").notNull().default(1),
    timePeriodLabel: text("time_period_label"),
    startsAt: date("starts_at"),
    endsAt: date("ends_at"),
    provenanceType: provenanceTypeEnum("provenance_type").notNull(),
    provenanceNote: text("provenance_note"),
    createdBy: uuid("created_by").references(() => users.id, { onDelete: "set null" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => ({
    systemIdx: index("geo_signals_system_id_idx").on(table.systemId),
    nodeIdx: index("geo_signals_node_id_idx").on(table.nodeId),
    geographyIdx: index("geo_signals_geography_idx").on(table.geographyType, table.geographyId),
    signalProvenanceIdx: index("geo_signals_signal_provenance_idx").on(
      table.signalType,
      table.provenanceType,
    ),
  }),
);

export const follows = pgTable(
  "follows",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    entityType: varchar("entity_type", { length: 16 }).notNull(),
    entityId: uuid("entity_id").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => ({
    userEntityUnique: unique("follows_user_entity_unique").on(
      table.userId,
      table.entityType,
      table.entityId,
    ),
    userIdx: index("follows_user_id_idx").on(table.userId),
    entityIdx: index("follows_entity_idx").on(table.entityType, table.entityId),
  }),
);

export const votes = pgTable(
  "votes",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    targetType: varchar("target_type", { length: 16 }).notNull(),
    targetId: uuid("target_id").notNull(),
    value: smallint("value").notNull(),
    createdAt: timestamps.createdAt,
    updatedAt: timestamps.updatedAt,
  },
  (table) => ({
    userTargetUnique: unique("votes_user_target_unique").on(
      table.userId,
      table.targetType,
      table.targetId,
    ),
    targetIdx: index("votes_target_idx").on(table.targetType, table.targetId),
    valueCheck: check("votes_value_check", sql`${table.value} in (-1, 1)`),
  }),
);

export const reports = pgTable(
  "reports",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    reporterId: uuid("reporter_id")
      .notNull()
      .references(() => users.id),
    targetType: varchar("target_type", { length: 16 }).notNull(),
    targetId: uuid("target_id").notNull(),
    reasonCode: text("reason_code").notNull(),
    details: text("details"),
    status: reportStatusEnum("status").notNull().default("open"),
    assignedTo: uuid("assigned_to").references(() => users.id, { onDelete: "set null" }),
    createdAt: timestamps.createdAt,
    updatedAt: timestamps.updatedAt,
  },
  (table) => ({
    targetIdx: index("reports_target_idx").on(table.targetType, table.targetId),
    statusCreatedIdx: index("reports_status_created_at_idx").on(table.status, table.createdAt),
  }),
);

export const moderationActions = pgTable(
  "moderation_actions",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    targetType: varchar("target_type", { length: 32 }).notNull(),
    targetId: uuid("target_id").notNull(),
    actionType: moderationActionTypeEnum("action_type").notNull(),
    reason: text("reason"),
    performedBy: uuid("performed_by")
      .notNull()
      .references(() => users.id),
    reportId: uuid("report_id").references(() => reports.id, { onDelete: "set null" }),
    metadata: jsonb("metadata").notNull().default(sql`'{}'::jsonb`),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => ({
    targetCreatedIdx: index("moderation_actions_target_created_at_idx").on(
      table.targetType,
      table.targetId,
      table.createdAt,
    ),
    performedByIdx: index("moderation_actions_performed_by_idx").on(table.performedBy),
  }),
);

export const notifications = pgTable(
  "notifications",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    notificationType: notificationTypeEnum("notification_type").notNull(),
    entityType: varchar("entity_type", { length: 16 }),
    entityId: uuid("entity_id"),
    payload: jsonb("payload").notNull().default(sql`'{}'::jsonb`),
    readAt: timestamp("read_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => ({
    userReadIdx: index("notifications_user_read_at_idx").on(table.userId, table.readAt),
    createdAtIdx: index("notifications_created_at_idx").on(table.createdAt),
  }),
);

export const tags = pgTable(
  "tags",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    slug: text("slug").notNull(),
    label: text("label").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => ({
    slugUnique: unique("tags_slug_unique").on(table.slug),
    labelUnique: unique("tags_label_unique").on(table.label),
  }),
);

export const entityTags = pgTable(
  "entity_tags",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    tagId: uuid("tag_id")
      .notNull()
      .references(() => tags.id, { onDelete: "cascade" }),
    entityType: varchar("entity_type", { length: 16 }).notNull(),
    entityId: uuid("entity_id").notNull(),
  },
  (table) => ({
    tagEntityUnique: unique("entity_tags_tag_entity_unique").on(
      table.tagId,
      table.entityType,
      table.entityId,
    ),
    entityIdx: index("entity_tags_entity_idx").on(table.entityType, table.entityId),
  }),
);
