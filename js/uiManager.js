import { CONFIG } from './config.js';
import { pageManager } from './pageManager.js';
import { audioManager } from './audioManager.js';

class UIManager {
  constructor() {
    this.toastContainer = document.getElementById('toastContainer');
    this.btnPrev = document.getElementById('btnPrev');
    this.btnNext = document.getElementById('btnNext');
    this.btnHome = document.getElementById('btnHome');
    this.pageIndicator = document.getElementById('pageIndicator');
    this.dotsContainer = document.getElementById('dotsContainer');
    this.progressBarFill = document.getElementById('progressBarFill');
    this.progressText = document.getElementById('progressText');
    
    // Additional UI features
    this.btnDarkMode = document.getElementById('btnDarkMode');
    this.btnFullscreen = document.getElementById('btnFullscreen');
    this.btnBookmark = document.getElementById('btnBookmark');
    
    // Zoom
    this.btnZoomIn = document.getElementById('btnZoomIn');
    this.btnZoomOut = document.getElementById('btnZoomOut');
    this.bookWrapper = document.getElementById('bookWrapper');
    this.currentZoomIndex = 0;
    
    // Sidebar
    this.btnSidebar = document.getElementById('btnSidebar');
    this.btnCloseSidebar = document.getElementById('btnCloseSidebar');
    this.sidebar = document.getElementById('sidebar');
    this.sidebarOverlay = document.getElementById('sidebarOverlay');
    this.tocContent = document.getElementById('tocContent');
    
    // Dropdown audio speed
    this.btnAudioSpeed = document.getElementById('btnAudioSpeed');
    this.audioSpeedMenu = document.getElementById('audioSpeedMenu');
    
    // State
    this.bookmarks = new Set(JSON.parse(localStorage.getItem(CONFIG.STORAGE_KEYS.BOOKMARKS)) || []);
    
    this.initEvents();
  }

  init() {
    this.buildDots();
    this.buildTOC();
    this.updateControls();
    this.updateProgress();
    
    // Apply saved Dark Mode
    const isDark = localStorage.getItem(CONFIG.STORAGE_KEYS.DARK_MODE) === 'true';
    if (isDark) document.body.classList.add('dark-mode');
    
    // Subscribe to page changes
    pageManager.onPageChange(this.handlePageChange.bind(this));
  }

  handlePageChange({ to }) {
    this.updateControls();
    this.updateDots(to);
    this.updateProgress();
    this.updateBookmarkIcon();
    this.updateTOCActive(to);
  }

  updateControls() {
    this.btnPrev.disabled = pageManager.currentPage <= 0;
    this.btnNext.disabled = pageManager.currentPage >= pageManager.totalPages - 1;
    this.pageIndicator.textContent = `${pageManager.currentPage + 1} / ${pageManager.totalPages}`;
  }

  updateProgress() {
    const p = pageManager.getProgressPercentage();
    this.progressBarFill.style.width = `${p}%`;
    this.progressText.textContent = `${p}%`;
  }

  // Toast Notification
  showToast(message, duration = 3000) {
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    this.toastContainer.appendChild(toast);
    
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(100px) translateX(-50%)';
      toast.style.transition = 'all 0.3s ease';
      setTimeout(() => toast.remove(), 300);
    }, duration);
  }

  // Dots
  buildDots() {
    let html = '';
    for (let i = 0; i < pageManager.totalPages; i++) {
      html += `<button class="dot${i === pageManager.currentPage ? ' active' : ''}" data-page="${i}" aria-label="Halaman ${i + 1}"></button>`;
    }
    this.dotsContainer.innerHTML = html;
    
    this.dotsContainer.querySelectorAll('.dot').forEach(dot => {
      dot.addEventListener('click', () => {
        const target = parseInt(dot.dataset.page);
        if (target !== pageManager.currentPage) {
          pageManager.goToPage(target, target > pageManager.currentPage ? 'forward' : 'backward');
        }
      });
    });
  }

  updateDots(currentIndex) {
    this.dotsContainer.querySelectorAll('.dot').forEach((dot, i) => {
      dot.classList.toggle('active', i === currentIndex);
    });
  }

  // TOC
  buildTOC() {
    let html = '';
    for (let i = 0; i < pageManager.totalPages; i++) {
      const p = pageManager.getPageData(i);
      if(p) {
        // Use lazy loading for TOC images if performance is an issue, here we just load
        html += `
          <div class="toc-item${i === pageManager.currentPage ? ' active' : ''}" data-page="${i}">
            <img src="${CONFIG.PAGES_PATH}${p.img}" alt="Page ${i+1}" loading="lazy"/>
            <span class="page-num">${i + 1}</span>
          </div>`;
      }
    }
    this.tocContent.innerHTML = html;
    
    this.tocContent.querySelectorAll('.toc-item').forEach(item => {
      item.addEventListener('click', () => {
        const target = parseInt(item.dataset.page);
        this.closeSidebar();
        if (target !== pageManager.currentPage) {
          pageManager.goToPage(target, target > pageManager.currentPage ? 'forward' : 'backward');
        }
      });
    });
  }

  updateTOCActive(currentIndex) {
    this.tocContent.querySelectorAll('.toc-item').forEach((item, i) => {
      item.classList.toggle('active', i === currentIndex);
    });
  }

  // Sidebar controls
  openSidebar() {
    this.sidebar.classList.add('open');
    this.sidebarOverlay.classList.add('show');
  }
  
  closeSidebar() {
    this.sidebar.classList.remove('open');
    this.sidebarOverlay.classList.remove('show');
  }

  // Bookmark controls
  toggleBookmark() {
    const cp = pageManager.currentPage;
    if (this.bookmarks.has(cp)) {
      this.bookmarks.delete(cp);
      this.showToast('Bookmark dihapus');
    } else {
      this.bookmarks.add(cp);
      this.showToast('Halaman ditandai');
    }
    localStorage.setItem(CONFIG.STORAGE_KEYS.BOOKMARKS, JSON.stringify(Array.from(this.bookmarks)));
    this.updateBookmarkIcon();
  }

  updateBookmarkIcon() {
    if (this.bookmarks.has(pageManager.currentPage)) {
      this.btnBookmark.style.color = '#f1c40f'; // yellow/gold
      this.btnBookmark.querySelector('path').setAttribute('fill', 'currentColor');
    } else {
      this.btnBookmark.style.color = '';
      this.btnBookmark.querySelector('path').setAttribute('fill', 'none');
    }
  }

  // Zoom
  setZoom(delta) {
    this.currentZoomIndex += delta;
    if (this.currentZoomIndex < 0) this.currentZoomIndex = 0;
    if (this.currentZoomIndex >= CONFIG.ZOOM_LEVELS.length) this.currentZoomIndex = CONFIG.ZOOM_LEVELS.length - 1;
    
    const scale = CONFIG.ZOOM_LEVELS[this.currentZoomIndex];
    this.bookWrapper.style.transform = `scale(${scale})`;
  }

  // Fullscreen
  toggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  }

  // Events Wiring
  initEvents() {
    this.btnNext.addEventListener('click', () => pageManager.nextPage());
    this.btnPrev.addEventListener('click', () => pageManager.prevPage());
    this.btnHome.addEventListener('click', () => {
      if(pageManager.currentPage !== 0) pageManager.goToPage(0, 'backward');
    });

    this.btnDarkMode.addEventListener('click', () => {
      document.body.classList.toggle('dark-mode');
      const isDark = document.body.classList.contains('dark-mode');
      localStorage.setItem(CONFIG.STORAGE_KEYS.DARK_MODE, isDark);
    });

    this.btnFullscreen.addEventListener('click', () => this.toggleFullscreen());
    
    document.addEventListener('fullscreenchange', () => {
      document.getElementById('app').classList.toggle('fullscreen', !!document.fullscreenElement);
    });

    this.btnSidebar.addEventListener('click', () => this.openSidebar());
    this.btnCloseSidebar.addEventListener('click', () => this.closeSidebar());
    this.sidebarOverlay.addEventListener('click', () => this.closeSidebar());

    this.btnBookmark.addEventListener('click', () => this.toggleBookmark());

    this.btnZoomIn.addEventListener('click', () => this.setZoom(1));
    this.btnZoomOut.addEventListener('click', () => this.setZoom(-1));
    
    // Audio Speed Dropdown
    this.btnAudioSpeed.addEventListener('click', (e) => {
      e.stopPropagation();
      this.audioSpeedMenu.parentElement.classList.toggle('show');
    });
    
    document.addEventListener('click', () => {
      this.audioSpeedMenu.parentElement.classList.remove('show');
    });
    
    this.audioSpeedMenu.querySelectorAll('button').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const speed = parseFloat(e.target.dataset.speed);
        audioManager.setSpeed(speed);
        
        this.audioSpeedMenu.querySelectorAll('button').forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');
        
        this.showToast(`Kecepatan audio: ${speed}x`);
      });
    });
  }
}

export const uiManager = new UIManager();
export const showToast = uiManager.showToast.bind(uiManager);
