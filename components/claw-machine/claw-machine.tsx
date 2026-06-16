"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { GameBoard } from "@/components/claw-machine/game-board";
import { ScorePanel } from "@/components/claw-machine/score-panel";
import { attemptGrab, clamp, createInitialProgress, createPrizeRack } from "@/lib/game-engine";
import { calculatePrizeScore } from "@/lib/scoring";
import { EMPTY_PROGRESS, GAME_PROGRESS_STORAGE_KEY } from "@/lib/storage";
import { useGameSession } from "@/hooks/use-game-session";
import { useLocalStorage } from "@/hooks/use-local-storage";
import type { CollectedPrize, GameProgress, GameState } from "@/types/game";

declare global {
  interface Window {
    webkitAudioContext?: typeof AudioContext;
  }
}

const MOVE_STEP = 5;
const CLAW_HOME_Y = 18;

export function ClawMachine() {
  const audioContextRef = useRef<AudioContext | null>(null);
  const [gameState, setGameState] = useState<GameState>("idle");
  const [progress, setProgress, progressHydrated] = useLocalStorage<GameProgress>(
    GAME_PROGRESS_STORAGE_KEY,
    EMPTY_PROGRESS,
  );
  const { session, sessionHydrated, recordPlay, restartSession } = useGameSession();

  useEffect(() => {
    if (progressHydrated && progress.prizes.length === 0) {
      setProgress(createInitialProgress());
    }
  }, [progress.prizes.length, progressHydrated, setProgress]);

  const visiblePrizes = useMemo(() => progress.prizes.filter((prize) => !prize.collected), [progress.prizes]);

  const playTone = useCallback(
    (type: "grab" | "success" | "failure") => {
      if (!progress.soundEnabled || typeof window === "undefined") {
        return;
      }

      const AudioApi = window.AudioContext || window.webkitAudioContext;

      if (!AudioApi) {
        return;
      }

      const context = audioContextRef.current ?? new AudioApi();
      audioContextRef.current = context;

      const oscillator = context.createOscillator();
      const gain = context.createGain();
      const frequency = type === "success" ? 640 : type === "failure" ? 160 : 360;

      oscillator.type = type === "failure" ? "sawtooth" : "triangle";
      oscillator.frequency.setValueAtTime(frequency, context.currentTime);
      oscillator.frequency.exponentialRampToValueAtTime(
        type === "success" ? frequency * 1.45 : frequency * 0.75,
        context.currentTime + 0.16,
      );
      gain.gain.setValueAtTime(0.0001, context.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.12, context.currentTime + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 0.22);
      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.start();
      oscillator.stop(context.currentTime + 0.24);
    },
    [progress.soundEnabled],
  );

  const handleMove = useCallback(
    (direction: -1 | 1) => {
      if (!progressHydrated || gameState === "grabbing" || gameState === "success" || gameState === "failure") {
        return;
      }

      const now = new Date().toISOString();

      setProgress((currentProgress) => ({
        ...currentProgress,
        clawPosition: {
          x: clamp(currentProgress.clawPosition.x + MOVE_STEP * direction, 8, 92),
          y: CLAW_HOME_Y,
        },
        updatedAt: now,
      }));
      setGameState("playing");
    },
    [gameState, progressHydrated, setProgress],
  );

  const handleGrab = useCallback(() => {
    if (!progressHydrated || !sessionHydrated || gameState === "grabbing" || gameState === "success" || gameState === "failure") {
      return;
    }

    setGameState("grabbing");
    playTone("grab");

    window.setTimeout(() => {
      const result = attemptGrab(progress.prizes, progress.clawPosition);
      const now = new Date().toISOString();

      if (result.success) {
        const earnedPoints = calculatePrizeScore(result.prize, result.accuracy);
        const collectedPrize: CollectedPrize = {
          id: `${result.prize.id}-${Date.now()}`,
          prizeId: result.prize.id,
          name: result.prize.name,
          points: earnedPoints,
          kind: result.prize.kind,
          colorClass: result.prize.colorClass,
          collectedAt: now,
        };

        setProgress((currentProgress) => {
          const nextPrizes = currentProgress.prizes.map((prize) =>
            prize.id === result.prize.id ? { ...prize, collected: true } : prize,
          );
          const allCollected = nextPrizes.every((prize) => prize.collected);

          return {
            ...currentProgress,
            totalPoints: currentProgress.totalPoints + earnedPoints,
            lifetimePlays: currentProgress.lifetimePlays + 1,
            bestSessionPoints: Math.max(currentProgress.bestSessionPoints, session.pointsEarned + earnedPoints),
            prizes: allCollected ? createPrizeRack(now) : nextPrizes,
            collectedPrizes: [collectedPrize, ...currentProgress.collectedPrizes].slice(0, 24),
            updatedAt: now,
          };
        });
        recordPlay(earnedPoints);
        setGameState("success");
        playTone("success");
      } else {
        setProgress((currentProgress) => ({
          ...currentProgress,
          lifetimePlays: currentProgress.lifetimePlays + 1,
          updatedAt: now,
        }));
        recordPlay(0);
        setGameState("failure");
        playTone("failure");
      }

      window.setTimeout(() => setGameState("idle"), 1200);
    }, 780);
  }, [
    gameState,
    playTone,
    progress.clawPosition,
    progress.prizes,
    progressHydrated,
    recordPlay,
    session.pointsEarned,
    sessionHydrated,
    setProgress,
  ]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target;
      const isButtonTarget = target instanceof HTMLButtonElement;

      if (event.key === "a" || event.key === "A" || event.key === "ArrowLeft") {
        event.preventDefault();
        handleMove(-1);
        return;
      }

      if (event.key === "d" || event.key === "D" || event.key === "ArrowRight") {
        event.preventDefault();
        handleMove(1);
        return;
      }

      if (event.code === "Space" && !isButtonTarget) {
        event.preventDefault();
        handleGrab();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleGrab, handleMove]);

  const handleToggleSound = useCallback(() => {
    setProgress((currentProgress) => ({
      ...currentProgress,
      soundEnabled: !currentProgress.soundEnabled,
      updatedAt: new Date().toISOString(),
    }));
  }, [setProgress]);

  const handleResetProgress = useCallback(() => {
    setProgress(createInitialProgress());
    restartSession();
    setGameState("idle");
  }, [restartSession, setProgress]);

  const handleReorderCollected = useCallback(
    (items: CollectedPrize[]) => {
      setProgress((currentProgress) => ({
        ...currentProgress,
        collectedPrizes: items,
        updatedAt: new Date().toISOString(),
      }));
    },
    [setProgress],
  );

  const isReady = progressHydrated && sessionHydrated && progress.prizes.length > 0 && session.id;

  return (
    <main className="min-h-screen bg-[#f8fafc] text-zinc-950">
      <div className="mx-auto flex min-h-screen w-full max-w-7xl flex-col gap-6 px-4 py-5 sm:px-6 lg:px-8">
        <header className="flex flex-col justify-between gap-4 rounded-md border-2 border-zinc-900 bg-white px-4 py-4 shadow-[8px_8px_0_#18181b] sm:flex-row sm:items-end sm:px-6">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.28em] text-rose-600">Free play arcade</p>
            <h1 className="mt-1 text-4xl font-black tracking-normal text-zinc-950 sm:text-5xl">Clawtopia</h1>
          </div>
          <div className="max-w-xl text-sm font-semibold leading-6 text-zinc-600 sm:text-right">
            A bright free-play cabinet with persistent scores, session tracking, and a sortable prize shelf.
          </div>
        </header>

        {!isReady ? (
          <div className="grid flex-1 place-items-center rounded-md border-2 border-dashed border-zinc-300 bg-white p-10 text-center font-black uppercase tracking-[0.18em] text-zinc-500">
            Loading machine
          </div>
        ) : (
          <div className="grid flex-1 gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
            <GameBoard prizes={progress.prizes} clawPosition={progress.clawPosition} gameState={gameState} />

            <ScorePanel
              totalPoints={progress.totalPoints}
              lifetimePlays={progress.lifetimePlays}
              bestSessionPoints={progress.bestSessionPoints}
              soundEnabled={progress.soundEnabled}
              gameState={visiblePrizes.length === 0 ? "idle" : gameState}
              session={session}
              collectedPrizes={progress.collectedPrizes}
              onGrab={handleGrab}
              onMoveLeft={() => handleMove(-1)}
              onMoveRight={() => handleMove(1)}
              onToggleSound={handleToggleSound}
              onResetProgress={handleResetProgress}
              onRestartSession={restartSession}
              onReorderCollected={handleReorderCollected}
            />
          </div>
        )}
      </div>
    </main>
  );
}
