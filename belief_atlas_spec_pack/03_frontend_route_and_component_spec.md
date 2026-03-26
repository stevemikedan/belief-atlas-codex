# Belief Atlas — Frontend Route and Component Spec

## Purpose
This document defines the MVP frontend structure for Belief Atlas. It is intended for frontend/UI coding agents implementing the app shell, routes, page templates, component hierarchy, and page-level acceptance criteria.

## Frontend Goals
- make systems legible
- clearly separate canonical content from community discourse
- make graph relationships understandable without overwhelming users
- add atlas/map value without making it gimmicky
- keep pages highly navigable and accessible

## Recommended Stack Alignment
- React + TypeScript
- Vite app shell
- TanStack Query for server state
- React Router for route composition
- utility-first styling plus shadcn/Radix-style primitives
- markdown-first rendering for canonical pages
- map library introduced at atlas phase

---

## 1. Global UX Principles

1. **Truth-state is always visible**  
   Pages and nodes must visibly show whether content is canonical, interpretive, speculative, contested, or deprecated.

2. **Canonical and community layers are visually distinct**  
   Canonical content should look stable and editorial. Community discussions should feel conversational.

3. **Graph complexity is progressive**  
   Default to local relationships, not giant hairball visualizations.

4. **Maps should explain provenance**  
   Every geographic display must show what kind of signal it represents.

5. **Navigation should be dual-purpose**  
   Users should be able to browse by page hierarchy and by linked concepts.

---

## 2. Route Inventory

## Public Routes
- `/`
- `/explore`
- `/systems`
- `/systems/:systemSlug`
- `/systems/:systemSlug/canon`
- `/systems/:systemSlug/concepts`
- `/systems/:systemSlug/claims`
- `/systems/:systemSlug/debates`
- `/systems/:systemSlug/history`
- `/systems/:systemSlug/atlas`
- `/systems/:systemSlug/community`
- `/pages/:pageSlug`
- `/nodes/:nodeId`
- `/atlas`
- `/compare`
- `/communities`
- `/communities/:communitySlug`
- `/posts/:postId`
- `/search`

## Authenticated Routes
- `/login`
- `/register`
- `/dashboard`
- `/dashboard/systems/:systemId`
- `/dashboard/moderation`
- `/create/system`
- `/create/page`
- `/create/node`
- `/settings/profile`
- `/settings/privacy`
- `/notifications`

---

## 3. App Shell

### Core Layout Regions
- top navigation bar
- optional left sidebar for system navigation
- main content area
- optional right sidebar for related objects / metadata / actions
- footer

### Top Navigation Items
- Home
- Explore
- Systems
- Atlas
- Compare
- Communities
- Create
- Search
- Profile menu

### Global Search Behavior
- typeahead in nav
- quick results grouped by systems, pages, nodes, communities, posts
- enter opens full `/search?q=` page

---

## 4. Shared UI Components

## 4.1 Core Structural Components
- `AppShell`
- `TopNav`
- `SideNav`
- `RightRail`
- `PageContainer`
- `SectionHeader`
- `EmptyState`
- `LoadingState`
- `ErrorState`

## 4.2 Content Status Components
- `TruthStateBadge`
- `ContentStatusBadge`
- `RoleBadge`
- `ProvenanceBadge`

## 4.3 Data Cards
- `SystemCard`
- `NodeCard`
- `PageCard`
- `CommunityCard`
- `PostCard`
- `GeoSignalCard`
- `CompareSummaryCard`

## 4.4 Interaction Components
- `FollowButton`
- `VoteControl`
- `ReportButton`
- `RevisionHistoryDrawer`
- `LinkComposer`
- `MembershipRoleSelect`
- `PublishActionBar`

## 4.5 Graph and Atlas Components
- `RelationshipList`
- `NeighborhoodGraphPanel`
- `AtlasMap`
- `AtlasLegend`
- `AtlasFilters`
- `RegionSummaryPanel`

## 4.6 Editorial Components
- `MarkdownEditor`
- `PageRenderer`
- `NodeEditorForm`
- `PageEditorForm`
- `RevisionDiffViewer`

## 4.7 Discussion Components
- `CommunityHeader`
- `PostComposer`
- `CommentThread`
- `CommentComposer`
- `DebateSummaryPanel`

---

## 5. Page Specifications

## 5.1 Home Page — `/`

### Purpose
Explain the platform and orient new visitors.

### Sections
- hero section with concise product statement
- featured systems
- recent debates or active discussions
- atlas preview
- how it works
- create or explore CTA

### Required Components
- `TopNav`
- `SystemCard` grid
- `PostCard` list
- atlas preview component

### Acceptance Criteria
- a new user understands Belief Atlas in under 10 seconds
- featured systems are visible without requiring scroll overload
- atlas concept is present but not dominant

## 5.2 Explore Page — `/explore`

### Purpose
Discovery across all systems and concepts.

### Sections
- filter controls
- trending systems
- recent canonical updates
- active communities
- popular concepts/claims

### Filters
- system type
- truth-state
- node type
- region
- activity level

### Acceptance Criteria
- users can discover multiple systems without knowing exact names

## 5.3 Systems Index — `/systems`

### Purpose
Browse all systems.

### Layout
- search/filter bar
- system card grid or list toggle
- sort options: recent, popular, alphabetical

### Acceptance Criteria
- systems are easy to scan
- each card clearly shows type, visibility, and summary

## 5.4 System Overview Page — `/systems/:systemSlug`

### Purpose
Primary entry point into one worldview.

### Layout
- header with system name, subtitle, type, follow button
- summary section
- core principles / featured nodes
- featured pages
- recent community activity
- atlas snapshot
- lineage/branch summary if present

### Tabs or subnav
- Overview
- Canon
- Concepts
- Claims
- Debates
- Atlas
- Community
- History

### Right Rail
- truth-state legend
- founder/steward info
- quick stats
- create contribution buttons if permitted

### Acceptance Criteria
- a user can understand what the system is and where to go next
- overview does not bury canonical entry content under community noise

## 5.5 Canon Page Index — `/systems/:systemSlug/canon`

### Purpose
Browse canonical and editorial pages.

### Layout
- page type filters
- page list with truth-state and status
- quick access to overview, glossary, FAQ, doctrine pages

### Acceptance Criteria
- canonical content is easy to distinguish from essays and community material

## 5.6 Concepts Index — `/systems/:systemSlug/concepts`

### Purpose
Browse concept nodes.

### Layout
- node filters by type/truth-state
- searchable list or card grid
- optional local graph preview for selected node

## 5.7 Claims Index — `/systems/:systemSlug/claims`

### Purpose
Browse claim nodes and see which are most debated.

### Layout
- claims list
- support/objection counts
- contested badge where applicable

## 5.8 Debates Page — `/systems/:systemSlug/debates`

### Purpose
Aggregate major debates around the system.

### Layout
- debate cards grouped by node/claim
- filters for support, objection, interpretation, unresolved

### Acceptance Criteria
- debates feel attached to ideas, not free-floating outrage threads

## 5.9 History Page — `/systems/:systemSlug/history`

### Purpose
Show revisions, branch lineage, and major milestones.

### Layout
- revision timeline
- branch tree summary
- major canonical changes

## 5.10 System Atlas Page — `/systems/:systemSlug/atlas`

### Purpose
Show geographic distribution of one system.

### Layout
- map
- legend and provenance explanation
- filters for signal type, region, time range
- region summary table/list below map

### Acceptance Criteria
- users understand whether the map reflects affinity, activity, or historical association
- exact user locations are never exposed by default

## 5.11 System Community Page — `/systems/:systemSlug/community`

### Purpose
Primary discussion layer for the system.

### Layout
- community header
- create post button
- feed with sort options: top, new, active
- right rail with related canonical content

### Acceptance Criteria
- discussion is easy to enter but clearly secondary to canon when relevant

## 5.12 Page Detail — `/pages/:pageSlug`

### Purpose
Read one canonical or editorial page.

### Layout
- title and badges
- page body renderer
- metadata strip: author, updated date, truth-state, status
- related nodes sidebar
- revision history drawer/button
- optional linked discussion panel

### Acceptance Criteria
- page reading experience is calm, readable, and clearly labeled
- revisions are accessible without cluttering the main reading flow

## 5.13 Node Detail — `/nodes/:nodeId`

### Purpose
Read one structured knowledge object and explore its relationships.

### Layout
- node title, node type, truth-state, status
- summary section
- body section
- relationship tabs: incoming, outgoing, grouped by link type
- local graph panel
- debate summary panel
- related geography section if any
- revision history

### Acceptance Criteria
- node relationships are understandable in both list and graph form
- users can find objections/supports without leaving context

## 5.14 Atlas Index — `/atlas`

### Purpose
Explore geography across all systems.

### Layout
- large map
- system selector
- signal type filters
- region summaries
- compare prompt

### Acceptance Criteria
- atlas serves as discovery, not just decoration
- provenance is always explained

## 5.15 Compare Page — `/compare`

### Purpose
Compare systems or concepts side by side.

### Layout
- compare selector panel
- left/right comparison columns
- overlap/difference summaries
- related linked concepts
- option to switch mode: systems vs nodes

### Acceptance Criteria
- differences and overlaps are readable without excessive jargon

## 5.16 Communities Index — `/communities`

### Purpose
Browse all communities.

### Layout
- filters by scope type and activity
- community list/cards

## 5.17 Community Detail — `/communities/:communitySlug`

### Purpose
Browse posts in one community.

### Layout
- community header
- post feed
- sort controls
- about sidebar

## 5.18 Post Detail — `/posts/:postId`

### Purpose
Read one discussion thread.

### Layout
- post header with type and author
- body
- vote controls
- report button
- comment thread
- comment composer
- related node/system links

### Acceptance Criteria
- comment threading is easy to follow
- moderation states are visible when content is removed or locked

## 5.19 Dashboard — `/dashboard`

### Purpose
Authenticated home for creation and moderation shortcuts.

### Sections
- followed systems
- drafts
- pending reviews
- notifications
- quick create actions

## 5.20 System Dashboard — `/dashboard/systems/:systemId`

### Purpose
Scoped management for system stewards/editors.

### Sections
- system settings
- membership management
- page/node drafts
- review queue
- moderation queue
- atlas data overview

## 5.21 Moderation Dashboard — `/dashboard/moderation`

### Purpose
Central moderation interface.

### Sections
- open reports
- filters
- action history
- target preview panel

## 5.22 Create System — `/create/system`

### Form Fields
- name
- slug
- subtitle
- description
- type
- visibility
- governance model
- starter content toggle

### Acceptance Criteria
- successful creation redirects to system dashboard or overview page

## 5.23 Create Page — `/create/page`

### Form Fields
- system selector
- title
- slug
- page type
- truth-state
- body editor
- save draft / submit for review / publish where permitted

## 5.24 Create Node — `/create/node`

### Form Fields
- system selector
- node type
- title
- slug
- summary
- body
- truth-state
- initial related links

## 5.25 Profile Settings — `/settings/profile`

### Controls
- display name
- bio
- avatar
- public handle

## 5.26 Privacy Settings — `/settings/privacy`

### Controls
- profile visibility
- allow geo affinity
- geo precision
- notification defaults

---

## 6. State and Data Fetching Plan

### Query Keys
Use structured query keys, e.g.:
- `['me']`
- `['systems', filters]`
- `['system', systemSlug]`
- `['pages', systemId, filters]`
- `['page', pageSlug]`
- `['nodes', systemId, filters]`
- `['node', nodeId]`
- `['community', communitySlug]`
- `['post', postId]`
- `['atlas', filters]`
- `['notifications']`

### Mutation Patterns
- optimistic updates only for low-risk actions like follow/unfollow and vote
- non-optimistic for canonical edits, moderation actions, and branching

---

## 7. Form and Validation Strategy

Recommended:
- shared validation schemas with backend
- inline validation for required fields and slug format
- markdown editor preview for pages
- autosave drafts later, not required for initial MVP

---

## 8. Accessibility Requirements

- keyboard navigable primary flows
- visible focus states
- screen-reader labels on interactive elements
- graph views must have a list/table alternative
- map views must have textual region summaries
- badges must not rely on color alone

---

## 9. Responsive Behavior

### Mobile
- collapse sidebars into drawers
- use tabbed sections on system and node pages
- maps switch to summary-first layouts

### Tablet/Desktop
- allow split layouts with right rail for metadata and actions
- preserve reading width for canonical pages

---

## 10. Design Language Guidance

The interface should feel:
- thoughtful
- legible
- map-informed
- editorial without being stiff
- community-capable without being chaotic

Avoid:
- hyper-gamified social feed styling
- over-dense graph visuals by default
- bright warning colors everywhere
- academic clutter

---

## 11. Frontend Folder Structure Recommendation

Example:
- `src/app/`
- `src/routes/`
- `src/components/layout/`
- `src/components/badges/`
- `src/components/cards/`
- `src/components/editorial/`
- `src/components/discussion/`
- `src/components/graph/`
- `src/components/atlas/`
- `src/features/auth/`
- `src/features/systems/`
- `src/features/pages/`
- `src/features/nodes/`
- `src/features/communities/`
- `src/features/atlas/`
- `src/features/moderation/`
- `src/lib/api/`
- `src/lib/query/`
- `src/lib/utils/`
- `src/types/`

---

## 12. MVP Page Build Order

### Wave 1
- app shell
- home
- systems index
- system overview
- page detail
- auth pages

### Wave 2
- concepts index
- node detail
- create page/node/system forms
- dashboard

### Wave 3
- community detail
- post detail
- moderation dashboard

### Wave 4
- atlas index
- system atlas
- compare page

---

## 13. Acceptance Criteria by Build Wave

## Wave 1 Ready When
- navigation works
- users can browse systems and read canonical pages
- truth-state badges render correctly
- auth flow works end to end

## Wave 2 Ready When
- users can view nodes and relationships
- creators can submit pages and nodes
- revision history is accessible

## Wave 3 Ready When
- users can create posts/comments
- moderators can view reports and act

## Wave 4 Ready When
- atlas maps render with filters and legend
- compare page can contrast at least two systems at a basic level

---

## 14. Agent Handoff Summary

Frontend agent objective:
Build the Belief Atlas MVP frontend in React + TypeScript with a route structure centered on systems, canonical pages, structured nodes, discussions, and a geographic atlas. Preserve strong visual separation between canonical and community content. Keep truth-state and provenance visible throughout the UI. Default to approachable list and card interfaces, with graph and map visualizations as supporting tools rather than the only navigation model.
