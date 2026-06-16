"use client";

import { useEffect, useMemo, useState } from "react";
import { DndContext, DragEndEvent, KeyboardSensor, PointerSensor, useSensor, useSensors } from "@dnd-kit/core";
import { restrictToParentElement } from "@dnd-kit/modifiers";
import {
  arrayMove,
  rectSortingStrategy,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  ArrowLeft,
  ArrowRight,
  Gift,
  GripVertical,
  Play,
  RotateCcw,
  Sparkles,
  Star,
  Timer,
  Trophy,
  Volume2,
  VolumeX,
} from "lucide-react";
import { formatPoints } from "@/lib/scoring";
import type { CollectedPrize, GameSession, GameState, PrizeKind } from "@/types/game";

type ScorePanelProps = {
  totalPoints: number;
  lifetimePlays: number;
  bestSessionPoints: number;
  soundEnabled: boolean;
  gameState: GameState;
  session: GameSession;
  collectedPrizes: CollectedPrize[];
  onGrab: () => void;
  onMoveLeft: () => void;
  onMoveRight: () => void;
  onToggleSound: () => void;
  onResetProgress: () => void;
  onRestartSession: () => void;
  onReorderCollected: (items: CollectedPrize[]) => void;
};

const statusCopy: Record<GameState, string> = {
  idle: "Ready",
  playing: "Positioning",
  grabbing: "Claw dropping",
  success: "Prize collected",
  failure: "Try again",
};

const prizeIcon = {
  gift: Gift,
  spark: Sparkles,
  star: Star,
  trophy: Trophy,
} satisfies Record<PrizeKind, typeof Star>;

export function ScorePanel({
  totalPoints,
  lifetimePlays,
  bestSessionPoints,
  soundEnabled,
  gameState,
  session,
  collectedPrizes,
  onGrab,
  onMoveLeft,
  onMoveRight,
  onToggleSound,
  onResetProgress,
  onRestartSession,
  onReorderCollected,
}: ScorePanelProps) {
  const [now, setNow] = useState(() => Date.now());
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const elapsed = useMemo(() => {
    if (!session.startedAt) {
      return "00:00";
    }

    const seconds = Math.max(0, Math.floor((now - new Date(session.startedAt).getTime()) / 1000));
    const minutes = Math.floor(seconds / 60)
      .toString()
      .padStart(2, "0");
    const remainingSeconds = (seconds % 60).toString().padStart(2, "0");
    return `${minutes}:${remainingSeconds}`;
  }, [now, session.startedAt]);

  const handleShelfDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (!over || active.id === over.id) {
      return;
    }

    const oldIndex = collectedPrizes.findIndex((item) => item.id === active.id);
    const newIndex = collectedPrizes.findIndex((item) => item.id === over.id);

    if (oldIndex >= 0 && newIndex >= 0) {
      onReorderCollected(arrayMove(collectedPrizes, oldIndex, newIndex));
    }
  };
  const inputDisabled = gameState === "grabbing" || gameState === "success" || gameState === "failure";

  return (
    <aside className="flex flex-col gap-4">
      <div className="rounded-md border-2 border-zinc-900 bg-white p-4 shadow-[8px_8px_0_#18181b]">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.24em] text-rose-600">Score</p>
            <p className="mt-1 text-4xl font-black text-zinc-950">{formatPoints(totalPoints)}</p>
          </div>
          <div className="rounded-md border-2 border-zinc-900 bg-amber-300 px-3 py-2 text-right text-zinc-950">
            <p className="text-[0.65rem] font-black uppercase tracking-[0.18em]">State</p>
            <p className="text-sm font-black">{statusCopy[gameState]}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={onGrab}
          disabled={inputDisabled}
          className="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-md border-2 border-zinc-950 bg-rose-500 px-4 text-sm font-black uppercase tracking-[0.18em] text-white shadow-[0_5px_0_#18181b] transition hover:-translate-y-0.5 hover:shadow-[0_7px_0_#18181b] disabled:translate-y-1 disabled:cursor-not-allowed disabled:bg-zinc-400 disabled:shadow-none"
        >
          <Play className="h-5 w-5" />
          Drop Claw
        </button>

        <div className="mt-3 grid grid-cols-[1fr_1.25fr_1fr] gap-2">
          <button
            type="button"
            onClick={onMoveLeft}
            disabled={inputDisabled}
            className="grid h-11 place-items-center rounded-md border-2 border-zinc-900 bg-cyan-300 text-zinc-950 transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:bg-zinc-300"
            aria-label="Move left"
            title="Move left"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={onGrab}
            disabled={inputDisabled}
            className="flex h-11 items-center justify-center gap-2 rounded-md border-2 border-zinc-900 bg-amber-300 px-3 text-xs font-black uppercase tracking-[0.14em] text-zinc-950 transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:bg-zinc-300"
          >
            <Play className="h-4 w-4" />
            Drop
          </button>
          <button
            type="button"
            onClick={onMoveRight}
            disabled={inputDisabled}
            className="grid h-11 place-items-center rounded-md border-2 border-zinc-900 bg-cyan-300 text-zinc-950 transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:bg-zinc-300"
            aria-label="Move right"
            title="Move right"
          >
            <ArrowRight className="h-5 w-5" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Stat label="Session" value={formatPoints(session.pointsEarned)} />
        <Stat label="Plays" value={formatPoints(session.totalPlays)} />
        <Stat label="All Plays" value={formatPoints(lifetimePlays)} />
        <Stat label="Best Run" value={formatPoints(bestSessionPoints)} />
      </div>

      <div className="rounded-md border-2 border-zinc-900 bg-zinc-950 p-4 text-white shadow-[8px_8px_0_#f43f5e]">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Timer className="h-5 w-5 text-amber-300" />
            <div>
              <p className="text-xs font-black uppercase tracking-[0.2em] text-zinc-300">Active Session</p>
              <p className="font-mono text-2xl font-black">{elapsed}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onRestartSession}
            className="grid h-10 w-10 place-items-center rounded-md border border-white/20 bg-white/10 text-white transition hover:bg-white/20"
            aria-label="Restart session"
            title="Restart session"
          >
            <RotateCcw className="h-5 w-5" />
          </button>
        </div>
      </div>

      <div className="rounded-md border-2 border-zinc-900 bg-white p-4">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-black uppercase tracking-[0.22em] text-zinc-500">Collection</p>
          <button
            type="button"
            onClick={onToggleSound}
            className="grid h-9 w-9 place-items-center rounded-md border-2 border-zinc-900 bg-cyan-300 text-zinc-950 transition hover:-translate-y-0.5"
            aria-label={soundEnabled ? "Disable sound" : "Enable sound"}
            title={soundEnabled ? "Disable sound" : "Enable sound"}
          >
            {soundEnabled ? <Volume2 className="h-5 w-5" /> : <VolumeX className="h-5 w-5" />}
          </button>
        </div>

        <DndContext sensors={sensors} modifiers={[restrictToParentElement]} onDragEnd={handleShelfDragEnd}>
          <SortableContext items={collectedPrizes.map((item) => item.id)} strategy={rectSortingStrategy}>
            <div className="mt-3 grid min-h-28 grid-cols-3 gap-2 rounded-md border-2 border-dashed border-zinc-300 bg-zinc-50 p-2">
              {collectedPrizes.length === 0 ? (
                <div className="col-span-3 grid min-h-24 place-items-center text-center text-sm font-semibold text-zinc-500">
                  Collected prizes appear here
                </div>
              ) : (
                collectedPrizes.slice(0, 9).map((item) => <SortablePrize key={item.id} item={item} />)
              )}
            </div>
          </SortableContext>
        </DndContext>

        <button
          type="button"
          onClick={onResetProgress}
          className="mt-4 flex h-10 w-full items-center justify-center gap-2 rounded-md border-2 border-zinc-900 bg-zinc-100 text-sm font-black uppercase tracking-[0.14em] text-zinc-900 transition hover:bg-zinc-200"
        >
          <RotateCcw className="h-4 w-4" />
          Reset Progress
        </button>
      </div>
    </aside>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border-2 border-zinc-900 bg-white px-3 py-3 shadow-[5px_5px_0_#67e8f9]">
      <p className="text-[0.65rem] font-black uppercase tracking-[0.16em] text-zinc-500">{label}</p>
      <p className="mt-1 text-2xl font-black text-zinc-950">{value}</p>
    </div>
  );
}

function SortablePrize({ item }: { item: CollectedPrize }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: item.id });
  const Icon = prizeIcon[item.kind];

  return (
    <button
      ref={setNodeRef}
      type="button"
      className={`relative grid aspect-square place-items-center rounded-md border-2 p-2 shadow-md transition ${
        item.colorClass
      } ${isDragging ? "z-20 opacity-80" : ""}`}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
      }}
      title={`${item.name}: ${item.points} points`}
      {...attributes}
      {...listeners}
    >
      <GripVertical className="absolute left-1 top-1 h-3.5 w-3.5 opacity-60" />
      <Icon className="h-6 w-6" />
      <span className="sr-only">{item.name}</span>
    </button>
  );
}
