// Composant du panneau des paramètres

import React, { useState, useCallback } from 'react';
import { UserSettings } from '../types';
import { PUZZLE_CONFIG } from '../config/constants';
import { 
  XIcon, 
  VolumeUpIcon, 
  VolumeOffIcon,
  MoonIcon,
  SunIcon,
  BellIcon,
  BellOffIcon,
  SettingsIcon 
} from './Icons';

interface SettingsPanelProps {
  settings: UserSettings;
  onToggleSound: () => void;
  onToggleDarkMode: () => void;
  onToggleNotifications: () => void;
  onDifficultyChange: (size: number) => void;
  onClose: () => void;
}

export const SettingsPanel: React.FC<SettingsPanelProps> = ({
  settings,
  onToggleSound,
  onToggleDarkMode,
  onToggleNotifications,
  onDifficultyChange,
  onClose,
}) => {
  const [volume, setVolume] = useState(100);

  // Gère le clic en dehors de la modal
  const handleBackdropClick = useCallback((e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  }, [onClose]);

  // Gère l'appui sur Échap
  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      onClose();
    }
  }, [onClose]);

  // Ajoute l'écouteur de clavier
  React.useEffect(() => {
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleKeyDown]);

  // Gère le changement de volume
  const handleVolumeChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setVolume(Number(e.target.value));
  }, []);

  // Gère la réinitialisation des paramètres
  const handleResetSettings = useCallback(() => {
    // Réinitialise tous les paramètres aux valeurs par défaut
    if (settings.soundEnabled) onToggleSound();
    if (settings.darkMode) onToggleDarkMode();
    if (!settings.notificationsEnabled) onToggleNotifications();
    setVolume(100);
  }, [settings, onToggleSound, onToggleDarkMode, onToggleNotifications]);

  // Options de difficulté
  const difficultyOptions = [
    { value: PUZZLE_CONFIG.sizes.easy, label: 'Facile (3x3)' },
    { value: PUZZLE_CONFIG.sizes.medium, label: 'Moyen (4x4)' },
    { value: PUZZLE_CONFIG.sizes.hard, label: 'Difficile (5x5)' },
    { value: PUZZLE_CONFIG.sizes.expert, label: 'Expert (6x6)' },
  ];

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50 p-4"
      onClick={handleBackdropClick}
    >
      <div className="bg-jungle-green rounded-xl shadow-2xl p-6 w-full max-w-md animate-fade-in-scale">
        {/* En-tête */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-extrabold text-jungle-sun flex items-center gap-2">
            <SettingsIcon className="h-7 w-7" />
            Paramètres
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-jungle-deep/50 rounded-lg transition-colors"
            aria-label="Fermer"
          >
            <XIcon className="h-6 w-6 text-white" />
          </button>
        </div>

        {/* Section Son */}
        <div className="mb-6">
          <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
            <VolumeUpIcon className="h-5 w-5 text-jungle-leaf" />
            Son
          </h3>
          <div className="space-y-3">
            <button
              onClick={onToggleSound}
              className={`w-full flex items-center justify-between gap-4 p-4 rounded-lg transition-all ${
                settings.soundEnabled
                  ? 'bg-jungle-deep/50 border border-jungle-green/30'
                  : 'bg-jungle-deep/30 border border-jungle-green/20'
              }`}
            >
              <span className="font-medium text-white">
                {settings.soundEnabled ? 'Son activé' : 'Son désactivé'}
              </span>
              {settings.soundEnabled ? (
                <VolumeUpIcon className="h-6 w-6 text-jungle-sun" />
              ) : (
                <VolumeOffIcon className="h-6 w-6 text-jungle-leaf/50" />
              )}
            </button>

            <div className="px-4">
              <label className="block text-sm font-medium text-jungle-leaf mb-2">
                Volume
              </label>
              <input
                type="range"
                min="0"
                max="100"
                value={volume}
                onChange={handleVolumeChange}
                className="w-full h-2 bg-jungle-deep rounded-lg appearance-none cursor-pointer"
                style={{
                  background: `linear-gradient(to right, #ffba08 ${volume}%, #1f6a52 ${volume}%)`,
                }}
              />
            </div>
          </div>
        </div>

        {/* Section Apparence */}
        <div className="mb-6">
          <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
            <SunIcon className="h-5 w-5 text-jungle-leaf" />
            Apparence
          </h3>
          <div className="space-y-3">
            <button
              onClick={onToggleDarkMode}
              className={`w-full flex items-center justify-between gap-4 p-4 rounded-lg transition-all ${
                settings.darkMode
                  ? 'bg-jungle-deep/50 border border-jungle-green/30'
                  : 'bg-jungle-deep/30 border border-jungle-green/20'
              }`}
            >
              <span className="font-medium text-white">
                {settings.darkMode ? 'Mode sombre' : 'Mode clair'}
              </span>
              {settings.darkMode ? (
                <MoonIcon className="h-6 w-6 text-jungle-sun" />
              ) : (
                <SunIcon className="h-6 w-6 text-jungle-sun" />
              )}
            </button>
          </div>
        </div>

        {/* Section Notifications */}
        <div className="mb-6">
          <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
            <BellIcon className="h-5 w-5 text-jungle-leaf" />
            Notifications
          </h3>
          <div className="space-y-3">
            <button
              onClick={onToggleNotifications}
              className={`w-full flex items-center justify-between gap-4 p-4 rounded-lg transition-all ${
                settings.notificationsEnabled
                  ? 'bg-jungle-deep/50 border border-jungle-green/30'
                  : 'bg-jungle-deep/30 border border-jungle-green/20'
              }`}
            >
              <span className="font-medium text-white">
                {settings.notificationsEnabled ? 'Notifications activées' : 'Notifications désactivées'}
              </span>
              {settings.notificationsEnabled ? (
                <BellIcon className="h-6 w-6 text-jungle-sun" />
              ) : (
                <BellOffIcon className="h-6 w-6 text-jungle-leaf/50" />
              )}
            </button>
          </div>
        </div>

        {/* Section Difficulté par défaut */}
        <div className="mb-6">
          <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
            <SettingsIcon className="h-5 w-5 text-jungle-leaf" />
            Difficulté par défaut
          </h3>
          <div className="grid grid-cols-2 gap-2">
            {difficultyOptions.map((option) => (
              <button
                key={option.value}
                onClick={() => onDifficultyChange(option.value)}
                className={`p-3 rounded-lg font-medium transition-all ${
                  settings.preferredDifficulty === option.value
                    ? 'bg-jungle-sun text-jungle-wood'
                    : 'bg-jungle-deep/50 text-jungle-leaf hover:bg-jungle-deep/80 border border-jungle-green/20'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        {/* Bouton de réinitialisation */}
        <div className="pt-4 border-t border-jungle-green/20">
          <button
            onClick={handleResetSettings}
            className="w-full flex items-center justify-center gap-2 bg-red-500/20 hover:bg-red-500/40 text-red-300 rounded-lg px-4 py-3 font-medium transition-colors"
          >
            <span className="text-lg">🔄</span>
            Réinitialiser les paramètres
          </button>
        </div>
      </div>

      {/* Styles d'animation */}
      <style>{`
        @keyframes fade-in-scale {
          0% {
            opacity: 0;
            transform: scale(0.9);
          }
          100% {
            opacity: 1;
            transform: scale(1);
          }
        }
        .animate-fade-in-scale {
          animation: fade-in-scale 0.3s forwards cubic-bezier(0.16, 1, 0.3, 1);
        }
        
        input[type="range"]::-webkit-slider-thumb {
          appearance: none;
          width: 20px;
          height: 20px;
          background: #ffba08;
          border-radius: 50%;
          cursor: pointer;
          box-shadow: 0 2px 6px rgba(255, 186, 8, 0.4);
        }
        
        input[type="range"]::-moz-range-thumb {
          width: 20px;
          height: 20px;
          background: #ffba08;
          border-radius: 50%;
          cursor: pointer;
          border: none;
          box-shadow: 0 2px 6px rgba(255, 186, 8, 0.4);
        }
      `}</style>
    </div>
  );
};

export default SettingsPanel;
