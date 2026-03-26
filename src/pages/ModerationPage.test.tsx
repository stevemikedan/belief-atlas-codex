import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";
import { ModerationPage } from "./ModerationPage";

describe("ModerationPage", () => {
  it("renders reports and resolves one from the queue", async () => {
    const user = userEvent.setup();
    let status = "open";

    global.fetch = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);

      if (url.endsWith("/api/v1/reports") && !init?.method) {
        return new Response(
          JSON.stringify({
            data: [
              {
                id: "report-1",
                targetType: "post",
                targetId: "post-1",
                reasonCode: "misinformation",
                details: "Needs moderation review",
                status,
                reporterDisplayName: "Reporter",
                createdAt: "2026-03-26",
              },
            ],
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      }

      if (url.endsWith("/api/v1/reports/report-1/actions") && init?.method === "POST") {
        status = "resolved";
        return new Response(
          JSON.stringify({
            data: {
              report: {
                id: "report-1",
                targetType: "post",
                targetId: "post-1",
                reasonCode: "misinformation",
                details: "Needs moderation review",
                status,
                reporterDisplayName: "Reporter",
                createdAt: "2026-03-26",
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
          <ModerationPage />
        </MemoryRouter>
      </QueryClientProvider>,
    );

    expect(await screen.findByText("misinformation")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /resolve/i }));
    expect(await screen.findByText("resolved")).toBeInTheDocument();
  });
});
