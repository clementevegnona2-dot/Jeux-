// Composant du plateau de puzzle avec Drag & Drop

import React, { useRef, useState, useEffect, useCallback } from 'react';
import { Piece, Coordinates } from '../types';
import { PUZZLE_CONFIG } from '../config/constants';
import { findPieceIndexFromCoordinates, calculatePieceSize } from '../utils';

interface PuzzleBoardProps {
  pieces: Piece[];
  gridSize: number;
  onPieceClick: (index: number) => void;
  onPieceSwap: (fromIndex: number, toIndex: number) => void;
  selectedPieceIndex: number | null;
  draggedIndex: number | null;
  isSolved: boolean;
  imageLoaded: boolean;
  pieceSize: number;
  containerOffset: Coordinates | null;
  onDragStart: (index: number, position: Coordinates) => void;
  onDrag: (position: Coordinates) => void;
  onDragEnd: (index: number) => void;
}

export const PuzzleBoard: React.FC<PuzzleBoardProps> = ({
  pieces,
  gridSize,
  onPieceClick,
  onPieceSwap,
  selectedPieceIndex,
  draggedIndex,
  isSolved,
  imageLoaded,
  pieceSize,
  containerOffset,
  onDragStart,
  onDrag,
  onDragEnd,
}) => {
  const boardRef = useRef<HTMLDivElement>(null);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [dragPosition, setDragPosition] = useState<Coordinates | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);

  const gap = PUZZLE_CONFIG.pieceGap;
  const totalSize = gridSize * pieceSize + (gridSize - 1) * gap;

  // Calcule la position d'une pièce dans le grid
  const getPiecePosition = useCallback((index: number): Coordinates => {
    const row = Math.floor(index / gridSize);
    const col = index % gridSize;
    return {
      x: col * (pieceSize + gap),
      y: row * (pieceSize + gap),
    };
  }, [gridSize, pieceSize, gap]);

  // Gère le début du drag sur mobile/tactile
  const handleTouchStart = useCallback((
    e: React.TouchEvent,
    index: number
  ) => {
    if (!containerOffset) return;
    
    e.preventDefault();
    const touch = e.touches[0];
    const position = { x: touch.clientX, y: touch.clientY };
    onDragStart(index, position);
    setDragPosition(position);
  }, [containerOffset, onDragStart]);

  // Gère le mouvement du drag sur mobile/tactile
  const handleTouchMove = useCallback((e: TouchEvent) => {
    if (!dragPosition) return;
    
    e.preventDefault();
    const touch = e.touches[0];
    const newPosition = { x: touch.clientX, y: touch.clientY };
    onDrag(newPosition);
    setDragPosition(newPosition);

    // Détermine sur quelle pièce on survole
    if (containerOffset) {
      const hoveredIndex = findPieceIndexFromCoordinates(
        newPosition,
        gridSize,
        pieceSize,
        containerOffset
      );
      setDragOverIndex(hoveredIndex);
    }
  }, [dragPosition, onDrag, containerOffset, gridSize, pieceSize]);

  // Gère la fin du drag sur mobile/tactile
  const handleTouchEnd = useCallback((
    e: React.TouchEvent,
    index: number
  ) => {
    if (!dragPosition) return;
    
    e.preventDefault();
    const touch = e.changedTouches[0];
    const endPosition = { x: touch.clientX, y: touch.clientY };
    onDrag(endPosition);
    onDragEnd(index);
    setDragPosition(null);
    setDragOverIndex(null);
  }, [dragPosition, onDrag, onDragEnd]);

  // Ajoute les écouteurs pour le drag tactile
  useEffect(() => {
    if (dragPosition) {
      document.addEventListener('touchmove', handleTouchMove, { passive: false });
    }
    return () => {
      document.removeEventListener('touchmove', handleTouchMove);
    };
  }, [dragPosition, handleTouchMove]);

  // Gère le clic avec la souris
  const handleClick = useCallback((index: number) => {
    if (dragPosition) return; // Si on est en train de drag, on ne traite pas le clic
    onPieceClick(index);
  }, [dragPosition, onPieceClick]);

  // Gère le mouse down pour le drag
  const handleMouseDown = useCallback((
    e: React.MouseEvent,
    index: number
  ) => {
    if (!containerOffset) return;
    
    e.preventDefault();
    const position = { x: e.clientX, y: e.clientY };
    onDragStart(index, position);
    setDragPosition(position);

    // Gère le mouse move pour le drag
    const handleMouseMove = (e: MouseEvent) => {
      if (!dragPosition) return;
      
      const newPosition = { x: e.clientX, y: e.clientY };
      onDrag(newPosition);
      setDragPosition(newPosition);

      if (containerOffset) {
        const hoveredIndex = findPieceIndexFromCoordinates(
          newPosition,
          gridSize,
          pieceSize,
          containerOffset
        );
        setDragOverIndex(hoveredIndex);
      }
    };

    const handleMouseUp = (e: MouseEvent) => {
      if (!dragPosition) return;
      
      const endPosition = { x: e.clientX, y: e.clientY };
      onDrag(endPosition);
      
      // Trouve l'index de la pièce sous le curseur
      if (containerOffset) {
        const targetIndex = findPieceIndexFromCoordinates(
          endPosition,
          gridSize,
          pieceSize,
          containerOffset
        );
        if (targetIndex !== null) {
          onDragEnd(targetIndex);
        }
      }

      setDragPosition(null);
      setDragOverIndex(null);
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  }, [containerOffset, dragPosition, gridSize, onDrag, onDragEnd, onDragStart, onPieceSwap, pieceSize]);

  // Gère le mouse enter pour le hover
  const handleMouseEnter = useCallback((index: number) => {
    if (dragPosition) return; // Pas de hover pendant le drag
    setHoveredIndex(index);
  }, [dragPosition]);

  // Gère le mouse leave
  const handleMouseLeave = useCallback(() => {
    if (dragPosition) return;
    setHoveredIndex(null);
  }, [dragPosition]);

  // Calcule le style de la pièce en cours de drag
  const getDraggedPieceStyle = useCallback((): React.CSSProperties => {
    if (!dragPosition || draggedIndex === null || !containerOffset) {
      return { display: 'none' };
    }

    const piecePos = getPiecePosition(draggedIndex);
    const piece = pieces[draggedIndex];

    return {
      position: 'fixed',
      left: `${dragPosition.x - pieceSize / 2}px`,
      top: `${dragPosition.y - pieceSize / 2}px`,
      width: `${pieceSize}px`,
      height: `${pieceSize}px`,
      backgroundImage: piece.style.backgroundImage,
      backgroundSize: piece.style.backgroundSize,
      backgroundPosition: piece.style.backgroundPosition,
      borderRadius: '8px',
      boxShadow: '0 10px 30px rgba(0, 0, 0, 0.5)',
      zIndex: 1000,
      pointerEvents: 'none',
      transform: 'scale(1.1)',
      transition: 'none',
    };
  }, [dragPosition, draggedIndex, containerOffset, pieces, pieceSize, getPiecePosition]);

  // Gère l'affichage de chargement
  if (!imageLoaded) {
    return (
      <div
        ref={boardRef}
        className="w-full max-w-[600px] h-auto aspect-square bg-jungle-wood/50 rounded-xl flex items-center justify-center"
      >
        <div className="text-jungle-leaf text-xl font-bold">
          Chargement du puzzle...
        </div>
      </div>
    );
  }

  // Style du conteneur
  const containerStyle: React.CSSProperties = {
    display: 'grid',
    gridTemplateColumns: `repeat(${gridSize}, 1fr)`,
    gap: `${gap}px`,
    width: `${totalSize}px`,
    height: `${totalSize}px`,
  };

  return (
    <div
      ref={boardRef}
      className="relative w-full max-w-[600px] h-auto aspect-square bg-jungle-wood rounded-xl shadow-2xl p-2"
    >
      {/* Plateau de puzzle */}
      <div
        className="relative w-full h-full rounded-md overflow-hidden"
        style={containerStyle}
      >
        {pieces.map((piece, index) => {
          const isSelected = selectedPieceIndex === index;
          const isDragged = draggedIndex === index;
          const isHovered = hoveredIndex === index;
          const isDragOver = dragOverIndex === index;
          const isSolvedClass = isSolved ? 'filter saturate-125 brightness-110' : '';

          // Si la pièce est en cours de drag, on affiche une place vide
          if (isDragged) {
            return (
              <div
                key={piece.id}
                className="relative rounded-md border-2 border-dashed border-jungle-sun/50"
                style={{
                  width: `${pieceSize}px`,
                  height: `${pieceSize}px`,
                  minWidth: `${pieceSize}px`,
                  minHeight: `${pieceSize}px`,
                }}
              />
            );
          }

          return (
            <div
              key={piece.id}
              onClick={() => handleClick(index)}
              onMouseDown={(e) => handleMouseDown(e, index)}
              onTouchStart={(e) => handleTouchStart(e, index)}
              onMouseEnter={() => handleMouseEnter(index)}
              onMouseLeave={handleMouseLeave}
              className={`relative rounded-md cursor-pointer transition-all duration-200 ease-out ${isSolvedClass}`}
              style={{
                ...piece.style,
                width: `${pieceSize}px`,
                height: `${pieceSize}px`,
                minWidth: `${pieceSize}px`,
                minHeight: `${pieceSize}px`,
                boxShadow: isSelected 
                  ? '0 0 0 4px #ffba08, 0 4px 15px rgba(255, 186, 8, 0.4)'
                  : isHovered 
                    ? '0 0 0 2px rgba(255, 186, 8, 0.5), 0 4px 15px rgba(0, 0, 0, 0.3)'
                    : isDragOver
                      ? '0 0 0 3px rgba(255, 186, 8, 0.8), 0 6px 20px rgba(255, 186, 8, 0.3)'
                      : '0 1px 3px rgba(0, 0, 0, 0.5)',
                transform: isHovered ? 'scale(1.03)' : 'scale(1)',
                zIndex: isSelected || isHovered || isDragOver ? 10 : 1,
              }}
            />
          );
        })}
      </div>

      {/* Pièce en cours de drag */}
      {dragPosition && draggedIndex !== null && (
        <div style={getDraggedPieceStyle()} />
      )}

      {/* Overlay de victoire */}
      {isSolved && (
        <div className="absolute inset-0 bg-black/50 rounded-xl flex items-center justify-center z-20">
          <span className="text-4xl font-extrabold text-jungle-sun animate-pulse drop-shadow-lg">
            COMPLET !
          </span>
        </div>
      )}
    </div>
  );
};

export default PuzzleBoard;
