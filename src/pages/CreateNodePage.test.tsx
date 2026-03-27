import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { CreateNodePage } from "./CreateNodePage";

describe("CreateNodePage", () => {
  it("submits a valid node and navigates to the node route", async () => {
    const user = userEvent.setup();

    global.fetch = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);

      if (url.endsWith("/api/v1/systems") && !init?.method) {
        return new Response(
          JSON.stringify({
            data: [
              {
                id: "11111111-1111-4111-8111-111111111111",
                slug: "alt-theism",
                name: "Alt-Theism",
                subtitle: "A recursive spiritual framework",
                description: "A valid description",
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

      if (
        url.endsWith("/api/v1/systems/11111111-1111-4111-8111-111111111111/nodes") &&
        init?.method === "POST"
      ) {
        return new Response(
          JSON.stringify({
            data: {
              node: {
                id: "node-id",
                slug: "ritual-memory",
                status: "draft",
                truthState: "canonical",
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
        <MemoryRouter initialEntries={["/create/node"]}>
          <Routes>
            <Route path="/create/node" element={<CreateNodePage />} />
            <Route path="/nodes/:nodeId" element={<div>Node created</div>} />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>,
    );

    expect(await screen.findByLabelText("Title")).toBeInTheDocument();

    await user.type(screen.getByLabelText("Title"), "Ritual Memory");
    await user.type(screen.getByLabelText("Slug"), "ritual-memory");
    await user.type(screen.getByLabelText("Summary"), "A concise definition");
    await user.type(
      screen.getByLabelText("Body"),
      "This is a sufficiently long node body to pass validation in the test.",
    );

    await user.click(screen.getByRole("button", { name: /create node/i }));

    expect(await screen.findByText("Node created")).toBeInTheDocument();
  }, 20000);
});
