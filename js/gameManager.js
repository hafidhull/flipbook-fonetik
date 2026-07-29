/**
 * GameManager Scaffold
 * Digunakan untuk integrasi permainan interaktif ke depannya
 * tanpa mengganggu core flipbook
 */

export class Game {
  constructor(name) {
    this.name = name;
    this.score = 0;
    this.isStarted = false;
  }

  init() {
    console.log(`[Game] ${this.name} initialized`);
  }

  start() {
    this.isStarted = true;
    console.log(`[Game] ${this.name} started`);
  }

  pause() {
    console.log(`[Game] ${this.name} paused`);
  }

  resume() {
    console.log(`[Game] ${this.name} resumed`);
  }

  end() {
    this.isStarted = false;
    console.log(`[Game] ${this.name} ended with score: ${this.score}`);
    return this.score;
  }

  getScore() {
    return this.score;
  }
}

class GameManager {
  constructor() {
    this.games = new Map();
    this.activeGame = null;
  }

  registerGame(name, gameInstance) {
    this.games.set(name, gameInstance);
    gameInstance.init();
    console.log(`[GameManager] Registered game: ${name}`);
  }

  startGame(name) {
    if (this.activeGame) {
      this.activeGame.pause();
    }
    
    const game = this.games.get(name);
    if (game) {
      this.activeGame = game;
      game.start();
    } else {
      console.warn(`[GameManager] Game not found: ${name}`);
    }
  }

  endActiveGame() {
    if (this.activeGame) {
      this.activeGame.end();
      this.activeGame = null;
    }
  }
}

export const gameManager = new GameManager();
