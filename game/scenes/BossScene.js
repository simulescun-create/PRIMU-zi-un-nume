class BossScene extends Phaser.Scene {
  constructor() { super({ key: 'BossScene' }); }

  init(data) {
    this.bossKey = data.bossKey || 'tungtung';
  }

  create() {
    const W = 1920, H = 1080;
    const ARENA_W = 1200, ARENA_H = 800;

    // ── Arena background ──────────────────────────────────
    const bgColors = {
      tungtung: 0x1a0a00,
      tralalelo: 0x000820,
    };
    this.add.rectangle(W/2, H/2, W, H, bgColors[this.bossKey] || 0x0a0a0f);

    // Arena floor
    const floorColor = this.bossKey === 'tralalelo' ? 0x102040 : 0x2a1a08;
    const arenaFloor = this.add.rectangle(W/2, H/2, ARENA_W, ARENA_H, floorColor);
    arenaFloor.setStrokeStyle(4, 0xd4a820);

    // Floor tiles
    const tileKey = this.bossKey === 'tralalelo' ? 'tile_water0' : 'tile_dark';
    for (let ty = 0; ty < 10; ty++) {
      for (let tx = 0; tx < 15; tx++) {
        this.add.image(360 + tx*64, 140 + ty*64, tileKey).setScale(4).setAlpha(0.6);
      }
    }

    // Corner torches
    [[360,140],[1560,140],[360,940],[1560,940]].forEach(([tx,ty]) => {
      this.addTorch(tx, ty);
    });

    // Arena title / atmosphere
    const arenaNames = {
      tungtung: 'MINA ÎNTUNECATĂ — GUARDIA LUI TUNG TUNG',
      tralalelo: 'GOLFUL BLESTEMAT — APELE LUI TRALALELO',
    };
    this.add.text(W/2, 60, arenaNames[this.bossKey] || 'ARENA', {
      fontFamily:'Cinzel Decorative,serif', fontSize:'28px', color:'#d4a820',
      stroke:'#000', strokeThickness:4
    }).setOrigin(0.5).setDepth(10);

    // Walls (physics bounds)
    this.physics.world.setBounds(360, 140, ARENA_W, ARENA_H);

    // ── Player ────────────────────────────────────────────
    this.player = new Player(this, W/2, H*0.78);

    // ── Boss ──────────────────────────────────────────────
    const bossClasses = { tungtung: TungTungSahur, tralalelo: TralaleloTralala };
    const BossClass = bossClasses[this.bossKey];
    if (!BossClass) { this.scene.start('WorldScene'); return; }
    this.boss = new BossClass(this, W/2, H*0.3);

    // ── Boss intro sequence ───────────────────────────────
    this.cameras.main.fadeIn(1000, 0, 0, 0);
    this.bossIntro();

    // ── Events ───────────────────────────────────────────
    this.events.on('player-attack', (box, dmg) => {
      if (this.boss && this.boss.state !== 'dead') {
        const dist = Phaser.Math.Distance.Between(box.x, box.y, this.boss.body.x, this.boss.body.y);
        if (dist < 60) {
          this.boss.takeDamage(dmg);
          this.spawnHitParticles(this.boss.body.x, this.boss.body.y);
        }
      }
    });

    // Projectile hits boss
    this._activeProjectiles = [];
    this.events.on('player-projectile', (proj) => {
      this._activeProjectiles.push(proj);
    });

    this.events.on('boss-attack', (boss, dmg) => {
      const dist = Phaser.Math.Distance.Between(
        boss.body.x, boss.body.y, this.player.body.x, this.player.body.y
      );
      if (dist < 55) {
        this.player.takeDamage(dmg);
        this.cameras.main.shake(200, 0.008);
      }
    });

    this.bossProjectiles = this.physics.add.group();
    this.physics.add.overlap(this.player.body, this.bossProjectiles, (playerBody, proj) => {
      if (!this.player.isHurt) {
        this.player.takeDamage(proj.damage || 20);
        this.spawnHitParticles(this.player.body.x, this.player.body.y);
        this.cameras.main.shake(150, 0.01);
      }
      proj.destroy();
    });

    this.events.on('player-dead', () => {
      this.time.delayedCall(2000, () => {
        window.GameState.playerHP = window.GameState.playerMaxHP;
        this.scene.start('WorldScene');
      });
    });

    this.events.on('boss-defeated', () => {
      // Loot drop
      if (this.bossKey === 'tungtung') {
        this.time.delayedCall(500, () => {
          const gs = window.GameState;
          if (!gs.inventory.includes('bata_tung_tung')) gs.inventory.push('bata_tung_tung');
          gs.equippedWeapon = 'bata_tung_tung';
          const W = 1920, H = 1080;
          const lootMsg = this.add.text(W/2, H/2 + 80,
            '🪵 Ai obținut: BÂTA LUI TUNG TUNG! 🪵\n[Q - schimbă arma]',
            { fontFamily:'Cinzel Decorative,serif', fontSize:'28px', color:'#ffd700',
              stroke:'#000', strokeThickness:5, align:'center' }
          ).setOrigin(0.5).setDepth(90).setAlpha(0);
          this.tweens.add({ targets:lootMsg, alpha:1, y:H/2+60, duration:600 });
          this.cameras.main.shake(400, 0.015);
        });
      }
      this.time.delayedCall(4500, () => {
        this.cameras.main.fade(1000, 0, 0, 0);
        this.time.delayedCall(1000, () => this.scene.start('WorldScene'));
      });
    });

    // ── UI (HUD overlay) ──────────────────────────────────
    this.scene.launch('UIScene');
    this.scene.bringToTop('UIScene');

    // Boss HP bar (big, dramatic, top center)
    this.bossHpBg = this.add.rectangle(W/2, 106, 700, 24, 0x1a001a).setDepth(20);
    this.bossHpFill = this.add.rectangle(W/2 - 350, 106, 700, 24, 0x8800cc).setOrigin(0,0.5).setDepth(21);
    const bossNames = { tungtung: '🪵 TUNG TUNG SAHUR', tralalelo: '🦈 TRALALELO TRALALA' };
    this.bossNameText = this.add.text(W/2, 82, bossNames[this.bossKey]||'BOSS', {
      fontFamily:'Cinzel Decorative,serif', fontSize:'22px', color:'#cc88ff',
      stroke:'#000', strokeThickness:4
    }).setOrigin(0.5).setDepth(21);

    this.bossHpBg.setStrokeStyle(2, 0xcc88ff);
  }

  bossIntro() {
    const W = 1920, H = 1080;
    const introTexts = {
      tungtung: ['TUNG TUNG SAHUR\nA APĂRUT!', 'HP: 300  |  Faza 1: Patrulare și Charge'],
      tralalelo: ['TRALALELO TRALALA\nA IEȘIT DIN APE!', 'HP: 400  |  Faza 1: Înot și Rush'],
    };
    const texts = introTexts[this.bossKey] || ['BOSS ENCOUNTER!',''];

    const introOverlay = this.add.rectangle(W/2, H/2, W, H, 0x000000, 0.7).setDepth(50);
    const t1 = this.add.text(W/2, H/2-40, texts[0], {
      fontFamily:'Cinzel Decorative,serif', fontSize:'56px', color:'#ff4400',
      stroke:'#000', strokeThickness:8, align:'center'
    }).setOrigin(0.5).setDepth(51).setAlpha(0);
    const t2 = this.add.text(W/2, H/2+60, texts[1], {
      fontFamily:'Cinzel,serif', fontSize:'24px', color:'#d4a820',
      stroke:'#000', strokeThickness:4
    }).setOrigin(0.5).setDepth(51).setAlpha(0);

    this.tweens.add({ targets:[t1,t2], alpha:1, duration:600 });
    this.cameras.main.shake(600, 0.015);

    this.time.delayedCall(2500, () => {
      this.tweens.add({
        targets:[introOverlay,t1,t2], alpha:0, duration:600,
        onComplete: () => { introOverlay.destroy(); t1.destroy(); t2.destroy(); }
      });
    });
  }

  addTorch(x, y) {
    const g = this.add.graphics().setDepth(8);
    g.fillStyle(0x806030); g.fillRect(x-2, y-10, 4, 12);
    const flame = this.add.graphics().setDepth(9);
    this.time.addEvent({
      delay: 80, repeat: -1,
      callback: () => {
        flame.clear();
        const fl = Math.sin(Date.now()/120)*2;
        flame.fillStyle(0xff8000); flame.fillRect(x-3, y-16+fl, 6,6);
        flame.fillStyle(0xffcc00); flame.fillRect(x-2, y-20+fl, 4,5);
        flame.fillStyle(0xffff80); flame.fillRect(x-1, y-23+fl, 2,3);
        // Glow
        flame.fillStyle(0xff6000,0.15); flame.fillCircle(x, y-14, 20);
      }
    });
  }

  spawnBossLootChest(x, y, itemKey) {
    // Show dramatic loot drop message
    const W = 1920, H = 1080;
    const lootBanner = this.add.text(W/2, H/2, `🪵 BÂTA LUI TUNG TUNG A CĂZUT! 🪵\n[Apasă E lângă ea pentru a o ridica]`, {
      fontFamily:'Cinzel Decorative,serif', fontSize:'32px', color:'#ffd700',
      stroke:'#000', strokeThickness:6, align:'center'
    }).setOrigin(0.5).setDepth(80).setAlpha(0);
    this.tweens.add({ targets:lootBanner, alpha:1, duration:600 });
    this.time.delayedCall(3000, () => this.tweens.add({ targets:lootBanner, alpha:0, duration:800, onComplete:()=>lootBanner.destroy() }));

    // Spawn loot chest at boss position
    this._lootChest = new Chest(this, x, y, itemKey);
    if (this.eKey) {
      // Override: give item automatically after boss fight
      const gs = window.GameState;
      if (!gs.inventory.includes(itemKey)) gs.inventory.push(itemKey);
      gs.equippedWeapon = itemKey;
    }
  }

  spawnHitParticles(x, y) {
    for (let i = 0; i < 5; i++) {
      const p = this.add.circle(x, y, 4,
        [0xff4040, 0xff8000, 0xffcc00][Math.floor(Math.random()*3)], 1
      ).setDepth(20);
      const angle = Math.random() * Math.PI * 2;
      const speed = 80 + Math.random() * 80;
      this.tweens.add({
        targets: p,
        x: x + Math.cos(angle)*speed,
        y: y + Math.sin(angle)*speed,
        alpha: 0,
        scaleX: 0.2, scaleY: 0.2,
        duration: 400 + Math.random()*200,
        onComplete: ()=>p.destroy()
      });
    }
  }

  update(time, delta) {
    if (!this.player || !this.boss) return;
    this.player.update(delta);

    const px = this.player.body.x, py = this.player.body.y;
    this.boss.update(delta, px, py);

    // Update boss HP bar
    if (this.bossHpFill) {
      const pct = Math.max(0, this.boss.hp / this.boss.maxHp);
      this.bossHpFill.setScale(pct, 1);
      this.bossHpFill.setFillStyle(pct > 0.5 ? 0x8800cc : pct > 0.25 ? 0xcc2288 : 0xff0044);
    }

    // Check projectile hits on boss
    if (this._activeProjectiles && this.boss.state !== 'dead') {
      this._activeProjectiles = this._activeProjectiles.filter(p => {
        if (!p.alive) return false;
        const dist = Phaser.Math.Distance.Between(p.image.x, p.image.y, this.boss.body.x, this.boss.body.y);
        if (dist < 80) {
          this.boss.takeDamage(p.damage);
          this.spawnHitParticles(p.image.x, p.image.y);
          p.destroy();
          return false;
        }
        return true;
      });
    }
  }
}
