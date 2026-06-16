import type { Prize } from "@/types/game";

export function calculatePrizeScore(prize: Prize, accuracy: number) {
  const accuracyBonus = Math.round(Math.max(0, accuracy) * 40);
  return prize.points + accuracyBonus;
}

export function formatPoints(points: number) {
  return new Intl.NumberFormat("en-US").format(points);
}
