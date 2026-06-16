export type GameState = "idle" | "playing" | "grabbing" | "success" | "failure";

export type PrizeKind = "star" | "gift" | "trophy" | "spark";

export type ClawPosition = {
  x: number;
  y: number;
};

export type Prize = {
  id: string;
  name: string;
  points: number;
  x: number;
  y: number;
  colorClass: string;
  kind: PrizeKind;
  collected: boolean;
};

export type CollectedPrize = {
  id: string;
  prizeId: string;
  name: string;
  points: number;
  kind: PrizeKind;
  colorClass: string;
  collectedAt: string;
};

export type GameProgress = {
  totalPoints: number;
  lifetimePlays: number;
  bestSessionPoints: number;
  soundEnabled: boolean;
  clawPosition: ClawPosition;
  prizes: Prize[];
  collectedPrizes: CollectedPrize[];
  updatedAt: string;
};

export type GameSession = {
  id: string;
  startedAt: string;
  totalPlays: number;
  pointsEarned: number;
  lastUpdatedAt: string;
};

export type GrabResult =
  | {
      success: true;
      prize: Prize;
      accuracy: number;
    }
  | {
      success: false;
      prize?: Prize;
      accuracy: number;
    };
