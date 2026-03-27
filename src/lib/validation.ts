import { z } from "zod";

export const registerSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(8).max(120),
  handle: z
    .string()
    .trim()
    .min(3)
    .max(40)
    .regex(/^[a-z0-9_]+$/),
  displayName: z.string().trim().min(2).max(80),
});

export type RegisterInput = z.infer<typeof registerSchema>;

export const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(8).max(120),
});

export type LoginInput = z.infer<typeof loginSchema>;

export const createSystemSchema = z.object({
  name: z.string().trim().min(2).max(120),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(80)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  subtitle: z.string().trim().max(160),
  description: z.string().trim().min(10).max(2000),
  systemType: z.enum([
    "religious",
    "philosophical",
    "hybrid",
    "political",
    "speculative",
    "fictional",
    "custom",
  ]),
  visibility: z.enum(["public", "private", "unlisted"]),
  canonicalSummary: z.string().trim().max(1000),
  originStory: z.string().trim().max(2000),
  governanceModel: z.string().trim().max(120),
});

export type CreateSystemInput = z.infer<typeof createSystemSchema>;

export const createForkSystemSchema = createSystemSchema.extend({
  parentSystemId: z.string().uuid(),
  relationshipLabel: z.string().trim().min(3).max(60),
  reason: z.string().trim().max(500),
});

export type CreateForkSystemInput = z.infer<typeof createForkSystemSchema>;

export const createPageSchema = z.object({
  systemId: z.string().uuid(),
  title: z.string().trim().min(2).max(160),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(100)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  pageType: z.enum([
    "overview",
    "doctrine",
    "glossary",
    "timeline",
    "debate",
    "founder_note",
    "faq",
    "essay",
    "comparison",
  ]),
  body: z.string().trim().min(20).max(20000),
  truthState: z.enum([
    "canonical",
    "interpretive",
    "speculative",
    "contested",
    "deprecated",
    "comparative",
  ]),
  status: z.enum(["draft", "submitted", "in_review", "approved", "published", "archived", "removed"]),
});

export type CreatePageInput = z.infer<typeof createPageSchema>;

export const createNodeSchema = z.object({
  systemId: z.string().uuid(),
  nodeType: z.enum([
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
  ]),
  title: z.string().trim().min(2).max(160),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(100)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  summary: z.string().trim().max(500),
  body: z.string().trim().min(20).max(20000),
  truthState: z.enum([
    "canonical",
    "interpretive",
    "speculative",
    "contested",
    "deprecated",
    "comparative",
  ]),
  status: z.enum(["draft", "submitted", "in_review", "approved", "published", "archived", "removed"]),
});

export type CreateNodeInput = z.infer<typeof createNodeSchema>;

export const createPostSchema = z.object({
  communityId: z.string().uuid(),
  title: z.string().trim().min(2).max(160),
  body: z.string().trim().min(10).max(10000),
  postType: z.enum([
    "discussion",
    "question",
    "theory",
    "critique",
    "announcement",
    "evidence",
    "poll",
  ]),
});

export type CreatePostInput = z.infer<typeof createPostSchema>;

export const updatePageSchema = z.object({
  id: z.string().uuid(),
  title: z.string().trim().min(2).max(160),
  body: z.string().trim().min(20).max(20000),
  truthState: z.enum([
    "canonical",
    "interpretive",
    "speculative",
    "contested",
    "deprecated",
    "comparative",
  ]),
  status: z.enum(["draft", "submitted", "in_review", "approved", "published", "archived", "removed"]),
  changeSummary: z.string().trim().min(4).max(240),
});

export type UpdatePageInput = z.infer<typeof updatePageSchema>;

export const updateNodeSchema = z.object({
  id: z.string().uuid(),
  title: z.string().trim().min(2).max(160),
  summary: z.string().trim().max(500),
  body: z.string().trim().min(20).max(20000),
  truthState: z.enum([
    "canonical",
    "interpretive",
    "speculative",
    "contested",
    "deprecated",
    "comparative",
  ]),
  status: z.enum(["draft", "submitted", "in_review", "approved", "published", "archived", "removed"]),
  changeSummary: z.string().trim().min(4).max(240),
});

export type UpdateNodeInput = z.infer<typeof updateNodeSchema>;

export const createLinkSchema = z.object({
  sourceNodeId: z.string().uuid(),
  targetNodeId: z.string().uuid(),
  relationship: z.enum([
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
  ]),
  rationale: z.string().trim().max(500),
  weight: z.number().int().min(1).max(5).nullable().default(null),
  confidence: z.number().min(0).max(1).nullable().default(null),
});

export type CreateLinkInput = z.infer<typeof createLinkSchema>;

export const updateLinkSchema = z.object({
  linkId: z.string().uuid().or(z.string().min(2).max(120)),
  sourceNodeId: z.string().uuid(),
  relationship: z.enum([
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
  ]),
  rationale: z.string().trim().max(500),
  weight: z.number().int().min(1).max(5).nullable().default(null),
  confidence: z.number().min(0).max(1).nullable().default(null),
});

export type UpdateLinkInput = z.infer<typeof updateLinkSchema>;

export const createReportSchema = z.object({
  targetType: z.enum(["post", "page", "node", "community"]),
  targetId: z.string().min(2).max(120),
  reasonCode: z.enum(["spam", "abuse", "misinformation", "copyright", "other"]),
  details: z.string().trim().max(500),
});

export type CreateReportInput = z.infer<typeof createReportSchema>;

export const updateReportStatusSchema = z.object({
  reportId: z.string().uuid(),
  status: z.enum(["triaged", "resolved", "dismissed"]),
  actionType: z.enum(["warn", "hide", "remove", "restore", "escalate"]),
  reason: z.string().trim().min(4).max(240),
});

export type UpdateReportStatusInput = z.infer<typeof updateReportStatusSchema>;

export const createCommentSchema = z.object({
  postId: z.string().min(2).max(120),
  body: z.string().trim().min(3).max(5000),
});

export type CreateCommentInput = z.infer<typeof createCommentSchema>;

export const voteOnPostSchema = z.object({
  postId: z.string().min(2).max(120),
  value: z.union([z.literal(1), z.literal(-1)]),
});

export type VoteOnPostInput = z.infer<typeof voteOnPostSchema>;

export const updateProfileSchema = z.object({
  handle: z
    .string()
    .trim()
    .min(3)
    .max(40)
    .regex(/^[a-z0-9_]+$/),
  displayName: z.string().trim().min(2).max(80),
  bio: z.string().trim().max(280),
});

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;

export const updatePrivacySchema = z.object({
  allowGeoAffinity: z.boolean(),
  geoPrecision: z.enum(["country", "region", "city"]),
});

export type UpdatePrivacyInput = z.infer<typeof updatePrivacySchema>;
