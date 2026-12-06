import { createContext, use, useEffect, useState, type ReactNode } from "react";

import { isLanguage, useI18n } from "@/i18n";
import { needsOnboarding } from "@/lib/onboarding-steps";
import { isApiError } from "@/services/api-error";
import { authService } from "@/services/auth-service";
import { setUnauthorizedHandler } from "@/services/http/api-client";
import { meService } from "@/services/me-service";
import { sessionStore } from "@/services/storage/session-store";
import type { Me, VerifyResponse } from "@/types/api";

/**
 * loading    → reading the stored token / loading the profile (splash stays up)
 * error      → a token exists but the server could not be reached (retry)
 * signedOut  → welcome / e-mail / code screens
 * onboarding → the 4 onboarding steps
 * active     → the main app (tabs)
 */
export type SessionStatus =
  | "loading"
  | "error"
  | "signedOut"
  | "onboarding"
  | "active";

type SessionContextValue = {
  status: SessionStatus;
  /** The signed-in user. Set whenever status is `onboarding` or `active`. */
  me: Me | null;
  /** Stores the token from POST /api/auth/verify and loads the profile. */
  signIn: (result: VerifyResponse) => Promise<void>;
  /** Reloads GET /api/me (e.g. after an onboarding step). */
  refreshMe: () => Promise<void>;
  /** Retries loading the profile after a network error. */
  retry: () => Promise<void>;
  /** Ends the session on the server (best effort) and forgets the token. */
  signOut: () => Promise<void>;
};

const SessionContext = createContext<SessionContextValue | null>(null);

const statusFor = (me: Me): SessionStatus =>
  needsOnboarding(me) ? "onboarding" : "active";

export function SessionProvider({ children }: { children: ReactNode }) {
  const { setLanguage } = useI18n();
  const [status, setStatus] = useState<SessionStatus>("loading");
  const [me, setMe] = useState<Me | null>(null);

  const resetToSignedOut = () => {
    setMe(null);
    setStatus("signedOut");
  };

  const applyMe = async (next: Me) => {
    if (next.taxYear !== sessionStore.getTaxYear())
      await sessionStore.setTaxYear(next.taxYear);
    setMe(next);
    setStatus(statusFor(next));
  };

  /** Loads the profile. A 401 is handled globally (see the effect below). */
  const loadMe = async (options: { adoptLanguage: boolean }) => {
    try {
      const next = await meService.getMe();
      if (options.adoptLanguage && isLanguage(next.user.language))
        setLanguage(next.user.language);
      await applyMe(next);
    } catch (error) {
      if (isApiError(error) && error.status === 401) return; // Already signed out.
      setStatus("error");
    }
  };

  // A 401 on any authenticated request: the client already cleared the token.
  useEffect(() => {
    setUnauthorizedHandler(resetToSignedOut);
    return () => setUnauthorizedHandler(null);
  });

  // App start: token in secure storage → GET /api/me.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      await sessionStore.load();
      if (cancelled) return;

      if (!sessionStore.getToken()) {
        setStatus("signedOut");
        return;
      }
      await loadMe({ adoptLanguage: true });
    })();
    return () => {
      cancelled = true;
    };
    // Runs once on mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const signIn = async (result: VerifyResponse) => {
    await sessionStore.setToken(result.token);
    try {
      await applyMe(await meService.getMe());
    } catch (error) {
      if (isApiError(error) && error.status === 401) return;
      // Signed in, but the profile could not be loaded: show the retry screen.
      // (`next` alone is not enough — the wizard and home need GET /api/me.)
      setStatus("error");
    }
  };

  const refreshMe = async () => {
    const next = await meService.getMe();
    await applyMe(next);
  };

  // Both keep the current screen (with its spinner) until the profile is loaded.
  const retry = () => loadMe({ adoptLanguage: false });

  const signOut = async () => {
    try {
      if (sessionStore.getToken()) await authService.logout();
    } catch {
      // Network error or already expired: forget the token anyway.
    }
    await sessionStore.clearToken();
    resetToSignedOut();
  };

  const value: SessionContextValue = {
    status,
    me,
    signIn,
    refreshMe,
    retry,
    signOut,
  };

  return <SessionContext value={value}>{children}</SessionContext>;
}

export function useSession() {
  const ctx = use(SessionContext);
  if (!ctx) throw new Error("useSession must be used inside <SessionProvider>");
  return ctx;
}
