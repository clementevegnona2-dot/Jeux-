// Fonctions utilitaires de l'application

import { Piece, ScoreEntry, PuzzleImage, Coordinates } from '../types';
import { PUZZLE_CONFIG, IMAGES_CONFIG } from '../config/constants';

// Génère un ID unique
export const generateId = (): string => {
  return Math.random().toString(36).substring(2, 9) + Date.now().toString(36);
};

// Formate le temps en MM:SS
export const formatTime = (seconds: number): string => {
  const minutes = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
};

// Formate la date pour l'affichage
export const formatDate = (timestamp: number): string => {
  const date = new Date(timestamp);
  return date.toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

// Formate la date complète
export const formatFullDate = (timestamp: number): string => {
  const date = new Date(timestamp);
  return date.toLocaleString('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

// Mélange un tableau de manière aléatoire (algorithme Fisher-Yates)
export const shuffleArray = <T>(array: T[]): T[] => {
  const newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
};

// Mélange un tableau avec un nombre spécifique d'itérations
export const shuffleWithIterations = <T>(array: T[], iterations: number = PUZZLE_CONFIG.shuffleIterations): T[] => {
  let newArray = [...array];
  for (let i = 0; i < iterations; i++) {
    const index1 = Math.floor(Math.random() * newArray.length);
    const index2 = Math.floor(Math.random() * newArray.length);
    [newArray[index1], newArray[index2]] = [newArray[index2], newArray[index1]];
  }
  return newArray;
};

// Vérifie si le puzzle est résolu
export const isPuzzleSolved = (pieces: Piece[]): boolean => {
  return pieces.every((piece, index) => piece.correctIndex === index);
};

// Crée les pièces du puzzle
export const createPieces = (gridSize: number, imageUrl: string): Piece[] => {
  const pieces: Piece[] = [];
  const totalPieces = gridSize * gridSize;
  const puzzleSize = PUZZLE_CONFIG.imageSize;

  for (let i = 0; i < totalPieces; i++) {
    const row = Math.floor(i / gridSize);
    const col = i % gridSize;

    const backgroundPositionX = (col / (gridSize - 1)) * 100;
    const backgroundPositionY = (row / (gridSize - 1)) * 100;

    pieces.push({
      id: i,
      correctIndex: i,
      style: {
        backgroundImage: `url(${imageUrl})`,
        backgroundSize: `${puzzleSize}px ${puzzleSize}px`,
        backgroundPosition: `${backgroundPositionX}% ${backgroundPositionY}%`,
      },
    });
  }
  return pieces;
};

// Calcule la taille d'une pièce
export const calculatePieceSize = (gridSize: number): number => {
  return PUZZLE_CONFIG.imageSize / gridSize;
};

// Trouve l'index d'une pièce à partir de coordonnées
export const findPieceIndexFromCoordinates = (
  coordinates: Coordinates,
  gridSize: number,
  pieceSize: number,
  containerOffset: Coordinates
): number | null => {
  const relativeX = coordinates.x - containerOffset.x;
  const relativeY = coordinates.y - containerOffset.y;

  if (relativeX < 0 || relativeY < 0) return null;

  const col = Math.floor(relativeX / (pieceSize + PUZZLE_CONFIG.pieceGap));
  const row = Math.floor(relativeY / (pieceSize + PUZZLE_CONFIG.pieceGap));

  if (col >= gridSize || row >= gridSize) return null;

  return row * gridSize + col;
};

// Génère un nom d'image à partir de l'ID
export const getImageName = (imageId: string): string => {
  const image = IMAGES_CONFIG.images.find(img => img.id === imageId);
  return image ? image.name : 'Image inconnue';
};

// Génère l'URL d'une image à partir de l'ID
export const getImageUrl = (imageId: string): string => {
  const image = IMAGES_CONFIG.images.find(img => img.id === imageId);
  return image ? image.url : IMAGES_CONFIG.defaultUrl;
};

// Trie les scores par temps puis par mouvements
export const sortScores = (scores: ScoreEntry[]): ScoreEntry[] => {
  return [...scores].sort((a, b) => {
    if (a.time !== b.time) {
      return a.time - b.time;
    }
    return a.moves - b.moves;
  });
};

// Filtre les scores par taille de grille
export const filterScoresByGridSize = (scores: ScoreEntry[], gridSize: number): ScoreEntry[] => {
  return scores.filter(score => score.gridSize === gridSize);
};

// Filtre les scores par image
export const filterScoresByImage = (scores: ScoreEntry[], imageId: string): ScoreEntry[] => {
  return scores.filter(score => score.imageId === imageId);
};

// Vérifie si un score est un nouveau record
export const isNewRecord = (scores: ScoreEntry[], newScore: ScoreEntry): boolean => {
  const filteredScores = filterScoresByGridSize(scores, newScore.gridSize);
  if (filteredScores.length === 0) return true;
  
  const bestScore = filteredScores[0];
  return newScore.time < bestScore.time || 
         (newScore.time === bestScore.time && newScore.moves < bestScore.moves);
};

// Génère une couleur aléatoire
export const getRandomColor = (): string => {
  const letters = '0123456789ABCDEF';
  let color = '#';
  for (let i = 0; i < 6; i++) {
    color += letters[Math.floor(Math.random() * 16)];
  }
  return color;
};

// Limite un nombre dans un intervalle
export const clamp = (value: number, min: number, max: number): number => {
  return Math.min(Math.max(value, min), max);
};

// Calcul la distance entre deux points
export const calculateDistance = (a: Coordinates, b: Coordinates): number => {
  return Math.sqrt(Math.pow(b.x - a.x, 2) + Math.pow(b.y - a.y, 2));
};

// Vérifie si deux pièces peuvent être échangées (pour des règles de puzzle spécifiques)
export const canSwapPieces = (fromIndex: number, toIndex: number, gridSize: number): boolean => {
  // Dans un puzzle classique, toutes les pièces peuvent être échangées
  // Mais on peut ajouter des règles spécifiques ici
  return fromIndex !== toIndex;
};

// Génère un message de félicitations aléatoire
export const getRandomCongratulation = (): string => {
  const messages = [
    'Incroyable !',
    'Bravo !',
    'Félicitations !',
    'Super travail !',
    'Magnifique !',
    'Impressionnant !',
    'Parfait !',
    'Excellente performance !',
    'Tu es un pro !',
    'Génial !',
  ];
  return messages[Math.floor(Math.random() * messages.length)];
};

// Formate le nombre de mouvements
export const formatMoves = (moves: number): string => {
  return moves === 1 ? '1 coup' : `${moves} coups`;
};

// Vérifie si on est sur mobile
export const isMobile = (): boolean => {
  return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
    navigator.userAgent || ''
  );
};

// Ajoute un délai (utilitaire pour les animations)
export const delay = (ms: number): Promise<void> => {
  return new Promise(resolve => setTimeout(resolve, ms));
};

// Génère un tableau vide de taille n x n
export const createEmptyGrid = <T>(size: number, defaultValue: T): T[][] => {
  return Array.from({ length: size }, () => 
    Array.from({ length: size }, () => defaultValue)
  );
};
