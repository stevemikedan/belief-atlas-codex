import { screen, waitFor } from "@testing-library/react";
import { App } from "./App";
import { renderWithProviders } from "./test/test-utils";

describe("App routes", () => {
  it("renders the search page from the route tree", async () => {
    global.fetch = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);

      if (url.endsWith("/api/v1/me")) {
        return new Response(JSON.stringify({ error: { code: "UNAUTHORIZED" } }), {
          status: 401,
          headers: { "Content-Type": "application/json" },
        });
      }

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

  it("redirects protected routes to login when the user is logged out", async () => {
    global.fetch = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);

      if (url.endsWith("/api/v1/me")) {
        return new Response(
          JSON.stringify({ error: { code: "UNAUTHORIZED", message: "You are not logged in." } }),
          { status: 401, headers: { "Content-Type": "application/json" } },
        );
      }

      throw new Error(`Unhandled fetch in test: ${url}`);
    }) as typeof fetch;

    renderWithProviders(<App />, { route: "/dashboard" });

    expect(await screen.findByRole("heading", { name: /sign in to belief atlas/i })).toBeInTheDocument();
  });
});
