import { beforeEach, describe, expect, it, vi } from "vitest";

const listeners: ((event: string, session: unknown) => void)[] = [];
vi.mock("../supabase", () => ({
  supabase: {
    auth: {
      onAuthStateChange: vi.fn((cb: (event: string, session: unknown) => void) => {
        listeners.push(cb);
        return { data: { subscription: { unsubscribe: vi.fn() } } };
      }),
    },
  },
}));

describe("session", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  it("usa una sola suscripción, difiere los eventos y repite la sesión a quien llega tarde", async () => {
    const { onAuthEvent, ensureSessionStarted, useSession } = await import("../session");
    const { supabase } = await import("../supabase");

    const first = vi.fn();
    onAuthEvent(first);
    ensureSessionStarted();
    expect(supabase.auth.onAuthStateChange).toHaveBeenCalledTimes(1);

    const session = { user: { id: "u1" } };
    listeners[0]("INITIAL_SESSION", session);
    expect(useSession.getState()).toMatchObject({ user: { id: "u1" }, loading: false });
    expect(first).not.toHaveBeenCalled(); // diferido
    vi.runAllTimers();
    expect(first).toHaveBeenCalledWith("INITIAL_SESSION", session);

    const late = vi.fn();
    const off = onAuthEvent(late);
    vi.runAllTimers();
    expect(late).toHaveBeenCalledWith("INITIAL_SESSION", session);
    expect(supabase.auth.onAuthStateChange).toHaveBeenCalledTimes(1);

    off();
    listeners[0]("SIGNED_OUT", null);
    vi.runAllTimers();
    expect(late).toHaveBeenCalledTimes(1);
    expect(first).toHaveBeenLastCalledWith("SIGNED_OUT", null);
    expect(useSession.getState().user).toBeNull();
  });
});
