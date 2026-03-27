import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { CreateForkSystemPage } from "./CreateForkSystemPage";

describe("CreateForkSystemPage", () => {
  it("creates a forked system and navigates to the new route", async () => {
    const user = userEvent.setup();

    global.fetch = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);

      if (url.endsWith("/api/v1/me") && !init?.method) {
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
              originStory: "Alt-Theism emerged from recursive meaning work.",
              governanceModel: "founder-stewarded",
              viewerFollowing: false,
              featuredNodeTitles: [],
              stats: { pages: 12, nodes: 47, communities: 2, followers: 10 },
              featuredPages: [],
              pageIndex: [],
              featuredNodes: [],
              nodeIndex: [],
              debates: [],
              history: [],
              branches: [],
              community: { slug: "alt-theism-forum", title: "Alt-Theism Forum", postCount: 28 },
              atlasSnapshot: [],
            },
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      }

      if (url.endsWith("/api/v1/systems/11111111-1111-4111-8111-111111111111/forks") && init?.method === "POST") {
        return new Response(
          JSON.stringify({
            data: {
              system: {
                id: "fork-system-1",
                slug: "alt-theism-reform",
                name: "Alt-Theism Reform",
              },
              membership: { role: "steward" },
              branch: {
                parentSystemId: "11111111-1111-4111-8111-111111111111",
                childSystemId: "fork-system-1",
                relationshipLabel: "branch_of",
              },
            },
          }),
          { status: 201, headers: { "Content-Type": "application/json" } },
        );
      }

      throw new Error(`Unhandled fetch in test: ${url}`);
    }) as typeof fetch;

    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
    });

    render(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter initialEntries={["/systems/alt-theism/fork"]}>
          <Routes>
            <Route path="/systems/:systemSlug/fork" element={<CreateForkSystemPage />} />
            <Route path="/systems/:systemSlug" element={<div>Fork destination</div>} />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>,
    );

    expect(await screen.findByRole("heading", { name: /branch from alt-theism/i })).toBeInTheDocument();

    await user.type(screen.getByLabelText("Name"), "Alt-Theism Reform");
    await user.type(screen.getByLabelText("Slug"), "alt-theism-reform");
    await user.type(screen.getByLabelText("Subtitle"), "A branch interpretation");
    await user.type(screen.getByLabelText("Description"), "A reformist branch that restructures ritual memory and canon boundaries.");
    await user.type(screen.getByLabelText("Canonical Summary"), "A branch summary");
    await user.type(screen.getByLabelText("Origin Story"), "A branch origin story");
    await user.type(screen.getByLabelText("Governance Model"), "editorial steward");
    await user.type(screen.getByLabelText("Reason"), "Formalizing a sustained interpretive split.");
    await user.click(screen.getByRole("button", { name: /create fork/i }));

    expect(await screen.findByText("Fork destination")).toBeInTheDocument();
  }, 20000);
});
