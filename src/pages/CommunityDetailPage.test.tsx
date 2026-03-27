import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { CommunityDetailPage } from "./CommunityDetailPage";

describe("CommunityDetailPage", () => {
  it("follows a community, creates a post, and renders the updated thread list", async () => {
    const user = userEvent.setup();
    let viewerFollowing = false;
    let followerCount = 12;
    let posts = [
      {
        id: "post-1",
        title: "Existing Thread",
        excerpt: "Existing excerpt",
        author: "Anika",
        authorHandle: "anika",
        score: 3,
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

      if (url.endsWith("/api/v1/communities/alt-theism-forum") && !init?.method) {
        return new Response(
          JSON.stringify({
            data: {
              id: "33333333-3333-4333-8333-333333333333",
              slug: "alt-theism-forum",
              title: "Alt-Theism Forum",
              description: "Discussion around practice, canon revisions, and branch interpretation.",
              scope: "system",
              postCount: posts.length,
              followerCount,
              viewerFollowing,
              posts,
            },
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      }

      if (
        url.endsWith("/api/v1/communities/33333333-3333-4333-8333-333333333333/follow") &&
        init?.method === "POST"
      ) {
        viewerFollowing = true;
        followerCount = 13;

        return new Response(
          JSON.stringify({
            data: {
              communityId: "33333333-3333-4333-8333-333333333333",
              followerCount,
              viewerFollowing,
            },
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      }

      if (
        url.endsWith("/api/v1/communities/33333333-3333-4333-8333-333333333333/posts") &&
        init?.method === "POST"
      ) {
        posts = [
          {
            id: "post-2",
            title: "Fresh Thread",
            excerpt: "New discussion excerpt",
            author: "Belief Atlas Admin",
            authorHandle: "atlasadmin",
            score: 0,
          },
          ...posts,
        ];

        return new Response(
          JSON.stringify({
            data: {
              post: {
                id: "post-2",
                title: "Fresh Thread",
                postType: "discussion",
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
        <MemoryRouter initialEntries={["/communities/alt-theism-forum"]}>
          <Routes>
            <Route path="/communities/:communitySlug" element={<CommunityDetailPage />} />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>,
    );

    expect(await screen.findByText("Existing Thread")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /follow community/i })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /follow community/i }));

    expect(await screen.findByRole("button", { name: /following/i })).toBeInTheDocument();
    expect(screen.getByText("13 followers")).toBeInTheDocument();

    await user.type(screen.getByLabelText("Post Title"), "Fresh Thread");
    await user.type(
      screen.getByLabelText("Post Body"),
      "This is a valid new discussion body for the community thread test.",
    );
    await user.click(screen.getByRole("button", { name: /create post/i }));

    expect(await screen.findByText("Fresh Thread")).toBeInTheDocument();
  });
});
