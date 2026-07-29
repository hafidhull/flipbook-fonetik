import { CONFIG } from './config.js';
import { pageManager } from './pageManager.js';

class Preloader {
  constructor() {
    this.imageCache = new Map();
  }

  preloadImage(src) {
    if (this.imageCache.has(src)) return Promise.resolve();
    
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        this.imageCache.set(src, true);
        resolve();
      };
      img.onerror = resolve; // don't block
      img.src = src;
    });
  }
  
  preloadAudio(src) {
    // Just create audio element to force browser to cache it
    return new Promise((resolve) => {
      const a = new Audio();
      a.oncanplaythrough = resolve;
      a.onerror = resolve;
      a.src = src;
      a.load();
      // Resolve anyway after a short timeout so we don't block forever
      setTimeout(resolve, 500);
    });
  }

  async preloadAdjacentPages(currentIndex) {
    const promises = [];
    
    // Preload next N pages and previous N pages
    for(let i = 1; i <= CONFIG.PRELOAD_ADJACENT; i++) {
      // Next
      const nextData = pageManager.getPageData(currentIndex + i);
      if (nextData) {
        promises.push(this.preloadImage(`${CONFIG.PAGES_PATH}${nextData.img}`));
        // Optionally preload first audio of next page
        // if(nextData.audio && nextData.audio.length > 0) {
        //   this.preloadAudio(`${CONFIG.AUDIO_PATH}${nextData.audio[0].file}`);
        // }
      }
      
      // Prev
      const prevData = pageManager.getPageData(currentIndex - i);
      if (prevData) {
        promises.push(this.preloadImage(`${CONFIG.PAGES_PATH}${prevData.img}`));
      }
    }
    
    await Promise.all(promises);
  }

  // Preload initial pages (used at startup)
  async initialPreload() {
    const promises = [];
    // Preload first 3 pages
    for (let i = 0; i < 3; i++) {
      const data = pageManager.getPageData(i);
      if (data) {
        promises.push(this.preloadImage(`${CONFIG.PAGES_PATH}${data.img}`));
      }
    }
    return Promise.all(promises);
  }
}

export const preloader = new Preloader();
