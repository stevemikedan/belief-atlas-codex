import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { CreateSystemPage } from "./CreateSystemPage";

describe("CreateSystemPage", () => {
  it("submits a valid system and navigates to the new route", async () => {
    const user = userEvent.setup();

    global.fetch = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);

      if (url.endsWith("/api/v1/systems") && init?.method === "POST") {
        return new Response(
          JSON.stringify({
            data: {
              system: {
                id: "new-system-id",
                slug: "new-system",
                name: "New System",
              },
              membership: {
                role: "steward",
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
        <MemoryRouter initialEntries={["/create/system"]}>
          <Routes>
            <Route path="/create/system" element={<CreateSystemPage />} />
            <Route path="/systems/:systemSlug" element={<div>System created</div>} />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>,
    );

    await user.type(screen.getByLabelText("Name"), "New System");
    await user.type(screen.getByLabelText("Slug"), "new-system");
    await user.type(screen.getByLabelText("Subtitle"), "A test subtitle");
    await user.type(
      screen.getByLabelText("Description"),
      "This is a long enough description to satisfy validation requirements.",
    );
    await user.type(screen.getByLabelText("Canonical Summary"), "A concise summary");
    await user.type(screen.getByLabelText("Origin Story"), "An origin story");
    await user.type(screen.getByLabelText("Governance Model"), "founder-stewarded");

    await user.click(screen.getByRole("button", { name: /create system/i }));

    expect(await screen.findByText("System created")).toBeInTheDocument();
  }, 20000);
});
