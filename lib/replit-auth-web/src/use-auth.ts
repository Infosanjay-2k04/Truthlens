import { useState, useEffect, useCallback } from "react";
import type { AuthUser } from "@workspace/api-client-react";

export type { AuthUser };

interface AuthState {
  user: AuthUser | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email?: string) => void;
  logout: () => void;
}

export function useAuth(): AuthState {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const metaDev = (import.meta as any)?.env?.DEV === true;
  const hostIsLocal = typeof window !== 'undefined' && (
    window.location.hostname === 'localhost' ||
    window.location.hostname === '127.0.0.1' ||
    window.location.protocol === 'file:'
  );
  const getIsDev = () => {
    try {
      const toggle = typeof window !== 'undefined' && localStorage.getItem('truthlens.devMode') === '1';
      return metaDev || hostIsLocal || toggle;
    } catch (e) {
      return metaDev || hostIsLocal;
    }
  };
  const MOCK_KEY = "truthlens.mockUser";

  useEffect(() => {
    let cancelled = false;

    // Try real backend first; if it fails and we're in dev, fall back to a local mock user.
    fetch("/api/auth/user", { credentials: "include" })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<{ user: AuthUser | null }>;
      })
      .then((data) => {
        if (!cancelled) {
          setUser(data.user ?? null);
          setIsLoading(false);
        }
      })
      .catch(() => {
          if (!cancelled) {
            if (getIsDev()) {
              try {
                const raw = localStorage.getItem(MOCK_KEY);
                if (raw) {
                  setUser(JSON.parse(raw) as AuthUser);
                } else {
                  setUser(null);
                }
              } catch (e) {
                setUser(null);
              }
            } else {
              setUser(null);
            }
            setIsLoading(false);
          }
        });

    return () => {
      cancelled = true;
    };
  }, []);

  const login = useCallback((email?: string) => {
    if (getIsDev()) {
      // In dev, dispatch a global event that UI can listen to to show a nicer modal.
      // Provide a callback that UI can call with the chosen email.
      const onSubmit = (chosenEmail?: string) => {
        const mockEmail = chosenEmail || email || "dev@local";
        const mock: AuthUser = {
          id: `local-${mockEmail}`,
          email: mockEmail,
          firstName: mockEmail.split("@")[0] || "Dev",
          lastName: "",
          profileImageUrl: null,
        } as unknown as AuthUser;
        try {
          localStorage.setItem(MOCK_KEY, JSON.stringify(mock));
        } catch (e) {
          // ignore
        }
        setUser(mock);
        setIsLoading(false);
      };

      try {
        const ev = new CustomEvent("truthlens:dev-login", { detail: { onSubmit } });
        window.dispatchEvent(ev);
      } catch (e) {
        // no UI listener — fall back to prompt for compatibility
        try {
          const chosen = window.prompt("Enter email to mock-login as (development only)", email || "dev@local") || undefined;
          onSubmit(chosen);
        } catch (e) {
          onSubmit(email);
        }
      }
      return;
    }

    const base = String((import.meta as any)?.env?.BASE_URL || "/").replace(/\/+$/, "") || "/";
    window.location.href = `/api/login?returnTo=${encodeURIComponent(base)}`;
  }, []);

  const logout = useCallback(() => {
    if (getIsDev()) {
      try {
        localStorage.removeItem(MOCK_KEY);
      } catch (e) {
        // ignore
      }
      setUser(null);
      return;
    }
    window.location.href = "/api/logout";
  }, []);

  return {
    user,
    isLoading,
    isAuthenticated: !!user,
    login,
    logout,
  };
}
