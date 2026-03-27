import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { PostDetailPage } from "./PostDetailPage";

describe("PostDetailPage", () => {
  it("submits a report for the current post, votes, and posts a reply", async () => {
    const user = userEvent.setup();
    let comments = [] as {
      id: string;
      parentCommentId: string | null;
      author: string;
      authorHandle: string | null;
      body: string;
    }[];
    let score = 2;
    let viewerVote: -1 | 0 | 1 = 0;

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

      if (url.endsWith("/api/v1/posts/post-1")) {
        return new Response(
          JSON.stringify({
            data: {
              id: "post-1",
              title: "How should ritual memory be edited?",
              body: "Debating whether ritual descriptions belong in canon or commentary.",
              postType: "discussion",
              author: "Anika",
              authorHandle: "anika",
              score,
              viewerVote,
              community: { slug: "alt-theism-forum", title: "Alt-Theism Forum" },
              comments,
            },
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      }

      if (url.endsWith("/api/v1/posts/post-1/votes") && init?.method === "POST") {
        score = 3;
        viewerVote = 1;
        return new Response(
          JSON.stringify({
            data: {
              postId: "post-1",
              score,
              viewerVote,
            },
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      }

      if (url.endsWith("/api/v1/posts/post-1/comments") && init?.method === "POST") {
        comments = [
          {
            id: "comment-1",
            parentCommentId: null,
            author: "User",
            authorHandle: "user",
            body: "Needs moderation review",
          },
        ];
        return new Response(
          JSON.stringify({
            data: {
              comment: {
                id: "comment-1",
                postId: "post-1",
                author: "User",
                body: "Needs moderation review",
              },
            },
          }),
          { status: 201, headers: { "Content-Type": "application/json" } },
        );
      }

      if (url.endsWith("/api/v1/reports") && init?.method === "POST") {
        return new Response(
          JSON.stringify({
            data: {
              report: {
                id: "report-1",
                targetType: "post",
                targetId: "post-1",
                reasonCode: "misinformation",
                details: "Needs moderation review",
                status: "open",
                reporterDisplayName: "User",
                createdAt: "2026-03-26",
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
        <MemoryRouter initialEntries={["/posts/post-1"]}>
          <Routes>
            <Route path="/posts/:postId" element={<PostDetailPage />} />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>,
    );

    expect(await screen.findByText("How should ritual memory be edited?")).toBeInTheDocument();
    expect(screen.getByText("Score 2")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /upvote/i }));
    expect(await screen.findByText("Score 3")).toBeInTheDocument();

    await user.type(screen.getByLabelText("Report Details"), "Needs moderation review");
    await user.click(screen.getByRole("button", { name: /submit report/i }));

    expect(global.fetch).toHaveBeenCalledWith(
      "/api/v1/reports",
      expect.objectContaining({ method: "POST" }),
    );

    await user.type(screen.getByLabelText("Comment Body"), "Needs moderation review");
    await user.click(screen.getByRole("button", { name: /post reply/i }));
    expect(await screen.findByText("Needs moderation review")).toBeInTheDocument();
  });
});
