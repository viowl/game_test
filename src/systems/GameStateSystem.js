export class GameStateSystem {
  constructor(totalTimeSeconds = 60) {
    this.totalTimeSeconds = totalTimeSeconds;
    this.elapsed = 0;
    this.state = 'menu';
  }

  start() {
    this.elapsed = 0;
    this.state = 'running';
  }

  setTotalTime(totalTimeSeconds) {
    this.totalTimeSeconds = totalTimeSeconds;
  }

  pause() {
    if (this.state === 'running') {
      this.state = 'paused';
    }
  }

  resume() {
    if (this.state === 'paused') {
      this.state = 'running';
    }
  }

  update(delta, playerDead) {
    if (this.state !== 'running') {
      return;
    }

    this.elapsed += delta;
    if (playerDead) {
      this.state = 'dead';
      return;
    }

    if (this.elapsed >= this.totalTimeSeconds) {
      this.state = 'completed';
    }
  }

  get remainingTime() {
    return Math.max(0, this.totalTimeSeconds - this.elapsed);
  }
}
