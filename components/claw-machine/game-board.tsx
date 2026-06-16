"use client";

import { RefObject, useCallback } from "react";
import { useDroppable } from "@dnd-kit/core";
import { Prize } from "@/components/claw-machine/prize";
import { Claw } from "@/components/claw-machine/claw";
import type { ClawPosition, GameState, Prize as PrizeType } from "@/types/game";

type GameBoardProps = {
  boardRef: RefObject<HTMLDivElement | null>;
  prizes: PrizeType[];
  clawPosition: ClawPosition;
  gameState: GameState;
  disabled: boolean;
};

export function GameBoard({ boardRef, prizes, clawPosition, gameState, disabled }: GameBoardProps) {
  const { setNodeRef, isOver } = useDroppable({ id: "machine-bay" });

  const setBoardNode = useCallback(
    (node: HTMLDivElement | null) => {
      setNodeRef(node);
      boardRef.current = node;
    },
    [boardRef, setNodeRef],
  );

  return (
    <section className="relative overflow-hidden rounded-md border-4 border-zinc-900 bg-zinc-950 shadow-2xl shadow-zinc-950/20">
      <div className="flex items-center justify-between border-b-4 border-zinc-900 bg-rose-500 px-4 py-3 text-zinc-950">
        <div className="h-3 w-24 rounded-full bg-amber-300 shadow-[8rem_0_0_#67e8f9]" />
        <div className="text-sm font-black uppercase tracking-[0.26em] text-white">Clawtopia</div>
        <div className="h-3 w-24 rounded-full bg-emerald-300 shadow-[-8rem_0_0_#f0abfc]" />
      </div>

      <div
        ref={setBoardNode}
        className={`relative h-[440px] min-h-[420px] overflow-hidden bg-[radial-gradient(circle_at_20%_18%,rgba(252,211,77,0.2),transparent_26%),radial-gradient(circle_at_86%_20%,rgba(45,212,191,0.22),transparent_24%),linear-gradient(180deg,#ecfeff_0%,#faf5ff_42%,#fff7ed_100%)] transition-shadow duration-300 sm:h-[520px] ${
          isOver ? "shadow-[inset_0_0_0_4px_rgba(244,63,94,0.35)]" : ""
        }`}
      >
        <div className="absolute left-0 right-0 top-0 z-10 h-8 border-b-4 border-zinc-800 bg-zinc-700 shadow-lg" />
        <div className="absolute bottom-0 left-0 right-0 h-28 border-t-4 border-zinc-900 bg-[linear-gradient(135deg,#f97316_0_12%,#fb923c_12%_24%,#fde68a_24%_36%,#fb923c_36%_48%,#f97316_48%_60%,#facc15_60%_72%,#fb923c_72%_84%,#f97316_84%)] opacity-90" />
        <div className="absolute bottom-16 left-6 right-6 h-16 rounded-md border-4 border-zinc-900 bg-white/55 backdrop-blur-sm" />

        {prizes.map((prize) => (
          <Prize key={prize.id} prize={prize} />
        ))}

        <Claw position={clawPosition} gameState={gameState} disabled={disabled} />

        <div className="pointer-events-none absolute inset-x-8 top-16 border-t border-dashed border-zinc-500/40" />
        <div className="pointer-events-none absolute bottom-5 right-5 rounded-md border-2 border-zinc-900 bg-zinc-50 px-4 py-3 text-sm font-black uppercase tracking-[0.18em] text-zinc-900 shadow-lg">
          Prize Chute
        </div>
      </div>
    </section>
  );
}
