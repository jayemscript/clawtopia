"use client";

import { useDraggable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import type { ClawPosition, GameState } from "@/types/game";

type ClawProps = {
  position: ClawPosition;
  gameState: GameState;
  disabled: boolean;
};

export function Claw({ position, gameState, disabled }: ClawProps) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: "claw",
    disabled,
  });

  const dragTransform = transform ? CSS.Translate.toString(transform) : "";
  const isGrabbing = gameState === "grabbing";

  return (
    <button
      ref={setNodeRef}
      type="button"
      className={`absolute z-30 flex h-24 w-24 cursor-grab touch-none items-start justify-center rounded-md outline-none transition-[filter] duration-200 focus-visible:ring-4 focus-visible:ring-amber-200 active:cursor-grabbing sm:h-28 sm:w-28 ${
        disabled ? "cursor-not-allowed opacity-80" : ""
      } ${isDragging ? "drop-shadow-[0_18px_26px_rgba(15,23,42,0.3)]" : ""}`}
      style={{
        left: `${position.x}%`,
        top: `${position.y}%`,
        transform: `${dragTransform} translate(-50%, -18%)`,
      }}
      aria-label="Drag claw"
      {...listeners}
      {...attributes}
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
    </button>
  );
}
