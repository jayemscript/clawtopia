"use client";

import { Gift, Sparkles, Star, Trophy } from "lucide-react";
import type { Prize as PrizeType, PrizeKind } from "@/types/game";

type PrizeProps = {
  prize: PrizeType;
};

const prizeIcon = {
  gift: Gift,
  spark: Sparkles,
  star: Star,
  trophy: Trophy,
} satisfies Record<PrizeKind, typeof Star>;

export function Prize({ prize }: PrizeProps) {
  const Icon = prizeIcon[prize.kind];

  return (
    <div
      className={`absolute grid h-14 w-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-md border-2 shadow-lg transition-all duration-500 sm:h-16 sm:w-16 ${
        prize.colorClass
      } ${prize.collected ? "scale-50 opacity-0" : "scale-100 opacity-100"}`}
      style={{ left: `${prize.x}%`, top: `${prize.y}%` }}
      aria-label={`${prize.name}, ${prize.points} points`}
    >
      <Icon className="h-7 w-7 sm:h-8 sm:w-8" strokeWidth={2.4} />
      <span className="sr-only">{prize.name}</span>
    </div>
  );
}
