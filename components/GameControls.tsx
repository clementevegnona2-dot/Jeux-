// Composant des contrôles du jeu avec toutes les fonctionnalités avancées

import React, { useState, useCallback } from 'react';
import { PUZZLE_CONFIG } from '../config/constants';
import {
  ShuffleIcon,
  ClockIcon,
  MoveIcon,
  UndoIcon,
  RedoIcon,
  EyeIcon,
  PauseIcon,
  PlayIcon,
  SettingsIcon,
  TrophyIcon,
} from './Icons';

interface GameControlsProps {
  gridSize: number;
  onGridSizeChange: (size: number) => void;
  onNewGame: () => void;
  onPreview: () => void;
  onUndo: () => void;
  onRedo: () => void;
  onToggleTimer: () => void;
  onOpenSettings: () => void;
  onOpenScores: () => void;
  onOpenImageSelector: () => void;
  moves: number;
  time: number;
  canUndo: boolean;
  canRedo: boolean;
  isRunning: boolean;
  isSolved: boolean;
}

export const GameControls: React.FC<GameControlsProps> = ({
  gridSize,
  onGridSizeChange,
  onNewGame,
  onPreview,
  onUndo,
  onRedo,
  onToggleTimer,
  onOpenSettings,
  onOpenScores,
  onOpenImageSelector,
  moves,
  time,
  canUndo,
  canRedo,
  isRunning,
  isSolved,
}) => {
  const [showAdvanced, setShowAdvanced] = useState(false);

  // Formate le temps en MM:SS
  const formatTime = (seconds: number): string => {
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Options de difficulté
  const difficultyOptions = [
    { value: PUZZLE_CONFIG.sizes.easy, label: 'Facile', emoji: '🟢' },
    { value: PUZZLE_CONFIG.sizes.medium, label: 'Moyen', emoji: '🟡' },
    { value: PUZZLE_CONFIG.sizes.hard, label: 'Difficile', emoji: '🟠' },
    { value: PUZZLE_CONFIG.sizes.expert, label: 'Expert', emoji: '🔴' },
  ];

  // Gère le changement de difficulté
  const handleDifficultyChange = useCallback((e: React.ChangeEvent<HTMLSelectElement>) => {
    onGridSizeChange(Number(e.target.value));
  }, [onGridSizeChange]);

  // Gère le clic sur le bouton de nouvelle partie
  const handleNewGame = useCallback(() => {
    onNewGame();
  }, [onNewGame]);

  // Gère le clic sur le bouton de prévisualisation
  const handlePreview = useCallback(() => {
    onPreview();
  }, [onPreview]);

  // Gère le clic sur le bouton undo
  const handleUndo = useCallback(() => {
    onUndo();
  }, [onUndo]);

  // Gère le clic sur le bouton redo
  const handleRedo = useCallback(() => {
    onRedo();
  }, [onRedo]);

  // Gère le clic sur le bouton pause/play
  const handleToggleTimer = useCallback(() => {
    onToggleTimer();
  }, [onToggleTimer]);

  // Gère le clic sur le bouton des paramètres
  const handleOpenSettings = useCallback(() => {
    onOpenSettings();
  }, [onOpenSettings]);

  // Gère le clic sur le bouton des scores
  const handleOpenScores = useCallback(() => {
    onOpenScores();
  }, [onOpenScores]);

  // Gère le clic sur le bouton de sélection d'image
  const handleOpenImageSelector = useCallback(() => {
    onOpenImageSelector();
  }, [onOpenImageSelector]);

  // Toggle l'affichage des contrôles avancés
  const toggleAdvanced = useCallback(() => {
    setShowAdvanced((prev) => !prev);
  }, []);

  return (
    <div className="bg-jungle-green/50 backdrop-blur-sm rounded-xl shadow-lg p-4 md:p-6 w-full max-w-2xl">
      {/* Contrôles principaux */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* Sélecteur de difficulté */}
        <div className="flex items-center gap-4 w-full sm:w-auto">
          <div className="flex-1 w-full sm:w-auto">
            <label htmlFor="difficulty" className="block text-xs font-bold text-jungle-leaf mb-1">
              DIFFICULTÉ
            </label>
            <select
              id="difficulty"
              value={gridSize}
              onChange={handleDifficultyChange}
              className="bg-jungle-deep text-white border border-jungle-green rounded-lg px-3 py-2 w-full appearance-none focus:outline-none focus:ring-2 focus:ring-jungle-sun cursor-pointer"
              disabled={isSolved}
            >
              {difficultyOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.emoji} {option.label} ({option.value}x{option.value})
                </option>
              ))}
            </select>
          </div>

          {/* Boutons d'action principaux */}
          <div className="flex gap-2 flex-shrink-0">
            <button
              onClick={handleNewGame}
              className="h-full flex-shrink-0 bg-jungle-sun hover:bg-yellow-400 text-jungle-wood font-bold py-2 px-4 rounded-lg transition duration-300 flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={isSolved}
              aria-label="Nouvelle partie"
              title="Nouvelle partie"
            >
              <ShuffleIcon className="h-5 w-5" />
              <span className="ml-1">Nouveau</span>
            </button>

            <button
              onClick={handleOpenImageSelector}
              className="h-full flex-shrink-0 bg-jungle-deep/50 hover:bg-jungle-deep/80 text-white font-bold py-2 px-4 rounded-lg transition duration-300 flex items-center justify-center border border-jungle-green/30"
              aria-label="Changer d'image"
              title="Changer d'image"
            >
              <EyeIcon className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Statistiques */}
        <div className="flex items-center justify-around gap-4 sm:gap-6 w-full sm:w-auto pt-4 sm:pt-0 border-t sm:border-t-0 sm:border-l border-jungle-green/50 sm:pl-6">
          <div className="flex items-center gap-2 text-jungle-leaf">
            <MoveIcon className="h-6 w-6" />
            <div className="text-left">
              <span className="font-bold text-2xl text-white">{moves}</span>
              <p className="text-xs">Coups</p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-jungle-leaf">
            <ClockIcon className="h-6 w-6" />
            <div className="text-left">
              <span className="font-bold text-2xl text-white">{formatTime(time)}</span>
              <p className="text-xs">Temps</p>
            </div>
          </div>
          <button
            onClick={handleToggleTimer}
            className="p-2 rounded-lg hover:bg-jungle-deep/50 transition-colors text-jungle-leaf"
            aria-label={isRunning ? 'Pauser le timer' : 'Rependre le timer'}
            title={isRunning ? 'Pauser le timer' : 'Rependre le timer'}
          >
            {isRunning ? (
              <PauseIcon className="h-5 w-5" />
            ) : (
              <PlayIcon className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      {/* Contrôles avancés (déplié) */}
      <div className={`overflow-hidden transition-all duration-300 ${showAdvanced ? 'max-h-96 mt-4' : 'max-h-0'}`}>
        <div className="pt-4 border-t border-jungle-green/30">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
            <button
              onClick={handleUndo}
              className={`flex items-center justify-center gap-2 py-2 px-3 rounded-lg font-medium transition-all ${
                canUndo
                  ? 'bg-jungle-deep/50 hover:bg-jungle-deep/80 text-jungle-leaf border border-jungle-green/30'
                  : 'bg-jungle-deep/20 text-jungle-leaf/50 cursor-not-allowed'
              }`}
              disabled={!canUndo}
              aria-label="Annuler"
              title="Annuler (Ctrl+Z)"
            >
              <UndoIcon className="h-4 w-4" />
              <span>Undo</span>
            </button>

            <button
              onClick={handleRedo}
              className={`flex items-center justify-center gap-2 py-2 px-3 rounded-lg font-medium transition-all ${
                canRedo
                  ? 'bg-jungle-deep/50 hover:bg-jungle-deep/80 text-jungle-leaf border border-jungle-green/30'
                  : 'bg-jungle-deep/20 text-jungle-leaf/50 cursor-not-allowed'
              }`}
              disabled={!canRedo}
              aria-label="Rétablir"
              title="Rétablir (Ctrl+Y)"
            >
              <RedoIcon className="h-4 w-4" />
              <span>Redo</span>
            </button>

            <button
              onClick={handlePreview}
              className="flex items-center justify-center gap-2 py-2 px-3 rounded-lg font-medium bg-jungle-deep/50 hover:bg-jungle-deep/80 text-jungle-leaf border border-jungle-green/30 transition-all"
              aria-label="Prévisualiser l'image"
              title="Prévisualiser l'image"
            >
              <EyeIcon className="h-4 w-4" />
              <span>Préview</span>
            </button>

            <button
              onClick={handleOpenScores}
              className="flex items-center justify-center gap-2 py-2 px-3 rounded-lg font-medium bg-jungle-deep/50 hover:bg-jungle-deep/80 text-jungle-leaf border border-jungle-green/30 transition-all"
              aria-label="Voir les scores"
              title="Voir les scores"
            >
              <TrophyIcon className="h-4 w-4" />
              <span>Scores</span>
            </button>
          </div>

          <div className="mt-3">
            <button
              onClick={handleOpenSettings}
              className="w-full flex items-center justify-center gap-2 py-2 px-4 rounded-lg font-medium bg-jungle-deep/50 hover:bg-jungle-deep/80 text-jungle-leaf border border-jungle-green/30 transition-all"
              aria-label="Paramètres"
              title="Paramètres"
            >
              <SettingsIcon className="h-4 w-4" />
              <span>Paramètres</span>
            </button>
          </div>
        </div>
      </div>

      {/* Bouton pour afficher/masquer les contrôles avancés */}
      <div className="mt-4 pt-4 border-t border-jungle-green/30">
        <button
          onClick={toggleAdvanced}
          className="w-full flex items-center justify-center gap-2 py-2 px-4 rounded-lg font-medium bg-jungle-deep/30 hover:bg-jungle-deep/50 text-jungle-leaf transition-all"
          aria-label={showAdvanced ? 'Masquer les contrôles avancés' : 'Afficher les contrôles avancés'}
        >
          <span className="transform transition-transform duration-300">{showAdvanced ? '↑' : '↓'}</span>
          <span>{showAdvanced ? 'Masquer' : 'Plus d\'options'}</span>
        </button>
      </div>
    </div>
  );
};

export default GameControls;
