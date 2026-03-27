import { screen } from "@testing-library/react";
import { Route, Routes } from "react-router-dom";
import { AppShell } from "./AppShell";
import { renderWithProviders } from "../test/test-utils";

describe("AppShell", () => {
  it("shows an unread notification badge for signed-in users", async () => {
    global.fetch = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);

      if (url.endsWith("/api/v1/me")) {
        return new Response(
          JSON.stringify({
            data: {
              user: { id: "user-1", email: "user@example.com", platformRole: "user" },
              profile: {
                handle: "user",
                displayName: "User",
                bio: null,
                allowGeoAffinity: false,
                geoPrecision: "region",
              },
              memberships: [],
            },
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      }

      if (url.endsWith("/api/v1/notifications") && !init?.method) {
        return new Response(
          JSON.stringify({
            data: [
              {
                id: "notification-1",
                notificationType: "reply",
                entityType: "post",
                entityId: "post-1",
                message: "User replied to your post.",
                readAt: null,
                createdAt: "2026-03-26",
              },
              {
                id: "notification-2",
                notificationType: "moderation_notice",
                entityType: "post",
                entityId: "post-1",
                message: "Your report was resolved.",
                readAt: null,
                createdAt: "2026-03-26",
              },
            ],
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      }

      throw new Error(`Unhandled fetch in test: ${url}`);
    }) as typeof fetch;

    renderWithProviders(
      <Routes>
        <Route element={<AppShell />}>
          <Route path="/" element={<div>Home</div>} />
        </Route>
      </Routes>,
      { route: "/" },
    );

    expect(await screen.findByRole("link", { name: "Notifications (2)" })).toBeInTheDocument();
  });
});
