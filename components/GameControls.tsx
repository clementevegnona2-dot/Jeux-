
import React from 'react';
import { ShuffleIcon, ClockIcon, MoveIcon } from './Icons';

interface GameControlsProps {
  gridSize: number;
  onGridSizeChange: (size: number) => void;
  onNewGame: () => void;
  moves: number;
  time: number;
}

export const GameControls: React.FC<GameControlsProps> = ({ gridSize, onGridSizeChange, onNewGame, moves, time }) => {
  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };
  
  return (
    <div className="bg-jungle-green/50 backdrop-blur-sm rounded-xl shadow-lg p-4 md:p-6 w-full max-w-2xl">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-4 w-full sm:w-auto">
          <div className="flex-1">
            <label htmlFor="difficulty" className="block text-xs font-bold text-jungle-leaf mb-1">DIFFICULTÉ</label>
            <select
              id="difficulty"
              value={gridSize}
              onChange={(e) => onGridSizeChange(Number(e.target.value))}
              className="bg-jungle-deep text-white border border-jungle-green rounded-lg px-3 py-2 w-full appearance-none focus:outline-none focus:ring-2 focus:ring-jungle-sun"
            >
              <option value="3">Facile (3x3)</option>
              <option value="4">Moyen (4x4)</option>
              <option value="5">Difficile (5x5)</option>
            </select>
          </div>
          <button
            onClick={onNewGame}
            className="h-full mt-5 flex-shrink-0 bg-jungle-sun hover:bg-yellow-400 text-jungle-wood font-bold py-2 px-4 rounded-lg transition duration-300 flex items-center justify-center"
          >
            <ShuffleIcon />
          </button>
        </div>
        <div className="flex items-center justify-around gap-4 sm:gap-6 w-full sm:w-auto pt-4 sm:pt-0 border-t sm:border-t-0 sm:border-l border-jungle-green/50 sm:pl-6">
          <div className="flex items-center gap-2 text-jungle-leaf">
            <MoveIcon />
            <div className="text-left">
              <span className="font-bold text-2xl text-white">{moves}</span>
              <p className="text-xs">Coups</p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-jungle-leaf">
            <ClockIcon />
            <div className="text-left">
              <span className="font-bold text-2xl text-white">{formatTime(time)}</span>
              <p className="text-xs">Temps</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
