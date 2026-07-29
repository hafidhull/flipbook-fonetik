import { CONFIG } from './config.js';
import { pageManager } from './pageManager.js';
import { uiManager } from './uiManager.js';
import { FlipbookEngine } from './flipbook.js';
import { preloader } from './preload.js';
import { audioManager } from './audioManager.js';

class App {
  constructor() {
    this.flipbook = new FlipbookEngine();
    this.init();
  }

  async init() {
    console.log('Initializing Flipbook...');
    
    try {
      // 1. Load data
      await pageManager.loadData();
      
      // 2. Init UI
      uiManager.init();
      
      // 3. Init Flipbook DOM
      this.flipbook.init();
      
      // 4. Preload adjacent pages silently
      preloader.initialPreload().then(() => {
        // 5. Hide Loading Overlay
        const loading = document.getElementById('loadingOverlay');
        loading.classList.add('hidden');
        setTimeout(() => loading.remove(), 500);
      });
      
      // Hook up preloader to page changes
      pageManager.onPageChange(({to}) => {
        preloader.preloadAdjacentPages(to);
      });

      // Hook up touch events
      this.initTouchEvents();
      
      // Hook up keyboard events
      this.initKeyboardEvents();

    } catch (error) {
      console.error('Failed to initialize app:', error);
      alert('Terjadi kesalahan saat memuat aplikasi.');
    }
  }

  initTouchEvents() {
    let touchStartX = 0;
    let touchStartY = 0;
    let touchStartTime = 0;
    const bookStage = document.getElementById('bookStage');

    bookStage.addEventListener('touchstart', (e) => {
      // Ignore if pinching
      if(e.touches.length > 1) return;
      
      touchStartX = e.changedTouches[0].clientX;
      touchStartY = e.changedTouches[0].clientY;
      touchStartTime = Date.now();
    }, { passive: true });

    bookStage.addEventListener('touchend', (e) => {
      if(e.changedTouches.length > 1) return;

      const dx = e.changedTouches[0].clientX - touchStartX;
      const dy = e.changedTouches[0].clientY - touchStartY;
      const dt = Date.now() - touchStartTime;

      if (Math.abs(dx) > CONFIG.SWIPE_THRESHOLD && Math.abs(dx) > Math.abs(dy) && dt < CONFIG.SWIPE_MAX_TIME) {
        if (dx < 0) pageManager.nextPage();   // swipe left -> next
        else pageManager.prevPage();          // swipe right -> prev
      }
    }, { passive: true });

    // Edge clicking
    document.getElementById('book').addEventListener('click', (e) => {
      if (e.target.closest('.audio-btn')) return;

      const rect = e.currentTarget.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const third = rect.width / 3;

      if (x < third) pageManager.prevPage();
      else if (x > third * 2) pageManager.nextPage();
    });
  }

  initKeyboardEvents() {
    document.addEventListener('keydown', (e) => {
      // Don't trigger shortcuts if user is typing in an input
      if(e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

      switch(e.key) {
        case 'ArrowRight':
        case 'ArrowDown':
          e.preventDefault();
          pageManager.nextPage();
          break;
        case 'ArrowLeft':
        case 'ArrowUp':
          e.preventDefault();
          pageManager.prevPage();
          break;
        case 'Home':
          e.preventDefault();
          pageManager.goToPage(0, 'backward');
          break;
        case 'End':
          e.preventDefault();
          pageManager.goToPage(pageManager.totalPages - 1, 'forward');
          break;
        case 'f':
        case 'F':
          uiManager.toggleFullscreen();
          break;
        case ' ':
          // Space to play/pause current audio
          e.preventDefault();
          if (audioManager.currentPlayingBtn) {
            audioManager.pause(); // Pause doesn't stop, just pauses
          }
          // Note: Full play/pause toggle logic would require checking audioManager.audioEl.paused
          // and calling resume() or pause().
          break;
      }
    });
  }
}

// Bootstrap
document.addEventListener('DOMContentLoaded', () => {
  window.app = new App();
});
