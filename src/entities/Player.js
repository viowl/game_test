export class Player {
  constructor(maxHealth = 100) {
    this.maxHealth = maxHealth;
    this.health = maxHealth;
  }

  reset() {
    this.health = this.maxHealth;
  }

  takeDamage(amount) {
    this.health = Math.max(0, this.health - amount);
    return this.health;
  }

  get isDead() {
    return this.health <= 0;
  }
}
