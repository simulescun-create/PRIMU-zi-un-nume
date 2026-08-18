class UIScene extends Phaser.Scene {
  constructor() { super({ key: 'UIScene' }); }

  create() {
    const W = 1920, H = 1080;
    this.gs = window.GameState;

    // ── HP Bar (bottom-left, parchment style) ──────────────
    // Background panel
    this.hpPanel = this.add.graphics().setDepth(100).setScrollFactor(0);
    this.drawHPPanel();

    // HP label
    this.hpLabel = this.add.text(40, H - 88, '❤ VIAȚĂ', {
      fontFamily:'Cinzel,serif', fontSize:'16px', color:'#d4a820',
      stroke:'#000', strokeThickness:2
    }).setScrollFactor(0).setDepth(101);

    // HP value text
    this.hpValue = this.add.text(40, H - 42, `${this.gs.playerHP} / ${this.gs.playerMaxHP}`, {
      fontFamily:'Cinzel,serif', fontSize:'16px', color:'#ffffff',
      stroke:'#000', strokeThickness:2
    }).setScrollFactor(0).setDepth(101);

    // HP bar
    this.hpBarBg = this.add.rectangle(130, H - 52, 200, 16, 0x330000)
      .setScrollFactor(0).setDepth(101).setOrigin(0, 0.5);
    this.hpBarBg.setStrokeStyle(1, 0xaa2020);
    this.hpBarFill = this.add.rectangle(130, H - 52, 200, 16, 0xcc2020)
      .setScrollFactor(0).setDepth(102).setOrigin(0, 0.5);

    // ── Level / XP ──────────────────────────────────────────
    this.lvlText = this.add.text(40, H - 118, `⚔ NIVEL ${this.gs.playerLevel}`, {
      fontFamily:'Cinzel Decorative,serif', fontSize:'18px', color:'#d4a820',
      stroke:'#000', strokeThickness:3
    }).setScrollFactor(0).setDepth(101);

    // ── Bosses defeated indicator (top-right) ──────────────
    this.bossTracker = this.add.text(W - 40, 20,
      this.getBossTrackerText(),
      { fontFamily:'Cinzel,serif', fontSize:'18px', color:'#c8a060',
        stroke:'#000', strokeThickness:3, align:'right' }
    ).setOrigin(1, 0).setScrollFactor(0).setDepth(101);

    // ── Controls hint (very bottom center) ─────────────────
    this.add.text(W/2, H - 18,
      'WASD: Mișcare   SPACE/Click: Atac   E: Interacțiune   Q: Schimbă Arma',
      { fontFamily:'Cinzel,serif', fontSize:'14px', color:'#605040', stroke:'#000', strokeThickness:1 }
    ).setOrigin(0.5, 1).setScrollFactor(0).setDepth(100);

    // ── Weapon slot ────────────────────────────────────────
    this.weaponLabel = this.add.text(40, H - 175, '⚔ ARMĂ', {
      fontFamily:'Cinzel,serif', fontSize:'14px', color:'#c0a050',
      stroke:'#000', strokeThickness:2
    }).setScrollFactor(0).setDepth(101);
    this.weaponName = this.add.text(40, H - 157, this.getWeaponName(), {
      fontFamily:'Cinzel Decorative,serif', fontSize:'15px', color:'#ffd700',
      stroke:'#000', strokeThickness:2, wordWrap:{ width: 310 }
    }).setScrollFactor(0).setDepth(101);
    this.weaponType = this.add.text(40, H - 140, this.getWeaponTypeText(), {
      fontFamily:'Cinzel,serif', fontSize:'12px', color:'#a08060',
      stroke:'#000', strokeThickness:1
    }).setScrollFactor(0).setDepth(101);

    // ── Update timer ───────────────────────────────────────
    this.updateTimer = 0;
  }

  drawHPPanel() {
    const H = 1080;
    const g = this.hpPanel;
    g.clear();
    g.fillStyle(0x0a0806, 0.85);
    g.fillRoundedRect(20, H - 185, 340, 165, 8);
    g.lineStyle(2, 0xd4a820, 0.6);
    g.strokeRoundedRect(20, H - 185, 340, 165, 8);
    g.lineStyle(1, 0x8a6010, 0.3);
    g.strokeRoundedRect(24, H - 181, 332, 157, 6);
    // Divider between weapon and hp
    g.lineStyle(1, 0x8a6010, 0.4);
    g.lineBetween(30, H - 140, 350, H - 140);
  }

  drawWeaponPanel() {
    // No extra panel needed, it's inside hpPanel now
  }

  getWeaponName() {
    const wKey = window.GameState.equippedWeapon || 'sabie_ruginita';
    const w = window.GameWeapons[wKey];
    return w ? w.name : wKey;
  }

  getWeaponTypeText() {
    const wKey = window.GameState.equippedWeapon || 'sabie_ruginita';
    const w = window.GameWeapons[wKey];
    if (!w) return '';
    const emoji = w.type === 'ranged' ? '🏹 Corp la corp la distanță' : '⚔ Corp la corp';
    return `${emoji} | x${w.damageMult} DMG`;
  }

  getBossTrackerText() {
    const defeated = window.GameState.bossesDefeated;
    const b1 = defeated.includes('tungtung') ? '🪵 ✅' : '🪵 ❌';
    const b2 = defeated.includes('tralalelo') ? '🦈 ✅' : '🦈 ❌';
    return `BRAINROTURI:\n${b1} Tung Tung Sahur\n${b2} Tralalelo Tralala`;
  }

  update(time, delta) {
    this.updateTimer += delta;
    if (this.updateTimer < 100) return;
    this.updateTimer = 0;

    const gs = window.GameState;
    const pct = Math.max(0, gs.playerHP / gs.playerMaxHP);

    this.hpBarFill.setScale(pct, 1);
    this.hpBarFill.setFillStyle(pct > 0.6 ? 0xcc2020 : pct > 0.3 ? 0xff6000 : 0xff0000);
    this.hpValue.setText(`${gs.playerHP} / ${gs.playerMaxHP}`);
    this.lvlText.setText(`⚔ NIVEL ${gs.playerLevel}`);
    this.bossTracker.setText(this.getBossTrackerText());

    // Weapon slot update
    if (this.weaponName) this.weaponName.setText(this.getWeaponName());
    if (this.weaponType) this.weaponType.setText(this.getWeaponTypeText());
    // Redraw panel if needed
    this.drawHPPanel();
  }
}
