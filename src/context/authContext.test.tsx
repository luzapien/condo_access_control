import type { ReactNode } from "react";
import type { AuthChangeEvent, Session } from "@supabase/supabase-js";
import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

type AuthListener = (event: AuthChangeEvent, session: Session | null) => void;

const mocks = vi.hoisted(() => {
  const state = { authListener: null as AuthListener | null };
  const maybeSingle = vi.fn();
  const eq = vi.fn(() => ({ maybeSingle }));
  const select = vi.fn(() => ({ eq }));
  const from = vi.fn(() => ({ select }));
  const unsubscribe = vi.fn();
  const auth = {
    getSession: vi.fn(),
    signOut: vi.fn(),
    onAuthStateChange: vi.fn((listener: AuthListener) => {
      state.authListener = listener;
      return { data: { subscription: { unsubscribe } } };
    }),
  };
  return { state, maybeSingle, eq, from, unsubscribe, auth };
});

vi.mock("../supabase/client", () => ({
  supabase: { from: mocks.from, auth: mocks.auth },
}));

import { AuthProvider, useAuth, type UserProfile } from "./authContext";

const session = {
  access_token: "token",
  user: { id: "user-1", email: "guard@example.com" },
} as unknown as Session;

const profile: UserProfile = {
  id: "user-1",
  name: "Guard",
  email: "guard@example.com",
  role: "security_guard",
};

const wrapper = ({ children }: { children: ReactNode }) => (
  <AuthProvider>{children}</AuthProvider>
);

const renderAuth = () => renderHook(() => useAuth(), { wrapper });

describe("useAuth", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.state.authListener = null;
    mocks.auth.getSession.mockResolvedValue({ data: { session: null } });
    mocks.auth.signOut.mockResolvedValue({ error: null });
    mocks.maybeSingle.mockResolvedValue({ data: profile, error: null });
  });

  it("throws when used outside an AuthProvider", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});

    expect(() => renderHook(() => useAuth())).toThrow(
      "useAuth must be used within an AuthProvider",
    );
  });

  it("finishes loading without a profile when there is no session", async () => {
    const { result } = renderAuth();

    expect(result.current.loading).toBe(true);
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.session).toBeNull();
    expect(result.current.user).toBeNull();
    expect(result.current.profile).toBeNull();
    expect(mocks.from).not.toHaveBeenCalled();
  });

  it("loads the profile of the signed-in user from an existing session", async () => {
    mocks.auth.getSession.mockResolvedValue({ data: { session } });

    const { result } = renderAuth();

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.session).toBe(session);
    expect(result.current.user).toBe(session.user);
    expect(result.current.profile).toEqual(profile);
    expect(mocks.from).toHaveBeenCalledWith("profiles");
    expect(mocks.eq).toHaveBeenCalledWith("id", "user-1");
  });

  it("leaves the profile empty when it can't be fetched", async () => {
    mocks.auth.getSession.mockResolvedValue({ data: { session } });
    mocks.maybeSingle.mockResolvedValue({
      data: null,
      error: { message: "permission denied" },
    });

    const { result } = renderAuth();

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.user).toBe(session.user);
    expect(result.current.profile).toBeNull();
  });

  it("clears the session and profile when the user is signed out elsewhere", async () => {
    mocks.auth.getSession.mockResolvedValue({ data: { session } });
    const { result } = renderAuth();
    await waitFor(() => expect(result.current.profile).toEqual(profile));

    await act(async () => {
      mocks.state.authListener?.("SIGNED_OUT", null);
    });

    expect(result.current.session).toBeNull();
    expect(result.current.user).toBeNull();
    expect(result.current.profile).toBeNull();
    expect(result.current.loading).toBe(false);
  });

  it("loads the profile when the user signs in", async () => {
    const { result } = renderAuth();
    await waitFor(() => expect(result.current.loading).toBe(false));

    await act(async () => {
      mocks.state.authListener?.("SIGNED_IN", session);
    });

    await waitFor(() => expect(result.current.profile).toEqual(profile));
    expect(result.current.session).toBe(session);
  });

  it("signs out through Supabase and clears the profile", async () => {
    mocks.auth.getSession.mockResolvedValue({ data: { session } });
    const { result } = renderAuth();
    await waitFor(() => expect(result.current.profile).toEqual(profile));

    await act(() => result.current.signOut());

    expect(mocks.auth.signOut).toHaveBeenCalledTimes(1);
    expect(result.current.profile).toBeNull();
  });

  it("unsubscribes from auth changes on unmount", async () => {
    const { result, unmount } = renderAuth();
    await waitFor(() => expect(result.current.loading).toBe(false));

    unmount();

    expect(mocks.unsubscribe).toHaveBeenCalledTimes(1);
  });
});
