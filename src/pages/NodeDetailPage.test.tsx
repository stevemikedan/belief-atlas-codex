import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { NodeDetailPage } from "./NodeDetailPage";

describe("NodeDetailPage", () => {
  it("creates and removes a relationship from the node detail screen", async () => {
    const user = userEvent.setup();
    let relationships = [
      {
        id: "link-1",
        nodeId: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
        slug: "ritual-memory",
        title: "Ritual memory",
        type: "practice",
        truthState: "interpretive",
        systemSlug: "alt-theism",
        systemName: "Alt-Theism",
        crossSystem: false,
        relationship: "supports",
        rationale: "Initial seeded relation.",
        weight: 3,
        confidence: 0.72,
      },
    ];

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
              links: relationships,
            },
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      }

      if (url.includes("/api/v1/search?q=reci")) {
        return new Response(
          JSON.stringify({
            data: {
              query: "reci",
              systems: [],
              pages: [],
              nodes: [{ id: "cccccccc-cccc-4ccc-8ccc-cccccccccccc", title: "Reciprocity" }],
              communities: [],
            },
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      }

      if (
        url.endsWith("/api/v1/nodes/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa/links") &&
        init?.method === "POST"
      ) {
        relationships = [
          {
            id: "link-2",
            nodeId: "cccccccc-cccc-4ccc-8ccc-cccccccccccc",
            slug: "reciprocity",
            title: "Reciprocity",
            type: "principle",
            truthState: "canonical",
            systemSlug: "civic-pluralism",
            systemName: "Civic Pluralism",
            crossSystem: true,
            relationship: "influenced_by",
            rationale: "",
            weight: 2,
            confidence: 0.55,
          },
          ...relationships,
        ];

        return new Response(
          JSON.stringify({
            data: {
              link: {
                id: "link-2",
                sourceNodeId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
                targetNodeId: "cccccccc-cccc-4ccc-8ccc-cccccccccccc",
                relationship: "influenced_by",
                rationale: null,
                weight: null,
                confidence: null,
              },
            },
          }),
          { status: 201, headers: { "Content-Type": "application/json" } },
        );
      }

      if (
        url.endsWith("/api/v1/nodes/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa/links/link-2") &&
        init?.method === "PATCH"
      ) {
        relationships = relationships.map((link) =>
          link.id === "link-2"
            ? {
                ...link,
                relationship: "critiques",
                rationale: "Updated to reflect a sharper editorial disagreement.",
                weight: 5,
                confidence: 0.91,
              }
            : link,
        );

        return new Response(
          JSON.stringify({
            data: {
              link: {
                id: "link-2",
                sourceNodeId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
                targetNodeId: "cccccccc-cccc-4ccc-8ccc-cccccccccccc",
                relationship: "critiques",
                rationale: "Updated to reflect a sharper editorial disagreement.",
                weight: 5,
                confidence: 0.91,
              },
            },
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      }

      if (
        url.endsWith("/api/v1/nodes/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa/links/link-2") &&
        init?.method === "DELETE"
      ) {
        relationships = relationships.filter((link) => link.id !== "link-2");

        return new Response(
          JSON.stringify({
            data: {
              link: {
                id: "link-2",
                sourceNodeId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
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
        <MemoryRouter initialEntries={["/nodes/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa"]}>
          <Routes>
            <Route path="/nodes/:nodeId" element={<NodeDetailPage />} />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>,
    );

    expect(await screen.findByText("Recursive selfhood")).toBeInTheDocument();

    await user.type(screen.getByLabelText("Search Nodes"), "reci");
    await user.selectOptions(
      await screen.findByLabelText("Target Node"),
      "cccccccc-cccc-4ccc-8ccc-cccccccccccc",
    );
    await user.selectOptions(screen.getByLabelText("Relationship"), "influenced_by");
    await user.type(screen.getByLabelText("Weight"), "2");
    await user.type(screen.getByLabelText("Confidence"), "0.55");
    await user.click(screen.getByRole("button", { name: /add relationship/i }));

    expect(await screen.findByText("Reciprocity")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /compare systems/i })).toHaveAttribute(
      "href",
      "/compare?left=alt-theism&right=civic-pluralism",
    );
    expect(screen.getByRole("link", { name: /open in atlas/i })).toHaveAttribute(
      "href",
      "/atlas?system=alt-theism&node=aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    );

    await user.click(screen.getAllByRole("button", { name: /edit relationship/i })[0]);
    await user.selectOptions(
      screen.getByLabelText("Relationship type for Reciprocity"),
      "critiques",
    );
    await user.clear(screen.getByLabelText("Editorial rationale for Reciprocity"));
    await user.type(
      screen.getByLabelText("Editorial rationale for Reciprocity"),
      "Updated to reflect a sharper editorial disagreement.",
    );
    await user.clear(screen.getByLabelText("Weight for Reciprocity"));
    await user.type(screen.getByLabelText("Weight for Reciprocity"), "5");
    await user.clear(screen.getByLabelText("Confidence for Reciprocity"));
    await user.type(screen.getByLabelText("Confidence for Reciprocity"), "0.91");
    await user.click(screen.getByRole("button", { name: /save relationship/i }));

    expect(await screen.findByText(/critiques \| principle \| civic pluralism/i)).toBeInTheDocument();
    expect(
      screen.getByText("Updated to reflect a sharper editorial disagreement."),
    ).toBeInTheDocument();
    expect(screen.getByText(/weight 5 \| confidence 91%/i)).toBeInTheDocument();

    await user.click(screen.getAllByRole("button", { name: /remove relationship/i })[0]);

    expect(screen.queryByText("Reciprocity")).not.toBeInTheDocument();
  });
});
