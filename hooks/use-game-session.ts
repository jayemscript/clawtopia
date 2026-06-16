"use client";

import { useCallback, useEffect } from "react";
import { ACTIVE_SESSION_STORAGE_KEY, createSession, EMPTY_SESSION } from "@/lib/storage";
import { useLocalStorage } from "@/hooks/use-local-storage";

export function useGameSession() {
  const [session, setSession, hydrated] = useLocalStorage(ACTIVE_SESSION_STORAGE_KEY, EMPTY_SESSION);

  useEffect(() => {
    if (hydrated && !session.id) {
      setSession(createSession());
    }
  }, [hydrated, session.id, setSession]);

  const recordPlay = useCallback(
    (points: number) => {
      const now = new Date().toISOString();

      setSession((currentSession) => {
        const activeSession = currentSession.id ? currentSession : createSession(now);

        return {
          ...activeSession,
          totalPlays: activeSession.totalPlays + 1,
          pointsEarned: activeSession.pointsEarned + points,
          lastUpdatedAt: now,
        };
      });
    },
    [setSession],
  );

  const restartSession = useCallback(() => {
    setSession(createSession());
  }, [setSession]);

  return {
    session,
    sessionHydrated: hydrated,
    recordPlay,
    restartSession,
  };
}
