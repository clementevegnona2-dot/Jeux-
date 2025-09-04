
import React from 'react';
import { TrophyIcon, ShuffleIcon } from './Icons';

interface WinModalProps {
  isOpen: boolean;
  onClose: () => void;
  moves: number;
  time: number;
}

export const WinModal: React.FC<WinModalProps> = ({ isOpen, onClose, moves, time }) => {
  if (!isOpen) return null;

  const formatTime = (seconds: number) => {
    const min = Math.floor(seconds / 60);
    const sec = seconds % 60;
    return `${min.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`;
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 transition-opacity duration-300">
      <div className="bg-jungle-green rounded-xl shadow-2xl p-8 text-center max-w-sm w-full mx-4 transform transition-all scale-95 opacity-0 animate-fade-in-scale">
        <div className="flex justify-center mb-4">
          <TrophyIcon />
        </div>
        <h2 className="text-3xl font-extrabold text-jungle-sun mb-2">Félicitations !</h2>
        <p className="text-jungle-leaf mb-6">Vous avez résolu le puzzle du singe !</p>
        <div className="flex justify-around text-lg mb-8">
          <div className="flex flex-col">
            <span className="font-bold text-2xl">{moves}</span>
            <span className="text-sm text-jungle-leaf">Coups</span>
          </div>
          <div className="flex flex-col">
            <span className="font-bold text-2xl">{formatTime(time)}</span>
            <span className="text-sm text-jungle-leaf">Temps</span>
          </div>
        </div>
        <button
          onClick={onClose}
          className="w-full flex items-center justify-center bg-jungle-sun hover:bg-yellow-400 text-jungle-wood font-bold py-3 px-4 rounded-lg transition duration-300 transform hover:scale-105"
        >
          <ShuffleIcon />
          <span>Nouvelle Partie</span>
        </button>
      </div>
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
      `}</style>
    </div>
  );
};
