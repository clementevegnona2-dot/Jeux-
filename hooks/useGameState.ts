// Hook personnalisé pour gérer l'état du jeu

import { useState, useCallback, useEffect, useRef } from 'react';
import { Piece, GameState, MoveHistory, Coordinates } from '../types';
import { PUZZLE_CONFIG, IMAGES_CONFIG } from '../config/constants';
import {
  createPieces,
  shuffleWithIterations,
  isPuzzleSolved,
  calculatePieceSize,
  getImageUrl,
} from '../utils';

interface UseGameStateReturn {
  gameState: GameState;
  pieceSize: number;
  setupGame: (gridSize?: number, imageId?: string) => void;
  handlePieceClick: (index: number) => void;
  handlePieceSwap: (fromIndex: number, toIndex: number) => void;
  handleDragStart: (index: number, position: Coordinates) => void;
  handleDrag: (position: Coordinates) => void;
  handleDragEnd: (index: number) => void;
  handleUndo: () => void;
  handleRedo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  previewImage: () => void;
  getContainerOffset: () => Coordinates | null;
}

export const useGameState = (
  initialGridSize: number = PUZZLE_CONFIG.defaultSize,
  initialImageId: string = 'monkey'
): UseGameStateReturn => {
  const [gameState, setGameState] = useState<GameState>({
    pieces: [],
    gridSize: initialGridSize,
    selectedPieceIndex: null,
    moves: 0,
    isSolved: false,
    time: 0,
    isRunning: false,
    imageLoaded: false,
    currentImageId: initialImageId,
  });

  const [history, setHistory] = useState<MoveHistory>({
    past: [],
    future: [],
  });

  const [dragContext, setDragContext] = useState({
    isDragging: false,
    draggedIndex: null as number | null,
    dragStartPosition: null as Coordinates | null,
    currentPosition: null as Coordinates | null,
  });

  const containerRef = useRef<HTMLDivElement>(null);
  const containerOffsetRef = useRef<Coordinates | null>(null);

  const pieceSize = calculatePieceSize(gameState.gridSize);

  // Mémorise la position du conteneur
  useEffect(() => {
    const updateOffset = () => {
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        containerOffsetRef.current = { x: rect.left, y: rect.top };
      }
    };

    updateOffset();
    window.addEventListener('resize', updateOffset);
    window.addEventListener('scroll', updateOffset, true);

    return () => {
      window.removeEventListener('resize', updateOffset);
      window.removeEventListener('scroll', updateOffset, true);
    };
  }, []);

  // Crée les pièces du puzzle
  const createGamePieces = useCallback((size: number, imageId: string): Piece[] => {
    const imageUrl = getImageUrl(imageId);
    return createPieces(size, imageUrl);
  }, []);

  // Initialise une nouvelle partie
  const setupGame = useCallback(
    (size?: number, imageId?: string) => {
      const newSize = size ?? gameState.gridSize;
      const newImageId = imageId ?? gameState.currentImageId;

      setGameState((prev) => ({
        ...prev,
        gridSize: newSize,
        selectedPieceIndex: null,
        moves: 0,
        isSolved: false,
        time: 0,
        isRunning: false,
        imageLoaded: false,
        currentImageId: newImageId,
      }));

      setHistory({ past: [], future: [] });
      setDragContext({
        isDragging: false,
        draggedIndex: null,
        dragStartPosition: null,
        currentPosition: null,
      });

      // Charge l'image et crée les pièces
      const img = new Image();
      const imageUrl = getImageUrl(newImageId);
      img.src = imageUrl;
      img.onload = () => {
        const originalPieces = createGamePieces(newSize, newImageId);
        const shuffledPieces = shuffleWithIterations(originalPieces);

        setGameState((prev) => ({
          ...prev,
          pieces: shuffledPieces,
          gridSize: newSize,
          imageLoaded: true,
        }));

        // Sauvegarde le premier état pour l'undo
        setHistory((prev) => ({
          ...prev,
          past: [originalPieces],
        }));
      };
    },
    [createGamePieces, gameState.gridSize, gameState.currentImageId]
  );

  // Gère le clic sur une pièce
  const handlePieceClick = useCallback(
    (index: number) => {
      if (gameState.isSolved) return;

      setGameState((prev) => {
        if (prev.selectedPieceIndex === null) {
          return { ...prev, selectedPieceIndex: index };
        } else {
          if (prev.selectedPieceIndex !== index) {
            // Échange les pièces
            const newPieces = [...prev.pieces];
            [newPieces[prev.selectedPieceIndex], newPieces[index]] = [
              newPieces[index],
              newPieces[prev.selectedPieceIndex],
            ];

            // Sauvegarde dans l'historique
            setHistory((h) => ({
              past: [...h.past, prev.pieces],
              future: [],
            }));

            return {
              ...prev,
              pieces: newPieces,
              selectedPieceIndex: null,
              moves: prev.moves + 1,
            };
          }
          return { ...prev, selectedPieceIndex: null };
        }
      });
    },
    [gameState.isSolved]
  );

  // Gère l'échange direct de pièces (pour drag & drop)
  const handlePieceSwap = useCallback(
    (fromIndex: number, toIndex: number) => {
      if (gameState.isSolved || fromIndex === toIndex) return;

      setGameState((prev) => {
        const newPieces = [...prev.pieces];
        [newPieces[fromIndex], newPieces[toIndex]] = [
          newPieces[toIndex],
          newPieces[fromIndex],
        ];

        // Sauvegarde dans l'historique
        setHistory((h) => ({
          past: [...h.past, prev.pieces],
          future: [],
        }));

        return {
          ...prev,
          pieces: newPieces,
          selectedPieceIndex: null,
          moves: prev.moves + 1,
        };
      });
    },
    [gameState.isSolved]
  );

  // Gère le début du drag
  const handleDragStart = useCallback((index: number, position: Coordinates) => {
    if (gameState.isSolved) return;

    setDragContext({
      isDragging: true,
      draggedIndex: index,
      dragStartPosition: position,
      currentPosition: position,
    });

    setGameState((prev) => ({
      ...prev,
      selectedPieceIndex: index,
    }));
  }, [gameState.isSolved]);

  // Gère le drag en cours
  const handleDrag = useCallback((position: Coordinates) => {
    if (!dragContext.isDragging) return;

    setDragContext((prev) => ({
      ...prev,
      currentPosition: position,
    }));
  }, [dragContext.isDragging]);

  // Gère la fin du drag
  const handleDragEnd = useCallback(
    (index: number) => {
      if (!dragContext.isDragging || dragContext.draggedIndex === null) return;

      const fromIndex = dragContext.draggedIndex;
      const toIndex = index;

      if (fromIndex !== toIndex) {
        handlePieceSwap(fromIndex, toIndex);
      }

      setDragContext({
        isDragging: false,
        draggedIndex: null,
        dragStartPosition: null,
        currentPosition: null,
      });

      setGameState((prev) => ({
        ...prev,
        selectedPieceIndex: null,
      }));
    },
    [dragContext, handlePieceSwap]
  );

  // Gère l'undo
  const handleUndo = useCallback(() => {
    setHistory((prev) => {
      if (prev.past.length <= 1) return prev;

      const newPast = prev.past.slice(0, -1);
      const lastState = prev.past[prev.past.length - 1];
      const newFuture = [gameState.pieces, ...prev.future];

      setGameState((g) => ({
        ...g,
        pieces: newPast[newPast.length - 1],
        moves: g.moves - 1,
      }));

      return {
        past: newPast,
        future: newFuture,
      };
    });
  }, [gameState.pieces]);

  // Gère le redo
  const handleRedo = useCallback(() => {
    setHistory((prev) => {
      if (prev.future.length === 0) return prev;

      const newFuture = prev.future.slice(1);
      const nextState = prev.future[0];

      setGameState((g) => ({
        ...g,
        pieces: nextState,
        moves: g.moves + 1,
      }));

      return {
        past: [...prev.past, gameState.pieces],
        future: newFuture,
      };
    });
  }, [gameState.pieces]);

  // Vérifie si on peut faire undo
  const canUndo = history.past.length > 1;

  // Vérifie si on peut faire redo
  const canRedo = history.future.length > 0;

  // Affiche l'image complète en prévisualisation
  const previewImage = useCallback(() => {
    // À implémenter avec une modal de prévisualisation
    console.log('Preview image:', getImageUrl(gameState.currentImageId));
  }, [gameState.currentImageId]);

  // Récupère l'offset du conteneur
  const getContainerOffset = useCallback((): Coordinates | null => {
    return containerOffsetRef.current;
  }, []);

  // Vérifie si le puzzle est résolu à chaque changement
  useEffect(() => {
    if (gameState.pieces.length > 0 && gameState.imageLoaded) {
      const solved = isPuzzleSolved(gameState.pieces);
      if (solved && !gameState.isSolved) {
        setGameState((prev) => ({
          ...prev,
          isSolved: true,
          isRunning: false,
        }));
      }
    }
  }, [gameState.pieces, gameState.imageLoaded, gameState.isSolved]);

  return {
    gameState,
    pieceSize,
    setupGame,
    handlePieceClick,
    handlePieceSwap,
    handleDragStart,
    handleDrag,
    handleDragEnd,
    handleUndo,
    handleRedo,
    canUndo,
    canRedo,
    previewImage,
    getContainerOffset,
  };
};
