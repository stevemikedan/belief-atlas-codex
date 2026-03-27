import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";
import { ProfileSettingsPage } from "./ProfileSettingsPage";

describe("ProfileSettingsPage", () => {
  it("loads and updates the current profile", async () => {
    const user = userEvent.setup();
    let profile = {
      handle: "user",
      displayName: "User",
      bio: "Initial bio",
      allowGeoAffinity: false,
      geoPrecision: "region",
    };

    global.fetch = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);

      if (url.endsWith("/api/v1/me") && !init?.method) {
        return new Response(
          JSON.stringify({
            data: {
              user: { id: "user-1", email: "user@example.com", platformRole: "user" },
              profile,
              memberships: [],
            },
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      }

      if (url.endsWith("/api/v1/me/profile") && init?.method === "PATCH") {
        profile = {
          ...profile,
          handle: "updated_user",
          displayName: "Updated User",
          bio: "Updated bio",
        };

        return new Response(
          JSON.stringify({
            data: {
              profile,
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
          <ProfileSettingsPage />
        </MemoryRouter>
      </QueryClientProvider>,
    );

    expect(await screen.findByDisplayValue("user")).toBeInTheDocument();
    await user.clear(screen.getByLabelText("Handle"));
    await user.type(screen.getByLabelText("Handle"), "updated_user");
    await user.clear(screen.getByLabelText("Display Name"));
    await user.type(screen.getByLabelText("Display Name"), "Updated User");
    await user.clear(screen.getByLabelText("Bio"));
    await user.type(screen.getByLabelText("Bio"), "Updated bio");
    await user.click(screen.getByRole("button", { name: /save profile/i }));

    expect(await screen.findByDisplayValue("updated_user")).toBeInTheDocument();
  });
});
