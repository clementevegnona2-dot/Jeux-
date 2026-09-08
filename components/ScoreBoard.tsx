// Composant du tableau des scores

import React, { useState, useCallback } from 'react';
import { ScoreEntry } from '../types';
import { formatTime, formatDate, getImageName, sortScores } from '../utils';
import { TrophyIcon, ClockIcon, MoveIcon, XIcon, TrashIcon } from './Icons';

interface ScoreBoardProps {
  scores: ScoreEntry[];
  onClose: () => void;
  onClearScores: () => void;
}

export const ScoreBoard: React.FC<ScoreBoardProps> = ({
  scores,
  onClose,
  onClearScores,
}) => {
  const [filter, setFilter] = useState<'all' | 'best' | 'recent'>('all');
  const [selectedGridSize, setSelectedGridSize] = useState<number | null>(null);

  // Trie et filtre les scores
  const processedScores = React.useMemo(() => {
    let result = sortScores([...scores]);

    // Filtre par taille de grille
    if (selectedGridSize !== null) {
      result = result.filter(score => score.gridSize === selectedGridSize);
    }

    // Filtre selon le mode
    switch (filter) {
      case 'best':
        // Garde seulement le meilleur score par combinaison image/taille
        const bestScoresMap = new Map<string, ScoreEntry>();
        result.forEach(score => {
          const key = `${score.imageId}_${score.gridSize}`;
          const existing = bestScoresMap.get(key);
          if (!existing || score.time < existing.time || 
              (score.time === existing.time && score.moves < existing.moves)) {
            bestScoresMap.set(key, score);
          }
        });
        result = Array.from(bestScoresMap.values());
        break;
      case 'recent':
        result = result.sort((a, b) => b.timestamp - a.timestamp);
        break;
      default:
        result = sortScores(result);
    }

    return result;
  }, [scores, filter, selectedGridSize]);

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

  // Récupère les tailles de grille uniques
  const gridSizes = React.useMemo(() => {
    const sizes = new Set<number>();
    scores.forEach(score => sizes.add(score.gridSize));
    return Array.from(sizes).sort((a, b) => a - b);
  }, [scores]);

  // Formate le temps pour l'affichage
  const formatScoreTime = (seconds: number): string => {
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  };

  // Détermine la médaille en fonction de la position
  const getMedal = (index: number): string => {
    if (index === 0) return '🥇';
    if (index === 1) return '🥈';
    if (index === 2) return '🥉';
    return '';
  };

  if (scores.length === 0) {
    return (
      <div
        className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50 p-4"
        onClick={onClose}
      >
        <div className="bg-jungle-green rounded-xl shadow-2xl p-8 text-center max-w-md w-full animate-fade-in-scale">
          <h2 className="text-2xl font-extrabold text-jungle-sun mb-4">
            Historique des scores
          </h2>
          <p className="text-jungle-leaf mb-6">
            Aucune partie terminée pour le moment.
          </p>
          <button
            onClick={onClose}
            className="bg-jungle-sun hover:bg-yellow-400 text-jungle-wood font-bold py-3 px-6 rounded-lg transition duration-300"
          >
            Fermer
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50 p-4"
      onClick={handleBackdropClick}
    >
      <div className="bg-jungle-green rounded-xl shadow-2xl p-6 w-full max-w-3xl max-h-[90vh] overflow-y-auto animate-fade-in-scale">
        {/* En-tête */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-extrabold text-jungle-sun flex items-center gap-2">
            <TrophyIcon className="h-7 w-7" />
            Historique des scores
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-jungle-deep/50 rounded-lg transition-colors"
            aria-label="Fermer"
          >
            <XIcon className="h-6 w-6 text-white" />
          </button>
        </div>

        {/* Filtres */}
        <div className="flex gap-2 mb-6 flex-wrap">
          <select
            value={selectedGridSize ?? ''}
            onChange={(e) => setSelectedGridSize(e.target.value ? Number(e.target.value) : null)}
            className="bg-jungle-deep text-white border border-jungle-green/30 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-jungle-sun"
          >
            <option value="">Toutes les tailles</option>
            {gridSizes.map(size => (
              <option key={size} value={size}>{size}x{size}</option>
            ))}
          </select>

          <button
            onClick={() => setFilter('all')}
            className={`px-4 py-2 rounded-lg font-medium transition-all ${
              filter === 'all'
                ? 'bg-jungle-sun text-jungle-wood'
                : 'bg-jungle-deep/50 text-jungle-leaf hover:bg-jungle-deep/80'
            }`}
          >
            Tous
          </button>
          <button
            onClick={() => setFilter('best')}
            className={`px-4 py-2 rounded-lg font-medium transition-all ${
              filter === 'best'
                ? 'bg-jungle-sun text-jungle-wood'
                : 'bg-jungle-deep/50 text-jungle-leaf hover:bg-jungle-deep/80'
            }`}
          >
            Meilleurs
          </button>
          <button
            onClick={() => setFilter('recent')}
            className={`px-4 py-2 rounded-lg font-medium transition-all ${
              filter === 'recent'
                ? 'bg-jungle-sun text-jungle-wood'
                : 'bg-jungle-deep/50 text-jungle-leaf hover:bg-jungle-deep/80'
            }`}
          >
            Récents
          </button>
        </div>

        {/* Bouton pour effacer tous les scores */}
        {scores.length > 0 && (
          <div className="mb-6">
            <button
              onClick={onClearScores}
              className="w-full flex items-center justify-center gap-2 bg-red-500/20 hover:bg-red-500/40 text-red-300 border border-red-500/30 rounded-lg px-4 py-3 font-medium transition-colors"
            >
              <TrashIcon className="h-5 w-5" />
              Effacer tous les scores
            </button>
          </div>
        )}

        {/* Liste des scores */}
        <div className="space-y-3">
          {processedScores.map((score, index) => {
            const medal = getMedal(index);
            const imageName = getImageName(score.imageId);

            return (
              <div
                key={score.id}
                className="bg-jungle-deep/50 backdrop-blur-sm rounded-lg p-4 border border-jungle-green/20 hover:border-jungle-leaf/40 transition-colors"
              >
                <div className="flex items-center justify-between">
                  {/* Informations principales */}
                  <div className="flex items-center gap-4">
                    <span className="text-2xl font-bold text-jungle-sun/80">
                      {medal}
                    </span>
                    <div className="flex flex-col">
                      <span className="font-bold text-white">
                        {imageName} ({score.gridSize}x{score.gridSize})
                      </span>
                      <span className="text-xs text-jungle-leaf/50">
                        {formatDate(score.timestamp)}
                      </span>
                    </div>
                  </div>

                  {/* Statistiques */}
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-1 text-jungle-leaf">
                      <ClockIcon className="h-4 w-4" />
                      <span className="font-mono text-sm">{formatScoreTime(score.time)}</span>
                    </div>
                    <div className="flex items-center gap-1 text-jungle-leaf">
                      <MoveIcon className="h-4 w-4" />
                      <span className="font-mono text-sm">{score.moves}</span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {processedScores.length === 0 && (
          <div className="text-center py-8 text-jungle-leaf/50">
            Aucun score ne correspond à vos critères
          </div>
        )}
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
      `}</style>
    </div>
  );
};

export default ScoreBoard;
