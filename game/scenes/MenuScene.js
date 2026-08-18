class MenuScene extends Phaser.Scene {
  constructor() { super({ key: 'MenuScene' }); }

  create() {
    const W = this.scale.width, H = this.scale.height;

    // ── Background image
    const bg = this.add.image(W/2, H/2, 'menu_bg');
    // Ensure the image covers the screen
    const scaleX = W / bg.width;
    const scaleY = H / bg.height;
    const scale = Math.max(scaleX, scaleY);
    bg.setScale(scale);

    // Vignette / overlay for readability
    const overlay = this.add.graphics();
    overlay.fillStyle(0x000000, 0.4);
    overlay.fillRect(0, 0, W, H);
    
    // Top-to-bottom gradient overlay for text
    const grad = this.add.graphics();
    grad.fillGradientStyle(0x000000, 0x000000, 0x000000, 0x000000, 0.8, 0.8, 0, 0);
    grad.fillRect(0, 0, W, H * 0.4);

    // Fog / mist at base to blend with UI
    const fog = this.add.graphics();
    fog.fillStyle(0x0a0a0f, 0.6);
    fog.fillRect(0, H*0.65, W, H*0.35);
    fog.fillStyle(0x0a0a0f, 0.3);
    fog.fillRect(0, H*0.60, W, H*0.05);

    // ── Title
    const titleShadow = this.add.text(W/2+4, H*0.18+4, 'THE BATTLE OF THE', {
      fontFamily: "'Cinzel Decorative', serif",
      fontSize: '58px', color: '#0a0a0f',
    }).setOrigin(0.5);

    const title1 = this.add.text(W/2, H*0.18, 'THE BATTLE OF THE', {
      fontFamily: "'Cinzel Decorative', serif",
      fontSize: '58px', color: '#e2cc80',
      stroke: '#3a2000', strokeThickness: 4,
    }).setOrigin(0.5);

    const title2 = this.add.text(W/2, H*0.18 + 80, 'BRAINROT', {
      fontFamily: "'Cinzel Decorative', serif",
      fontSize: '96px', color: '#ffea90',
      stroke: '#502a00', strokeThickness: 8,
      shadow: { offsetX: 0, offsetY: 0, color: '#ffcc00', blur: 15, stroke: true, fill: true }
    }).setOrigin(0.5);
    
    this.tweens.add({
      targets: [title2], scaleX: 1.03, scaleY: 1.03,
      duration: 1500, yoyo: true, repeat: -1, ease: 'Sine.inOut'
    });

    const subtitle = this.add.text(W/2, H*0.18 + 165, '⚔  Regatul Valahiei te cheamă, Cavaler  ⚔', {
      fontFamily: "'Cinzel', serif",
      fontSize: '26px', color: '#c0b090',
      shadow: { offsetX: 2, offsetY: 2, color: '#000', blur: 4, fill: true }
    }).setOrigin(0.5).setAlpha(0.9);

    // ── Buttons
    // Center aligned buttons but lower down
    const startY = H * 0.65;
    this.createButton(W/2, startY, 'ÎNCEPE AVENTURA', 0x902020, () => this.scene.start('StoryScene'));
    this.createButton(W/2, startY + 95, 'CONTINUĂ', 0x206030, () => this.scene.start('WorldScene'));
    this.createButton(W/2, startY + 190, 'IEȘI', 0x303030, () => window.close());

    // Version
    this.add.text(W - 20, H - 20, 'v0.1.1 — Valahia Build', {
      fontFamily: 'Cinzel, serif', fontSize: '16px', color: '#807060',
      shadow: { offsetX: 1, offsetY: 1, color: '#000', blur: 2, fill: true }
    }).setOrigin(1, 1);

    // ── Entrance animation
    title1.setAlpha(0); title2.setAlpha(0); subtitle.setAlpha(0);
    this.tweens.add({ targets: [title1, title2], alpha: 1, duration: 1500, ease: 'Power2', delay: 200 });
    this.tweens.add({ targets: subtitle, alpha: 0.9, duration: 2000, delay: 800 });
    
    // Fade in scene
    this.cameras.main.fadeIn(1000, 0, 0, 0);
  }

  createButton(x, y, text, color, callback) {
    const btnContainer = this.add.container(x, y);
    const W = 420, H = 70;

    const bgRect = this.add.graphics();
    
    const draw = (hover) => {
      bgRect.clear();
      // Glassmorphism/Dark overlay effect for button
      bgRect.fillStyle(0x0a0a0f, hover ? 0.9 : 0.7);
      bgRect.fillRoundedRect(-W/2, -H/2, W, H, 12);
      
      // Accent line (left side or border)
      bgRect.lineStyle(hover ? 4 : 2, hover ? 0xffd700 : 0xa08040, 1);
      bgRect.strokeRoundedRect(-W/2, -H/2, W, H, 12);
      
      if (hover) {
        // Inner glow or accent
        bgRect.fillStyle(color, 0.3);
        bgRect.fillRoundedRect(-W/2, -H/2, W, H, 12);
      }
    };

    draw(false);

    const label = this.add.text(0, 0, text, {
      fontFamily: "'Cinzel', serif",
      fontSize: '28px',
      color: '#fff8e0',
      shadow: { offsetX: 1, offsetY: 1, color: '#000', blur: 2, fill: true }
    }).setOrigin(0.5);

    btnContainer.add([bgRect, label]);

    const zone = this.add.zone(0, 0, W, H).setInteractive({ useHandCursor: true });
    btnContainer.add(zone);

    zone.on('pointerover', () => { 
      draw(true); 
      this.tweens.add({ targets: btnContainer, scaleX: 1.05, scaleY: 1.05, duration: 150, ease: 'Power2' });
    });
    
    zone.on('pointerout', () => { 
      draw(false); 
      this.tweens.add({ targets: btnContainer, scaleX: 1, scaleY: 1, duration: 150, ease: 'Power2' });
    });
    
    zone.on('pointerdown', () => {
      this.cameras.main.fade(500, 0, 0, 0);
      this.time.delayedCall(500, callback);
    });
  }
}
