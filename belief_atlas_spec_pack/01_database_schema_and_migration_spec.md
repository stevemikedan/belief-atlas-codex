# Belief Atlas — Database Schema and Migration Spec

## Purpose
This document defines the initial relational schema for the Belief Atlas MVP. It is intended for backend and database coding agents implementing PostgreSQL + Drizzle.

## Scope
This schema supports:
- user identity and profile management
- systems and memberships
- canonical pages and revisions
- nodes and graph links
- communities, posts, and comments
- votes, follows, reports, moderation actions
- privacy-safe geographic distribution signals
- notifications and tagging

## Design Principles
1. Keep canonical content separate from community discourse.
2. Preserve revision history for canonical objects.
3. Enforce scoped permissions at the application layer using explicit ownership and role tables.
4. Model graph relationships in a first-class `links` table.
5. Keep geo data privacy-safe through aggregation-ready storage.
6. Allow future extensibility for new node types, link types, and system policies.

---

## 1. Enumerations

These can be implemented as PostgreSQL enums or constrained text columns.

### User / Membership
- `system_role`: `member | contributor | editor | moderator | steward`
- `platform_role`: `user | admin`
- `visibility`: `public | private | unlisted`

### Systems
- `system_status`: `draft | active | archived`
- `system_type`: `religious | philosophical | hybrid | political | speculative | fictional | custom`

### Content States
- `truth_state`: `canonical | interpretive | speculative | contested | deprecated | unresolved | comparative`
- `content_status`: `draft | submitted | in_review | approved | published | archived | removed`

### Nodes / Pages / Posts
- `node_type`: `concept | claim | principle | entity | practice | ritual | text | value | event | person | place | question | objection | interpretation`
- `page_type`: `overview | doctrine | glossary | timeline | debate | founder_note | faq | essay | comparison`
- `post_type`: `discussion | question | theory | critique | announcement | evidence | poll`

### Links
- `link_type`: `supports | contradicts | derives_from | analogous_to | expands_on | depends_on | part_of | branch_of | critiques | influenced_by | geographically_associated_with | historically_associated_with`

### Geography
- `geo_signal_type`: `affinity | activity | historical | research | event`
- `geography_type`: `country | region | city | polygon`
- `provenance_type`: `self_reported | discussion_activity | imported_dataset | historical_annotation | event_attendance | chapter_registration`

### Moderation
- `report_status`: `open | triaged | resolved | dismissed`
- `moderation_action_type`: `warn | lock | hide | remove | suspend | restore | escalate`
- `notification_type`: `reply | mention | review_request | moderation_notice | follow_update | branch_event`

---

## 2. Core Tables

## 2.1 users
Authentication identity.

Fields:
- `id` UUID PK
- `email` text unique not null
- `password_hash` text nullable if external auth is later added
- `platform_role` text not null default `user`
- `email_verified_at` timestamptz nullable
- `created_at` timestamptz not null default now()
- `updated_at` timestamptz not null default now()
- `last_login_at` timestamptz nullable
- `is_active` boolean not null default true

Indexes:
- unique index on `email`
- index on `created_at`

## 2.2 profiles
Public-facing user profile, split from auth identity.

Fields:
- `user_id` UUID PK/FK -> users.id
- `handle` text unique not null
- `display_name` text not null
- `bio` text nullable
- `avatar_url` text nullable
- `location_label` text nullable
- `profile_visibility` text not null default `public`
- `allow_geo_affinity` boolean not null default false
- `geo_precision` text not null default `region`  -- `none | country | region | city`
- `created_at` timestamptz not null default now()
- `updated_at` timestamptz not null default now()

Indexes:
- unique index on `handle`

## 2.3 systems
Top-level worldview container.

Fields:
- `id` UUID PK
- `slug` text unique not null
- `name` text not null
- `subtitle` text nullable
- `description` text not null
- `founder_user_id` UUID not null FK -> users.id
- `status` text not null default `draft`
- `visibility` text not null default `public`
- `system_type` text not null default `custom`
- `canonical_summary` text nullable
- `origin_story` text nullable
- `governance_model` text nullable
- `default_language` text not null default `en`
- `created_at` timestamptz not null default now()
- `updated_at` timestamptz not null default now()

Indexes:
- unique index on `slug`
- index on `founder_user_id`
- composite index on `(visibility, status)`

## 2.4 system_memberships
Scoped roles inside each system.

Fields:
- `id` UUID PK
- `system_id` UUID not null FK -> systems.id
- `user_id` UUID not null FK -> users.id
- `role` text not null default `member`
- `created_at` timestamptz not null default now()
- `updated_at` timestamptz not null default now()

Constraints:
- unique `(system_id, user_id)`

Indexes:
- index on `user_id`
- index on `system_id`
- composite index on `(system_id, role)`

## 2.5 pages
Human-readable synthesis pages.

Fields:
- `id` UUID PK
- `system_id` UUID not null FK -> systems.id
- `slug` text not null
- `title` text not null
- `page_type` text not null
- `body` text not null
- `status` text not null default `draft`
- `truth_state` text not null default `interpretive`
- `authored_by` UUID not null FK -> users.id
- `updated_by` UUID not null FK -> users.id
- `current_revision_id` UUID nullable
- `published_at` timestamptz nullable
- `created_at` timestamptz not null default now()
- `updated_at` timestamptz not null default now()

Constraints:
- unique `(system_id, slug)`

Indexes:
- index on `system_id`
- composite index on `(system_id, page_type)`
- composite index on `(status, truth_state)`

## 2.6 nodes
Structured knowledge objects.

Fields:
- `id` UUID PK
- `system_id` UUID not null FK -> systems.id
- `node_type` text not null
- `slug` text not null
- `title` text not null
- `summary` text nullable
- `body` text not null
- `truth_state` text not null default `interpretive`
- `canonicality_level` text not null default `community`
- `status` text not null default `draft`
- `created_by` UUID not null FK -> users.id
- `updated_by` UUID not null FK -> users.id
- `current_revision_id` UUID nullable
- `created_at` timestamptz not null default now()
- `updated_at` timestamptz not null default now()

Constraints:
- unique `(system_id, slug)`

Indexes:
- index on `system_id`
- composite index on `(system_id, node_type)`
- composite index on `(truth_state, status)`

## 2.7 links
Graph edges between entities.

Fields:
- `id` UUID PK
- `source_entity_type` text not null  -- `system | node | page`
- `source_entity_id` UUID not null
- `target_entity_type` text not null  -- `system | node | page`
- `target_entity_id` UUID not null
- `link_type` text not null
- `weight` integer nullable
- `confidence` numeric(5,2) nullable
- `rationale` text nullable
- `created_by` UUID not null FK -> users.id
- `created_at` timestamptz not null default now()

Indexes:
- composite index on `(source_entity_type, source_entity_id)`
- composite index on `(target_entity_type, target_entity_id)`
- composite index on `(link_type, source_entity_id, target_entity_id)`

Recommendation:
- application validation should prevent exact duplicate edges unless duplicates are intentionally allowed by different provenance.

## 2.8 communities
Discussion spaces.

Fields:
- `id` UUID PK
- `slug` text unique not null
- `title` text not null
- `description` text nullable
- `scope_type` text not null  -- `global | system | node | regional`
- `scope_id` UUID nullable
- `created_by` UUID not null FK -> users.id
- `visibility` text not null default `public`
- `created_at` timestamptz not null default now()
- `updated_at` timestamptz not null default now()

Indexes:
- unique index on `slug`
- composite index on `(scope_type, scope_id)`

## 2.9 posts
Top-level community threads.

Fields:
- `id` UUID PK
- `community_id` UUID not null FK -> communities.id
- `author_id` UUID not null FK -> users.id
- `title` text not null
- `body` text not null
- `post_type` text not null default `discussion`
- `status` text not null default `published`
- `score` integer not null default 0
- `comment_count` integer not null default 0
- `created_at` timestamptz not null default now()
- `updated_at` timestamptz not null default now()

Indexes:
- index on `community_id`
- index on `author_id`
- composite index on `(community_id, created_at desc)`

## 2.10 comments
Threaded replies.

Fields:
- `id` UUID PK
- `post_id` UUID not null FK -> posts.id
- `parent_comment_id` UUID nullable FK -> comments.id
- `author_id` UUID not null FK -> users.id
- `body` text not null
- `status` text not null default `published`
- `score` integer not null default 0
- `created_at` timestamptz not null default now()
- `updated_at` timestamptz not null default now()

Indexes:
- index on `post_id`
- index on `parent_comment_id`
- composite index on `(post_id, created_at)`

## 2.11 revisions
Immutable snapshots for canonical objects.

Fields:
- `id` UUID PK
- `target_type` text not null  -- `page | node`
- `target_id` UUID not null
- `previous_revision_id` UUID nullable FK -> revisions.id
- `editor_id` UUID not null FK -> users.id
- `change_summary` text nullable
- `body_snapshot` text not null
- `metadata_snapshot` jsonb not null default '{}'::jsonb
- `created_at` timestamptz not null default now()

Indexes:
- composite index on `(target_type, target_id, created_at desc)`
- index on `editor_id`

Note:
- `pages.current_revision_id` and `nodes.current_revision_id` should reference the latest approved snapshot.

## 2.12 branches
Lineage of derivative systems.

Fields:
- `id` UUID PK
- `parent_system_id` UUID not null FK -> systems.id
- `child_system_id` UUID not null FK -> systems.id
- `relationship_label` text not null default `branch_of`
- `reason` text nullable
- `created_by` UUID not null FK -> users.id
- `created_at` timestamptz not null default now()

Constraints:
- unique `(parent_system_id, child_system_id)`

Indexes:
- index on `parent_system_id`
- index on `child_system_id`

## 2.13 geo_signals
Privacy-safe geographic affiliation/activity/history records.

Fields:
- `id` UUID PK
- `system_id` UUID not null FK -> systems.id
- `node_id` UUID nullable FK -> nodes.id
- `signal_type` text not null
- `geography_type` text not null
- `geography_id` text nullable  -- external code: ISO country, region id, etc.
- `latitude` numeric(9,6) nullable
- `longitude` numeric(9,6) nullable
- `weight` integer not null default 1
- `time_period_label` text nullable
- `starts_at` date nullable
- `ends_at` date nullable
- `provenance_type` text not null
- `provenance_note` text nullable
- `created_by` UUID nullable FK -> users.id
- `created_at` timestamptz not null default now()

Indexes:
- index on `system_id`
- index on `node_id`
- composite index on `(geography_type, geography_id)`
- composite index on `(signal_type, provenance_type)`

Privacy rules:
- direct user-level exact coordinates should not be exposed publicly.
- exact city coordinates should only exist when users explicitly consent.
- public atlas views should aggregate or fuzz signals.

## 2.14 follows
User follows for systems, nodes, communities.

Fields:
- `id` UUID PK
- `user_id` UUID not null FK -> users.id
- `entity_type` text not null  -- `system | node | community`
- `entity_id` UUID not null
- `created_at` timestamptz not null default now()

Constraints:
- unique `(user_id, entity_type, entity_id)`

Indexes:
- index on `user_id`
- composite index on `(entity_type, entity_id)`

## 2.15 votes
Voting on posts and comments.

Fields:
- `id` UUID PK
- `user_id` UUID not null FK -> users.id
- `target_type` text not null  -- `post | comment`
- `target_id` UUID not null
- `value` smallint not null  -- `1` or `-1`
- `created_at` timestamptz not null default now()
- `updated_at` timestamptz not null default now()

Constraints:
- unique `(user_id, target_type, target_id)`
- check `value in (-1, 1)`

Indexes:
- composite index on `(target_type, target_id)`

## 2.16 reports
User-submitted reports.

Fields:
- `id` UUID PK
- `reporter_id` UUID not null FK -> users.id
- `target_type` text not null  -- `post | comment | page | node | user`
- `target_id` UUID not null
- `reason_code` text not null
- `details` text nullable
- `status` text not null default `open`
- `assigned_to` UUID nullable FK -> users.id
- `created_at` timestamptz not null default now()
- `updated_at` timestamptz not null default now()

Indexes:
- composite index on `(target_type, target_id)`
- composite index on `(status, created_at)`

## 2.17 moderation_actions
Audit trail of moderation actions.

Fields:
- `id` UUID PK
- `target_type` text not null
- `target_id` UUID not null
- `action_type` text not null
- `reason` text nullable
- `performed_by` UUID not null FK -> users.id
- `report_id` UUID nullable FK -> reports.id
- `metadata` jsonb not null default '{}'::jsonb
- `created_at` timestamptz not null default now()

Indexes:
- composite index on `(target_type, target_id, created_at desc)`
- index on `performed_by`

## 2.18 notifications
In-app notifications.

Fields:
- `id` UUID PK
- `user_id` UUID not null FK -> users.id
- `notification_type` text not null
- `entity_type` text nullable
- `entity_id` UUID nullable
- `payload` jsonb not null default '{}'::jsonb
- `read_at` timestamptz nullable
- `created_at` timestamptz not null default now()

Indexes:
- composite index on `(user_id, read_at)`
- index on `created_at`

## 2.19 tags
Reusable taxonomy tags.

Fields:
- `id` UUID PK
- `slug` text unique not null
- `label` text unique not null
- `created_at` timestamptz not null default now()

## 2.20 entity_tags
Polymorphic tagging join.

Fields:
- `id` UUID PK
- `tag_id` UUID not null FK -> tags.id
- `entity_type` text not null  -- `system | node | page | post`
- `entity_id` UUID not null

Constraints:
- unique `(tag_id, entity_type, entity_id)`

Indexes:
- composite index on `(entity_type, entity_id)`

---

## 3. Optional Later Tables

Not required for the MVP, but likely soon after:
- `evidence_items`
- `comparisons`
- `system_policies`
- `saved_views`
- `imports`
- `chapters`
- `events`

---

## 4. Referential and Application Rules

### Canonical vs Community Boundary
- `pages` and many `nodes` may be canonical.
- `posts` and `comments` are always community discourse.
- application permissions must prevent ordinary members from silently overwriting canonical content.

### Revision Rules
- every substantive update to `pages.body` or `nodes.body` creates a `revisions` row.
- `current_revision_id` should only move after validation/approval as required by workflow.
- soft deletion should not destroy revision history.

### Branching Rules
- branching creates a new `systems` row and a `branches` row.
- copied nodes/pages should preserve lineage in metadata or a future `source_entity_refs` table.

### Vote Rules
- voting should update cached `score` values transactionally or via background jobs.

### Report / Moderation Rules
- every moderation action should generate an immutable `moderation_actions` row.
- destructive actions should be soft-delete or status transitions, not hard-delete, unless a legal/security exception requires purge.

---

## 5. Migration Plan

### Migration 001 — Identity and Systems Foundation
Create:
- users
- profiles
- systems
- system_memberships

### Migration 002 — Canonical Content Layer
Create:
- pages
- nodes
- revisions
- links

### Migration 003 — Community Layer
Create:
- communities
- posts
- comments
- votes
- follows

### Migration 004 — Trust and Safety Layer
Create:
- reports
- moderation_actions
- notifications

### Migration 005 — Atlas and Taxonomy Layer
Create:
- geo_signals
- tags
- entity_tags
- branches

Recommended sequence:
1. ship foundation first
2. seed one starter system
3. build canonical CRUD against stable schema
4. add community features after role checks are proven
5. add atlas aggregation once data and privacy model are stable

---

## 6. Seed Data Recommendation

Create initial seed values for:
- default platform admin
- demo system: `alt-theism`
- basic tags
- starter pages: overview, glossary, principles
- starter nodes: concept, claim, principle examples
- one system-scoped community

---

## 7. Drizzle Modeling Notes

Recommended conventions:
- use UUID primary keys consistently
- use `createdAt` / `updatedAt` timestamps everywhere
- centralize enum definitions to avoid drift
- represent polymorphic relationships with `entityType` + `entityId`
- use Zod or equivalent for shared runtime validation alongside Drizzle types

Potential caveat:
- `links`, `follows`, `votes`, `reports`, and `entity_tags` use polymorphic targets, which PostgreSQL cannot enforce with ordinary foreign keys. Enforce these by service-layer validation and tests.

---

## 8. Acceptance Criteria for Schema Completion

The schema is ready when:
- all core tables exist with indexes and uniqueness constraints
- migrations run cleanly from zero state
- seed data can create one demo system
- canonical pages and nodes support revisions
- community posts/comments support votes and reports
- geo signals support privacy-safe aggregation
- permission logic can distinguish ordinary members from editors/stewards

---

## 9. Recommended Next Deliverable

After this schema is implemented, the next agent should produce:
1. typed DB models
2. migration files
3. seed scripts
4. service-layer validators
5. RBAC utilities tied to `system_memberships`
