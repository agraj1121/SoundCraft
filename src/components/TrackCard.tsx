import React from 'react';
import {
  CloudRain,
  Zap,
  Flame,
  Coffee,
  Keyboard,
  Waves,
  Volume2,
  VolumeX,
  type LucideIcon,
} from 'lucide-react';
import type { SoundTrack, TrackId, TrackState } from '../types/soundcraft';

const ICON_MAP: Record<string, LucideIcon> = {
  CloudRain,
  Zap,
  Flame,
  Coffee,
  Keyboard,
  Waves,
};

interface TrackCardProps {
  track: SoundTrack;
  state: TrackState;
  onToggle: (id: TrackId) => void;
  onVolumeChange: (id: TrackId, volume: number) => void;
}

export const TrackCard: React.FC<TrackCardProps> = ({
  track,
  state,
  onToggle,
  onVolumeChange,
}) => {
  const IconComponent = ICON_MAP[track.iconName] ?? Waves;
  const volumePercent = Math.round(state.volume * 100);

  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onVolumeChange(track.id, Number(e.target.value) / 100);
  };

  return (
    <div
      className={`group relative overflow-hidden rounded-3xl border p-5 backdrop-blur-2xl transition-all duration-300 ${
        state.isPlaying
          ? 'border-orange-400/50 bg-linear-to-br from-orange-500/[0.14] via-white/6 to-transparent shadow-[0_12px_40px_rgba(249,115,22,0.18)]'
          : 'border-white/10 bg-white/4.5 hover:-translate-y-0.5 hover:border-white/20 hover:bg-white/7.5'
      }`}
    >
      {/* Subtle top-edge specular highlight */}
      <div className="pointer-events-none absolute inset-x-6 top-0 h-px bg-linear-to-r from-transparent via-white/25 to-transparent" />

      <div className="flex items-start justify-between">
        <button
          type="button"
          onClick={() => onToggle(track.id)}
          className="flex items-center gap-3.5 text-left"
        >
          <div
            className={`relative flex h-12 w-12 items-center justify-center rounded-2xl transition-all duration-300 ${
              state.isPlaying
                ? 'bg-linear-to-br from-orange-400 to-amber-500 text-slate-950 shadow-lg shadow-orange-500/30'
                : 'bg-white/8 text-slate-300 group-hover:bg-white/15 group-hover:text-white'
            }`}
          >
            <IconComponent className="h-6 w-6" />
          </div>

          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-semibold tracking-tight text-white">
                {track.name}
              </h3>
              {state.isPlaying && (
                <span className="flex h-3 items-end gap-0.5" aria-hidden="true">
                  <span className="animate-eq-1 w-0.5 rounded-full bg-orange-400" />
                  <span className="animate-eq-2 w-0.5 rounded-full bg-orange-400" />
                  <span className="animate-eq-3 w-0.5 rounded-full bg-orange-400" />
                </span>
              )}
            </div>
            <span className="text-[11px] font-medium uppercase tracking-widest text-slate-400">
              {track.category}
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onToggle(track.id)}
          aria-label={state.isPlaying ? `Mute ${track.name}` : `Play ${track.name}`}
          className={`rounded-xl p-2 transition-colors ${
            state.isPlaying
              ? 'bg-orange-500/20 text-orange-300'
              : 'text-slate-400 hover:bg-white/10 hover:text-white'
          }`}
        >
          {state.isPlaying ? (
            <Volume2 className="h-4 w-4" />
          ) : (
            <VolumeX className="h-4 w-4" />
          )}
        </button>
      </div>

      <div className="mt-6 flex items-center gap-3">
        <input
          type="range"
          min={0}
          max={100}
          value={volumePercent}
          onChange={handleSliderChange}
          style={{ '--progress': `${volumePercent}%` } as React.CSSProperties}
          aria-label={`${track.name} volume`}
          className="glass-slider w-full cursor-pointer"
        />
        <span className="w-10 text-right font-mono text-xs font-medium text-slate-300">
          {volumePercent}%
        </span>
      </div>
    </div>
  );
};