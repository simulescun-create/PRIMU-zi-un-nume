const config = {
  type: Phaser.AUTO,
  width: 1920,
  height: 1080,
  parent: 'game-container',
  backgroundColor: '#0a0a0f',
  pixelArt: true,
  roundPixels: true,
  physics: {
    default: 'arcade',
    arcade: { gravity: { y: 0 }, debug: false }
  },
  scene: [BootScene, MenuScene, StoryScene, WorldScene, BossScene, UIScene]
};

window.GAME = new Phaser.Game(config);

// Global game state
window.GameState = {
  playerHP: 100,
  playerMaxHP: 100,
  playerATK: 25,
  playerDEF: 10,
  playerLevel: 1,
  playerXP: 0,
  bossesDefeated: [],
  currentBoss: null,
  bossHP: 0,
  bossMaxHP: 0,
  inventory: ['sabie_ruginita'],
  equippedWeapon: 'sabie_ruginita',
};

window.GameWeapons = {
  'sabie_ruginita': { name: 'Sabie Ruginită', type: 'melee', damageMult: 1, cooldown: 500 },
  'arc_inceput': { name: 'Arc de Început', type: 'ranged', damageMult: 0.8, cooldown: 600, speed: 400 },
  'bata_tung_tung': { name: 'Bâta lui Tung Tung', type: 'melee', damageMult: 2.5, cooldown: 700 }
};
