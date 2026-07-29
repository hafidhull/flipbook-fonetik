import { CONFIG } from './config.js';
import { pageManager } from './pageManager.js';
import { audioManager } from './audioManager.js';
import { addRippleEffect } from './animation.js';

export class FlipbookEngine {
  constructor() {
    this.book = document.getElementById('book');
    this.pageCurrent = document.getElementById('pageCurrent');
    this.pageNext = document.getElementById('pageNext');
    this.flipShadow = document.getElementById('flipShadow');
    this.isAnimating = false;
    
    // Subscribe to page changes
    pageManager.onPageChange(this.handlePageChange.bind(this));
  }

  init() {
    this.renderPage(this.pageCurrent, pageManager.currentPage, true);
  }

  handlePageChange({ from, to, direction }) {
    if (direction === 'forward') {
      this.flipForward(from, to);
    } else if (direction === 'backward') {
      this.flipBackward(from, to);
    } else {
      this.directJump(to);
    }
  }

  renderPage(container, pageIndex, animate = false) {
    const data = pageManager.getPageData(pageIndex);
    if (!data) return;

    // Build HTML string for performance
    let html = `<img src="${CONFIG.PAGES_PATH}${data.img}" alt="Halaman ${pageIndex + 1}" draggable="false" />`;

    if (data.audio && data.audio.length > 0) {
      html += '<div class="audio-overlay">';
      data.audio.forEach((a, i) => {
        const left = a.x - a.w / 2;
        const top = a.y - a.h / 2;
        
        // Equalizer HTML snippet
        const eqHtml = `<div class="equalizer"><div class="eq-bar"></div><div class="eq-bar"></div><div class="eq-bar"></div></div>`;
        
        html += `<button class="audio-btn" 
          data-file="${a.file}" 
          data-label="${a.label}"
          aria-label="Putar suara ${a.label}"
          style="left:${left}%;top:${top}%;width:${a.w}%;height:${a.h}%"
          title="${a.label}"
          id="audio-btn-${pageIndex}-${i}">${eqHtml}</button>`;
      });
      html += '</div>';
    }

    container.innerHTML = html;
    
    if (animate) {
      container.classList.remove('page-enter');
      // Trigger reflow
      void container.offsetWidth;
      container.classList.add('page-enter');
    }

    // Attach event listeners to buttons
    container.querySelectorAll('.audio-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (this.isAnimating) return; // Prevent audio during flip
        
        addRippleEffect(e, btn);
        audioManager.play(btn, btn.dataset.file);
      });
    });
  }

  flipForward(fromIdx, toIdx) {
    this.isAnimating = true;
    
    // 1. Render the next page underneath
    this.renderPage(this.pageNext, toIdx);

    // 2. Create flip layer with current page content
    const flipLayer = document.createElement('div');
    flipLayer.className = 'page page-flip';
    this.renderPage(flipLayer, fromIdx);
    this.book.appendChild(flipLayer);

    // 3. Show shadow
    this.flipShadow.className = 'flip-shadow flip-shadow-forward show';

    // 4. Trigger animation using requestAnimationFrame for 60fps
    requestAnimationFrame(() => {
      flipLayer.classList.add('animating');
      requestAnimationFrame(() => {
        flipLayer.classList.add('flipped');
      });
    });

    // 5. Cleanup after animation
    setTimeout(() => {
      this.renderPage(this.pageCurrent, toIdx, true);
      flipLayer.remove();
      this.flipShadow.className = 'flip-shadow';
      this.isAnimating = false;
    }, CONFIG.FLIP_DURATION);
  }

  flipBackward(fromIdx, toIdx) {
    this.isAnimating = true;
    
    // 1. Render the previous page underneath
    this.renderPage(this.pageNext, toIdx);

    // 2. Create back-flip layer containing target page content
    const flipLayer = document.createElement('div');
    flipLayer.className = 'page page-back';
    this.renderPage(flipLayer, toIdx);
    this.book.appendChild(flipLayer);

    // 3. Show shadow
    this.flipShadow.className = 'flip-shadow flip-shadow-backward show';

    // 4. Trigger animation
    requestAnimationFrame(() => {
      flipLayer.classList.add('animating');
      requestAnimationFrame(() => {
        flipLayer.classList.add('flipped');
      });
    });

    // 5. Cleanup
    setTimeout(() => {
      this.renderPage(this.pageCurrent, toIdx, true);
      flipLayer.remove();
      this.flipShadow.className = 'flip-shadow';
      this.isAnimating = false;
    }, CONFIG.FLIP_DURATION);
  }

  directJump(toIdx) {
    this.renderPage(this.pageCurrent, toIdx, true);
  }
}
