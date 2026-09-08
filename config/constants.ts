// Configuration centralisée de l'application

export const APP_CONFIG = {
  name: 'Puzzle Pro',
  version: '2.0.0',
  author: 'Clement Evegnona',
} as const;

// Configuration du puzzle
export const PUZZLE_CONFIG = {
  sizes: {
    easy: 3,
    medium: 4,
    hard: 5,
    expert: 6,
  } as const,
  defaultSize: 3,
  imageSize: 600, // en pixels
  pieceGap: 4, // en pixels
  animationDuration: 300, // en ms
  shuffleIterations: 1000, // nombre d'itérations pour le mélange
} as const;

// Configuration des images
export const IMAGES_CONFIG = {
  defaultUrl: 'https://images.pexels.com/photos/148182/pexels-photo-148182.jpeg?auto=compress&cs=tinysrgb&w=600&h=600',
  images: [
    {
      id: 'monkey',
      name: 'Singe',
      url: 'https://images.pexels.com/photos/148182/pexels-photo-148182.jpeg?auto=compress&cs=tinysrgb&w=600&h=600',
      category: 'animals',
    },
    {
      id: 'tiger',
      name: 'Tigre',
      url: 'https://images.pexels.com/photos/416179/pexels-photo-416179.jpeg?auto=compress&cs=tinysrgb&w=600&h=600',
      category: 'animals',
    },
    {
      id: 'lion',
      name: 'Lion',
      url: 'https://images.pexels.com/photos/1487611/pexels-photo-1487611.jpeg?auto=compress&cs=tinysrgb&w=600&h=600',
      category: 'animals',
    },
    {
      id: 'elephant',
      name: 'Éléphant',
      url: 'https://images.pexels.com/photos/1666759/pexels-photo-1666759.jpeg?auto=compress&cs=tinysrgb&w=600&h=600',
      category: 'animals',
    },
    {
      id: 'parrot',
      name: 'Perroquet',
      url: 'https://images.pexels.com/photos/1288482/pexels-photo-1288482.jpeg?auto=compress&cs=tinysrgb&w=600&h=600',
      category: 'animals',
    },
    {
      id: 'mountain',
      name: 'Montagne',
      url: 'https://images.pexels.com/photos/3850251/pexels-photo-3850251.jpeg?auto=compress&cs=tinysrgb&w=600&h=600',
      category: 'nature',
    },
    {
      id: 'ocean',
      name: 'Océan',
      url: 'https://images.pexels.com/photos/994605/pexels-photo-994605.jpeg?auto=compress&cs=tinysrgb&w=600&h=600',
      category: 'nature',
    },
    {
      id: 'forest',
      name: 'Forêt',
      url: 'https://images.pexels.com/photos/235621/pexels-photo-235621.jpeg?auto=compress&cs=tinysrgb&w=600&h=600',
      category: 'nature',
    },
    {
      id: 'sunset',
      name: 'Coucher de soleil',
      url: 'https://images.pexels.com/photos/371589/pexels-photo-371589.jpeg?auto=compress&cs=tinysrgb&w=600&h=600',
      category: 'nature',
    },
    {
      id: 'city',
      name: 'Ville',
      url: 'https://images.pexels.com/photos/374870/pexels-photo-374870.jpeg?auto=compress&cs=tinysrgb&w=600&h=600',
      category: 'urban',
    },
  ],
  categories: ['animals', 'nature', 'urban'],
} as const;

// Configuration des sons
export const SOUND_CONFIG = {
  enabled: true,
  volume: 0.5,
  files: {
    click: '/sounds/click.mp3',
    swap: '/sounds/swap.mp3',
    win: '/sounds/win.mp3',
    shuffle: '/sounds/shuffle.mp3',
  },
} as const;

// Configuration du thème
export const THEME_CONFIG = {
  darkMode: false,
  colors: {
    primary: '#ffba08',
    secondary: '#6d9773',
    background: '#0c3b2e',
    surface: '#1f6a52',
    text: '#ffffff',
    textSecondary: '#6d9773',
    error: '#ef4444',
    success: '#22c55e',
  },
} as const;

// Configuration du timer
export const TIMER_CONFIG = {
  updateInterval: 1000, // en ms
  maxTime: 3600, // 1 heure en secondes
} as const;

// Configuration de la sauvegarde
export const STORAGE_CONFIG = {
  prefix: 'puzzle-pro_',
  keys: {
    gameState: 'gameState',
    scores: 'scores',
    settings: 'settings',
    history: 'history',
  },
} as const;

// Types dérivés des constantes
export type PuzzleSize = keyof typeof PUZZLE_CONFIG.sizes;
export type ImageCategory = typeof IMAGES_CONFIG.categories[number];
export type ImageId = typeof IMAGES_CONFIG.images[number]['id'];
