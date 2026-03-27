import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";
import { NotificationsPage } from "./NotificationsPage";

describe("NotificationsPage", () => {
  it("renders notifications and marks them read", async () => {
    const user = userEvent.setup();
    let readAt: string | null = null;

    global.fetch = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);

      if (url.endsWith("/api/v1/notifications") && !init?.method) {
        return new Response(
          JSON.stringify({
            data: [
              {
                id: "notification-1",
                notificationType: "reply",
                entityType: "post",
                entityId: "post-1",
                href: "/posts/post-1",
                message: "User replied to your post.",
                readAt,
                createdAt: "2026-03-26",
              },
            ],
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      }

      if (url.endsWith("/api/v1/notifications/read-all") && init?.method === "POST") {
        readAt = "2026-03-26";
        return new Response(
          JSON.stringify({
            data: { updated: 1 },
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
          <NotificationsPage />
        </MemoryRouter>
      </QueryClientProvider>,
    );

    expect(await screen.findByText("User replied to your post.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "User replied to your post." })).toHaveAttribute(
      "href",
      "/posts/post-1",
    );
    await user.click(screen.getByRole("button", { name: /mark all read/i }));
    expect(await screen.findByText("Read")).toBeInTheDocument();
  });
});
