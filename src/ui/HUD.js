export class HUD {
  constructor() {
    this.healthFill = document.getElementById('health-fill');
    this.healthText = document.getElementById('health-text');
    this.timerText = document.getElementById('timer-text');
    this.levelText = document.getElementById('level-text');

    this.overlay = document.getElementById('overlay');
    this.overlayTitle = document.getElementById('overlay-title');
    this.overlayMessage = document.getElementById('overlay-message');
    this.overlayButton = document.getElementById('overlay-button');
  }

  onOverlayButton(handler) {
    this.overlayButton.addEventListener('click', handler);
  }

  updateHealth(current, max) {
    const pct = Math.max(0, Math.min(100, (current / max) * 100));
    this.healthFill.style.width = `${pct}%`;
    this.healthText.textContent = `${Math.ceil(current)}`;
  }

  updateTime(remainingSeconds) {
    this.timerText.textContent = `${remainingSeconds.toFixed(1)}s`;
  }

  updateLevel(currentLevel, totalLevels) {
    this.levelText.textContent = `${currentLevel}/${totalLevels}`;
  }

  showStart() {
    this.overlay.classList.add('visible');
    this.overlayTitle.textContent = 'Night Siege';
    this.overlayMessage.textContent = 'Survive 3 levels. Click start, then click game to lock mouse.';
    this.overlayButton.textContent = 'Start';
  }

  showDeath() {
    this.overlay.classList.add('visible');
    this.overlayTitle.textContent = 'You Were Taken';
    this.overlayMessage.textContent = 'The creature got too close. Try again.';
    this.overlayButton.textContent = 'Restart';
  }

  showWin() {
    this.overlay.classList.add('visible');
    this.overlayTitle.textContent = 'Dawn Broke';
    this.overlayMessage.textContent = 'You survived this night. For now.';
    this.overlayButton.textContent = 'Play Again';
  }

  showPause() {
    this.overlay.classList.add('visible');
    this.overlayTitle.textContent = 'Paused';
    this.overlayMessage.textContent = 'Press Esc to resume or click Resume.';
    this.overlayButton.textContent = 'Resume';
  }

  showLevelComplete(levelNumber, nextLevelNumber) {
    this.overlay.classList.add('visible');
    this.overlayTitle.textContent = `Level ${levelNumber} Cleared`;
    this.overlayMessage.textContent = `Night deepens. Prepare for level ${nextLevelNumber}.`;
    this.overlayButton.textContent = 'Next Level';
  }

  hideOverlay() {
    this.overlay.classList.remove('visible');
  }
}
