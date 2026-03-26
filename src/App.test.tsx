import { screen, waitFor } from "@testing-library/react";
import { App } from "./App";
import { renderWithProviders } from "./test/test-utils";

describe("App routes", () => {
  it("renders the search page from the route tree", async () => {
    global.fetch = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);

      if (url.includes("/api/v1/search")) {
        return new Response(
          JSON.stringify({
            data: {
              query: "belief",
              systems: [],
              pages: [],
              nodes: [],
              communities: [],
            },
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      }

      throw new Error(`Unhandled fetch in test: ${url}`);
    }) as typeof fetch;

    renderWithProviders(<App />, { route: "/search" });

    expect(screen.getByRole("heading", { name: /find systems, pages, nodes, and communities/i })).toBeInTheDocument();

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalled();
    });
  });
});
