export class HealthSystem {
  constructor(player) {
    this.player = player;
    this.damagePerSecond = 18;
  }

  reset() {
    this.player.reset();
  }

  update(delta, enemyDistances, attackDistances, attackDamageScales, activeCount = enemyDistances.length) {
    let attackers = 0;
    let weightedAttackers = 0;
    for (let i = 0; i < activeCount; i += 1) {
      if (enemyDistances[i] <= attackDistances[i]) {
        attackers += 1;
        weightedAttackers += attackDamageScales[i] ?? 1;
      }
    }

    if (attackers === 0) {
      return 0;
    }

    const damage = this.damagePerSecond * delta * weightedAttackers;
    this.player.takeDamage(damage);
    return damage;
  }
}
