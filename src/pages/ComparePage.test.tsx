import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ComparePage } from "./ComparePage";

describe("ComparePage", () => {
  it("hydrates from URL params and updates the comparison when picks change", async () => {
    const user = userEvent.setup();

    global.fetch = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);

      if (url.endsWith("/api/v1/systems")) {
        return new Response(
          JSON.stringify({
            data: [
              {
                id: "system-1",
                slug: "alt-theism",
                name: "Alt-Theism",
                subtitle: "A recursive spiritual framework",
                description: "Hybrid metaphysical system.",
                systemType: "hybrid",
                status: "active",
                visibility: "public",
                truthState: "canonical",
                featuredNodeTitles: [],
              },
              {
                id: "system-2",
                slug: "civic-pluralism",
                name: "Civic Pluralism",
                subtitle: "A public ethics of overlap",
                description: "Political coexistence model.",
                systemType: "political",
                status: "active",
                visibility: "public",
                truthState: "comparative",
                featuredNodeTitles: [],
              },
            ],
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      }

      if (url.includes("/api/v1/compare?left=alt-theism&right=civic-pluralism")) {
        return new Response(
          JSON.stringify({
            data: {
              left: { id: "system-1", slug: "alt-theism", name: "Alt-Theism" },
              right: { id: "system-2", slug: "civic-pluralism", name: "Civic Pluralism" },
              dimensions: [
                {
                  label: "Governance",
                  left: "founder-stewarded",
                  right: "editorial council",
                },
              ],
            },
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      }

      if (url.includes("/api/v1/compare?left=civic-pluralism&right=alt-theism")) {
        return new Response(
          JSON.stringify({
            data: {
              left: { id: "system-2", slug: "civic-pluralism", name: "Civic Pluralism" },
              right: { id: "system-1", slug: "alt-theism", name: "Alt-Theism" },
              dimensions: [
                {
                  label: "Governance",
                  left: "editorial council",
                  right: "founder-stewarded",
                },
              ],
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
        <MemoryRouter initialEntries={["/compare?left=alt-theism&right=civic-pluralism"]}>
          <Routes>
            <Route path="/compare" element={<ComparePage />} />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>,
    );

    expect(await screen.findByRole("heading", { name: "Alt-Theism" })).toBeInTheDocument();
    expect(screen.getByText("editorial council")).toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText("Left system slug"), "civic-pluralism");
    await user.selectOptions(screen.getByLabelText("Right system slug"), "alt-theism");

    expect(await screen.findAllByText("Civic Pluralism")).not.toHaveLength(0);
    expect(screen.getByText("founder-stewarded")).toBeInTheDocument();
  });
});
