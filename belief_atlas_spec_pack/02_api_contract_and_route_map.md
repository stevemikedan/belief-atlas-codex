# Belief Atlas — API Contract and Route Map

## Purpose
This document defines the MVP API surface for Belief Atlas. It is intended for backend/API agents and frontend agents consuming typed contracts.

## API Style
- REST-style JSON API for MVP
- server-enforced RBAC and validation
- predictable pagination/filter patterns
- UUID identifiers for entities
- version prefix recommended: `/api/v1`

## Response Conventions

### Success envelope
```json
{
  "data": {},
  "meta": {}
}
```

### Error envelope
```json
{
  "error": {
    "code": "FORBIDDEN",
    "message": "You do not have permission to edit this system.",
    "details": {}
  }
}
```

### Common error codes
- `UNAUTHORIZED`
- `FORBIDDEN`
- `NOT_FOUND`
- `VALIDATION_ERROR`
- `CONFLICT`
- `RATE_LIMITED`
- `INTERNAL_ERROR`

## Auth Model
- session cookie or token-backed session for MVP
- authenticated endpoints require active user session
- system-scoped permissions derived from `system_memberships`
- platform-wide admin permissions derived from `users.platform_role`

---

## 1. Auth and User Endpoints

## POST /api/v1/auth/register
Create account.

Request:
```json
{
  "email": "user@example.com",
  "password": "strong-password",
  "handle": "newuser",
  "displayName": "New User"
}
```

Response:
```json
{
  "data": {
    "user": {
      "id": "uuid",
      "email": "user@example.com"
    },
    "profile": {
      "handle": "newuser",
      "displayName": "New User"
    }
  }
}
```

Validation:
- unique email
- unique handle
- password meets minimum requirements

## POST /api/v1/auth/login
Authenticate.

Request:
```json
{
  "email": "user@example.com",
  "password": "strong-password"
}
```

Response:
```json
{
  "data": {
    "user": {
      "id": "uuid",
      "email": "user@example.com"
    }
  }
}
```

## POST /api/v1/auth/logout
Invalidate session.

Response:
```json
{
  "data": {
    "ok": true
  }
}
```

## GET /api/v1/me
Get current session user plus roles and profile.

Response:
```json
{
  "data": {
    "user": {
      "id": "uuid",
      "email": "user@example.com",
      "platformRole": "user"
    },
    "profile": {
      "handle": "steve",
      "displayName": "Steve",
      "bio": null,
      "allowGeoAffinity": false,
      "geoPrecision": "region"
    },
    "memberships": []
  }
}
```

## PATCH /api/v1/me/profile
Update profile.

Request:
```json
{
  "displayName": "Steve Daniel",
  "bio": "Founder of Belief Atlas",
  "locationLabel": "New York, USA",
  "profileVisibility": "public",
  "allowGeoAffinity": true,
  "geoPrecision": "region"
}
```

---

## 2. System Endpoints

## GET /api/v1/systems
List systems.

Query params:
- `q`
- `status`
- `visibility`
- `systemType`
- `page`
- `pageSize`
- `sort` = `recent | popular | alphabetical`

Response:
```json
{
  "data": [
    {
      "id": "uuid",
      "slug": "alt-theism",
      "name": "Alt-Theism",
      "description": "...",
      "systemType": "hybrid",
      "status": "active",
      "visibility": "public"
    }
  ],
  "meta": {
    "page": 1,
    "pageSize": 20,
    "total": 1
  }
}
```

## POST /api/v1/systems
Create system.

Auth required: yes
Permission: any authenticated user in MVP, optionally feature-flagged later

Request:
```json
{
  "name": "Alt-Theism",
  "slug": "alt-theism",
  "subtitle": "A recursive spiritual framework",
  "description": "...",
  "systemType": "hybrid",
  "visibility": "public",
  "canonicalSummary": "...",
  "originStory": "...",
  "governanceModel": "founder-stewarded"
}
```

Response:
```json
{
  "data": {
    "system": {
      "id": "uuid",
      "slug": "alt-theism",
      "name": "Alt-Theism"
    },
    "membership": {
      "role": "steward"
    }
  }
}
```

Server behavior:
- creator becomes system steward
- create default community and starter overview page optionally

## GET /api/v1/systems/:slug
Get system detail.

Response includes:
- system metadata
- membership role for current user if authenticated
- summary counts: pages, nodes, communities, followers
- featured pages/nodes

## PATCH /api/v1/systems/:id
Update system metadata.

Auth required: yes
Permission: steward or platform admin

## POST /api/v1/systems/:id/follow
Follow a system.

## DELETE /api/v1/systems/:id/follow
Unfollow a system.

## POST /api/v1/systems/:id/branch
Create a branch/fork.

Auth required: yes
Permission: authenticated user or constrained by policy

Request:
```json
{
  "name": "Neo Alt-Theism",
  "slug": "neo-alt-theism",
  "reason": "Fork emphasizing practice over cosmology",
  "copyPages": true,
  "copyNodes": true,
  "selectedNodeIds": []
}
```

Response:
```json
{
  "data": {
    "childSystem": {
      "id": "uuid",
      "slug": "neo-alt-theism"
    },
    "branch": {
      "id": "uuid",
      "relationshipLabel": "branch_of"
    }
  }
}
```

---

## 3. Membership and Role Endpoints

## GET /api/v1/systems/:id/memberships
List memberships.
Permission: steward/editor/moderator in scope

## POST /api/v1/systems/:id/memberships
Invite or assign role.

Request:
```json
{
  "userId": "uuid",
  "role": "editor"
}
```

## PATCH /api/v1/systems/:id/memberships/:membershipId
Update role.

## DELETE /api/v1/systems/:id/memberships/:membershipId
Remove membership.

---

## 4. Page Endpoints

## GET /api/v1/systems/:systemId/pages
List pages for system.

Query params:
- `pageType`
- `status`
- `truthState`
- `q`

## POST /api/v1/systems/:systemId/pages
Create page.

Permission:
- contributor+ may submit
- editor/steward may publish directly depending on rules

Request:
```json
{
  "title": "What Is Alt-Theism?",
  "slug": "what-is-alt-theism",
  "pageType": "overview",
  "body": "# What Is Alt-Theism? ...",
  "truthState": "canonical",
  "status": "draft"
}
```

Response:
```json
{
  "data": {
    "page": {
      "id": "uuid",
      "slug": "what-is-alt-theism",
      "status": "draft",
      "truthState": "canonical"
    }
  }
}
```

## GET /api/v1/pages/:slug
Get page by slug. For disambiguation, implementation may use `/api/v1/systems/:systemSlug/pages/:pageSlug` instead.

Recommended returned shape:
```json
{
  "data": {
    "page": {
      "id": "uuid",
      "title": "What Is Alt-Theism?",
      "body": "# ...",
      "pageType": "overview",
      "status": "published",
      "truthState": "canonical"
    },
    "relatedNodes": [],
    "recentRevisions": []
  }
}
```

## PATCH /api/v1/pages/:id
Update page.
Permission: editor/steward, or author if still draft and policy allows

Request:
```json
{
  "title": "What Is Alt-Theism?",
  "body": "# Updated body",
  "changeSummary": "Clarified core definition",
  "status": "in_review"
}
```

Server behavior:
- create revision snapshot on substantive change

## GET /api/v1/pages/:id/revisions
List revisions.

## POST /api/v1/pages/:id/publish
Publish page.
Permission: editor/steward

## POST /api/v1/pages/:id/archive
Archive page.
Permission: editor/steward

---

## 5. Node and Link Endpoints

## GET /api/v1/systems/:systemId/nodes
List nodes.

Query params:
- `nodeType`
- `truthState`
- `status`
- `q`
- `page`
- `pageSize`

## POST /api/v1/systems/:systemId/nodes
Create node.

Request:
```json
{
  "nodeType": "concept",
  "title": "Conscientiousness",
  "slug": "conscientiousness",
  "summary": "A concise definition",
  "body": "Full node body",
  "truthState": "canonical",
  "status": "draft"
}
```

## GET /api/v1/nodes/:id
Get node detail.

Recommended returned shape:
```json
{
  "data": {
    "node": {
      "id": "uuid",
      "nodeType": "concept",
      "title": "Conscientiousness",
      "summary": "...",
      "body": "...",
      "truthState": "canonical",
      "status": "published"
    },
    "relationships": {
      "outgoing": [],
      "incoming": []
    },
    "debateSummary": {
      "supports": 0,
      "objections": 0
    }
  }
}
```

## PATCH /api/v1/nodes/:id
Update node and create revision if body changes.

## GET /api/v1/nodes/:id/revisions
List revisions.

## POST /api/v1/nodes/:id/links
Create a link from node to another entity.

Request:
```json
{
  "targetEntityType": "node",
  "targetEntityId": "uuid",
  "linkType": "supports",
  "weight": 5,
  "confidence": 0.9,
  "rationale": "This concept is a prerequisite for the claim"
}
```

Response:
```json
{
  "data": {
    "link": {
      "id": "uuid",
      "linkType": "supports"
    }
  }
}
```

## GET /api/v1/nodes/:id/relationships
Get node neighborhood graph.

Query params:
- `depth` default 1
- `linkType`
- `direction` = `incoming | outgoing | both`

## DELETE /api/v1/links/:id
Delete link.
Permission: creator, editor, steward, or admin depending on policy

---

## 6. Debate Endpoints

MVP option: represent debates as node-scoped discussion threads or debate pages.

## GET /api/v1/nodes/:id/debate
Return structured debate summary.

Possible response:
```json
{
  "data": {
    "supports": [],
    "objections": [],
    "interpretations": []
  }
}
```

## POST /api/v1/nodes/:id/debate/entries
Create structured debate entry.

Request:
```json
{
  "entryType": "objection",
  "title": "Materialist objection",
  "body": "...",
  "evidenceLinks": []
}
```

Note:
- if this is too ambitious for sprint 1, route debate through posts/comments with a `nodeId` attachment.

---

## 7. Community, Post, and Comment Endpoints

## GET /api/v1/communities
List communities.

Query params:
- `scopeType`
- `scopeId`
- `q`

## POST /api/v1/communities
Create community.

Request:
```json
{
  "slug": "alt-theism-community",
  "title": "Alt-Theism Community",
  "description": "General discussion",
  "scopeType": "system",
  "scopeId": "uuid",
  "visibility": "public"
}
```

## GET /api/v1/communities/:slug
Get community detail plus post list.

## POST /api/v1/communities/:id/posts
Create post.

Request:
```json
{
  "title": "How should we define conscientiousness?",
  "body": "...",
  "postType": "discussion"
}
```

## GET /api/v1/posts/:id
Get post detail with comments.

## PATCH /api/v1/posts/:id
Edit post.
Permission: author or moderator/admin based on status and policy

## POST /api/v1/posts/:id/comments
Create comment.

Request:
```json
{
  "body": "I think this concept should stay canonical.",
  "parentCommentId": null
}
```

## PATCH /api/v1/comments/:id
Edit comment.

## POST /api/v1/posts/:id/vote
Vote on post.

Request:
```json
{
  "value": 1
}
```

## POST /api/v1/comments/:id/vote
Vote on comment.

Request:
```json
{
  "value": -1
}
```

---

## 8. Follow and Notification Endpoints

## POST /api/v1/follows
Create follow.

Request:
```json
{
  "entityType": "system",
  "entityId": "uuid"
}
```

## DELETE /api/v1/follows
Remove follow.

## GET /api/v1/notifications
List notifications.

Query params:
- `unreadOnly`
- `page`
- `pageSize`

## POST /api/v1/notifications/:id/read
Mark one as read.

## POST /api/v1/notifications/read-all
Mark all as read.

---

## 9. Atlas Endpoints

## GET /api/v1/atlas/systems
List systems with geo summaries.

Query params:
- `signalType`
- `provenanceType`
- `region`
- `timeRange`

## GET /api/v1/atlas/systems/:id
Get geographic distribution for one system.

Recommended response:
```json
{
  "data": {
    "system": {
      "id": "uuid",
      "name": "Alt-Theism"
    },
    "signals": [
      {
        "geographyType": "country",
        "geographyId": "US",
        "weight": 12,
        "signalType": "affinity",
        "provenanceType": "self_reported"
      }
    ],
    "legend": {
      "signalTypes": ["affinity", "activity", "historical"],
      "provenanceTypes": ["self_reported", "historical_annotation"]
    }
  }
}
```

## GET /api/v1/atlas/regions/:regionId
Get systems active in region.

## POST /api/v1/atlas/geo-signals
Create geo signal.

Permission:
- self-reported member affinity: authenticated member
- historical/research signals: contributor+ or import agent depending on policy

Request:
```json
{
  "systemId": "uuid",
  "nodeId": null,
  "signalType": "affinity",
  "geographyType": "region",
  "geographyId": "us-ny",
  "weight": 1,
  "provenanceType": "self_reported",
  "provenanceNote": "User opted into region-level visibility"
}
```

Security rule:
- public responses must not expose exact user-level locations unless explicit policy and consent allow it.

---

## 10. Search and Compare Endpoints

## GET /api/v1/search
Unified search.

Query params:
- `q` required
- `types` optional comma-separated: `system,page,node,community,post`
- `systemId`
- `truthState`
- `nodeType`
- `page`
- `pageSize`

Response:
```json
{
  "data": {
    "systems": [],
    "pages": [],
    "nodes": [],
    "communities": [],
    "posts": []
  },
  "meta": {
    "query": "conscientiousness"
  }
}
```

## POST /api/v1/compare
Compare systems or nodes.

Request:
```json
{
  "mode": "systems",
  "leftId": "uuid-a",
  "rightId": "uuid-b"
}
```

Response:
```json
{
  "data": {
    "mode": "systems",
    "left": {},
    "right": {},
    "overlaps": [],
    "differences": [],
    "linkedComparisons": []
  }
}
```

MVP note:
- comparison can begin as a server-composed summary with limited dimensions.

---

## 11. Report and Moderation Endpoints

## POST /api/v1/reports
Create report.

Request:
```json
{
  "targetType": "comment",
  "targetId": "uuid",
  "reasonCode": "harassment",
  "details": "Personal attack"
}
```

## GET /api/v1/moderation/queue
List open reports.
Permission: moderator/admin in relevant scope

Query params:
- `status`
- `targetType`
- `systemId`
- `communityId`

## POST /api/v1/moderation/actions
Take moderation action.

Request:
```json
{
  "targetType": "post",
  "targetId": "uuid",
  "actionType": "lock",
  "reason": "Escalating abuse",
  "reportId": "uuid"
}
```

Server behavior:
- persist audit log in `moderation_actions`
- mutate target status as appropriate
- optionally notify affected users

---

## 12. Validation and Authorization Rules

### Authorization Matrix Summary
- any authenticated user can create posts/comments/follows
- contributor+ can submit nodes/pages where system policy allows
- editor+ can approve/publish canonical content
- moderator+ can act on reports in scope
- steward controls system metadata and role assignments
- platform admin overrides across the platform

### Validation Rules
- slugs must be unique within required scope
- truth-state must be compatible with permission level
- geo signal payloads must obey privacy constraints
- votes must be `1` or `-1`
- edits to canonical content must create revisions

---

## 13. Pagination and Filtering Standard

Recommended query pattern:
- `page=1`
- `pageSize=20`
- max `pageSize=100`
- response `meta` includes `page`, `pageSize`, `total`, `hasNext`

Recommended filtering:
- list endpoints should accept scalar query filters only in MVP
- complex multi-filter compare/search can expand later

---

## 14. Suggested Service Layer Breakdown

### AuthService
- register
- login
- logout
- current session

### SystemService
- create system
- update system
- follow system
- branch system
- assign memberships

### PageService
- create page
- update page
- publish page
- list revisions

### NodeService
- create node
- update node
- create link
- get neighborhood

### CommunityService
- create community
- create post
- create comment
- vote

### AtlasService
- create geo signal
- aggregate map data
- region summaries

### ModerationService
- create report
- queue lookup
- take action
- audit logging

### SearchService
- unified search
- compare summaries

---

## 15. Recommended Frontend Contract Types

Each frontend agent should expect typed DTOs for:
- `AuthUserDto`
- `ProfileDto`
- `SystemSummaryDto`
- `SystemDetailDto`
- `PageDto`
- `NodeDto`
- `LinkDto`
- `CommunityDto`
- `PostDto`
- `CommentDto`
- `GeoSignalDto`
- `NotificationDto`
- `ReportDto`
- `ModerationActionDto`

---

## 16. Acceptance Criteria for API Completion

The API contract is MVP-ready when:
- all major resource groups have CRUD or list/detail coverage
- auth and RBAC checks are enforced server-side
- canonical content updates create revision records
- communities support posts/comments/votes/reports
- atlas endpoints return aggregate-safe data
- search returns labeled mixed resource results
- compare returns structured side-by-side output, even if simplified initially

---

## 17. Recommended Implementation Order

1. auth + me
2. systems + memberships
3. pages + revisions
4. nodes + links
5. communities + posts + comments + votes
6. reports + moderation queue
7. atlas endpoints
8. unified search
9. compare endpoint

---

## 18. Agent Handoff Summary

Backend/API agent objective:
Implement the Belief Atlas MVP REST API with TypeScript, Express, Drizzle, and PostgreSQL. Enforce all permission checks server-side. Keep canonical content workflows distinct from community discussion workflows. Ensure pages and nodes create immutable revision snapshots on substantive changes. Provide atlas endpoints that return privacy-safe, aggregate geographic data rather than raw user-level location exposure.
