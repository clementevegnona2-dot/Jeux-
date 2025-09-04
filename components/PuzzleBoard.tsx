
import React from 'react';
import { Piece } from '../types';

interface PuzzleBoardProps {
  pieces: Piece[];
  gridSize: number;
  onPieceClick: (index: number) => void;
  selectedPieceIndex: number | null;
  isSolved: boolean;
  imageLoaded: boolean;
}

const PUZZLE_SIZE = 600; // in pixels

export const PuzzleBoard: React.FC<PuzzleBoardProps> = ({
  pieces,
  gridSize,
  onPieceClick,
  selectedPieceIndex,
  isSolved,
  imageLoaded
}) => {
  const gridTemplateColumns = `repeat(${gridSize}, 1fr)`;

  const pieceSize = PUZZLE_SIZE / gridSize;

  if (!imageLoaded) {
    return (
      <div className="w-full max-w-[600px] h-auto aspect-square bg-jungle-wood/50 rounded-xl flex items-center justify-center">
        <div className="text-jungle-leaf text-xl font-bold">Chargement du puzzle...</div>
      </div>
    );
  }

  return (
    <div
      className="relative w-full max-w-[600px] h-auto aspect-square bg-jungle-wood rounded-xl shadow-2xl p-2"
      style={{
        display: 'grid',
        gridTemplateColumns: gridTemplateColumns,
        gap: '4px',
      }}
    >
      {pieces.map((piece, index) => (
        <div
          key={piece.id}
          onClick={() => onPieceClick(index)}
          className={`relative rounded-md cursor-pointer transition-all duration-300 ease-in-out transform hover:scale-105 hover:z-10`}
          style={{
            ...piece.style,
            width: `${pieceSize}px`,
            height: `${pieceSize}px`,
            boxShadow: selectedPieceIndex === index ? '0 0 0 4px #ffba08' : '0 1px 3px rgba(0,0,0,0.5)',
            filter: isSolved ? 'saturate(1.2)' : 'none',
          }}
        />
      ))}
      {isSolved && (
        <div className="absolute inset-0 bg-black/50 rounded-xl flex items-center justify-center">
          <span className="text-4xl font-extrabold text-jungle-sun animate-pulse">COMPLET !</span>
        </div>
      )}
    </div>
  );
};
