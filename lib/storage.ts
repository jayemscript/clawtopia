import type { GameProgress, GameSession } from "@/types/game";

export const GAME_PROGRESS_STORAGE_KEY = "clawtopia:game-progress";
export const ACTIVE_SESSION_STORAGE_KEY = "clawtopia:active-session";

export const EMPTY_PROGRESS: GameProgress = {
  totalPoints: 0,
  lifetimePlays: 0,
  bestSessionPoints: 0,
  soundEnabled: true,
  clawPosition: { x: 50, y: 18 },
  prizes: [],
  collectedPrizes: [],
  updatedAt: "",
};

export const EMPTY_SESSION: GameSession = {
  id: "",
  startedAt: "",
  totalPlays: 0,
  pointsEarned: 0,
  lastUpdatedAt: "",
};

export function createSession(now = new Date().toISOString()): GameSession {
  return {
    id: `session-${Date.now()}`,
    startedAt: now,
    totalPlays: 0,
    pointsEarned: 0,
    lastUpdatedAt: now,
  };
}
