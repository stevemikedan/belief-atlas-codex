import { cleanup, render, screen } from "@testing-library/react";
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
              pageIndex: [
                {
                  id: "55555555-5555-4555-8555-555555555555",
                  slug: "alt-theism-overview",
                  title: "Alt-Theism Overview",
                  pageType: "overview",
                  truthState: "canonical",
                  status: "published",
                  updatedAt: "2026-03-26",
                },
              ],
              featuredNodes: [],
              nodeIndex: [
                {
                  id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
                  title: "Recursive selfhood",
                  nodeType: "concept",
                  truthState: "canonical",
                  summary: "The self as both observer and participant in belief formation.",
                },
                {
                  id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
                  title: "Ritual memory",
                  nodeType: "practice",
                  truthState: "interpretive",
                  summary: "The archive of repeated forms that stabilizes interpretive identity.",
                },
                {
                  id: "eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee",
                  title: "Open objection",
                  nodeType: "objection",
                  truthState: "contested",
                  summary: "A contested objection used in tests.",
                },
              ],
              debates: [],
              atlasGraph: {
                totals: { systems: 1, nodes: 1, edges: 0, crossSystemEdges: 0 },
                systems: [
                  {
                    id: "11111111-1111-4111-8111-111111111111",
                    slug: "alt-theism",
                    name: "Alt-Theism",
                    nodeCount: 1,
                    color: "#d98324",
                  },
                ],
                nodes: [
                  {
                    id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
                    slug: "recursive-selfhood",
                    label: "Recursive selfhood",
                    systemId: "11111111-1111-4111-8111-111111111111",
                    systemSlug: "alt-theism",
                    systemName: "Alt-Theism",
                    nodeType: "concept",
                    truthState: "canonical",
                    summary: "The self as both observer and participant in belief formation.",
                    degree: 0,
                    x: 20,
                    y: 25,
                  },
                ],
                edges: [],
              },
              history: [],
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

  it("renders a filterable concepts surface for the system", async () => {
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
              viewerFollowing: false,
              featuredNodeTitles: ["Recursive selfhood"],
              stats: {
                pages: 12,
                nodes: 47,
                communities: 2,
                followers: 10,
              },
              featuredPages: [],
              pageIndex: [
                {
                  id: "55555555-5555-4555-8555-555555555555",
                  slug: "alt-theism-overview",
                  title: "Alt-Theism Overview",
                  pageType: "overview",
                  truthState: "canonical",
                  status: "published",
                  updatedAt: "2026-03-26",
                },
              ],
              featuredNodes: [],
              nodeIndex: [
                {
                  id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
                  title: "Recursive selfhood",
                  nodeType: "concept",
                  truthState: "canonical",
                  summary: "The self as both observer and participant in belief formation.",
                },
                {
                  id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
                  title: "Ritual memory",
                  nodeType: "practice",
                  truthState: "interpretive",
                  summary: "The archive of repeated forms that stabilizes interpretive identity.",
                },
                {
                  id: "eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee",
                  title: "Open objection",
                  nodeType: "objection",
                  truthState: "contested",
                  summary: "A contested objection used in tests.",
                },
              ],
              debates: [],
              atlasGraph: {
                totals: { systems: 1, nodes: 1, edges: 0, crossSystemEdges: 0 },
                systems: [
                  {
                    id: "11111111-1111-4111-8111-111111111111",
                    slug: "alt-theism",
                    name: "Alt-Theism",
                    nodeCount: 1,
                    color: "#d98324",
                  },
                ],
                nodes: [
                  {
                    id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
                    slug: "recursive-selfhood",
                    label: "Recursive selfhood",
                    systemId: "11111111-1111-4111-8111-111111111111",
                    systemSlug: "alt-theism",
                    systemName: "Alt-Theism",
                    nodeType: "concept",
                    truthState: "canonical",
                    summary: "The self as both observer and participant in belief formation.",
                    degree: 0,
                    x: 20,
                    y: 25,
                  },
                ],
                edges: [],
              },
              history: [],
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

      throw new Error(`Unhandled fetch in test: ${url}`);
    }) as typeof fetch;

    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
    });

    render(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter initialEntries={["/systems/alt-theism/concepts"]}>
          <Routes>
            <Route path="/systems/:systemSlug/concepts" element={<SystemDetailPage section="concepts" />} />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>,
    );

    expect(await screen.findByRole("heading", { name: /concepts surface/i })).toBeInTheDocument();
    expect(screen.getByText("Recursive selfhood")).toBeInTheDocument();
    expect(screen.getByText("Ritual memory")).toBeInTheDocument();
    expect(screen.queryByText("Open objection")).not.toBeInTheDocument();
  });

  it("renders a filterable canon surface for the system", async () => {
    const user = userEvent.setup();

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
              viewerFollowing: false,
              featuredNodeTitles: ["Recursive selfhood"],
              stats: {
                pages: 12,
                nodes: 47,
                communities: 2,
                followers: 10,
              },
              featuredPages: [],
              pageIndex: [
                {
                  id: "55555555-5555-4555-8555-555555555555",
                  slug: "alt-theism-overview",
                  title: "Alt-Theism Overview",
                  pageType: "overview",
                  truthState: "canonical",
                  status: "published",
                  updatedAt: "2026-03-26",
                },
                {
                  id: "77777777-7777-4777-8777-777777777777",
                  slug: "alt-theism-doctrine",
                  title: "Alt-Theism Doctrine",
                  pageType: "doctrine",
                  truthState: "interpretive",
                  status: "published",
                  updatedAt: "2026-03-26",
                },
              ],
              featuredNodes: [],
              nodeIndex: [],
              debates: [],
              atlasGraph: {
                totals: { systems: 1, nodes: 2, edges: 1, crossSystemEdges: 0 },
                systems: [
                  {
                    id: "11111111-1111-4111-8111-111111111111",
                    slug: "alt-theism",
                    name: "Alt-Theism",
                    nodeCount: 2,
                    color: "#d98324",
                  },
                ],
                nodes: [
                  {
                    id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
                    slug: "recursive-selfhood",
                    label: "Recursive selfhood",
                    systemId: "11111111-1111-4111-8111-111111111111",
                    systemSlug: "alt-theism",
                    systemName: "Alt-Theism",
                    nodeType: "concept",
                    truthState: "canonical",
                    summary: "The self as both observer and participant in belief formation.",
                    degree: 1,
                    x: 20,
                    y: 25,
                  },
                  {
                    id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
                    slug: "ritual-memory",
                    label: "Ritual memory",
                    systemId: "11111111-1111-4111-8111-111111111111",
                    systemSlug: "alt-theism",
                    systemName: "Alt-Theism",
                    nodeType: "practice",
                    truthState: "interpretive",
                    summary: "The archive of repeated forms that stabilizes interpretive identity.",
                    degree: 1,
                    x: 32,
                    y: 70,
                  },
                ],
                edges: [
                  {
                    id: "edge-1",
                    sourceId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
                    targetId: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
                    relationship: "supports",
                    crossSystem: false,
                  },
                ],
              },
              history: [],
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

      throw new Error(`Unhandled fetch in test: ${url}`);
    }) as typeof fetch;

    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
    });

    render(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter initialEntries={["/systems/alt-theism/canon"]}>
          <Routes>
            <Route path="/systems/:systemSlug/canon" element={<SystemDetailPage section="canon" />} />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>,
    );

    expect(await screen.findByRole("heading", { name: /canon surface/i })).toBeInTheDocument();
    expect(screen.getByText("Alt-Theism Overview")).toBeInTheDocument();
    expect(screen.getByText("Alt-Theism Doctrine")).toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText(/filter canon by page type/i), "doctrine");

    expect(screen.queryByText("Alt-Theism Overview")).not.toBeInTheDocument();
    expect(screen.getByText("Alt-Theism Doctrine")).toBeInTheDocument();
  });

  it("renders real debate and community actions for system detail tabs", async () => {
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
              viewerFollowing: false,
              featuredNodeTitles: ["Recursive selfhood"],
              stats: {
                pages: 12,
                nodes: 47,
                communities: 2,
                followers: 10,
              },
              featuredPages: [],
              pageIndex: [],
              featuredNodes: [],
              nodeIndex: [],
              debates: [
                {
                  id: "debate-1",
                  title: "Does ritual create truth or reveal it?",
                  summary: "Core debate on whether ritual has generative or descriptive authority.",
                },
              ],
              atlasGraph: {
                totals: { systems: 1, nodes: 0, edges: 0, crossSystemEdges: 0 },
                systems: [],
                nodes: [],
                edges: [],
              },
              history: [],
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

      throw new Error(`Unhandled fetch in test: ${url}`);
    }) as typeof fetch;

    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
    });

    render(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter initialEntries={["/systems/alt-theism/debates"]}>
          <Routes>
            <Route path="/systems/:systemSlug/debates" element={<SystemDetailPage section="debates" />} />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>,
    );

    expect(await screen.findByText("Does ritual create truth or reveal it?")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /open community debate/i })).toHaveAttribute(
      "href",
      "/communities/alt-theism-forum",
    );

    cleanup();

    render(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter initialEntries={["/systems/alt-theism/community"]}>
          <Routes>
            <Route path="/systems/:systemSlug/community" element={<SystemDetailPage section="community" />} />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>,
    );

    expect(await screen.findByText("Alt-Theism Forum")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /open community/i })).toHaveAttribute(
      "href",
      "/communities/alt-theism-forum",
    );
  });

  it("renders a real history timeline for the system", async () => {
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
              viewerFollowing: false,
              featuredNodeTitles: ["Recursive selfhood"],
              stats: {
                pages: 12,
                nodes: 47,
                communities: 2,
                followers: 10,
              },
              featuredPages: [],
              pageIndex: [],
              featuredNodes: [],
              nodeIndex: [],
              debates: [],
              atlasGraph: {
                totals: { systems: 0, nodes: 0, edges: 0, crossSystemEdges: 0 },
                systems: [],
                nodes: [],
                edges: [],
              },
              history: [
                {
                  id: "history-1",
                  eventType: "branch_event",
                  title: "Alt-Theism Reform",
                  summary: "Formalizing a sustained interpretive split around ritual canon boundaries.",
                  actorDisplayName: "Jules",
                  createdAt: "2026-03-27",
                  href: "/systems/alt-theism-reform",
                },
                {
                  id: "history-2",
                  eventType: "page_revision",
                  title: "Alt-Theism Overview",
                  summary: "Seeded canonical overview",
                  actorDisplayName: "Belief Atlas Admin",
                  createdAt: "2026-03-26",
                  href: "/pages/alt-theism-overview",
                },
              ],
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

      throw new Error(`Unhandled fetch in test: ${url}`);
    }) as typeof fetch;

    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
    });

    render(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter initialEntries={["/systems/alt-theism/history"]}>
          <Routes>
            <Route path="/systems/:systemSlug/history" element={<SystemDetailPage section="history" />} />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>,
    );

    expect(await screen.findByText("Alt-Theism Reform")).toBeInTheDocument();
    expect(screen.getByText(/branch event by Jules/i)).toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: /open event target/i })[0]).toHaveAttribute(
      "href",
      "/systems/alt-theism-reform",
    );
  });

  it("renders a system-scoped atlas view", async () => {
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
              viewerFollowing: false,
              featuredNodeTitles: ["Recursive selfhood"],
              stats: { pages: 12, nodes: 47, communities: 2, followers: 10 },
              featuredPages: [],
              pageIndex: [],
              featuredNodes: [],
              nodeIndex: [],
              debates: [],
              atlasGraph: {
                totals: { systems: 2, nodes: 3, edges: 2, crossSystemEdges: 1 },
                systems: [
                  { id: "system-1", slug: "alt-theism", name: "Alt-Theism", nodeCount: 2, color: "#d98324" },
                  { id: "system-2", slug: "civic-pluralism", name: "Civic Pluralism", nodeCount: 1, color: "#2f7f6d" },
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
                  { id: "edge-1", sourceId: "node-1", targetId: "node-2", relationship: "supports", crossSystem: false },
                  { id: "edge-2", sourceId: "node-1", targetId: "node-3", relationship: "analogous_to", crossSystem: true },
                ],
              },
              history: [],
              branches: [],
              community: { slug: "alt-theism-forum", title: "Alt-Theism Forum", postCount: 28 },
              atlasSnapshot: [],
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
        <MemoryRouter initialEntries={["/systems/alt-theism/atlas"]}>
          <Routes>
            <Route path="/systems/:systemSlug/atlas" element={<SystemDetailPage section="atlas" />} />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>,
    );

    expect(await screen.findByRole("img", { name: /belief atlas graph/i })).toBeInTheDocument();
    expect(screen.getByText(/2 connected relationships in this scoped atlas view/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /open full atlas/i })).toHaveAttribute(
      "href",
      "/atlas?system=alt-theism&node=node-1",
    );
  });

  it("renders link revision events in the history timeline", async () => {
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
              viewerFollowing: false,
              featuredNodeTitles: ["Recursive selfhood"],
              stats: { pages: 12, nodes: 47, communities: 2, followers: 10 },
              featuredPages: [],
              pageIndex: [],
              featuredNodes: [],
              nodeIndex: [],
              debates: [],
              atlasGraph: {
                totals: { systems: 1, nodes: 0, edges: 0, crossSystemEdges: 0 },
                systems: [],
                nodes: [],
                edges: [],
              },
              history: [
                {
                  id: "link-history-1",
                  eventType: "link_revision",
                  title: "Recursive selfhood -> Protected dissent",
                  summary: "Updated relationship to critiques with Protected dissent.",
                  actorDisplayName: "User",
                  createdAt: "2026-03-27",
                  href: "/nodes/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
                },
              ],
              branches: [],
              community: { slug: "alt-theism-forum", title: "Alt-Theism Forum", postCount: 28 },
              atlasSnapshot: [],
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
        <MemoryRouter initialEntries={["/systems/alt-theism/history"]}>
          <Routes>
            <Route path="/systems/:systemSlug/history" element={<SystemDetailPage section="history" />} />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>,
    );

    expect(await screen.findByText("Recursive selfhood -> Protected dissent")).toBeInTheDocument();
    expect(screen.getByText(/link revision by User/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /open event target/i })).toHaveAttribute(
      "href",
      "/nodes/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    );
  });
});
