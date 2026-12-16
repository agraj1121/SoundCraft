import React from 'react';
import { BookmarkPlus, RotateCcw, Sparkles } from 'lucide-react';
import type { SoundPreset } from '../types/soundcraft';

interface PresetBarProps {
  presets: SoundPreset[];
  activePresetId: string | null;
  onSelectPreset: (preset: SoundPreset) => void;
  onSavePreset: () => void;
  onStopAll: () => void;
}

export const PresetBar: React.FC<PresetBarProps> = ({
  presets,
  activePresetId,
  onSelectPreset,
  onSavePreset,
  onStopAll,
}) => {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-white/10 bg-white/4 px-6 py-4 backdrop-blur-xl">
      <div className="flex flex-wrap items-center gap-2">
        <span className="mr-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-slate-400">
          <Sparkles className="h-3.5 w-3.5 text-orange-400" />
          Soundscapes
        </span>

        {presets.map((preset) => {
          const isActive = preset.id === activePresetId;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => onSelectPreset(preset)}
              className={`rounded-full px-4 py-1.5 text-xs font-medium transition-all ${
                isActive
                  ? 'bg-orange-500 text-slate-950 shadow-md shadow-orange-500/30'
                  : 'border border-white/10 bg-white/5 text-slate-200 hover:bg-white/15'
              }`}
            >
              {preset.name}
            </button>
          );
        })}
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onSavePreset}
          className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-orange-400/40 hover:bg-white/10 hover:text-orange-300"
        >
          <BookmarkPlus className="h-3.5 w-3.5" />
          Save Mix
        </button>

        <button
          type="button"
          onClick={onStopAll}
          className="flex items-center gap-1.5 rounded-xl border border-white/10 px-3.5 py-1.5 text-xs font-medium text-slate-400 transition-colors hover:bg-white/10 hover:text-white"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Stop All
        </button>
      </div>
    </div>
  );
};