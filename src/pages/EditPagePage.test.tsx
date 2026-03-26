import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { EditPagePage } from "./EditPagePage";

describe("EditPagePage", () => {
  it("loads an existing page, saves a revision, and navigates back to the detail route", async () => {
    const user = userEvent.setup();

    global.fetch = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);

      if (url.endsWith("/api/v1/pages/alt-theism-overview") && !init?.method) {
        return new Response(
          JSON.stringify({
            data: {
              id: "55555555-5555-4555-8555-555555555555",
              slug: "alt-theism-overview",
              title: "Alt-Theism Overview",
              body: "Alt-Theism begins with the claim that beliefs form navigable structures rather than isolated propositions.",
              pageType: "overview",
              truthState: "canonical",
              status: "published",
              updatedAt: "2026-03-26",
              system: {
                id: "11111111-1111-4111-8111-111111111111",
                slug: "alt-theism",
                name: "Alt-Theism",
              },
              revisions: [
                {
                  id: "rev-page-1",
                  editorDisplayName: "Belief Atlas Admin",
                  changeSummary: "Seeded canonical overview",
                  createdAt: "2026-03-26",
                },
              ],
            },
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      }

      if (
        url.endsWith("/api/v1/pages/55555555-5555-4555-8555-555555555555") &&
        init?.method === "PATCH"
      ) {
        return new Response(
          JSON.stringify({
            data: {
              page: {
                id: "55555555-5555-4555-8555-555555555555",
                slug: "alt-theism-overview",
                updatedAt: "2026-03-26",
                revisionId: "rev-page-2",
              },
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
        <MemoryRouter initialEntries={["/pages/alt-theism-overview/edit"]}>
          <Routes>
            <Route path="/pages/:pageSlug/edit" element={<EditPagePage />} />
            <Route path="/pages/:pageSlug" element={<div>Saved page detail</div>} />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>,
    );

    expect(await screen.findByDisplayValue("Alt-Theism Overview")).toBeInTheDocument();

    await user.clear(screen.getByLabelText("Title"));
    await user.type(screen.getByLabelText("Title"), "Alt-Theism Overview Revised");
    await user.type(screen.getByLabelText("Change Summary"), "Clarified intro framing");
    await user.click(screen.getByRole("button", { name: /save revision/i }));

    expect(await screen.findByText("Saved page detail")).toBeInTheDocument();
  });
});
