import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { clearSessionToken, getSessionToken } from "../lib/session";
import { RegisterPage } from "./RegisterPage";

describe("RegisterPage", () => {
  it("registers and stores the session token", async () => {
    clearSessionToken();
    const user = userEvent.setup();

    global.fetch = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);

      if (url.endsWith("/api/v1/auth/register")) {
        return new Response(
          JSON.stringify({
            data: {
              token: "register-token",
              user: {
                id: "user-id",
                email: "new@example.com",
              },
              profile: {
                handle: "newuser",
                displayName: "New User",
              },
            },
          }),
          { status: 201, headers: { "Content-Type": "application/json" } },
        );
      }

      if (url.endsWith("/api/v1/me")) {
        return new Response(
          JSON.stringify({
            data: {
              user: { id: "user-id", email: "new@example.com", platformRole: "user" },
              profile: {
                handle: "newuser",
                displayName: "New User",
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

      throw new Error(`Unhandled fetch in test: ${url}`);
    }) as typeof fetch;

    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
    });

    render(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter initialEntries={["/register"]}>
          <Routes>
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/dashboard" element={<div>Dashboard</div>} />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>,
    );

    await user.type(screen.getByLabelText("Email"), "new@example.com");
    await user.type(screen.getByLabelText("Password"), "strongpass1");
    await user.type(screen.getByLabelText("Handle"), "newuser");
    await user.type(screen.getByLabelText("Display Name"), "New User");
    await user.click(screen.getByRole("button", { name: /register/i }));

    expect(await screen.findByText("Dashboard")).toBeInTheDocument();
    expect(getSessionToken()).toBe("register-token");
  });
});
