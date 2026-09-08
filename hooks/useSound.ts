// Hook personnalisé pour gérer les effets sonores

import { useState, useCallback, useEffect, useRef } from 'react';
import { SOUND_CONFIG } from '../config/constants';

// Interface pour les sons disponibles
export interface SoundPlayer {
  playClick: () => void;
  playSwap: () => void;
  playWin: () => void;
  playShuffle: () => void;
  setEnabled: (enabled: boolean) => void;
  setVolume: (volume: number) => void;
  toggle: () => void;
  enabled: boolean;
  volume: number;
}

// Crée un contexte audio pour les sons Web Audio API
class AudioContextManager {
  private static instance: AudioContext | null = null;

  static getContext(): AudioContext {
    if (!this.instance) {
      this.instance = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    return this.instance;
  }

  static async loadAudioBuffer(url: string): Promise<AudioBuffer | null> {
    try {
      const response = await fetch(url);
      if (!response.ok) return null;
      
      const arrayBuffer = await response.arrayBuffer();
      const audioContext = this.getContext();
      return await audioContext.decodeAudioData(arrayBuffer);
    } catch (error) {
      console.error('Erreur lors du chargement du son:', error);
      return null;
    }
  }
}

// Crée un oscillateur simple pour les sons de base (si les fichiers ne sont pas disponibles)
const createTone = (frequency: number, duration: number, type: OscillatorType = 'sine'): void => {
  try {
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.type = type;
    oscillator.frequency.value = frequency;
    gainNode.gain.value = 0.1;

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    oscillator.start();
    oscillator.stop(audioContext.currentTime + duration);
  } catch (error) {
    console.warn('Web Audio API non disponible:', error);
  }
};

// Sons de base avec Web Audio API
export const playClickSound = (volume: number = 0.5): void => {
  if (!SOUND_CONFIG.enabled) return;
  createTone(800, 0.1, 'sine');
};

export const playSwapSound = (volume: number = 0.5): void => {
  if (!SOUND_CONFIG.enabled) return;
  createTone(1000, 0.15, 'sine');
  setTimeout(() => createTone(1200, 0.1, 'sine'), 50);
};

export const playWinSound = (volume: number = 0.5): void => {
  if (!SOUND_CONFIG.enabled) return;
  // Accord de victoire
  createTone(523.25, 0.3, 'sine'); // C5
  setTimeout(() => createTone(659.25, 0.3, 'sine'), 100); // E5
  setTimeout(() => createTone(783.99, 0.4, 'sine'), 200); // G5
};

export const playShuffleSound = (volume: number = 0.5): void => {
  if (!SOUND_CONFIG.enabled) return;
  // Son de mélange rapide
  for (let i = 0; i < 5; i++) {
    setTimeout(() => createTone(400 + i * 100, 0.05, 'noise'), i * 50);
  }
};

// Hook pour gérer les sons avec état
export const useSound = (initialEnabled: boolean = SOUND_CONFIG.enabled, initialVolume: number = SOUND_CONFIG.volume): SoundPlayer => {
  const [enabled, setEnabled] = useState(initialEnabled);
  const [volume, setVolume] = useState(initialVolume);
  const [isInitialized, setIsInitialized] = useState(false);

  // Joue un son
  const playSound = useCallback((soundFn: () => void) => {
    if (!enabled || !isInitialized) return;
    soundFn();
  }, [enabled, isInitialized]);

  // Active/désactive les sons
  const toggle = useCallback(() => {
    setEnabled((prev) => !prev);
  }, []);

  // Joue le son de clic
  const playClick = useCallback(() => {
    playSound(() => playClickSound(volume));
  }, [playSound, volume]);

  // Joue le son d'échange
  const playSwap = useCallback(() => {
    playSound(() => playSwapSound(volume));
  }, [playSound, volume]);

  // Joue le son de victoire
  const playWin = useCallback(() => {
    playSound(() => playWinSound(volume));
  }, [playSound, volume]);

  // Joue le son de mélange
  const playShuffle = useCallback(() => {
    playSound(() => playShuffleSound(volume));
  }, [playSound, volume]);

  // Initialise le contexte audio au montage
  useEffect(() => {
    try {
      // Vérifie si l'API est disponible
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      setIsInitialized(true);
    } catch (error) {
      console.warn('Web Audio API non disponible, utilisation des sons de secours');
      setIsInitialized(true); // On continue quand même avec les sons de secours
    }
  }, []);

  // Met à jour le volume global
  useEffect(() => {
    SOUND_CONFIG.volume = volume;
  }, [volume]);

  return {
    playClick,
    playSwap,
    playWin,
    playShuffle,
    setEnabled,
    setVolume,
    toggle,
    enabled,
    volume,
  };
};

// Version simplifiée sans hook (pour les composants qui n'ont pas besoin d'état)
export const SimpleSoundPlayer = {
  playClick: () => playClickSound(),
  playSwap: () => playSwapSound(),
  playWin: () => playWinSound(),
  playShuffle: () => playShuffleSound(),
  setEnabled: (enabled: boolean) => { SOUND_CONFIG.enabled = enabled; },
  setVolume: (volume: number) => { SOUND_CONFIG.volume = volume; },
  get enabled() { return SOUND_CONFIG.enabled; },
  get volume() { return SOUND_CONFIG.volume; },
};
