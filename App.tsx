// Application principale du Puzzle Pro
// Version 2.0 avec toutes les fonctionnalités avancées

import React, { useState, useCallback, useEffect, useRef } from 'react';
import { useGameState } from './hooks/useGameState';
import { useStorage } from './hooks/useStorage';
import { useSound } from './hooks/useSound';
import { useTimer } from './hooks/useTimer';
import { GameControls } from './components/GameControls';
import { PuzzleBoard } from './components/PuzzleBoard';
import { WinModal } from './components/WinModal';
import { ImageSelector } from './components/ImageSelector';
import { ScoreBoard } from './components/ScoreBoard';
import { SettingsPanel } from './components/SettingsPanel';
import { PUZZLE_CONFIG, IMAGES_CONFIG } from './config/constants';
import { getImageName, getImageUrl, isNewRecord } from './utils';
import { ImageId, Piece, UserSettings, ScoreEntry } from './types';

const App: React.FC = () => {
  // État pour la sélection d'image
  const [isImageSelectorOpen, setIsImageSelectorOpen] = useState(false);
  const [isScoreBoardOpen, setIsScoreBoardOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isWinModalOpen, setIsWinModalOpen] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  
  // Récupère l'image par défaut
  const defaultImageId: ImageId = 'monkey';

  // Utilise les hooks personnalisés
  const {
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
  } = useGameState(PUZZLE_CONFIG.defaultSize, defaultImageId);

  const {
    settings,
    scores,
    savedGameState,
    updateSettings,
    addScore,
    saveCurrentGame,
    loadSavedGame,
    clearSavedGame,
    clearScores,
  } = useStorage();

  const { playClick, playSwap, playWin, playShuffle, enabled: soundEnabled, toggle: toggleSound } = useSound(
    settings.soundEnabled
  );

  const { time, startTimer, stopTimer, resetTimer, isRunning } = useTimer();

  // Référence pour le conteneur du puzzle
  const boardContainerRef = useRef<HTMLDivElement>(null);

  // État pour la prévisualisation
  const [previewImageUrl, setPreviewImageUrl] = useState('');

  // Vérifie si le puzzle est résolu
  useEffect(() => {
    if (gameState.pieces.length > 0 && gameState.imageLoaded) {
      const solved = gameState.pieces.every((piece, index) => piece.correctIndex === index);
      if (solved && !gameState.isSolved) {
        // Le puzzle est résolu !
        stopTimer();
        
        // Joue le son de victoire
        if (soundEnabled) {
          playWin();
        }

        // Ouvre la modal de victoire
        setIsWinModalOpen(true);
      }
    }
  }, [gameState.pieces, gameState.imageLoaded, gameState.isSolved, stopTimer, soundEnabled, playWin]);

  // Démarre le timer quand la partie commence
  useEffect(() => {
    if (gameState.imageLoaded && !isRunning && !gameState.isSolved) {
      startTimer();
    }
  }, [gameState.imageLoaded, isRunning, gameState.isSolved, startTimer]);

  // Sauvegarde la partie en cours automatiquement
  useEffect(() => {
    if (gameState.pieces.length > 0 && gameState.imageLoaded && !gameState.isSolved) {
      const saveTimer = setTimeout(() => {
        saveCurrentGame({
          ...gameState,
          time: time,
          isRunning: isRunning,
        });
      }, 1000);
      
      return () => clearTimeout(saveTimer);
    }
  }, [gameState, time, isRunning, saveCurrentGame]);

  // Charge la partie sauvegardée au démarrage
  useEffect(() => {
    const savedGame = loadSavedGame();
    if (savedGame) {
      // Demande si l'utilisateur veut reprendre la partie
      const shouldResume = window.confirm(
        'Une partie en cours a été trouvée. Voulez-vous la reprendre ?'
      );
      
      if (shouldResume) {
        // Recharge la partie sauvegardée
        const img = new Image();
        img.src = getImageUrl(savedGame.currentImageId);
        img.onload = () => {
          // Initialise le jeu avec l'état sauvegardé
          setupGame(savedGame.gridSize, savedGame.currentImageId);
          
          // Charge les pièces sauvegardées
          // Note: Dans une version complète, il faudrait aussi recharger l'état du timer
        };
      } else {
        clearSavedGame();
      }
    }
  }, [loadSavedGame, clearSavedGame, setupGame]);

  // Met à jour les paramètres du son quand les paramètres changent
  useEffect(() => {
    if (settings.soundEnabled !== soundEnabled) {
      toggleSound();
    }
  }, [settings.soundEnabled, soundEnabled, toggleSound]);

  // Initialise une nouvelle partie
  const handleNewGame = useCallback((size?: number, imageId?: string) => {
    const newSize = size ?? gameState.gridSize;
    const newImageId = imageId ?? gameState.currentImageId;
    
    // Joue le son de mélange
    if (soundEnabled) {
      playShuffle();
    }

    resetTimer();
    setupGame(newSize, newImageId);
    clearSavedGame();
  }, [gameState.gridSize, gameState.currentImageId, soundEnabled, playShuffle, resetTimer, setupGame, clearSavedGame]);

  // Gère le changement de taille de grille
  const handleGridSizeChange = useCallback((size: number) => {
    handleNewGame(size, gameState.currentImageId);
  }, [handleNewGame, gameState.currentImageId]);

  // Gère le clic sur une pièce
  const handlePieceClickWrapper = useCallback((index: number) => {
    if (soundEnabled) {
      playClick();
    }
    handlePieceClick(index);
  }, [soundEnabled, playClick, handlePieceClick]);

  // Gère l'échange de pièces (pour drag & drop)
  const handlePieceSwapWrapper = useCallback((fromIndex: number, toIndex: number) => {
    if (soundEnabled) {
      playSwap();
    }
    handlePieceSwap(fromIndex, toIndex);
  }, [soundEnabled, playSwap, handlePieceSwap]);

  // Gère le drag start
  const handleDragStartWrapper = useCallback((index: number, position: { x: number; y: number }) => {
    if (soundEnabled) {
      playClick();
    }
    handleDragStart(index, position);
  }, [soundEnabled, playClick, handleDragStart]);

  // Gère le drag end
  const handleDragEndWrapper = useCallback((index: number) => {
    handleDragEnd(index);
  }, [handleDragEnd]);

  // Gère le clic sur le bouton undo
  const handleUndoWrapper = useCallback(() => {
    if (soundEnabled) {
      playSwap();
    }
    handleUndo();
  }, [soundEnabled, playSwap, handleUndo]);

  // Gère le clic sur le bouton redo
  const handleRedoWrapper = useCallback(() => {
    if (soundEnabled) {
      playSwap();
    }
    handleRedo();
  }, [soundEnabled, playSwap, handleRedo]);

  // Gère le toggle du timer
  const handleToggleTimer = useCallback(() => {
    if (isRunning) {
      stopTimer();
    } else {
      startTimer();
    }
  }, [isRunning, stopTimer, startTimer]);

  // Gère l'ouverture du sélecteur d'images
  const handleOpenImageSelector = useCallback(() => {
    setIsImageSelectorOpen(true);
  }, []);

  // Gère la sélection d'une nouvelle image
  const handleSelectImage = useCallback((imageId: ImageId) => {
    setIsImageSelectorOpen(false);
    handleNewGame(gameState.gridSize, imageId);
  }, [handleNewGame, gameState.gridSize]);

  // Gère l'ouverture du tableau des scores
  const handleOpenScores = useCallback(() => {
    setIsScoreBoardOpen(true);
  }, []);

  // Gère la fermeture du tableau des scores
  const handleCloseScores = useCallback(() => {
    setIsScoreBoardOpen(false);
  }, []);

  // Gère l'ouverture des paramètres
  const handleOpenSettings = useCallback(() => {
    setIsSettingsOpen(true);
  }, []);

  // Gère la fermeture des paramètres
  const handleCloseSettings = useCallback(() => {
    setIsSettingsOpen(false);
  }, []);

  // Gère le toggle du son
  const handleToggleSound = useCallback(() => {
    const newSoundEnabled = !settings.soundEnabled;
    updateSettings({ soundEnabled: newSoundEnabled });
  }, [settings.soundEnabled, updateSettings]);

  // Gère le toggle du mode sombre
  const handleToggleDarkMode = useCallback(() => {
    const newDarkMode = !settings.darkMode;
    updateSettings({ darkMode: newDarkMode });
  }, [settings.darkMode, updateSettings]);

  // Gère le toggle des notifications
  const handleToggleNotifications = useCallback(() => {
    const newNotificationsEnabled = !settings.notificationsEnabled;
    updateSettings({ notificationsEnabled: newNotificationsEnabled });
  }, [settings.notificationsEnabled, updateSettings]);

  // Gère le changement de difficulté préférée
  const handleDifficultyChange = useCallback((size: number) => {
    updateSettings({ preferredDifficulty: size as any });
  }, [updateSettings]);

  // Gère la prévisualisation de l'image
  const handlePreview = useCallback(() => {
    setPreviewImageUrl(getImageUrl(gameState.currentImageId));
    setShowPreview(true);
  }, [gameState.currentImageId]);

  // Gère la fermeture de la prévisualisation
  const handleClosePreview = useCallback(() => {
    setShowPreview(false);
    setPreviewImageUrl('');
  }, []);

  // Gère la fermeture de la modal de victoire
  const handleCloseWinModal = useCallback(() => {
    setIsWinModalOpen(false);
    handleNewGame();
  }, [handleNewGame]);

  // Gère le clic sur nouvelle partie depuis la modal de victoire
  const handleNewGameFromWinModal = useCallback(() => {
    setIsWinModalOpen(false);
    handleNewGame();
  }, [handleNewGame]);

  // Gère la sauvegarde du score
  const handleSaveScore = useCallback(() => {
    const newScore: Omit<ScoreEntry, 'id' | 'timestamp' | 'date'> = {
      imageId: gameState.currentImageId,
      gridSize: gameState.gridSize,
      moves: gameState.moves,
      time: time,
    };

    const savedScore = addScore(newScore);
    
    // Affiche un message de confirmation
    alert(`Score sauvegardé ! ${gameState.moves} coups en ${formatTime(time)}`);
    
    // Ferme la modal
    setIsWinModalOpen(false);
    handleNewGame();
  }, [gameState, time, addScore, handleNewGame]);

  // Gère l'effacement de tous les scores
  const handleClearScores = useCallback(() => {
    if (window.confirm('Êtes-vous sûr de vouloir effacer tous les scores ?')) {
      clearScores();
    }
  }, [clearScores]);

  // Calcule si c'est un nouveau record
  const checkIsNewRecord = useCallback((): boolean => {
    const filteredScores = scores.filter(
      score => score.gridSize === gameState.gridSize && score.imageId === gameState.currentImageId
    );
    
    if (filteredScores.length === 0) return true;
    
    const bestScore = filteredScores.reduce((best, current) => {
      if (current.time < best.time || (current.time === best.time && current.moves < best.moves)) {
        return current;
      }
      return best;
    });
    
    return gameState.moves < bestScore.moves || 
           (gameState.moves === bestScore.moves && time < bestScore.time);
  }, [scores, gameState, time]);

  // Récupère le nom de l'image actuelle
  const currentImageName = getImageName(gameState.currentImageId);

  // Applique le thème sombre
  useEffect(() => {
    if (settings.darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [settings.darkMode]);

  // Gère les raccourcis clavier
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ctrl+Z pour undo
      if (e.ctrlKey && e.key === 'z' && canUndo) {
        e.preventDefault();
        handleUndo();
      }
      
      // Ctrl+Y pour redo
      if (e.ctrlKey && e.key === 'y' && canRedo) {
        e.preventDefault();
        handleRedo();
      }
      
      // Échap pour fermer les modals
      if (e.key === 'Escape') {
        if (showPreview) {
          handleClosePreview();
        } else if (isImageSelectorOpen) {
          setIsImageSelectorOpen(false);
        } else if (isScoreBoardOpen) {
          setIsScoreBoardOpen(false);
        } else if (isSettingsOpen) {
          setIsSettingsOpen(false);
        } else if (isWinModalOpen) {
          setIsWinModalOpen(false);
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [canUndo, canRedo, handleUndo, handleRedo, showPreview, handleClosePreview, isImageSelectorOpen, isScoreBoardOpen, isSettingsOpen, isWinModalOpen]);

  if (!gameState.imageLoaded) {
    return (
      <div className="min-h-screen w-full flex flex-col items-center justify-center p-4 gap-6 bg-jungle-deep">
        <div className="text-center">
          <h1 className="text-4xl md:text-5xl font-extrabold text-jungle-sun tracking-wider">
            Puzzle Pro
          </h1>
          <p className="text-jungle-leaf mt-2">Chargement...</p>
        </div>
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-jungle-sun" />
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center p-4 gap-6 bg-jungle-deep">
      {/* En-tête */}
      <header className="text-center">
        <h1 className="text-4xl md:text-5xl font-extrabold text-jungle-sun tracking-wider">
          Puzzle Pro
        </h1>
        <p className="text-jungle-leaf mt-2">
          Reconstituez l'image en déplaçant les pièces
        </p>
      </header>

      <main className="flex flex-col items-center gap-6 w-full max-w-2xl">
        {/* Contrôles du jeu */}
        <GameControls
          gridSize={gameState.gridSize}
          onGridSizeChange={handleGridSizeChange}
          onNewGame={handleNewGame}
          onPreview={handlePreview}
          onUndo={handleUndoWrapper}
          onRedo={handleRedoWrapper}
          onToggleTimer={handleToggleTimer}
          onOpenSettings={handleOpenSettings}
          onOpenScores={handleOpenScores}
          onOpenImageSelector={handleOpenImageSelector}
          moves={gameState.moves}
          time={time}
          canUndo={canUndo}
          canRedo={canRedo}
          isRunning={isRunning}
          isSolved={gameState.isSolved}
        />

        {/* Plateau de puzzle */}
        <div ref={boardContainerRef} className="w-full">
          <PuzzleBoard
            pieces={gameState.pieces}
            gridSize={gameState.gridSize}
            onPieceClick={handlePieceClickWrapper}
            onPieceSwap={handlePieceSwapWrapper}
            selectedPieceIndex={gameState.selectedPieceIndex}
            draggedIndex={null}
            isSolved={gameState.isSolved}
            imageLoaded={gameState.imageLoaded}
            pieceSize={pieceSize}
            containerOffset={getContainerOffset()}
            onDragStart={handleDragStartWrapper}
            onDrag={handleDrag}
            onDragEnd={handleDragEndWrapper}
          />
        </div>
      </main>

      {/* Modal de victoire */}
      <WinModal
        isOpen={isWinModalOpen}
        onClose={handleCloseWinModal}
        onNewGame={handleNewGameFromWinModal}
        moves={gameState.moves}
        time={time}
        imageName={currentImageName}
        isNewRecord={checkIsNewRecord()}
        onSaveScore={handleSaveScore}
      />

      {/* Sélecteur d'images */}
      <ImageSelector
        isOpen={isImageSelectorOpen}
        onClose={() => setIsImageSelectorOpen(false)}
        onSelectImage={handleSelectImage}
        currentImageId={gameState.currentImageId}
      />

      {/* Tableau des scores */}
      <ScoreBoard
        scores={scores}
        onClose={handleCloseScores}
        onClearScores={handleClearScores}
      />

      {/* Panneau des paramètres */}
      <SettingsPanel
        settings={settings}
        onToggleSound={handleToggleSound}
        onToggleDarkMode={handleToggleDarkMode}
        onToggleNotifications={handleToggleNotifications}
        onDifficultyChange={handleDifficultyChange}
        onClose={handleCloseSettings}
      />

      {/* Modal de prévisualisation */}
      {showPreview && (
        <div
          className="fixed inset-0 bg-black bg-opacity-90 flex items-center justify-center z-50 p-4"
          onClick={handleClosePreview}
        >
          <div className="relative max-w-2xl max-h-[80vh]">
            <button
              onClick={handleClosePreview}
              className="absolute -top-4 -right-4 bg-jungle-sun hover:bg-yellow-400 text-jungle-wood rounded-full p-2 z-10"
            >
              <span className="text-xl font-bold">×</span>
            </button>
            <img
              src={previewImageUrl}
              alt="Prévisualisation"
              className="rounded-xl shadow-2xl max-w-full max-h-[80vh] object-contain"
            />
            <p className="text-center text-jungle-leaf mt-4 text-lg">
              {currentImageName}
            </p>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="mt-8 text-center text-jungle-leaf/50 text-sm">
        <p>Puzzle Pro v2.0 - Développé par Clement Evegnona</p>
        <p className="mt-1">Utilisez les raccourcis clavier : Ctrl+Z (Undo), Ctrl+Y (Redo)</p>
      </footer>
    </div>
  );
};

export default App;
