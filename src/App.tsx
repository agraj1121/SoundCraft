import React, { useEffect, useState } from 'react';
import { Headphones, Image as ImageIcon, Volume2 } from 'lucide-react';
import {
  BUILT_IN_PRESETS,
  INITIAL_MIXER_STATE,
  SOUND_TRACKS,
} from './data/tracks';
import type {
  MixerState,
  SoundPreset,
  TimerMode,
  TimerState,
  TrackId,
} from './types/soundcraft';
import { TrackCard } from './components/TrackCard';
import { PresetBar } from './components/PresetBar';
import { PomodoroTimer } from './components/PomodoroTimer';
import { useSoundEngine } from './hooks/useSoundEngine';

interface BackdropScene {
  id: string;
  label: string;
  url: string;
}

const SCENES: BackdropScene[] = [
  {
    id: 'peaks',
    label: 'Twilight Peaks',
    url: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=2000&q=80',
  },
  {
    id: 'rain',
    label: 'Rainy Window',
    url: 'https://images.unsplash.com/photo-1515694346937-94d85e41e6f0?auto=format&fit=crop&w=2000&q=80',
  },
  {
    id: 'cabin',
    label: 'Misty Forest',
    url: 'https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=2000&q=80',
  },
];

const MODE_DURATIONS: Record<TimerMode, number> = {
  focus: 25 * 60,
  'short-break': 5 * 60,
  'long-break': 15 * 60,
};

const STORAGE_KEY = 'soundcraft_custom_presets_v1';

export function App() {
  const [activeScene, setActiveScene] = useState<BackdropScene>(SCENES[0]);
  const [masterVolume, setMasterVolume] = useState<number>(0.8);
  const [mixer, setMixer] = useState<MixerState>(INITIAL_MIXER_STATE);

  const [presets, setPresets] = useState<SoundPreset[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      const parsed: SoundPreset[] = saved ? JSON.parse(saved) : [];
      return [...BUILT_IN_PRESETS, ...parsed];
    } catch {
      return BUILT_IN_PRESETS;
    }
  });

  const [activePresetId, setActivePresetId] = useState<string | null>(null);

  const [timer, setTimer] = useState<TimerState>({
    mode: 'focus',
    secondsLeft: MODE_DURATIONS.focus,
    isRunning: false,
  });

  // Persist custom presets to localStorage
  useEffect(() => {
    const customOnly = presets.filter(
      (p) => !BUILT_IN_PRESETS.some((builtIn) => builtIn.id === p.id)
    );
    localStorage.setItem(STORAGE_KEY, JSON.stringify(customOnly));
  }, [presets]);

  // Connect live Web Audio synthesizer
  useSoundEngine(mixer, masterVolume);

  // Countdown side effect with proper cleanup
  useEffect(() => {
    if (!timer.isRunning) return;

    const intervalId = window.setInterval(() => {
      setTimer((prev) => {
        if (prev.secondsLeft <= 1) {
          return { ...prev, secondsLeft: 0, isRunning: false };
        }
        return { ...prev, secondsLeft: prev.secondsLeft - 1 };
      });
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, [timer.isRunning]);

  // Toggle play/mute on a single track
  const handleToggleTrack = (id: TrackId) => {
    setActivePresetId(null);
    setMixer((prev) => {
      const current = prev[id];
      const nextPlaying = !current.isPlaying;
      return {
        ...prev,
        [id]: {
          isPlaying: nextPlaying,
          volume: nextPlaying && current.volume === 0 ? 0.4 : current.volume,
        },
      };
    });
  };

  // Update a single track's volume via slider
  const handleVolumeChange = (id: TrackId, volume: number) => {
    setActivePresetId(null);
    setMixer((prev) => ({
      ...prev,
      [id]: {
        volume,
        isPlaying: volume > 0,
      },
    }));
  };

  // Apply a preset mix across all tracks
  const handleSelectPreset = (preset: SoundPreset) => {
    setActivePresetId(preset.id);
    setMixer((prev) => {
      const updated = { ...prev };
      (Object.keys(preset.volumes) as TrackId[]).forEach((trackId) => {
        const vol = preset.volumes[trackId];
        updated[trackId] = {
          volume: vol,
          isPlaying: vol > 0,
        };
      });
      return updated;
    });
  };

  // Save current active volumes as a new preset
  const handleSavePreset = () => {
    const name = window.prompt('Name your custom soundscape:');
    if (!name || !name.trim()) return;

    const volumes = (Object.keys(mixer) as TrackId[]).reduce(
      (acc, id) => {
        acc[id] = mixer[id].isPlaying ? mixer[id].volume : 0;
        return acc;
      },
      {} as Record<TrackId, number>
    );

    const newPreset: SoundPreset = {
      id: `custom-${Date.now()}`,
      name: name.trim(),
      volumes,
    };

    setPresets((prev) => [...prev, newPreset]);
    setActivePresetId(newPreset.id);
  };

  // Mute all tracks at once
  const handleStopAll = () => {
    setActivePresetId(null);
    setMixer((prev) => {
      const updated = { ...prev };
      (Object.keys(updated) as TrackId[]).forEach((id) => {
        updated[id] = { ...updated[id], isPlaying: false };
      });
      return updated;
    });
  };

  // Timer handlers
  const handleModeChange = (mode: TimerMode) => {
    setTimer({
      mode,
      secondsLeft: MODE_DURATIONS[mode],
      isRunning: false,
    });
  };

  const handleToggleTimer = () => {
    setTimer((prev) => ({
      ...prev,
      secondsLeft:
        prev.secondsLeft === 0 ? MODE_DURATIONS[prev.mode] : prev.secondsLeft,
      isRunning: !prev.isRunning,
    }));
  };

  const handleResetTimer = () => {
    setTimer((prev) => ({
      ...prev,
      secondsLeft: MODE_DURATIONS[prev.mode],
      isRunning: false,
    }));
  };

  return (
    <div className="relative min-h-screen px-4 py-10 text-slate-100 selection:bg-orange-500/30">
      {/* Blurred Atmospheric Background */}
      <div className="fixed inset-0 -z-10 overflow-hidden bg-slate-950">
        <img
          key={activeScene.id}
          src={activeScene.url}
          alt=""
          className="h-full w-full scale-110 object-cover blur-sm brightness-75 transition-opacity duration-700"
        />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(251,146,60,0.08),transparent_55%)]" />
        <div className="absolute inset-0 bg-linear-to-b from-slate-950/55 via-slate-950/75 to-slate-950/92" />
      </div>

      <div className="mx-auto max-w-5xl space-y-5">
        {/* Header */}
        <header className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-white/10 bg-white/4.5 px-6 py-4 shadow-2xl backdrop-blur-2xl">
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-linear-to-br from-orange-400 to-amber-600 text-slate-950 shadow-lg shadow-orange-500/25">
              <Headphones className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-white">
                SoundCraft
              </h1>
              <p className="text-xs text-slate-300/80">
                Layered ambient soundscapes for deep work
              </p>
            </div>
          </div>

          {/* Scene Switcher + Master Volume */}
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-1 rounded-full border border-white/10 bg-black/30 p-1">
              <ImageIcon className="ml-2 h-3.5 w-3.5 text-slate-400" />
              {SCENES.map((scene) => (
                <button
                  key={scene.id}
                  type="button"
                  onClick={() => setActiveScene(scene)}
                  className={`rounded-full px-3 py-1 text-xs font-medium transition-all ${
                    activeScene.id === scene.id
                      ? 'bg-white/15 text-orange-300 shadow-sm'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {scene.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2 rounded-full border border-white/10 bg-black/30 px-3.5 py-1.5">
              <Volume2 className="h-3.5 w-3.5 text-orange-400" />
              <input
                type="range"
                min={0}
                max={100}
                value={Math.round(masterVolume * 100)}
                onChange={(e) => setMasterVolume(Number(e.target.value) / 100)}
                style={
                  {
                    '--progress': `${Math.round(masterVolume * 100)}%`,
                  } as React.CSSProperties
                }
                aria-label="Master volume"
                className="glass-slider w-20 cursor-pointer"
              />
            </div>
          </div>
        </header>

        {/* Focus Timer */}
        <PomodoroTimer
          timer={timer}
          onModeChange={handleModeChange}
          onToggleRun={handleToggleTimer}
          onReset={handleResetTimer}
        />

        {/* Preset Mixes */}
        <PresetBar
          presets={presets}
          activePresetId={activePresetId}
          onSelectPreset={handleSelectPreset}
          onSavePreset={handleSavePreset}
          onStopAll={handleStopAll}
        />

        {/* Sound Grid */}
        <main className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {SOUND_TRACKS.map((track) => (
            <TrackCard
              key={track.id}
              track={track}
              state={mixer[track.id]}
              onToggle={handleToggleTrack}
              onVolumeChange={handleVolumeChange}
            />
          ))}
        </main>
      </div>
    </div>
  );
}

export default App;