// Hook personnalisé pour gérer la sauvegarde locale

import { useState, useCallback, useEffect } from 'react';
import { UserSettings, ScoreEntry, Piece, GameState } from '../types';
import { STORAGE_CONFIG, PUZZLE_CONFIG, IMAGES_CONFIG } from '../config/constants';

interface StorageData {
  gameState?: GameState;
  settings: UserSettings;
  scores: ScoreEntry[];
}

const DEFAULT_SETTINGS: UserSettings = {
  soundEnabled: true,
  darkMode: false,
  notificationsEnabled: true,
  preferredDifficulty: PUZZLE_CONFIG.defaultSize,
};

// Récupère les données du localStorage
export const getStoredData = (): StorageData => {
  try {
    const gameState = localStorage.getItem(`${STORAGE_CONFIG.prefix}${STORAGE_CONFIG.keys.gameState}`);
    const settings = localStorage.getItem(`${STORAGE_CONFIG.prefix}${STORAGE_CONFIG.keys.settings}`);
    const scores = localStorage.getItem(`${STORAGE_CONFIG.prefix}${STORAGE_CONFIG.keys.scores}`);

    return {
      gameState: gameState ? JSON.parse(gameState) : null,
      settings: settings ? JSON.parse(settings) : DEFAULT_SETTINGS,
      scores: scores ? JSON.parse(scores) : [],
    };
  } catch (error) {
    console.error('Erreur lors de la lecture du localStorage:', error);
    return {
      settings: DEFAULT_SETTINGS,
      scores: [],
    };
  }
};

// Sauvegarde les données dans le localStorage
export const saveData = (key: keyof typeof STORAGE_CONFIG.keys, data: unknown): void => {
  try {
    localStorage.setItem(`${STORAGE_CONFIG.prefix}${STORAGE_CONFIG.keys[key]}`, JSON.stringify(data));
  } catch (error) {
    console.error('Erreur lors de la sauvegarde dans le localStorage:', error);
  }
};

// Sauvegarde l'état du jeu
export const saveGameState = (gameState: GameState): void => {
  saveData('gameState', gameState);
};

// Supprime l'état du jeu sauvegardé
export const clearGameState = (): void => {
  localStorage.removeItem(`${STORAGE_CONFIG.prefix}${STORAGE_CONFIG.keys.gameState}`);
};

// Sauvegarde les paramètres
export const saveSettings = (settings: UserSettings): void => {
  saveData('settings', settings);
};

// Sauvegarde un score
export const saveScore = (score: ScoreEntry): void => {
  const data = getStoredData();
  const updatedScores = [...data.scores, score];
  saveData('scores', updatedScores);
};

// Récupère tous les scores
export const getScores = (): ScoreEntry[] => {
  const data = getStoredData();
  return data.scores;
};

// Supprime un score
export const deleteScore = (id: string): void => {
  const data = getStoredData();
  const updatedScores = data.scores.filter((score) => score.id !== id);
  saveData('scores', updatedScores);
};

// Réinitialise tous les scores
export const clearScores = (): void => {
  saveData('scores', []);
};

// Hook pour gérer la sauvegarde automatique
interface UseStorageReturn {
  settings: UserSettings;
  scores: ScoreEntry[];
  savedGameState: GameState | null;
  updateSettings: (newSettings: Partial<UserSettings>) => void;
  addScore: (score: Omit<ScoreEntry, 'id' | 'timestamp' | 'date'>) => ScoreEntry;
  saveCurrentGame: (gameState: GameState) => void;
  loadSavedGame: () => GameState | null;
  clearSavedGame: () => void;
}

export const useStorage = (): UseStorageReturn => {
  const [storageData, setStorageData] = useState<StorageData>(getStoredData());

  // Charge les données au montage
  useEffect(() => {
    setStorageData(getStoredData());
  }, []);

  // Met à jour les paramètres
  const updateSettings = useCallback((newSettings: Partial<UserSettings>) => {
    const updatedSettings = { ...storageData.settings, ...newSettings };
    setStorageData((prev) => ({ ...prev, settings: updatedSettings }));
    saveSettings(updatedSettings);
  }, [storageData.settings]);

  // Ajoute un score
  const addScore = useCallback((scoreData: Omit<ScoreEntry, 'id' | 'timestamp' | 'date'>): ScoreEntry => {
    const newScore: ScoreEntry = {
      ...scoreData,
      id: Date.now().toString(),
      timestamp: Date.now(),
      date: new Date().toISOString(),
    };

    const updatedScores = [...storageData.scores, newScore];
    setStorageData((prev) => ({ ...prev, scores: updatedScores }));
    saveData('scores', updatedScores);

    return newScore;
  }, [storageData.scores]);

  // Sauvegarde la partie en cours
  const saveCurrentGame = useCallback((gameState: GameState) => {
    saveGameState(gameState);
    setStorageData((prev) => ({ ...prev, gameState }));
  }, []);

  // Charge la partie sauvegardée
  const loadSavedGame = useCallback((): GameState | null => {
    return storageData.gameState ?? null;
  }, [storageData.gameState]);

  // Efface la partie sauvegardée
  const clearSavedGame = useCallback(() => {
    clearGameState();
    setStorageData((prev) => ({ ...prev, gameState: undefined }));
  }, []);

  return {
    settings: storageData.settings,
    scores: storageData.scores,
    savedGameState: storageData.gameState ?? null,
    updateSettings,
    addScore,
    saveCurrentGame,
    loadSavedGame,
    clearSavedGame,
  };
};
