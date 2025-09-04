
import React, { useState, useEffect, useCallback } from 'react';
import { Piece } from './types';
import { GameControls } from './components/GameControls';
import { PuzzleBoard } from './components/PuzzleBoard';
import { WinModal } from './components/WinModal';
import { useTimer } from './hooks/useTimer';

const IMAGE_URL = 'https://images.pexels.com/photos/148182/pexels-photo-148182.jpeg?auto=compress&cs=tinysrgb&w=600&h=600';
const PUZZLE_SIZE_PX = 600;

const App: React.FC = () => {
  const [gridSize, setGridSize] = useState(3);
  const [pieces, setPieces] = useState<Piece[]>([]);
  const [selectedPieceIndex, setSelectedPieceIndex] = useState<number | null>(null);
  const [moves, setMoves] = useState(0);
  const [isSolved, setIsSolved] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  const { time, startTimer, stopTimer, resetTimer, isRunning } = useTimer();

  const createPieces = useCallback((size: number): Piece[] => {
    const newPieces: Piece[] = [];
    const totalPieces = size * size;
    for (let i = 0; i < totalPieces; i++) {
      const row = Math.floor(i / size);
      const col = i % size;
      
      const backgroundPositionX = (col / (size - 1)) * 100;
      const backgroundPositionY = (row / (size - 1)) * 100;

      newPieces.push({
        id: i,
        correctIndex: i,
        style: {
          backgroundImage: `url(${IMAGE_URL})`,
          backgroundSize: `${PUZZLE_SIZE_PX}px ${PUZZLE_SIZE_PX}px`,
          backgroundPosition: `${backgroundPositionX}% ${backgroundPositionY}%`,
        },
      });
    }
    return newPieces;
  }, []);

  const shufflePieces = <T,>(array: T[]): T[] => {
    const newArray = [...array];
    for (let i = newArray.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
    }
    return newArray;
  };

  const setupGame = useCallback(() => {
    setIsSolved(false);
    setMoves(0);
    resetTimer();
    setSelectedPieceIndex(null);
    setImageLoaded(false);

    const img = new Image();
    img.src = IMAGE_URL;
    img.onload = () => {
      const originalPieces = createPieces(gridSize);
      setPieces(shufflePieces(originalPieces));
      setImageLoaded(true);
    };
  }, [gridSize, createPieces, resetTimer]);
  
  useEffect(() => {
    setupGame();
  }, [setupGame]);

  const handlePieceClick = (clickedIndex: number) => {
    if (isSolved) return;
    
    if (!isRunning && imageLoaded) {
      startTimer();
    }

    if (selectedPieceIndex === null) {
      setSelectedPieceIndex(clickedIndex);
    } else {
      if (selectedPieceIndex !== clickedIndex) {
        setPieces(prevPieces => {
          const newPieces = [...prevPieces];
          [newPieces[selectedPieceIndex], newPieces[clickedIndex]] = [newPieces[clickedIndex], newPieces[selectedPieceIndex]];
          return newPieces;
        });
        setMoves(prev => prev + 1);
      }
      setSelectedPieceIndex(null);
    }
  };

  useEffect(() => {
    if (pieces.length === 0 || !imageLoaded) return;
    
    const solved = pieces.every((piece, index) => piece.correctIndex === index);
    if (solved) {
      setIsSolved(true);
      stopTimer();
    }
  }, [pieces, stopTimer, imageLoaded]);

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center p-4 gap-6 bg-jungle-deep">
      <header className="text-center">
        <h1 className="text-4xl md:text-5xl font-extrabold text-jungle-sun tracking-wider">
          Puzzle du Singe
        </h1>
        <p className="text-jungle-leaf mt-2">Reconstituez l'image en déplaçant les pièces.</p>
      </header>

      <main className="flex flex-col items-center gap-6 w-full max-w-2xl">
        <GameControls
          gridSize={gridSize}
          onGridSizeChange={(size) => {
            if(size !== gridSize) setGridSize(size);
          }}
          onNewGame={setupGame}
          moves={moves}
          time={time}
        />
        <PuzzleBoard
          pieces={pieces}
          gridSize={gridSize}
          onPieceClick={handlePieceClick}
          selectedPieceIndex={selectedPieceIndex}
          isSolved={isSolved}
          imageLoaded={imageLoaded}
        />
      </main>
      
      <WinModal 
        isOpen={isSolved}
        onClose={setupGame}
        moves={moves}
        time={time}
      />
    </div>
  );
};

export default App;
