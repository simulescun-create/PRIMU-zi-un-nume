class StoryScene extends Phaser.Scene {
  constructor() { super({ key: 'StoryScene' }); }

  create() {
    const W = this.scale.width, H = this.scale.height;
    this.add.rectangle(W/2, H/2, W, H, 0x000000);

    const lines = [
      { text: '⚔  CRONICĂ DIN VALAHIA  ⚔', size: 44, color: '#d4a820', delay: 500 },
      { text: '', size: 20, color: '#aaa', delay: 1200 },
      { text: 'Ești Sir Dragomir, cavalerul care a luptat în o mie de bătălii.', size: 28, color: '#e8d8b0', delay: 1800 },
      { text: 'Ultima ta luptă te-a lăsat fără cunoștință...', size: 28, color: '#e8d8b0', delay: 3000 },
      { text: '', size: 20, color: '#aaa', delay: 4200 },
      { text: 'La trezire, te afli în Valahia — Principatul lui Vlad Țepeș.', size: 28, color: '#e8d8b0', delay: 4800 },
      { text: 'Dar ceva este ÎNGROZITOR de diferit...', size: 32, color: '#cc3030', delay: 6200 },
      { text: '', size: 20, color: '#aaa', delay: 7500 },
      { text: 'NU există steaguri românești. NU există impărat.', size: 26, color: '#c0a880', delay: 8000 },
      { text: 'Regatul a fost INVADAT de... Brainroturi Italiene.', size: 30, color: '#e04040', delay: 9500 },
      { text: '', size: 20, color: '#aaa', delay: 10800 },
      { text: '🦈 TRALALELO TRALALA rătăcește prin sat.', size: 26, color: '#4080ff', delay: 11200 },
      { text: '🪵 TUNG TUNG SAHUR controlează minele.', size: 26, color: '#c07830', delay: 12400 },
      { text: '🐊 BOMBARDIRO CROCODILO asediează castelul.', size: 26, color: '#308040', delay: 13600 },
      { text: '', size: 20, color: '#aaa', delay: 14800 },
      { text: 'VLAD ȚEPEȘ este captiv în turnul castelului...', size: 30, color: '#aa0020', delay: 15200 },
      { text: 'El are un singur mesaj pentru tine:', size: 26, color: '#c0a880', delay: 16500 },
      { text: '', size: 20, color: '#aaa', delay: 17500 },
      { text: '"Eliberează-mă și le trag în ȚEAPĂ pe toate!"', size: 34, color: '#d4a820', delay: 18000 },
      { text: '', size: 20, color: '#aaa', delay: 20000 },
      { text: 'Valahia are nevoie de tine, Cavaler.', size: 28, color: '#e8d8b0', delay: 20500 },
      { text: 'ÎN LUPTĂ! ⚔', size: 42, color: '#e04020', delay: 22000 },
    ];

    let yPos = H * 0.08;
    lines.forEach((line) => {
      const txt = this.add.text(W/2, yPos, line.text, {
        fontFamily: line.text.startsWith('⚔') ? "'Cinzel Decorative', serif" : "'Cinzel', serif",
        fontSize: `${line.size}px`,
        color: line.color,
        align: 'center',
        wordWrap: { width: W * 0.85 },
        stroke: '#000000',
        strokeThickness: line.size > 30 ? 4 : 2,
      }).setOrigin(0.5, 0).setAlpha(0);

      this.time.delayedCall(line.delay, () => {
        this.tweens.add({ targets: txt, alpha: 1, duration: 600, ease: 'Power2' });
      });

      yPos += line.size * 1.6 + 8;
    });

    // Skip / continue button after 5s
    const skipBtn = this.add.text(W - 40, H - 40, '[ Apasă SPACE sau CLICK pentru a continua ]', {
      fontFamily: 'Cinzel, serif', fontSize: '20px', color: '#605040'
    }).setOrigin(1, 1).setAlpha(0);

    this.time.delayedCall(5000, () => {
      this.tweens.add({ targets: skipBtn, alpha: 1, duration: 800 });
    });

    const proceed = () => {
      this.cameras.main.fade(800, 0, 0, 0);
      this.time.delayedCall(800, () => this.scene.start('WorldScene'));
    };

    this.input.keyboard.once('keydown-SPACE', proceed);
    this.input.once('pointerdown', proceed);

    // Auto-advance after full story
    this.time.delayedCall(24000, proceed);
  }
}
