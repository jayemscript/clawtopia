"use client";

import type { ClawPosition, GameState } from "@/types/game";

type ClawProps = {
  position: ClawPosition;
  gameState: GameState;
};

export function Claw({ position, gameState }: ClawProps) {
  const isGrabbing = gameState === "grabbing";

  return (
    <div
      className="absolute z-30 flex h-24 w-24 items-start justify-center rounded-md transition-[left,top,filter] duration-200 sm:h-28 sm:w-28"
      style={{
        left: `${position.x}%`,
        top: isGrabbing ? "58%" : "18%",
        transform: "translate(-50%, -18%)",
      }}
      aria-label="Claw"
    >
      <span className="absolute top-0 h-16 w-1 rounded-full bg-zinc-700 shadow-inner sm:h-20" />
      <span className="absolute top-14 h-7 w-14 rounded-t-md border-2 border-zinc-700 bg-zinc-100 shadow-md sm:top-[4.5rem] sm:h-8 sm:w-16" />
      <span
        className={`absolute top-[4.6rem] h-10 w-3 origin-top rounded-b-full bg-zinc-700 transition-transform duration-500 sm:top-20 ${
          isGrabbing ? "-translate-x-4 rotate-12" : "-translate-x-6 rotate-[28deg]"
        }`}
      />
      <span
        className={`absolute top-[4.6rem] h-10 w-3 origin-top rounded-b-full bg-zinc-700 transition-transform duration-500 sm:top-20 ${
          isGrabbing ? "translate-x-4 -rotate-12" : "translate-x-6 -rotate-[28deg]"
        }`}
      />
      <span className="absolute top-[4.25rem] h-4 w-4 rounded-full border-2 border-zinc-700 bg-rose-400 sm:top-[4.75rem]" />
    </div>
  );
}
