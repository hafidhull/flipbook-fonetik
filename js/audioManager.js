import { CONFIG } from './config.js';
import { showToast } from './uiManager.js';

class AudioManager {
  constructor() {
    // Gunakan satu instance Audio untuk menghemat memori dan menghindari audio tumpang tindih
    this.audioEl = new Audio();
    this.audioEl.preload = 'auto';
    this.currentPlayingBtn = null;
    this.currentFile = null;
    this.speed = parseFloat(localStorage.getItem(CONFIG.STORAGE_KEYS.AUDIO_SPEED)) || 1.0;
    
    // Bind events
    this.audioEl.onended = this.handleEnded.bind(this);
    this.audioEl.onerror = this.handleError.bind(this);
    this.audioEl.onplay = () => console.log(`Audio Started: ${this.currentFile}`);
    this.audioEl.onpause = () => console.log(`Audio Paused: ${this.currentFile}`);
  }

  /**
   * Main fungsi untuk play audio
   * @param {HTMLElement} btn - Button element yang ditekan (untuk UI)
   * @param {string} file - Nama file mp3
   */
  play(btn, file) {
    // Jika tombol yang sama ditekan dua kali, stop
    if (this.currentPlayingBtn === btn && !this.audioEl.paused) {
      this.stop();
      return;
    }

    this.stop(); // Hentikan audio sebelumnya
    
    this.currentPlayingBtn = btn;
    this.currentFile = file;
    
    if (btn) btn.classList.add('playing');

    const src = `${CONFIG.AUDIO_PATH}${file}`;
    this.audioEl.src = src;
    this.audioEl.playbackRate = this.speed;
    
    console.log(`Audio Loading: ${file}`);
    
    this.audioEl.play().catch(e => {
      console.warn('Audio play failed', e);
      if (this.currentPlayingBtn) {
        this.currentPlayingBtn.classList.remove('playing');
        this.currentPlayingBtn = null;
      }
    });
  }

  pause() {
    this.audioEl.pause();
  }

  resume() {
    if (this.currentFile && this.audioEl.paused) {
      this.audioEl.play().catch(() => {});
    }
  }

  stop() {
    if (!this.audioEl.paused) {
      try { 
        this.audioEl.pause(); 
        this.audioEl.currentTime = 0; 
      } catch (e) {}
    }
    
    if (this.currentPlayingBtn) {
      this.currentPlayingBtn.classList.remove('playing');
      this.currentPlayingBtn = null;
      console.log(`Audio Stopped: ${this.currentFile}`);
    }
  }

  handleEnded() {
    console.log(`Audio Finished: ${this.currentFile}`);
    if (this.currentPlayingBtn) {
      this.currentPlayingBtn.classList.remove('playing');
      this.currentPlayingBtn = null;
    }
  }

  handleError() {
    console.error(`Audio Error: ${this.currentFile}`);
    showToast('Audio belum tersedia');
    if (this.currentPlayingBtn) {
      this.currentPlayingBtn.classList.remove('playing');
      this.currentPlayingBtn = null;
    }
  }

  setSpeed(speed) {
    this.speed = speed;
    this.audioEl.playbackRate = speed;
    localStorage.setItem(CONFIG.STORAGE_KEYS.AUDIO_SPEED, speed);
    console.log(`Audio Speed set to: ${speed}x`);
  }
}

export const audioManager = new AudioManager();
