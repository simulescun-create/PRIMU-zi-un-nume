class BootScene extends Phaser.Scene {
  constructor() { super({ key: 'BootScene' }); }

  preload() {
    // Load external assets
    this.load.image('menu_bg', 'game/assets/main_menu_bg.png');

    // Generate all sprites programmatically
    SpriteGen.generateAll(this);

    // Loading screen
    const { width, height } = this.scale;
    this.add.rectangle(width/2, height/2, width, height, 0x0a0a0f);

    const title = this.add.text(width/2, height/2 - 40, 'THE BATTLE OF THE BRAINROT', {
      fontFamily: 'Cinzel Decorative, serif',
      fontSize: '42px',
      color: '#d4a820',
      stroke: '#3a1a00',
      strokeThickness: 6,
    }).setOrigin(0.5);

    const loadText = this.add.text(width/2, height/2 + 40, 'Se încarcă Valahia...', {
      fontFamily: 'Cinzel, serif',
      fontSize: '22px',
      color: '#a09070',
    }).setOrigin(0.5);

    // Pulsing effect
    this.tweens.add({
      targets: loadText,
      alpha: 0.2,
      duration: 800,
      yoyo: true,
      repeat: -1,
    });

    // Animated title color
    this.tweens.add({
      targets: title,
      duration: 1500,
      yoyo: true,
      repeat: -1,
      onUpdate: (tween) => {
        const v = tween.getValue();
        const r = Math.floor(212 + (255-212)*v);
        const g = Math.floor(168 + (200-168)*v);
        const b = Math.floor(32 + (80-32)*v);
        title.setColor(`rgb(${r},${g},${b})`);
      }
    });
  }

  create() {
    // Set up animation frames for spritesheets that use canvas textures
    // (Canvas textures don't auto-get frames, we handle in entities)

    this.time.delayedCall(2000, () => {
      this.scene.start('MenuScene');
    });
  }
}
