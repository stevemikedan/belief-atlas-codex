import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { SystemDetailPage } from "./SystemDetailPage";

describe("SystemDetailPage", () => {
  it("follows a system from the detail screen", async () => {
    const user = userEvent.setup();
    let viewerFollowing = false;
    let followers = 10;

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

      if (url.endsWith("/api/v1/systems/alt-theism") && !init?.method) {
        return new Response(
          JSON.stringify({
            data: {
              id: "11111111-1111-4111-8111-111111111111",
              slug: "alt-theism",
              name: "Alt-Theism",
              subtitle: "A recursive spiritual framework",
              description: "Builds a layered worldview from self-reflection, ritual, and comparative metaphysics.",
              systemType: "hybrid",
              status: "active",
              visibility: "public",
              truthState: "canonical",
              canonicalSummary: "Alt-Theism treats belief as a layered atlas.",
              originStory: "Alt-Theism emerged from attempts to reconcile ritual continuity with modern recursive meaning.",
              governanceModel: "founder-stewarded",
              viewerFollowing,
              featuredNodeTitles: ["Recursive selfhood"],
              stats: {
                pages: 12,
                nodes: 47,
                communities: 2,
                followers,
              },
              featuredPages: [],
              featuredNodes: [],
              debates: [],
              branches: [],
              community: {
                slug: "alt-theism-forum",
                title: "Alt-Theism Forum",
                postCount: 28,
              },
              atlasSnapshot: [],
            },
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      }

      if (
        url.endsWith("/api/v1/systems/11111111-1111-4111-8111-111111111111/follow") &&
        init?.method === "POST"
      ) {
        viewerFollowing = true;
        followers = 11;

        return new Response(
          JSON.stringify({
            data: {
              systemId: "11111111-1111-4111-8111-111111111111",
              followers,
              viewerFollowing,
            },
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      }

      throw new Error(`Unhandled fetch in test: ${url}`);
    }) as typeof fetch;

    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
    });

    render(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter initialEntries={["/systems/alt-theism"]}>
          <Routes>
            <Route path="/systems/:systemSlug" element={<SystemDetailPage section="overview" />} />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>,
    );

    expect(await screen.findByRole("heading", { name: "Alt-Theism" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /follow system/i })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /follow system/i }));

    expect(await screen.findByRole("button", { name: /following/i })).toBeInTheDocument();
    expect(screen.getByText("11")).toBeInTheDocument();
  });
});
