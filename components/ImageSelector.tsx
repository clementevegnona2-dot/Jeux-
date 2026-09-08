// Composant de sélection d'images

import React, { useState, useCallback } from 'react';
import { PuzzleImage, ImageId } from '../types';
import { IMAGES_CONFIG } from '../config/constants';
import { ShuffleIcon, CheckIcon, XIcon } from './Icons';

interface ImageSelectorProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectImage: (id: ImageId) => void;
  currentImageId: ImageId;
}

// Catégories avec icônes
const categoryIcons: Record<string, string> = {
  animals: '🐒',
  nature: '🌲',
  urban: '🏙️',
};

// Filtre les images par catégorie
const filterImagesByCategory = (images: PuzzleImage[], category: string): PuzzleImage[] => {
  if (category === 'all') return images;
  return images.filter(img => img.category === category);
};

export const ImageSelector: React.FC<ImageSelectorProps> = ({
  isOpen,
  onClose,
  onSelectImage,
  currentImageId,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  if (!isOpen) return null;

  // Filtre les images
  const filteredImages = filterImagesByCategory(
    IMAGES_CONFIG.images,
    selectedCategory
  ).filter(img => 
    img.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Gère la sélection d'une image
  const handleSelectImage = useCallback((imageId: ImageId) => {
    onSelectImage(imageId);
    onClose();
  }, [onSelectImage, onClose]);

  // Gère la sélection aléatoire
  const handleRandomImage = useCallback(() => {
    const randomIndex = Math.floor(Math.random() * filteredImages.length);
    if (filteredImages.length > 0) {
      onSelectImage(filteredImages[randomIndex].id);
      onClose();
    }
  }, [filteredImages, onSelectImage, onClose]);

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
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleKeyDown]);

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50 p-4"
      onClick={handleBackdropClick}
    >
      <div className="bg-jungle-green rounded-xl shadow-2xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto animate-fade-in-scale">
        {/* En-tête */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-extrabold text-jungle-sun">
            Choisir une image
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-jungle-deep/50 rounded-lg transition-colors"
            aria-label="Fermer"
          >
            <XIcon className="h-6 w-6 text-white" />
          </button>
        </div>

        {/* Barre de recherche */}
        <div className="mb-6">
          <input
            type="text"
            placeholder="Rechercher une image..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-jungle-deep text-white placeholder-jungle-leaf/50 border border-jungle-green/30 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-jungle-sun focus:border-transparent"
          />
        </div>

        {/* Filtres par catégorie */}
        <div className="flex gap-2 mb-6 flex-wrap">
          {['all', ...IMAGES_CONFIG.categories].map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`px-4 py-2 rounded-lg font-medium transition-all ${
                selectedCategory === category
                  ? 'bg-jungle-sun text-jungle-wood'
                  : 'bg-jungle-deep/50 text-jungle-leaf hover:bg-jungle-deep/80'
              }`}
            >
              <span className="mr-1">{categoryIcons[category] || '📁'}</span>
              {category === 'all' ? 'Toutes' : category.charAt(0).toUpperCase() + category.slice(1)}
            </button>
          ))}
        </div>

        {/* Bouton aléatoire */}
        <div className="mb-6">
          <button
            onClick={handleRandomImage}
            className="w-full flex items-center justify-center gap-2 bg-jungle-deep/50 hover:bg-jungle-deep/80 text-jungle-leaf border border-jungle-green/30 rounded-lg px-4 py-3 font-medium transition-colors"
          >
            <ShuffleIcon className="h-5 w-5" />
            Image aléatoire
          </button>
        </div>

        {/* Grille d'images */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {filteredImages.map((image) => {
            const isSelected = image.id === currentImageId;

            return (
              <button
                key={image.id}
                onClick={() => handleSelectImage(image.id)}
                className={`relative group aspect-square rounded-xl overflow-hidden border-2 transition-all ${
                  isSelected
                    ? 'border-jungle-sun ring-2 ring-jungle-sun/50'
                    : 'border-transparent hover:border-jungle-leaf/50'
                }`}
              >
                {/* Image */}
                <div
                  className="absolute inset-0 bg-cover bg-center group-hover:scale-105 transition-transform duration-300"
                  style={{
                    backgroundImage: `url(${image.url})`,
                  }}
                />

                {/* Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />

                {/* Nom de l'image */}
                <div className="absolute bottom-0 left-0 right-0 p-3">
                  <span className="text-white font-bold text-sm drop-shadow-lg">
                    {image.name}
                  </span>
                </div>

                {/* Icône de sélection */}
                {isSelected && (
                  <div className="absolute top-2 right-2 bg-jungle-sun rounded-full p-1.5">
                    <CheckIcon className="h-5 w-5 text-jungle-wood" />
                  </div>
                )}

                {/* Catégorie */}
                <div className="absolute top-2 left-2 bg-black/50 backdrop-blur-sm rounded-full px-2 py-1">
                  <span className="text-xs text-white">
                    {categoryIcons[image.category]}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {filteredImages.length === 0 && (
          <div className="text-center py-8 text-jungle-leaf/50">
            Aucune image trouvée
          </div>
        )}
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
          animation: fade-in-scale 0.3s forwards cubic-bezier(0.16, 1, 0.3, 1);
        }
      `}</style>
    </div>
  );
};

export default ImageSelector;
