import { CONFIG } from './config.js';
import { audioManager } from './audioManager.js';

class PageManager {
  constructor() {
    this.currentPage = 0;
    this.totalPages = CONFIG.TOTAL_PAGES;
    this.pagesData = [];
    this.listeners = [];
    this.visitedPages = new Set();
  }

  async loadData() {
    try {
      const response = await fetch(CONFIG.DATA_PATH);
      if (!response.ok) throw new Error('Data fetch failed');
      const data = await response.json();
      this.pagesData = data.pages;
      console.log('Page data loaded successfully');
      
      // Load saved progress
      this.loadSavedState();
    } catch (error) {
      console.error('Error loading page data:', error);
      // Create empty mock data if fetch fails
      this.pagesData = Array.from({length: this.totalPages}, (_, i) => ({
        page: i + 1,
        img: \$($){i + 1}.png\,
        audio: []
      }));
    }, (_, i) => ({
        page: i + 1,
        img: `${i + 1}.png`,
        audio: []
      }));
    }
  }

  loadSavedState() {
    // Load last read page
    const savedPage = localStorage.getItem(CONFIG.STORAGE_KEYS.CURRENT_PAGE);
    if (savedPage !== null && parseInt(savedPage) >= 0 && parseInt(savedPage) < this.totalPages) {
      this.currentPage = parseInt(savedPage);
    }
    
    // Load visited pages for progress bar
    const savedProgress = localStorage.getItem(CONFIG.STORAGE_KEYS.PROGRESS);
    if (savedProgress) {
      try {
        const arr = JSON.parse(savedProgress);
        this.visitedPages = new Set(arr);
      } catch(e){}
    }
    this.visitedPages.add(this.currentPage);
  }

  saveState() {
    localStorage.setItem(CONFIG.STORAGE_KEYS.CURRENT_PAGE, this.currentPage);
    localStorage.setItem(CONFIG.STORAGE_KEYS.PROGRESS, JSON.stringify(Array.from(this.visitedPages)));
  }

  getPageData(index) {
    if (index >= 0 && index < this.totalPages) {
      return this.pagesData[index];
    }
    return null;
  }

  onPageChange(callback) {
    this.listeners.push(callback);
  }

  notifyListeners(oldPage, newPage, direction) {
    this.listeners.forEach(cb => cb({from: oldPage, to: newPage, direction}));
  }

  // Navigation commands
  goToPage(index, direction = 'none') {
    if (index < 0 || index >= this.totalPages || index === this.currentPage) return false;
    
    console.log(`Navigating to Page: ${index + 1}`);
    
    // Stop any playing audio immediately when page changes
    audioManager.stop();
    
    const oldPage = this.currentPage;
    this.currentPage = index;
    
    this.visitedPages.add(index);
    this.saveState();
    
    this.notifyListeners(oldPage, index, direction);
    return true;
  }

  nextPage() {
    if (this.currentPage < this.totalPages - 1) {
      return this.goToPage(this.currentPage + 1, 'forward');
    }
    return false;
  }

  prevPage() {
    if (this.currentPage > 0) {
      return this.goToPage(this.currentPage - 1, 'backward');
    }
    return false;
  }
  
  getProgressPercentage() {
    return Math.round((this.visitedPages.size / this.totalPages) * 100);
  }
}

export const pageManager = new PageManager();

