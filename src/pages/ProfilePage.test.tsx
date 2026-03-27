import { render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { ProfilePage } from "./ProfilePage";

describe("ProfilePage", () => {
  it("renders a public profile and stewarded systems", async () => {
    global.fetch = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);

      if (url.endsWith("/api/v1/me") && !init?.method) {
        return new Response(JSON.stringify({ error: { code: "UNAUTHORIZED" } }), {
          status: 401,
          headers: { "Content-Type": "application/json" },
        });
      }

      if (url.endsWith("/api/v1/profiles/anika")) {
        return new Response(
          JSON.stringify({
            data: {
              handle: "anika",
              displayName: "Anika",
              bio: "Writes about ritual memory and canon revision.",
              memberships: [
                {
                  systemId: "11111111-1111-4111-8111-111111111111",
                  role: "steward",
                },
              ],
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
                id: "11111111-1111-4111-8111-111111111111",
                slug: "alt-theism",
                name: "Alt-Theism",
                subtitle: "A recursive spiritual framework",
                description: "Builds a layered worldview.",
                systemType: "hybrid",
                status: "active",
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

    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
    });

    render(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter initialEntries={["/profiles/anika"]}>
          <Routes>
            <Route path="/profiles/:handle" element={<ProfilePage />} />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>,
    );

    expect(await screen.findByRole("heading", { name: "Anika" })).toBeInTheDocument();
    expect(screen.getByText("@anika")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /Alt-Theism A recursive spiritual framework Steward/i }),
    ).toBeInTheDocument();
  });
});
