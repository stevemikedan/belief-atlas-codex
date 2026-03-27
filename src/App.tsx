import { Navigate, Route, Routes } from "react-router-dom";
import { AuthGate } from "./components/AuthGate";
import { AppShell } from "./components/AppShell";
import { AtlasPage } from "./pages/AtlasPage";
import { CommunitiesPage } from "./pages/CommunitiesPage";
import { CommunityDetailPage } from "./pages/CommunityDetailPage";
import { CreateNodePage } from "./pages/CreateNodePage";
import { CreatePagePage } from "./pages/CreatePagePage";
import { CreateForkSystemPage } from "./pages/CreateForkSystemPage";
import { ComparePage } from "./pages/ComparePage";
import { CreateSystemPage } from "./pages/CreateSystemPage";
import { DashboardPage } from "./pages/DashboardPage";
import { EditPagePage } from "./pages/EditPagePage";
import { ExplorePage } from "./pages/ExplorePage";
import { HomePage } from "./pages/HomePage";
import { EditNodePage } from "./pages/EditNodePage";
import { LoginPage } from "./pages/LoginPage";
import { ModerationPage } from "./pages/ModerationPage";
import { NodeDetailPage } from "./pages/NodeDetailPage";
import { NotificationsPage } from "./pages/NotificationsPage";
import { PageDetailPage } from "./pages/PageDetailPage";
import { PostDetailPage } from "./pages/PostDetailPage";
import { PrivacySettingsPage } from "./pages/PrivacySettingsPage";
import { ProfileSettingsPage } from "./pages/ProfileSettingsPage";
import { ProfilePage } from "./pages/ProfilePage";
import { RegisterPage } from "./pages/RegisterPage";
import { SearchPage } from "./pages/SearchPage";
import { SystemDetailPage } from "./pages/SystemDetailPage";
import { SystemDashboardPage } from "./pages/SystemDashboardPage";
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
        <Route
          path="/pages/:pageSlug/edit"
          element={
            <AuthGate mode="protected">
              <EditPagePage />
            </AuthGate>
          }
        />
        <Route path="/nodes/:nodeId" element={<NodeDetailPage />} />
        <Route
          path="/nodes/:nodeId/edit"
          element={
            <AuthGate mode="protected">
              <EditNodePage />
            </AuthGate>
          }
        />
        <Route path="/atlas" element={<AtlasPage />} />
        <Route path="/compare" element={<ComparePage />} />
        <Route path="/communities" element={<CommunitiesPage />} />
        <Route path="/communities/:communitySlug" element={<CommunityDetailPage />} />
        <Route path="/search" element={<SearchPage />} />
        <Route path="/posts/:postId" element={<PostDetailPage />} />
        <Route path="/profiles/:handle" element={<ProfilePage />} />
        <Route
          path="/login"
          element={
            <AuthGate mode="guest">
              <LoginPage />
            </AuthGate>
          }
        />
        <Route
          path="/register"
          element={
            <AuthGate mode="guest">
              <RegisterPage />
            </AuthGate>
          }
        />
        <Route
          path="/dashboard"
          element={
            <AuthGate mode="protected">
              <DashboardPage />
            </AuthGate>
          }
        />
        <Route
          path="/dashboard/systems/:systemId"
          element={
            <AuthGate mode="protected">
              <SystemDashboardPage />
            </AuthGate>
          }
        />
        <Route
          path="/dashboard/moderation"
          element={
            <AuthGate mode="protected">
              <ModerationPage />
            </AuthGate>
          }
        />
        <Route
          path="/create/system"
          element={
            <AuthGate mode="protected">
              <CreateSystemPage />
            </AuthGate>
          }
        />
        <Route
          path="/systems/:systemSlug/fork"
          element={
            <AuthGate mode="protected">
              <CreateForkSystemPage />
            </AuthGate>
          }
        />
        <Route
          path="/create/page"
          element={
            <AuthGate mode="protected">
              <CreatePagePage />
            </AuthGate>
          }
        />
        <Route
          path="/create/node"
          element={
            <AuthGate mode="protected">
              <CreateNodePage />
            </AuthGate>
          }
        />
        <Route
          path="/settings/profile"
          element={
            <AuthGate mode="protected">
              <ProfileSettingsPage />
            </AuthGate>
          }
        />
        <Route
          path="/settings/privacy"
          element={
            <AuthGate mode="protected">
              <PrivacySettingsPage />
            </AuthGate>
          }
        />
        <Route
          path="/notifications"
          element={
            <AuthGate mode="protected">
              <NotificationsPage />
            </AuthGate>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
