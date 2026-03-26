import { Navigate, Route, Routes } from "react-router-dom";
import { AppShell } from "./components/AppShell";
import { PlaceholderPage } from "./components/PlaceholderPage";
import { AtlasPage } from "./pages/AtlasPage";
import { CommunitiesPage } from "./pages/CommunitiesPage";
import { CommunityDetailPage } from "./pages/CommunityDetailPage";
import { ComparePage } from "./pages/ComparePage";
import { ExplorePage } from "./pages/ExplorePage";
import { HomePage } from "./pages/HomePage";
import { NodeDetailPage } from "./pages/NodeDetailPage";
import { PageDetailPage } from "./pages/PageDetailPage";
import { SearchPage } from "./pages/SearchPage";
import { SystemDetailPage } from "./pages/SystemDetailPage";
import { SystemsPage } from "./pages/SystemsPage";

export function App() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/explore" element={<ExplorePage />} />
        <Route path="/systems" element={<SystemsPage />} />
        <Route path="/systems/:systemSlug" element={<SystemDetailPage section="overview" />} />
        <Route path="/systems/:systemSlug/canon" element={<SystemDetailPage section="canon" />} />
        <Route path="/systems/:systemSlug/concepts" element={<SystemDetailPage section="concepts" />} />
        <Route path="/systems/:systemSlug/claims" element={<SystemDetailPage section="claims" />} />
        <Route path="/systems/:systemSlug/debates" element={<SystemDetailPage section="debates" />} />
        <Route path="/systems/:systemSlug/history" element={<SystemDetailPage section="history" />} />
        <Route path="/systems/:systemSlug/atlas" element={<SystemDetailPage section="atlas" />} />
        <Route path="/systems/:systemSlug/community" element={<SystemDetailPage section="community" />} />
        <Route path="/pages/:pageSlug" element={<PageDetailPage />} />
        <Route path="/nodes/:nodeId" element={<NodeDetailPage />} />
        <Route path="/atlas" element={<AtlasPage />} />
        <Route path="/compare" element={<ComparePage />} />
        <Route path="/communities" element={<CommunitiesPage />} />
        <Route path="/communities/:communitySlug" element={<CommunityDetailPage />} />
        <Route path="/search" element={<SearchPage />} />
        <Route path="/posts/:postId" element={<PlaceholderPage title="Post" description="Thread detail will land with the discussion layer." />} />
        <Route path="/login" element={<PlaceholderPage title="Login" description="Authentication screens will connect to the auth API contract next." />} />
        <Route path="/register" element={<PlaceholderPage title="Register" description="Registration will validate email, password, and handle uniqueness." />} />
        <Route path="/dashboard" element={<PlaceholderPage title="Dashboard" description="Creator and moderator workflows will live here." />} />
        <Route path="/dashboard/systems/:systemId" element={<PlaceholderPage title="System Dashboard" description="System-scoped editorial controls are scaffolded for a later pass." />} />
        <Route path="/dashboard/moderation" element={<PlaceholderPage title="Moderation" description="Reports and moderation actions will be wired to backend tables later." />} />
        <Route path="/create/system" element={<PlaceholderPage title="Create System" description="System creation will follow the system contract from the spec pack." />} />
        <Route path="/create/page" element={<PlaceholderPage title="Create Page" description="Page editing will be markdown-first with revision history." />} />
        <Route path="/create/node" element={<PlaceholderPage title="Create Node" description="Node creation will support truth-state and link composition." />} />
        <Route path="/settings/profile" element={<PlaceholderPage title="Profile Settings" description="Public profile controls and geo-affinity privacy settings go here." />} />
        <Route path="/settings/privacy" element={<PlaceholderPage title="Privacy Settings" description="Privacy controls will align with the geo-signal model from the DB spec." />} />
        <Route path="/notifications" element={<PlaceholderPage title="Notifications" description="Notification feeds will arrive with user-specific data wiring." />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
