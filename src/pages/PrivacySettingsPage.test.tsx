import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";
import { PrivacySettingsPage } from "./PrivacySettingsPage";

describe("PrivacySettingsPage", () => {
  it("loads and updates privacy preferences", async () => {
    const user = userEvent.setup();
    let profile = {
      handle: "user",
      displayName: "User",
      bio: null,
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

      if (url.endsWith("/api/v1/me/privacy") && init?.method === "PATCH") {
        profile = {
          ...profile,
          allowGeoAffinity: true,
          geoPrecision: "city",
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
          <PrivacySettingsPage />
        </MemoryRouter>
      </QueryClientProvider>,
    );

    expect(await screen.findByDisplayValue("Disabled")).toBeInTheDocument();
    await user.selectOptions(screen.getByLabelText("Geo Affinity Participation"), "enabled");
    await user.selectOptions(screen.getByLabelText("Geo Precision"), "city");
    await user.click(screen.getByRole("button", { name: /save privacy settings/i }));

    expect(await screen.findByDisplayValue("Enabled")).toBeInTheDocument();
    expect(screen.getByDisplayValue("City")).toBeInTheDocument();
  });
});
