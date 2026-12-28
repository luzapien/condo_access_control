import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useAuth } from "../context/authContext";
import { ProtectedRoute } from "./protectedRoutes";

vi.mock("../context/authContext", () => ({ useAuth: vi.fn() }));

const mockedUseAuth = vi.mocked(useAuth);

const setAuth = (auth: { session: object | null; loading: boolean }) => {
  mockedUseAuth.mockReturnValue(auth as unknown as ReturnType<typeof useAuth>);
};

const renderAt = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/login" element={<p>Login page</p>} />
        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<p>Dashboard</p>} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );

describe("ProtectedRoute", () => {
  beforeEach(() => {
    mockedUseAuth.mockReset();
  });

  it("shows a loading state while the session is being resolved", () => {
    setAuth({ session: null, loading: true });

    renderAt("/dashboard");

    expect(screen.getByText("Cargando...")).toBeTruthy();
    expect(screen.queryByText("Dashboard")).toBeNull();
    expect(screen.queryByText("Login page")).toBeNull();
  });

  it("redirects to the login page when there is no session", () => {
    setAuth({ session: null, loading: false });

    renderAt("/dashboard");

    expect(screen.getByText("Login page")).toBeTruthy();
    expect(screen.queryByText("Dashboard")).toBeNull();
  });

  it("renders the protected page when there is a session", () => {
    setAuth({ session: { access_token: "token" }, loading: false });

    renderAt("/dashboard");

    expect(screen.getByText("Dashboard")).toBeTruthy();
    expect(screen.queryByText("Login page")).toBeNull();
  });
});
