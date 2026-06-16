import type { ClawPosition, GameProgress, GrabResult, Prize } from "@/types/game";
import { EMPTY_PROGRESS } from "@/lib/storage";

const PRIZE_LIBRARY: Omit<Prize, "id" | "x" | "y" | "collected">[] = [
  {
    name: "Gold Star",
    points: 90,
    kind: "star",
    colorClass: "border-amber-200 bg-amber-300 text-amber-950 shadow-amber-300/40",
  },
  {
    name: "Mint Gift",
    points: 120,
    kind: "gift",
    colorClass: "border-emerald-200 bg-emerald-300 text-emerald-950 shadow-emerald-300/40",
  },
  {
    name: "Ruby Trophy",
    points: 180,
    kind: "trophy",
    colorClass: "border-rose-200 bg-rose-300 text-rose-950 shadow-rose-300/40",
  },
  {
    name: "Neon Spark",
    points: 150,
    kind: "spark",
    colorClass: "border-cyan-200 bg-cyan-300 text-cyan-950 shadow-cyan-300/40",
  },
  {
    name: "Plum Prize",
    points: 130,
    kind: "gift",
    colorClass: "border-fuchsia-200 bg-fuchsia-300 text-fuchsia-950 shadow-fuchsia-300/40",
  },
  {
    name: "Blue Ribbon",
    points: 110,
    kind: "trophy",
    colorClass: "border-sky-200 bg-sky-300 text-sky-950 shadow-sky-300/40",
  },
];

const PRIZE_POSITIONS = [
  { x: 15, y: 72 },
  { x: 31, y: 63 },
  { x: 47, y: 77 },
  { x: 62, y: 60 },
  { x: 77, y: 73 },
  { x: 88, y: 58 },
];

export function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

export function createInitialProgress(now = new Date().toISOString()): GameProgress {
  return {
    ...EMPTY_PROGRESS,
    prizes: createPrizeRack(now),
    updatedAt: now,
  };
}

export function createPrizeRack(seed: string): Prize[] {
  return PRIZE_LIBRARY.map((prize, index) => ({
    ...prize,
    id: `${seed}-${index}`,
    x: PRIZE_POSITIONS[index].x,
    y: PRIZE_POSITIONS[index].y,
    collected: false,
  }));
}

export function attemptGrab(prizes: Prize[], clawPosition: ClawPosition): GrabResult {
  const availablePrizes = prizes.filter((prize) => !prize.collected);

  if (availablePrizes.length === 0) {
    return { success: false, accuracy: 0 };
  }

  const ranked = availablePrizes
    .map((prize) => {
      const xDistance = prize.x - clawPosition.x;
      const yDistance = (prize.y - clawPosition.y) * 0.62;
      const distance = Math.hypot(xDistance, yDistance);
      return {
        prize,
        distance,
        accuracy: clamp(1 - distance / 22, 0, 1),
      };
    })
    .sort((a, b) => a.distance - b.distance);

  const nearest = ranked[0];
  const successChance =
    nearest.distance <= 6 ? 0.95 : nearest.distance <= 10 ? 0.72 : nearest.distance <= 14 ? 0.38 : 0.08;

  if (Math.random() <= successChance) {
    return {
      success: true,
      prize: nearest.prize,
      accuracy: nearest.accuracy,
    };
  }

  return {
    success: false,
    prize: nearest.prize,
    accuracy: nearest.accuracy,
  };
}
