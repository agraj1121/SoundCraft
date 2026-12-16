import React from 'react';
import { Play, Pause, RotateCcw } from 'lucide-react';
import type { TimerMode, TimerState } from '../types/soundcraft';

interface PomodoroTimerProps {
  timer: TimerState;
  onModeChange: (mode: TimerMode) => void;
  onToggleRun: () => void;
  onReset: () => void;
}

const MODE_LABELS: { mode: TimerMode; label: string }[] = [
  { mode: 'focus', label: 'Focus' },
  { mode: 'short-break', label: 'Short Break' },
  { mode: 'long-break', label: 'Long Break' },
];

export const PomodoroTimer: React.FC<PomodoroTimerProps> = ({
  timer,
  onModeChange,
  onToggleRun,
  onReset,
}) => {
  const minutes = String(Math.floor(timer.secondsLeft / 60)).padStart(2, '0');
  const seconds = String(timer.secondsLeft % 60).padStart(2, '0');

  return (
    <div className="flex flex-col items-center justify-between gap-4 rounded-3xl border border-white/10 bg-white/5 px-6 py-5 shadow-2xl backdrop-blur-xl sm:flex-row">
      <div className="flex gap-1 rounded-2xl border border-white/10 bg-black/30 p-1">
        {MODE_LABELS.map(({ mode, label }) => (
          <button
            key={mode}
            type="button"
            onClick={() => onModeChange(mode)}
            className={`rounded-xl px-3.5 py-1.5 text-xs font-medium transition-all ${
              timer.mode === mode
                ? 'bg-white/15 text-orange-300 shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Studio Digital Clock Display */}
      <div
        className={`flex items-center font-timer text-5xl font-bold tracking-tight tabular-nums select-none transition-all duration-300 ${
          timer.isRunning
            ? 'drop-shadow-[0_0_20px_rgba(251,146,60,0.35)]'
            : ''
        }`}
      >
        <span className="bg-linear-to-b from-white via-slate-100 to-slate-400 bg-clip-text text-transparent">
          {minutes}
        </span>
        <span
          className={`mx-1 -translate-y-0.5 text-orange-400 ${
            timer.isRunning ? 'animate-pulse' : 'opacity-70'
          }`}
        >
          :
        </span>
        <span className="bg-linear-to-b from-white via-slate-100 to-slate-400 bg-clip-text text-transparent">
          {seconds}
        </span>
      </div>

      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={onToggleRun}
          className="flex items-center gap-2 rounded-2xl bg-linear-to-r from-orange-400 to-amber-500 px-5 py-2.5 text-sm font-semibold text-slate-950 shadow-lg shadow-orange-500/25 transition-all hover:brightness-110 active:scale-95"
        >
          {timer.isRunning ? (
            <>
              <Pause className="h-4 w-4" /> Pause
            </>
          ) : (
            <>
              <Play className="h-4 w-4" /> Start Focus
            </>
          )}
        </button>

        <button
          type="button"
          onClick={onReset}
          aria-label="Reset timer"
          className="rounded-2xl border border-white/10 bg-white/5 p-2.5 text-slate-300 transition-colors hover:bg-white/15 hover:text-white"
        >
          <RotateCcw className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};