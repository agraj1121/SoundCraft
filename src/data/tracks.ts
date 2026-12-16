import type { MixerState, SoundPreset, SoundTrack } from '../types/soundcraft';

export const SOUND_TRACKS: SoundTrack[] = [
  {
    id: 'rain',
    name: 'Soft Rain',
    category: 'nature',
    audioUrl: '/sounds/rain.mp3',
    iconName: 'CloudRain',
  },
  {
    id: 'thunder',
    name: 'Distant Thunder',
    category: 'nature',
    audioUrl: '/sounds/thunder.mp3',
    iconName: 'Zap',
  },
  {
    id: 'fireplace',
    name: 'Crackling Fire',
    category: 'nature',
    audioUrl: '/sounds/fireplace.mp3',
    iconName: 'Flame',
  },
  {
    id: 'coffee-shop',
    name: 'Café Ambience',
    category: 'urban',
    audioUrl: '/sounds/coffee-shop.mp3',
    iconName: 'Coffee',
  },
  {
    id: 'keyboard',
    name: 'Mechanical Keys',
    category: 'focus',
    audioUrl: '/sounds/keyboard.mp3',
    iconName: 'Keyboard',
  },
  {
    id: 'brown-noise',
    name: 'Deep Brown Noise',
    category: 'focus',
    audioUrl: '/sounds/brown-noise.mp3',
    iconName: 'Waves',
  },
];

export const INITIAL_MIXER_STATE: MixerState = {
  rain: { volume: 0.5, isPlaying: false },
  thunder: { volume: 0.3, isPlaying: false },
  fireplace: { volume: 0.4, isPlaying: false },
  'coffee-shop': { volume: 0.5, isPlaying: false },
  keyboard: { volume: 0.35, isPlaying: false },
  'brown-noise': { volume: 0.45, isPlaying: false },
};

export const BUILT_IN_PRESETS: SoundPreset[] = [
  {
    id: 'preset-stormy-study',
    name: 'Stormy Night Study',
    volumes: {
      rain: 0.7,
      thunder: 0.35,
      fireplace: 0.5,
      'coffee-shop': 0,
      keyboard: 0,
      'brown-noise': 0.2,
    },
  },
  {
    id: 'preset-deep-coding',
    name: 'Late Night Coding',
    volumes: {
      rain: 0.3,
      thunder: 0,
      fireplace: 0,
      'coffee-shop': 0.25,
      keyboard: 0.45,
      'brown-noise': 0.6,
    },
  },
];