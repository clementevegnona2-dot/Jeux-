// Types principaux de l'application

import { ImageId, PuzzleSize } from '../config/constants';

// Type pour une pièce du puzzle
export interface Piece {
  id: number;
  correctIndex: number;
  style: {
    backgroundImage: string;
    backgroundSize: string;
    backgroundPosition: string;
  };
}

// Type pour l'état du jeu
export interface GameState {
  pieces: Piece[];
  gridSize: number;
  selectedPieceIndex: number | null;
  moves: number;
  isSolved: boolean;
  time: number;
  isRunning: boolean;
  imageLoaded: boolean;
  currentImageId: ImageId;
}

// Type pour les paramètres utilisateur
export interface UserSettings {
  soundEnabled: boolean;
  darkMode: boolean;
  notificationsEnabled: boolean;
  preferredDifficulty: PuzzleSize;
}

// Type pour une entrée dans l'historique des scores
export interface ScoreEntry {
  id: string;
  imageId: ImageId;
  gridSize: number;
  moves: number;
  time: number; // en secondes
  timestamp: number; // timestamp Unix
  date: string; // date formatée
}

// Type pour l'historique des mouvements (undo/redo)
export interface MoveHistory {
  past: Piece[][];
  future: Piece[][];
}

// Type pour une image du puzzle
export interface PuzzleImage {
  id: ImageId;
  name: string;
  url: string;
  category: string;
}

// Type pour les coordonnées
export interface Coordinates {
  x: number;
  y: number;
}

// Type pour le contexte de drag & drop
export interface DragContext {
  isDragging: boolean;
  draggedIndex: number | null;
  dragStartPosition: Coordinates | null;
  currentPosition: Coordinates | null;
}

// Type pour l'état global de l'application
export interface AppState {
  game: GameState;
  settings: UserSettings;
  scores: ScoreEntry[];
  history: MoveHistory;
}

// Type pour les actions possibles
export type GameAction =
  | { type: 'SELECT_PIECE'; payload: number }
  | { type: 'SWAP_PIECES'; payload: { from: number; to: number } }
  | { type: 'DESELECT_PIECE' }
  | { type: 'INCREMENT_MOVES' }
  | { type: 'SET_SOLVED'; payload: boolean }
  | { type: 'START_TIMER' }
  | { type: 'STOP_TIMER' }
  | { type: 'RESET_TIMER' }
  | { type: 'SET_TIME'; payload: number }
  | { type: 'SET_IMAGE_LOADED'; payload: boolean }
  | { type: 'SET_PIECES'; payload: Piece[] }
  | { type: 'SET_GRID_SIZE'; payload: number }
  | { type: 'SET_CURRENT_IMAGE'; payload: ImageId }
  | { type: 'RESET_GAME' };

// Type pour les actions de settings
export type SettingsAction =
  | { type: 'TOGGLE_SOUND' }
  | { type: 'TOGGLE_DARK_MODE' }
  | { type: 'TOGGLE_NOTIFICATIONS' }
  | { type: 'SET_PREFERRED_DIFFICULTY'; payload: PuzzleSize };

// Type pour les props des composants

export interface PuzzleBoardProps {
  pieces: Piece[];
  gridSize: number;
  onPieceClick: (index: number) => void;
  onPieceDragStart: (index: number, position: Coordinates) => void;
  onPieceDrag: (position: Coordinates) => void;
  onPieceDragEnd: (index: number) => void;
  selectedPieceIndex: number | null;
  draggedIndex: number | null;
  isSolved: boolean;
  imageLoaded: boolean;
  pieceSize: number;
}

export interface GameControlsProps {
  gridSize: number;
  onGridSizeChange: (size: number) => void;
  onNewGame: () => void;
  onPreview: () => void;
  onUndo: () => void;
  onRedo: () => void;
  moves: number;
  time: number;
  canUndo: boolean;
  canRedo: boolean;
}

export interface WinModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNewGame: () => void;
  moves: number;
  time: number;
  imageName: string;
  isNewRecord: boolean;
}

export interface ImageSelectorProps {
  images: PuzzleImage[];
  selectedImageId: ImageId;
  onSelectImage: (id: ImageId) => void;
  onClose: () => void;
}

export interface ScoreBoardProps {
  scores: ScoreEntry[];
  onClose: () => void;
}

export interface SettingsPanelProps {
  settings: UserSettings;
  onToggleSound: () => void;
  onToggleDarkMode: () => void;
  onToggleNotifications: () => void;
  onDifficultyChange: (size: number) => void;
  onClose: () => void;
}
