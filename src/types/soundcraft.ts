export type TrackId = | 'rain' | 'thunder' | 'coffee-shop' | 'fireplace' | 'keyboard' | 'brown-noise';

export type SoundCategory = 'nature' | 'urban' | 'focus';

export interface SoundTrack {
    id: TrackId;
    name: string;
    category: SoundCategory;
    audioUrl: string;
    iconName: string;
}

export interface TrackState {
    volume: number;
    isPlaying: boolean;
}

export type MixerState = Record<TrackId, TrackState>;

export interface SoundPreset {
    id: string;
    name: string;
    volumes: Record<TrackId, number>;
}

export type TimerMode = "focus" | "short-break" | "long-break";

export interface TimerState {
    mode: TimerMode;
    secondsLeft: number;
    isRunning: boolean;
}