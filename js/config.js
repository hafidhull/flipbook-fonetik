/**
 * Global Configuration for Flipbook
 */
export const CONFIG = {
  TOTAL_PAGES: 45,
  FLIP_DURATION: 600,        // ms - must match css transition duration
  SWIPE_THRESHOLD: 40,       // px - minimum distance for a swipe
  SWIPE_MAX_TIME: 500,       // ms - maximum time for a swipe
  PRELOAD_ADJACENT: 2,       // Preload 2 pages ahead and behind
  AUTO_SAVE_INTERVAL: 30000, // 30 seconds
  AUDIO_PATH: 'assets/audio/',
  PAGES_PATH: 'assets/pages/',
  DATA_PATH: 'data/pageData.json',
  AUDIO_SPEEDS: [0.5, 1.0, 1.25, 1.5],
  DEFAULT_VOLUME: 1.0,
  ZOOM_LEVELS: [1, 1.25, 1.5, 1.75, 2],
  
  // LocalStorage keys
  STORAGE_KEYS: {
    CURRENT_PAGE: 'flipbook_currentPage',
    BOOKMARKS: 'flipbook_bookmarks',
    FAVORITES: 'flipbook_favorites',
    DARK_MODE: 'flipbook_darkMode',
    READING_STATS: 'flipbook_readingStats',
    PROGRESS: 'flipbook_progress',
    VOLUME: 'flipbook_volume',
    AUDIO_SPEED: 'flipbook_audioSpeed'
  }
};
