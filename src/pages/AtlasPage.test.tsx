import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AtlasPage } from "./AtlasPage";

describe("AtlasPage", () => {
  it("filters atlas nodes and updates the selected inspector panel", async () => {
    const user = userEvent.setup();

    global.fetch = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);

      if (url.endsWith("/api/v1/atlas")) {
        return new Response(
          JSON.stringify({
            data: {
              highlights: [
                {
                  region: "North America",
                  signal: "Hybrid systems cluster around cities.",
                  provenance: "self_reported",
                },
              ],
              graph: {
                totals: {
                  systems: 2,
                  nodes: 3,
                  edges: 2,
                  crossSystemEdges: 1,
                },
                systems: [
                  {
                    id: "system-1",
                    slug: "alt-theism",
                    name: "Alt-Theism",
                    nodeCount: 2,
                    color: "#d98324",
                  },
                  {
                    id: "system-2",
                    slug: "civic-pluralism",
                    name: "Civic Pluralism",
                    nodeCount: 1,
                    color: "#2f7f6d",
                  },
                ],
                nodes: [
                  {
                    id: "node-1",
                    slug: "recursive-selfhood",
                    label: "Recursive selfhood",
                    systemId: "system-1",
                    systemSlug: "alt-theism",
                    systemName: "Alt-Theism",
                    nodeType: "concept",
                    truthState: "canonical",
                    summary: "A recursive account of the self.",
                    degree: 2,
                    x: 20,
                    y: 25,
                  },
                  {
                    id: "node-2",
                    slug: "ritual-memory",
                    label: "Ritual memory",
                    systemId: "system-1",
                    systemSlug: "alt-theism",
                    systemName: "Alt-Theism",
                    nodeType: "practice",
                    truthState: "interpretive",
                    summary: "Repeated forms that preserve memory.",
                    degree: 1,
                    x: 32,
                    y: 70,
                  },
                  {
                    id: "node-3",
                    slug: "reciprocity",
                    label: "Reciprocity",
                    systemId: "system-2",
                    systemSlug: "civic-pluralism",
                    systemName: "Civic Pluralism",
                    nodeType: "principle",
                    truthState: "canonical",
                    summary: "Mutual obligation limits power.",
                    degree: 1,
                    x: 72,
                    y: 32,
                  },
                ],
                edges: [
                  {
                    id: "edge-1",
                    sourceId: "node-1",
                    targetId: "node-2",
                    relationship: "supports",
                    crossSystem: false,
                  },
                  {
                    id: "edge-2",
                    sourceId: "node-1",
                    targetId: "node-3",
                    relationship: "analogous_to",
                    crossSystem: true,
                  },
                ],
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
        <MemoryRouter>
          <AtlasPage />
        </MemoryRouter>
      </QueryClientProvider>,
    );

    expect(await screen.findByRole("heading", { name: /relationship map/i })).toBeInTheDocument();
    expect(within(screen.getByLabelText("Atlas node list")).getByText("Recursive selfhood")).toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText("Filter atlas by truth state"), "interpretive");

    const nodeList = screen.getByLabelText("Atlas node list");
    expect(within(nodeList).getByText("Ritual memory")).toBeInTheDocument();
    expect(within(nodeList).queryByText("Reciprocity")).not.toBeInTheDocument();

    await user.click(within(nodeList).getByRole("button", { name: /ritual memory/i }));

    expect(screen.getByRole("heading", { name: "Ritual memory" })).toBeInTheDocument();
    expect(screen.getByText(/repeated forms that preserve memory/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /open node detail/i })).toHaveAttribute(
      "href",
      "/nodes/node-2",
    );
    expect(
      screen.queryByRole("link", { name: /compare alt-theism to civic pluralism/i }),
    ).not.toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText("Filter atlas by truth state"), "canonical");
    await user.click(
      within(screen.getByLabelText("Atlas node list")).getByRole("button", {
        name: /recursive selfhood/i,
      }),
    );

    expect(screen.getByRole("link", { name: /compare alt-theism to civic pluralism/i })).toHaveAttribute(
      "href",
      "/compare?left=alt-theism&right=civic-pluralism",
    );
  });
});
