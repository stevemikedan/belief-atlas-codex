import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AtlasPage } from "./AtlasPage";

describe("AtlasPage", () => {
  it("filters atlas nodes, updates the inspector panel, and authors a relationship from atlas", async () => {
    const user = userEvent.setup();
    window.localStorage.clear();
    let graph = {
      totals: {
        systems: 2,
        nodes: 4,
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
          nodeCount: 2,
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
          crossSystemDegree: 1,
          clusterKey: "ideas",
          clusterLabel: "Claims and concepts",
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
          crossSystemDegree: 0,
          clusterKey: "practices",
          clusterLabel: "Practices and rituals",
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
          crossSystemDegree: 1,
          clusterKey: "ideas",
          clusterLabel: "Claims and concepts",
          x: 72,
          y: 32,
        },
        {
          id: "node-4",
          slug: "protected-dissent",
          label: "Protected dissent",
          systemId: "system-2",
          systemSlug: "civic-pluralism",
          systemName: "Civic Pluralism",
          nodeType: "claim",
          truthState: "canonical",
          summary: "Institutions need protected channels for principled disagreement.",
          degree: 0,
          crossSystemDegree: 0,
          clusterKey: "ideas",
          clusterLabel: "Claims and concepts",
          x: 82,
          y: 68,
        },
      ],
      edges: [
        {
          id: "edge-1",
          sourceId: "node-1",
          targetId: "node-2",
          relationship: "supports",
          rationale: "Recursive practice reinforces the concept.",
          crossSystem: false,
          weight: 3,
          confidence: 0.72,
        },
        {
          id: "edge-2",
          sourceId: "node-1",
          targetId: "node-3",
          relationship: "analogous_to",
          rationale: "Cross-system analogy under review.",
          crossSystem: true,
          weight: 2,
          confidence: 0.58,
        },
      ],
      analytics: {
        bridgeNodes: [
          {
            id: "node-1",
            label: "Recursive selfhood",
            systemSlug: "alt-theism",
            systemName: "Alt-Theism",
            degree: 2,
            crossSystemDegree: 1,
          },
        ],
        influentialNodes: [
          {
            id: "node-1",
            label: "Recursive selfhood",
            systemSlug: "alt-theism",
            systemName: "Alt-Theism",
            degree: 2,
          },
        ],
        clusters: [
          {
            clusterKey: "ideas",
            clusterLabel: "Claims and concepts",
            nodeCount: 3,
            averageDegree: 1.3,
          },
          {
            clusterKey: "practices",
            clusterLabel: "Practices and rituals",
            nodeCount: 1,
            averageDegree: 1,
          },
        ],
      },
    };

    global.fetch = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);

      if (url.endsWith("/api/v1/me")) {
        return new Response(
          JSON.stringify({
            data: {
              user: { id: "user-1", email: "user@example.com", platformRole: "user" },
              profile: {
                handle: "editor",
                displayName: "Editor",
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
              graph,
            },
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      }

      if (url.includes("/api/v1/search?q=pro") || url.includes("/api/v1/search?q=prot")) {
        return new Response(
          JSON.stringify({
            data: {
              query: "prot",
              systems: [],
              pages: [],
              nodes: [{ id: "node-4", title: "Protected dissent" }],
              communities: [],
            },
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      }

      if (url.endsWith("/api/v1/nodes/node-1/links") && init?.method === "POST") {
        graph = {
          ...graph,
          totals: {
            ...graph.totals,
            edges: 3,
            crossSystemEdges: 2,
          },
          nodes: graph.nodes.map((node) =>
            node.id === "node-1" ? { ...node, degree: 3 } : node.id === "node-4" ? { ...node, degree: 1 } : node,
          ),
          edges: [
            ...graph.edges,
            {
              id: "edge-3",
              sourceId: "node-1",
              targetId: "node-4",
              relationship: "critiques",
              crossSystem: true,
              rationale: "Authored directly from the atlas.",
              weight: 4,
              confidence: 0.67,
            },
          ],
        };

        return new Response(
          JSON.stringify({
            data: {
              link: {
                id: "edge-3",
                sourceNodeId: "node-1",
                targetNodeId: "node-4",
                relationship: "critiques",
                rationale: "Authored directly from the atlas.",
                weight: 4,
                confidence: 0.67,
              },
            },
          }),
          { status: 201, headers: { "Content-Type": "application/json" } },
        );
      }

      if (url.endsWith("/api/v1/nodes/node-1/links/edge-2") && init?.method === "PATCH") {
        graph = {
          ...graph,
          edges: graph.edges.map((edge) =>
            edge.id === "edge-2"
              ? {
                  ...edge,
                  relationship: "critiques",
                  rationale: "Retuned from atlas editing.",
                  weight: 5,
                  confidence: 0.91,
                }
              : edge,
          ),
        };

        return new Response(
          JSON.stringify({
            data: {
              link: {
                id: "edge-2",
                sourceNodeId: "node-1",
                targetNodeId: "node-3",
                relationship: "critiques",
                rationale: "Retuned from atlas editing.",
                weight: 5,
                confidence: 0.91,
              },
            },
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      }

      if (url.endsWith("/api/v1/nodes/node-1/links/edge-2") && init?.method === "DELETE") {
        graph = {
          ...graph,
          totals: {
            ...graph.totals,
            edges: 2,
            crossSystemEdges: 1,
          },
          nodes: graph.nodes.map((node) =>
            node.id === "node-1" ? { ...node, degree: 2 } : node,
          ),
          edges: graph.edges.filter((edge) => edge.id !== "edge-2"),
        };

        return new Response(
          JSON.stringify({
            data: {
              link: {
                id: "edge-2",
                sourceNodeId: "node-1",
                deleted: true,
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
    expect(screen.getByText(/links 1 cross-system edge/i)).toBeInTheDocument();
    expect(screen.getByText(/average degree 1.3/i)).toBeInTheDocument();
    expect(within(screen.getByLabelText("Atlas node list")).getByText("Recursive selfhood")).toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText("Choose atlas layout"), "cluster");

    await user.selectOptions(screen.getByLabelText("Filter atlas by truth state"), "interpretive");

    const nodeList = screen.getByLabelText("Atlas node list");
    expect(within(nodeList).getByText("Ritual memory")).toBeInTheDocument();
    expect(within(nodeList).queryByText("Reciprocity")).not.toBeInTheDocument();

    await user.click(within(nodeList).getByRole("button", { name: /ritual memory/i }));

    expect(screen.getByRole("heading", { name: "Ritual memory" })).toBeInTheDocument();
    expect(screen.getByText(/repeated forms that preserve memory/i)).toBeInTheDocument();
    expect(screen.getAllByText("Practices and rituals").length).toBeGreaterThan(0);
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

    await user.selectOptions(screen.getByLabelText("Filter atlas by relationship type"), "analogous_to");
    expect(screen.getAllByText(/analogous to/i).length).toBeGreaterThan(0);
    expect(
      within(screen.getByRole("heading", { name: /connected relationships/i }).parentElement as HTMLElement).queryByText(
        /^supports$/i,
      ),
    ).not.toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText("Select node to trace path to"), "node-3");
    await user.selectOptions(screen.getByLabelText("Filter atlas by minimum relationship confidence"), "0.75");
    await user.selectOptions(screen.getByLabelText("Select node to trace path to"), "node-3");
    expect(screen.getByText(/No visible path reaches that node with the current filters\./i)).toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText("Filter atlas by relationship type"), "all");
    await user.selectOptions(screen.getByLabelText("Filter atlas by minimum relationship confidence"), "0");
    await user.selectOptions(screen.getByLabelText("Choose atlas route strategy"), "strongest");
    await user.selectOptions(screen.getByLabelText("Select node to trace path to"), "node-3");

    expect(screen.getByText(/1 hop from Recursive selfhood to Reciprocity\./i)).toBeInTheDocument();
    expect(screen.getByText(/Route score 1.96 using edge strength\./i)).toBeInTheDocument();
    expect(
      within(screen.getByLabelText("Atlas traced path")).getByText(/Weight 2 \| Confidence 58%/i),
    ).toBeInTheDocument();
    expect(
      within(screen.getByLabelText("Atlas traced path")).getByText(/Recursive selfhood -> Reciprocity/i),
    ).toBeInTheDocument();
    expect(screen.getByText(/Recursive selfhood reaches Reciprocity directly\./i)).toBeInTheDocument();
    expect(screen.getByText(/This route crosses systems 1 time/i)).toBeInTheDocument();
    expect(
      within(screen.getByLabelText("Atlas path explanation")).getByText(
        /Hop 1: Recursive selfhood analogous to Reciprocity \(score 1\.96\)\./i,
      ),
    ).toBeInTheDocument();

    await user.type(screen.getByLabelText("Name saved atlas view"), "Bridge trace");
    await user.click(screen.getByRole("button", { name: /save current view/i }));
    expect(within(screen.getByLabelText("Saved atlas views")).getByRole("button", { name: "Bridge trace" })).toBeInTheDocument();
    expect((screen.getByLabelText("Shareable atlas URL") as HTMLInputElement).value).toContain(
      "route=strongest",
    );

    await user.selectOptions(
      screen.getByLabelText("Choose atlas path relationship constraint"),
      "critical",
    );
    await user.selectOptions(screen.getByLabelText("Select node to trace path to"), "node-3");
    expect(screen.getByText(/No visible path reaches that node with the current filters\./i)).toBeInTheDocument();

    await user.selectOptions(
      screen.getByLabelText("Choose atlas path relationship constraint"),
      "analogical",
    );
    await user.selectOptions(screen.getByLabelText("Select node to trace path to"), "node-3");
    expect(screen.getByText(/Route hops were limited to analogical relationships\./i)).toBeInTheDocument();

    await user.type(screen.getByLabelText("Search target nodes from atlas"), "prot");
    await user.selectOptions(screen.getByLabelText("Select target node from atlas"), "node-4");
    await user.selectOptions(screen.getByLabelText("Select relationship type from atlas"), "critiques");
    await user.type(screen.getByLabelText("Relationship rationale from atlas"), "Authored directly from the atlas.");
    await user.type(screen.getByLabelText("Relationship weight from atlas"), "4");
    await user.type(screen.getByLabelText("Relationship confidence from atlas"), "0.67");
    await user.click(screen.getByRole("button", { name: /create relationship/i }));

    expect(await screen.findByText(/2 outgoing visible relationships from this node/i)).toBeInTheDocument();
    expect(screen.getByText(/weight 4 \| confidence 67%/i)).toBeInTheDocument();

    await user.click(screen.getAllByRole("button", { name: /^edit$/i })[0]);
    await user.selectOptions(screen.getByLabelText("Edit relationship type for Reciprocity"), "critiques");
    await user.clear(screen.getByLabelText("Edit rationale for Reciprocity"));
    await user.type(screen.getByLabelText("Edit rationale for Reciprocity"), "Retuned from atlas editing.");
    await user.clear(screen.getByLabelText("Edit weight for Reciprocity"));
    await user.type(screen.getByLabelText("Edit weight for Reciprocity"), "5");
    await user.clear(screen.getByLabelText("Edit confidence for Reciprocity"));
    await user.type(screen.getByLabelText("Edit confidence for Reciprocity"), "0.91");
    await user.click(screen.getByRole("button", { name: /^save$/i }));

    expect((await screen.findAllByText(/retuned from atlas editing\./i)).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/weight 5 \| confidence 91%/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/2 direct contradiction or critiques are visible for this node\./i)).toBeInTheDocument();
    expect(
      within(screen.getByLabelText("Atlas tension signals")).getByText(/Outgoing tension \| Reciprocity/i),
    ).toBeInTheDocument();
    expect(
      within(screen.getByLabelText("Atlas contradiction heat ranking")).getByText(/Recursive selfhood/i),
    ).toBeInTheDocument();
    expect(
      within(screen.getByLabelText("Atlas contradiction heat ranking")).getByText(/Tension score 4 across 2 contradiction or critique edges\./i),
    ).toBeInTheDocument();
    expect(
      within(screen.getByLabelText("Atlas system tensions")).getByText(/Alt-Theism/i),
    ).toBeInTheDocument();
    expect(
      within(screen.getByLabelText("Atlas system tensions")).getByText((_, element) =>
        element?.textContent === "Top pressure point: Recursive selfhood (2)",
      ),
    ).toBeInTheDocument();
    expect(
      within(screen.getByLabelText("Atlas system tensions")).getByText(/Civic Pluralism/i),
    ).toBeInTheDocument();
    await user.selectOptions(
      screen.getByLabelText("Select system to trace contradiction routes into"),
      "civic-pluralism",
    );
    expect(
      within(screen.getByLabelText("Atlas contradiction route comparison")).getByText((_, element) =>
        element?.textContent === "Reaches Protected dissent in 1 hop.",
      ),
    ).toBeInTheDocument();
    expect(
      within(screen.getByLabelText("Atlas contradiction route comparison")).getByText((_, element) =>
        element?.textContent === "Reaches Reciprocity with route score 3.77.",
      ),
    ).toBeInTheDocument();
    await user.type(
      screen.getByLabelText("Name saved contradiction investigation"),
      "Reciprocity tension",
    );
    await user.click(screen.getByRole("button", { name: /save contradiction investigation/i }));
    expect(
      within(screen.getByLabelText("Saved contradiction investigations")).getByRole("button", {
        name: "Reciprocity tension",
      }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /trace only tensions/i }));
    await user.selectOptions(screen.getByLabelText("Select node to trace path to"), "node-3");
    expect(screen.getAllByText(/Route hops were limited to critical relationships\./i).length).toBeGreaterThan(0);
    expect(
      screen.getByText(/The active route contains 1 contradiction or critique hop/i),
    ).toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText("Filter selected relationships by direction"), "outgoing");
    await user.selectOptions(screen.getByLabelText("Filter atlas by edge scope"), "cross-system");
    await user.selectOptions(screen.getByLabelText("Filter atlas by relationship type"), "supports");
    expect(screen.getByText(/No visible relationships for the current filter set\./i)).toBeInTheDocument();
    await user.click(
      within(screen.getByLabelText("Saved contradiction investigations")).getByRole("button", {
        name: "Reciprocity tension",
      }),
    );
    expect(
      within(screen.getByLabelText("Atlas contradiction route comparison")).getByText((_, element) =>
        element?.textContent === "Reaches Reciprocity with route score 3.77.",
      ),
    ).toBeInTheDocument();
    await user.click(within(screen.getByLabelText("Saved atlas views")).getByRole("button", { name: "Bridge trace" }));
    expect(await screen.findByText(/1 hop from Recursive selfhood to Reciprocity\./i)).toBeInTheDocument();
    expect(screen.getByDisplayValue(/route=strongest/i)).toBeInTheDocument();

    await user.click(screen.getAllByRole("button", { name: /^remove$/i })[0]);

    expect(await screen.findByText(/1 outgoing visible relationships from this node/i)).toBeInTheDocument();
  });
});
