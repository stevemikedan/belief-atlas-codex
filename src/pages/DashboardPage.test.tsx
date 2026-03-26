import { screen } from "@testing-library/react";
import { DashboardPage } from "./DashboardPage";
import { renderWithProviders } from "../test/test-utils";

describe("DashboardPage", () => {
  it("shows stewarded systems for the current user", async () => {
    global.fetch = vi.fn(async (input: RequestInfo | URL) => {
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
              memberships: [{ systemId: "system-1", role: "steward" }],
            },
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      }

      if (url.endsWith("/api/v1/systems")) {
        return new Response(
          JSON.stringify({
            data: [
              {
                id: "system-1",
                slug: "atlas-faith",
                name: "Atlas Faith",
                subtitle: "A mapped belief system",
                description: "Description",
                systemType: "custom",
                status: "draft",
                visibility: "public",
                truthState: "canonical",
                featuredNodeTitles: [],
              },
            ],
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      }

      throw new Error(`Unhandled fetch in test: ${url}`);
    }) as typeof fetch;

    renderWithProviders(<DashboardPage />);

    expect(await screen.findByRole("heading", { name: "User" })).toBeInTheDocument();
    expect(screen.getByText("Atlas Faith")).toBeInTheDocument();
    expect(screen.getByText("A mapped belief system")).toBeInTheDocument();
  });
});
