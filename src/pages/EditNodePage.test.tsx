import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { EditNodePage } from "./EditNodePage";

describe("EditNodePage", () => {
  it("loads an existing node, saves a revision, and navigates back to the detail route", async () => {
    const user = userEvent.setup();

    global.fetch = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);

      if (url.endsWith("/api/v1/nodes/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa") && !init?.method) {
        return new Response(
          JSON.stringify({
            data: {
              id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
              slug: "recursive-selfhood",
              title: "Recursive selfhood",
              summary: "The self as both observer and participant in belief formation.",
              body: "A concept describing the self as both observer and participant in belief formation.",
              nodeType: "concept",
              truthState: "canonical",
              status: "published",
              system: {
                id: "11111111-1111-4111-8111-111111111111",
                slug: "alt-theism",
                name: "Alt-Theism",
              },
              revisions: [
                {
                  id: "rev-node-1",
                  editorDisplayName: "Belief Atlas Admin",
                  changeSummary: "Seeded canonical concept",
                  createdAt: "2026-03-26",
                },
              ],
              links: [],
            },
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      }

      if (
        url.endsWith("/api/v1/nodes/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa") &&
        init?.method === "PATCH"
      ) {
        return new Response(
          JSON.stringify({
            data: {
              node: {
                id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
                slug: "recursive-selfhood",
                updatedAt: "2026-03-26",
                revisionId: "rev-node-2",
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
        <MemoryRouter initialEntries={["/nodes/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa/edit"]}>
          <Routes>
            <Route path="/nodes/:nodeId/edit" element={<EditNodePage />} />
            <Route path="/nodes/:nodeId" element={<div>Saved node detail</div>} />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>,
    );

    expect(await screen.findByDisplayValue("Recursive selfhood")).toBeInTheDocument();

    await user.clear(screen.getByLabelText("Title"));
    await user.type(screen.getByLabelText("Title"), "Recursive selfhood revised");
    await user.type(screen.getByLabelText("Change Summary"), "Clarified definition");
    await user.click(screen.getByRole("button", { name: /save node revision/i }));

    expect(await screen.findByText("Saved node detail")).toBeInTheDocument();
  });
});
