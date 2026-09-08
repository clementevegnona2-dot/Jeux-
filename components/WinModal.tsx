// Composant de la modal de victoire améliorée

import React, { useState, useCallback, useEffect } from 'react';
import { formatTime, getRandomCongratulation, formatMoves } from '../utils';
import { TrophyIcon, ShuffleIcon, ClockIcon, MoveIcon, XIcon, SaveIcon } from './Icons';

interface WinModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNewGame: () => void;
  moves: number;
  time: number;
  imageName: string;
  isNewRecord: boolean;
  onSaveScore: () => void;
}

export const WinModal: React.FC<WinModalProps> = ({
  isOpen,
  onClose,
  onNewGame,
  moves,
  time,
  imageName,
  isNewRecord,
  onSaveScore,
}) => {
  const [showConfetti, setShowConfetti] = useState(false);
  const [confettiPieces, setConfettiPieces] = useState<JSX.Element[]>([]);
  const [congratulationMessage, setCongratulationMessage] = useState('');

  // Génère un message de félicitations aléatoire au montage
  useEffect(() => {
    if (isOpen) {
      setCongratulationMessage(getRandomCongratulation());
      setShowConfetti(true);
      
      // Crée des pièces de confetti
      const pieces: JSX.Element[] = [];
      for (let i = 0; i < 100; i++) {
        const size = Math.random() * 10 + 5;
        const left = Math.random() * 100;
        const delay = Math.random() * 2;
        const duration = Math.random() * 3 + 2;
        const color = ['#ffba08', '#6d9773', '#0c3b2e', '#1f6a52', '#ffffff'][Math.floor(Math.random() * 5)];
        
        pieces.push(
          <div
            key={i}
            className="absolute rounded-full"
            style={{
              width: `${size}px`,
              height: `${size}px`,
              backgroundColor: color,
              left: `${left}%`,
              top: '-20px',
              animation: `confettiFall ${duration}s linear ${delay}s forwards`,
            }}
          />
        );
      }
      setConfettiPieces(pieces);

      // Arrête le confetti après 5 secondes
      const timer = setTimeout(() => {
        setShowConfetti(false);
      }, 5000);

      return () => clearTimeout(timer);
    }
  }, [isOpen]);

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
    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, handleKeyDown]);

  // Gère le clic sur le bouton de nouvelle partie
  const handleNewGame = useCallback(() => {
    onNewGame();
    onClose();
  }, [onNewGame, onClose]);

  // Gère le clic sur le bouton de sauvegarde du score
  const handleSaveScore = useCallback(() => {
    onSaveScore();
  }, [onSaveScore]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50 p-4"
      onClick={handleBackdropClick}
    >
      {/* Confetti */}
      {showConfetti && (
        <div className="absolute inset-0 overflow-hidden pointer-events-none z-10">
          {confettiPieces}
        </div>
      )}

      <div className="bg-jungle-green rounded-xl shadow-2xl p-8 text-center max-w-md w-full mx-4 relative z-20 transform transition-all scale-95 opacity-0 animate-fade-in-scale">
        {/* Icône de trophée animée */}
        <div className="flex justify-center mb-6">
          <div className="relative">
            <TrophyIcon className="h-20 w-20 text-jungle-sun animate-bounce" />
            {isNewRecord && (
              <div className="absolute -top-2 -right-2 bg-jungle-sun text-jungle-wood text-xs font-bold px-2 py-1 rounded-full animate-pulse">
                NOUVEAU RECORD !
              </div>
            )}
          </div>
        </div>

        {/* Message de félicitations */}
        <h2 className="text-3xl font-extrabold text-jungle-sun mb-2">
          {congratulationMessage}
        </h2>

        <p className="text-jungle-leaf mb-8">
          Vous avez résolu le puzzle <strong className="text-white">{imageName}</strong> !
        </p>

        {/* Statistiques */}
        <div className="flex justify-around text-lg mb-8">
          <div className="flex flex-col items-center">
            <div className="flex items-center gap-1 text-jungle-leaf mb-1">
              <MoveIcon className="h-5 w-5" />
            </div>
            <span className="font-bold text-2xl text-white">{moves}</span>
            <span className="text-sm text-jungle-leaf">{formatMoves(moves)}</span>
          </div>
          <div className="flex flex-col items-center">
            <div className="flex items-center gap-1 text-jungle-leaf mb-1">
              <ClockIcon className="h-5 w-5" />
            </div>
            <span className="font-bold text-2xl text-white">{formatTime(time)}</span>
            <span className="text-sm text-jungle-leaf">Temps</span>
          </div>
        </div>

        {/* Boutons d'action */}
        <div className="space-y-3">
          <button
            onClick={handleNewGame}
            className="w-full flex items-center justify-center gap-2 bg-jungle-sun hover:bg-yellow-400 text-jungle-wood font-bold py-3 px-4 rounded-lg transition duration-300 transform hover:scale-105"
          >
            <ShuffleIcon className="h-5 w-5" />
            <span>Nouvelle Partie</span>
          </button>

          <button
            onClick={handleSaveScore}
            className="w-full flex items-center justify-center gap-2 bg-jungle-deep/50 hover:bg-jungle-deep/80 text-white font-bold py-3 px-4 rounded-lg transition duration-300 border border-jungle-green/30"
          >
            <SaveIcon className="h-5 w-5" />
            <span>Sauvegarder le score</span>
          </button>

          <button
            onClick={onClose}
            className="w-full flex items-center justify-center gap-2 bg-transparent hover:bg-jungle-deep/30 text-jungle-leaf font-medium py-3 px-4 rounded-lg transition duration-300 border border-jungle-green/20"
          >
            <XIcon className="h-5 w-5" />
            <span>Fermer</span>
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
          animation: fade-in-scale 0.5s forwards cubic-bezier(0.16, 1, 0.3, 1);
        }
        
        @keyframes confettiFall {
          0% {
            transform: translateY(-100px) rotate(0deg);
            opacity: 1;
          }
          100% {
            transform: translateY(100vh) rotate(720deg);
            opacity: 0;
          }
        }
        
        @keyframes bounce {
          0%, 100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-20px);
          }
        }
        .animate-bounce {
          animation: bounce 1s infinite;
        }
      `}</style>
    </div>
  );
};

export default WinModal;
