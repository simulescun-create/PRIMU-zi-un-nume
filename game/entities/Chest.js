class Chest extends Phaser.GameObjects.Container {
  constructor(scene, x, y, itemKey) {
    super(scene, x, y);
    scene.add.existing(this);

    this.itemKey = itemKey;
    this.isOpen = false;

    // Chest Sprite
    this.sprite = scene.add.image(0, 0, 'chest').setScale(3);
    this.add(this.sprite);

    // Interaction Prompt
    this.prompt = scene.add.text(0, -30, '[E]', {
      fontFamily: 'Cinzel,serif', fontSize: '14px', color: '#ffff80',
      stroke: '#000', strokeThickness: 2,
    }).setOrigin(0.5).setAlpha(0);
    this.add(this.prompt);

    // Physics
    scene.physics.add.existing(this);
    this.body.setSize(48, 36);
    this.body.setImmovable(true);
    
    // Add to static obstacles if possible
    if (scene.staticObstacles) {
      scene.staticObstacles.add(this);
    }
  }

  update(player, eKey) {
    if (this.isOpen) return;

    const dist = Phaser.Math.Distance.Between(this.x, this.y, player.body.x, player.body.y);
    const canInteract = dist < 80;
    this.prompt.setAlpha(canInteract ? 1 : 0);

    if (canInteract && Phaser.Input.Keyboard.JustDown(eKey)) {
      this.openChest();
    }
  }

  openChest() {
    if (this.isOpen) return;
    this.isOpen = true;
    this.prompt.destroy();
    
    // Change sprite
    this.sprite.setTexture('chest_open');

    // Give Item
    const gs = window.GameState;
    if (!gs.inventory.includes(this.itemKey)) {
      gs.inventory.push(this.itemKey);
    }
    gs.equippedWeapon = this.itemKey;

    const wData = window.GameWeapons[this.itemKey];
    const wName = wData ? wData.name : this.itemKey;

    // Show loot popup
    const popup = this.scene.add.text(this.x, this.y - 40, `Obținut: ${wName}!`, {
      fontFamily: 'Cinzel Decorative,serif', fontSize: '18px', color: '#ffd700',
      stroke: '#000', strokeThickness: 3
    }).setOrigin(0.5).setDepth(100);

    this.scene.tweens.add({
      targets: popup,
      y: this.y - 80,
      alpha: 0,
      duration: 2500,
      onComplete: () => popup.destroy()
    });
    
    // Particle effect
    for (let i = 0; i < 8; i++) {
      const p = this.scene.add.circle(this.x, this.y, 4, 0xffd700, 1).setDepth(20);
      const angle = Math.random() * Math.PI * 2;
      const speed = 40 + Math.random() * 60;
      this.scene.tweens.add({
        targets: p,
        x: this.x + Math.cos(angle)*speed,
        y: this.y + Math.sin(angle)*speed,
        alpha: 0,
        duration: 600 + Math.random()*400,
        onComplete: ()=>p.destroy()
      });
    }
  }
}
