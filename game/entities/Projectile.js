class Projectile {
  constructor(scene, x, y, facing, damage, speed) {
    this.scene = scene;
    this.damage = damage;
    this.alive = true;
    this.facing = facing;

    // Direction vectors
    const dirs = {
      right: { vx: speed, vy: 0, angle: 0 },
      left:  { vx: -speed, vy: 0, angle: 180 },
      down:  { vx: 0, vy: speed, angle: 90 },
      up:    { vx: 0, vy: -speed, angle: -90 },
    };
    const dir = dirs[facing] || dirs.right;

    // Physics sprite
    this.image = scene.add.image(x, y, 'arrow').setScale(3).setDepth(15).setAngle(dir.angle);
    scene.physics.add.existing(this.image);
    this.image.body.setVelocity(dir.vx, dir.vy);
    this.image.body.setCollideWorldBounds(true);
    this.image.body.onWorldBounds = true;

    // Destroy on world bounds
    scene.physics.world.on('worldbounds', (body) => {
      if (body === this.image.body) this.destroy();
    });

    // Timeout safety
    scene.time.delayedCall(3000, () => this.destroy());
  }

  destroy() {
    if (!this.alive) return;
    this.alive = false;
    if (this.image) this.image.destroy();
  }

  update() {
    // Nothing needed - physics handles movement
  }
}
