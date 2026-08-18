class WorldScene extends Phaser.Scene {
  constructor() { super({ key: 'WorldScene' }); }

  create() {
    const TILE = 48; // display tile size (we scale up from 16x16)
    const MAP_W = 60, MAP_H = 45;
    const WW = MAP_W * TILE, WH = MAP_H * TILE;

    this.physics.world.setBounds(0, 0, WW, WH);
    this.cameras.main.setBounds(0, 0, WW, WH);

    this.staticObstacles = this.physics.add.staticGroup();

    // ── Build tilemap ──────────────────────────────────────
    this.buildMap(TILE, MAP_W, MAP_H, WW, WH);

    // ── Campfires ──────────────────────────────────────────
    this.campfires = [];
    this.addCampfire(TILE*8, TILE*10);
    this.addCampfire(TILE*28, TILE*18);
    this.addCampfire(TILE*48, TILE*26);
    this.addCampfire(TILE*14, TILE*22); // extra campfire

    // ── Chests (loot) ──────────────────────────────────────
    this.chests = [];
    // Arc de Început lângă tabăra din vest (usor de găsit)
    this.chests.push(new Chest(this, TILE*10, TILE*13, 'arc_inceput'));
    // Un cufăr pe drum spre boss1
    this.chests.push(new Chest(this, TILE*32, TILE*21, 'sabie_ruginita'));

    // ── Houses & props ────────────────────────────────────
    // Main Village
    this.addHouse(TILE*5, TILE*7);
    this.addHouse(TILE*12, TILE*6);
    this.addHouse(TILE*18, TILE*8);
    this.addHouse(TILE*8, TILE*12);
    this.addHouse(TILE*22, TILE*10);
    this.addHouse(TILE*18, TILE*16);
    // Fisherman hut near water
    this.addHouse(TILE*46, TILE*32);
    // Remote hut
    this.addHouse(TILE*50, TILE*10);

    // Well
    const well = this.add.image(TILE*15, TILE*14, 'well').setScale(3).setDepth(3);
    const wellCol = this.add.rectangle(TILE*15, TILE*14 + 10, 48, 30, 0x000000, 0);
    this.physics.add.existing(wellCol, true);
    this.staticObstacles.add(wellCol);

    // Chests
    this.addChest(TILE*6, TILE*6);
    this.addChest(TILE*49, TILE*33);
    this.addChest(TILE*38, TILE*21);

    // Trees (decorative & forest)
    const treePositions = [
      // Sparse village trees
      [3,4],[7,3],[20,5],[25,8],[40,12],[52,10],[10,30],[55,40],
      [2,5],[4,9],[6,2],[8,2],[10,2],[12,2],[14,2],[16,2],[18,2],[20,2],[22,2],[24,2],[26,2],[28,2],
      // Dark forest near dungeon
      [28,20],[29,19],[29,22],[28,24],[29,25],[30,26],[31,27],[32,28],[33,28],[34,28],
      // Dense forest top right
      [42, 4], [44, 5], [46, 3], [48, 6], [50, 4], [52, 7], [54, 5], [56, 3],
      [41, 7], [45, 8], [47, 9], [51, 11], [53, 12], [55, 9], [57, 6],
      // Forest bottom right
      [52, 28], [54, 30], [56, 32], [58, 29], [48, 32], [50, 34],
      // Forest bottom left
      [2, 30], [4, 32], [2, 35], [5, 38], [8, 40], [3, 42]
    ];
    treePositions.forEach(([tx,ty])=>{
      const x = tx * TILE, y = ty * TILE;
      this.add.image(x, y, 'tree').setScale(3).setDepth(4);
      const col = this.add.rectangle(x, y + 30, 30, 24, 0x000000, 0);
      this.physics.add.existing(col, true);
      this.staticObstacles.add(col);
    });

    // ── NPCs (static, interactable) ───────────────────────
    this.addNPC(TILE*13, TILE*12, 0, 'Sătean Gheorghe', 'Vai, cavaler! Ajutor! Tung Tung Sahur a luat-o razna prin Curtea de Argeș!');
    this.addNPC(TILE*20, TILE*15, 1, 'Negustor Costache', 'Nici nu mai pot vinde nimic. Tralalelo Tralala ne-a mâncat tot peștele...');
    this.addNPC(TILE*7, TILE*20, 2, 'Preot Andrei', 'Doamne ferește! Vlad Țepeș e captiv în turnul castelului din est!');
    this.addNPC(TILE*45, TILE*30, 0, 'Pescar Vasile', 'Apele nu mai sunt sigure. Monstrul stă în adâncuri...');

    // Vlad Tepes NPC (locked behind boss defeat)
    this.vladNPC = this.add.image(TILE*54, TILE*12, 'vlad').setScale(4).setDepth(5);
    const vladCol = this.add.rectangle(TILE*54, TILE*12 + 20, 40, 30, 0x000000, 0);
    this.physics.add.existing(vladCol, true);
    this.staticObstacles.add(vladCol);
    this.vladLabel = this.add.text(TILE*54, TILE*12 - 60, '🏰 VLAD ȚEPEȘ\n[Captiv]', {
      fontFamily:'Cinzel,serif', fontSize:'16px', color:'#aa0020',
      stroke:'#000', strokeThickness:3, align:'center'
    }).setOrigin(0.5).setDepth(10);
    this.vladNPC.setAlpha(0.4); // greyed out until freed

    // ── Boss entry zones ──────────────────────────────────
    this.boss1Zone = this.add.zone(TILE*35, TILE*22, TILE*6, TILE*4).setInteractive();
    this.physics.add.existing(this.boss1Zone, true);

    this.boss1Sign = this.add.text(TILE*35, TILE*22 - 40,
      '⚔ MINA TUNG TUNG SAHUR ⚔\n[Apasă E pentru a intra]',
      { fontFamily:'Cinzel,serif', fontSize:'16px', color:'#ff8800',
        stroke:'#000', strokeThickness:3, align:'center' }
    ).setOrigin(0.5).setDepth(10).setAlpha(0);

    this.boss2Zone = this.add.zone(TILE*10, TILE*35, TILE*6, TILE*4).setInteractive();
    this.physics.add.existing(this.boss2Zone, true);
    this.boss2Sign = this.add.text(TILE*10, TILE*35 - 40,
      '🦈 GOLFUL TRALALELO 🦈\n[Apasă E pentru a intra]',
      { fontFamily:'Cinzel,serif', fontSize:'16px', color:'#4488ff',
        stroke:'#000', strokeThickness:3, align:'center' }
    ).setOrigin(0.5).setDepth(10).setAlpha(0);

    // Visual markers for boss zones
    const z1g = this.add.graphics();
    z1g.lineStyle(3, 0xff8800, 0.7); z1g.strokeRect(TILE*32, TILE*20, TILE*6, TILE*4);
    z1g.fillStyle(0xff8800, 0.15); z1g.fillRect(TILE*32, TILE*20, TILE*6, TILE*4);
    this.add.text(TILE*35, TILE*22, '🪵', { fontSize:'32px' }).setOrigin(0.5).setDepth(5);

    const z2g = this.add.graphics();
    z2g.lineStyle(3, 0x4488ff, 0.7); z2g.strokeRect(TILE*7, TILE*33, TILE*6, TILE*4);
    z2g.fillStyle(0x4488ff, 0.15); z2g.fillRect(TILE*7, TILE*33, TILE*6, TILE*4);
    this.add.text(TILE*10, TILE*35, '🦈', { fontSize:'32px' }).setOrigin(0.5).setDepth(5);

    // ── Player ────────────────────────────────────────────
    this.player = new Player(this, TILE*15, TILE*15);
    this.physics.add.collider(this.player.body, this.staticObstacles);
    this.cameras.main.startFollow(this.player.body, true, 0.1, 0.1);
    this.cameras.main.setZoom(1);

    // ── UI Scene (HUD) ────────────────────────────────────
    this.scene.launch('UIScene');
    this.scene.bringToTop('UIScene');

    // ── Key for interaction ───────────────────────────────
    this.eKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.E);

    // ── Events ───────────────────────────────────────────
    this.events.on('player-dead', () => this.onPlayerDead());
    this.events.on('boss-defeated', (name) => this.onBossDefeated(name));

    // ── Day/Night cycle ───────────────────────────────────
    this.dayNightOverlay = this.add.rectangle(WW/2, WH/2, WW, WH, 0x000030, 0)
      .setDepth(50).setScrollFactor(0).setPosition(960, 540);
    this.dayTime = 0;
    this.updateDayNight(0);

    // Active NPC dialog
    this.activeDialog = null;

    // ── Ambient particles (falling leaves) ───────────────
    this.addLeafParticles(WW, WH);

    // ── Camera fade in ────────────────────────────────────
    this.cameras.main.fadeIn(1000, 0, 0, 0);

    // Show mini-tutorial
    this.time.delayedCall(1500, () => {
      const hint = this.add.text(960, 980,
        'WASD - Mișcare  |  SPACE / Click - Atac  |  E - Interacțiune  |  Găsește boss-urile pe hartă!',
        { fontFamily:'Cinzel,serif', fontSize:'18px', color:'#c8a060', stroke:'#000', strokeThickness:2 }
      ).setOrigin(0.5).setScrollFactor(0).setDepth(100).setAlpha(0);
      this.tweens.add({ targets:hint, alpha:1, duration:800 });
      this.time.delayedCall(5000, () => this.tweens.add({ targets:hint, alpha:0, duration:800, onComplete:()=>hint.destroy() }));
    });
  }

  buildMap(TILE, MAP_W, MAP_H, WW, WH) {
    // Base grass layer
    for (let ty = 0; ty < MAP_H; ty++) {
      for (let tx = 0; tx < MAP_W; tx++) {
        let key = 'tile_grass';
        
        // Paths & Village area
        if (tx >= 13 && tx <= 16 && ty >= 4 && ty <= 33) {
           key = 'tile_stone';
           if (Math.random() < 0.25) key = 'tile_dirt';
        }
        if (ty >= 13 && ty <= 16 && tx >= 4 && tx <= 48) {
           key = 'tile_stone';
           if (Math.random() < 0.25) key = 'tile_dirt';
        }
        // Village dirt patches
        if (tx >= 4 && tx <= 26 && ty >= 5 && ty <= 22) {
          if (key === 'tile_grass' && Math.random() < 0.3) key = 'tile_dirt';
        }
        
        // Dark dungeon approach area
        if (tx >= 30 && tx <= 42 && ty >= 19 && ty <= 28) {
           key = 'tile_dark';
           if (Math.random() < 0.2) key = 'tile_dirt';
        }

        // Water area
        if (tx >= 40 && tx <= 55 && ty >= 35 && ty <= 42) {
          key = 'tile_water0';
          // Ensure physical block covers the whole tile to prevent slipping
          const col = this.add.rectangle(tx*TILE + TILE/2, ty*TILE + TILE/2, TILE, TILE, 0x000000, 0);
          this.physics.add.existing(col, true);
          this.staticObstacles.add(col);
        }
        // Small decorative ponds
        if ((tx===5 || tx===6) && (ty===28 || ty===29)) {
          key = 'tile_water0';
          const col = this.add.rectangle(tx*TILE + TILE/2, ty*TILE + TILE/2, TILE, TILE, 0x000000, 0);
          this.physics.add.existing(col, true);
          this.staticObstacles.add(col);
        }

        // Wood floor for inn area
        if (tx >= 8 && tx <= 14 && ty >= 20 && ty <= 25) key = 'tile_wood';

        this.add.image(tx*TILE + TILE/2, ty*TILE + TILE/2, key)
          .setScale(3).setDepth(0);
      }
    }

    // Animated water
    this.waterTimer = 0;
    this.waterTiles = [];
    for (let ty = 35; ty <= 42; ty++) {
      for (let tx = 40; tx <= 55; tx++) {
        const t = this.add.image(tx*TILE+TILE/2, ty*TILE+TILE/2, 'tile_water0')
          .setScale(3).setDepth(0);
        this.waterTiles.push(t);
      }
    }
    // Animated water for small ponds
    [ {x:5,y:28}, {x:6,y:28}, {x:5,y:29}, {x:6,y:29} ].forEach(pos => {
      const t = this.add.image(pos.x*TILE+TILE/2, pos.y*TILE+TILE/2, 'tile_water0')
        .setScale(3).setDepth(0);
      this.waterTiles.push(t);
    });
  }

  addCampfire(x, y) {
    const fire = { x, y, frame: 0, timer: 0 };
    const img0 = this.add.image(x, y, 'campfire0').setScale(3).setDepth(3);
    const img1 = this.add.image(x, y, 'campfire1').setScale(3).setDepth(3).setVisible(false);
    fire.imgs = [img0, img1];
    this.campfires.push(fire);

    const col = this.add.rectangle(x, y + 15, 30, 16, 0x000000, 0);
    this.physics.add.existing(col, true);
    this.staticObstacles.add(col);

    // Glow
    const glow = this.add.circle(x, y, 60, 0xff6000, 0.12).setDepth(2);
    this.tweens.add({
      targets: glow, scaleX:1.3, scaleY:1.3, alpha:0.06,
      duration: 400, yoyo:true, repeat:-1
    });
  }

  addHouse(x, y) {
    this.add.image(x, y, 'house').setScale(3).setDepth(4);
    // Explicit static collision block
    const col = this.add.rectangle(x, y + 25, 130, 50, 0x000000, 0);
    this.physics.add.existing(col, true);
    this.staticObstacles.add(col);
    
    // Smoke from chimney
    this.time.addEvent({
      delay: 600 + Math.random()*400,
      callback: () => {
        const smoke = this.add.circle(x + 50, y - 60, 4, 0xaaaaaa, 0.6).setDepth(5);
        this.tweens.add({
          targets: smoke, y: y-100, x: x+55+Math.random()*10,
          alpha: 0, scaleX:2, scaleY:2, duration: 2000,
          onComplete: ()=>smoke.destroy()
        });
      },
      repeat: -1
    });
  }

  addChest(x, y) {
    const img = this.add.image(x, y, 'chest').setScale(3).setDepth(3);
    const col = this.add.rectangle(x, y + 10, 40, 20, 0x000000, 0);
    this.physics.add.existing(col, true);
    this.staticObstacles.add(col);
  }

  addNPC(x, y, type, name, dialog) {
    const npc = this.add.image(x, y, 'npc').setScale(4).setDepth(4);
    const col = this.add.rectangle(x, y + 15, 30, 20, 0x000000, 0);
    this.physics.add.existing(col, true);
    this.staticObstacles.add(col);

    const label = this.add.text(x, y-40, name, {
      fontFamily:'Cinzel,serif', fontSize:'14px', color:'#e8d8a0',
      stroke:'#000', strokeThickness:2,
    }).setOrigin(0.5).setDepth(10);

    // E prompt (hidden until close)
    const ePrompt = this.add.text(x, y-55, '[E]', {
      fontFamily:'Cinzel,serif', fontSize:'14px', color:'#ffff80',
      stroke:'#000', strokeThickness:2,
    }).setOrigin(0.5).setDepth(10).setAlpha(0);

    // Idle bob animation
    this.tweens.add({ targets:npc, y:y-4, duration:1000, yoyo:true, repeat:-1, ease:'Sine.inOut' });

    npc.npcData = { name, dialog, x, y, ePrompt };
    if (!this.npcs) this.npcs = [];
    this.npcs.push(npc);
  }

  addLeafParticles(WW, WH) {
    this.time.addEvent({
      delay: 800,
      callback: () => {
        const px = this.cameras.main.scrollX + Phaser.Math.Between(0, 1920);
        const py = this.cameras.main.scrollY - 20;
        const leaf = this.add.circle(px, py, 3, 0x50a030, 0.8).setDepth(6);
        this.tweens.add({
          targets: leaf,
          y: py + 300 + Math.random()*200,
          x: px + Math.sin(Date.now()/500)*50,
          angle: 360,
          alpha: 0,
          duration: 3000 + Math.random()*2000,
          onComplete: ()=>leaf.destroy()
        });
      },
      repeat: -1
    });
  }

  updateDayNight(delta) {
    this.dayTime = (this.dayTime + delta * 0.00003) % 1;
    // 0=dawn, 0.25=day, 0.5=dusk, 0.75=night
    const t = this.dayTime;
    let alpha = 0;
    let color = 0x000030;
    if (t < 0.25) { alpha = 0.3 - t*1.2; color = 0x001020; }      // dawn
    else if (t < 0.5) { alpha = 0; }                                // day
    else if (t < 0.75) { alpha = (t-0.5)*1.2*0.4; color=0x100010; } // dusk
    else { alpha = 0.4; color = 0x000020; }                         // night
    this.dayNightOverlay.setFillStyle(color, Math.max(0,alpha));
  }

  checkBossZones() {
    const px = this.player.body.x;
    const py = this.player.body.y;

    // Boss 1 zone check
    const b1x = this.boss1Zone.x, b1y = this.boss1Zone.y;
    const inB1 = Math.abs(px-b1x) < 144 && Math.abs(py-b1y) < 96;
    this.boss1Sign.setAlpha(inB1 ? 1 : 0);
    if (inB1 && Phaser.Input.Keyboard.JustDown(this.eKey)) {
      this.enterBoss('tungtung');
    }

    // Boss 2 zone check
    const b2x = this.boss2Zone.x, b2y = this.boss2Zone.y;
    const inB2 = Math.abs(px-b2x) < 144 && Math.abs(py-b2y) < 96;
    this.boss2Sign.setAlpha(inB2 ? 1 : 0);
    if (inB2 && Phaser.Input.Keyboard.JustDown(this.eKey)) {
      this.enterBoss('tralalelo');
    }
  }

  checkNPCInteraction() {
    if (!this.npcs) return;
    const px = this.player.body.x, py = this.player.body.y;
    this.npcs.forEach(npc => {
      const dist = Phaser.Math.Distance.Between(px,py,npc.npcData.x,npc.npcData.y);
      npc.npcData.ePrompt.setAlpha(dist < 80 ? 1 : 0);
      if (dist < 80 && Phaser.Input.Keyboard.JustDown(this.eKey)) {
        this.showNPCDialog(npc.npcData.name, npc.npcData.dialog);
      }
    });
  }

  showNPCDialog(name, text) {
    if (this.activeDialog) this.activeDialog.forEach(o=>o.destroy());
    const bg = this.add.rectangle(960, 950, 900, 100, 0x1a1008, 0.92).setScrollFactor(0).setDepth(200);
    const nm = this.add.text(520, 910, name+':', {
      fontFamily:'Cinzel,serif', fontSize:'20px', color:'#d4a820', stroke:'#000', strokeThickness:2
    }).setScrollFactor(0).setDepth(201);
    const tx = this.add.text(520, 935, text, {
      fontFamily:'Cinzel,serif', fontSize:'18px', color:'#e8d8b0', stroke:'#000', strokeThickness:2,
      wordWrap:{ width:860 }
    }).setScrollFactor(0).setDepth(201);
    const close = this.add.text(1380, 908, '[E / Click]', {
      fontFamily:'Cinzel,serif', fontSize:'14px', color:'#806040'
    }).setScrollFactor(0).setDepth(201);
    this.activeDialog = [bg, nm, tx, close];
    const closeDialog = () => {
      if (this.activeDialog) { this.activeDialog.forEach(o=>o.destroy()); this.activeDialog = null; }
    };
    this.input.once('pointerdown', closeDialog);
    this.time.delayedCall(100, () => {
      const once = this.input.keyboard.once('keydown-E', closeDialog);
    });
  }

  enterBoss(bossKey) {
    if (window.GameState.bossesDefeated.includes(bossKey)) {
      this.showNPCDialog('Sistema', 'Ai invins deja acest boss!');
      return;
    }
    this.cameras.main.fade(600, 0, 0, 0);
    this.time.delayedCall(600, () => {
      this.scene.start('BossScene', { bossKey });
    });
  }

  onPlayerDead() {
    this.cameras.main.shake(500, 0.02);
    const overlay = this.add.rectangle(960, 540, 1920, 1080, 0x000000, 0)
      .setScrollFactor(0).setDepth(500);
    this.tweens.add({ targets:overlay, alpha:0.8, duration:1000 });
    this.add.text(960, 500, 'MORT ÎN LUPTĂ', {
      fontFamily:'Cinzel Decorative,serif', fontSize:'72px', color:'#cc0000',
      stroke:'#000', strokeThickness:8
    }).setOrigin(0.5).setScrollFactor(0).setDepth(501);
    this.add.text(960, 600, 'Valahia te plânge...', {
      fontFamily:'Cinzel,serif', fontSize:'32px', color:'#a08060'
    }).setOrigin(0.5).setScrollFactor(0).setDepth(501);
    this.time.delayedCall(3000, () => {
      window.GameState.playerHP = window.GameState.playerMaxHP;
      this.scene.restart();
    });
  }

  onBossDefeated(bossKey) {
    const msgs = {
      tungtung: '🪵 Tung Tung Sahur a căzut!\n"Nu mai tunge, nu mai sahure!"',
      tralalelo: '🦈 Tralalelo Tralala a fost înfrânt!\n"Trala... lelo s-a terminat!"',
    };
    const banner = this.add.text(960, 300, msgs[bossKey] || 'Boss învins!', {
      fontFamily:'Cinzel Decorative,serif', fontSize:'42px', color:'#ffd700',
      stroke:'#000', strokeThickness:6, align:'center'
    }).setOrigin(0.5).setScrollFactor(0).setDepth(300).setAlpha(0);
    this.tweens.add({ targets:banner, alpha:1, y:280, duration:600 });
    this.time.delayedCall(4000, () => this.tweens.add({ targets:banner, alpha:0, duration:800, onComplete:()=>banner.destroy() }));

    // Check if both bosses defeated → free Vlad
    if (window.GameState.bossesDefeated.includes('tungtung') &&
        window.GameState.bossesDefeated.includes('tralalelo')) {
      this.time.delayedCall(2000, () => this.freeVlad());
    }
  }

  freeVlad() {
    this.vladNPC.setAlpha(1);
    this.vladLabel.setText('🏰 VLAD ȚEPEȘ\n[Liber!]').setColor('#ffd700');
    this.scene.cameras.main.shake(400, 0.01);
    const msg = this.add.text(960, 400,
      '⚔ VLAD ȚEPEȘ A FOST ELIBERAT! ⚔\n"Le trag în ȚEAPĂ pe toate! Să înceapă pedeapsa!"',
      { fontFamily:'Cinzel Decorative,serif', fontSize:'38px', color:'#ffd700',
        stroke:'#000', strokeThickness:6, align:'center' }
    ).setOrigin(0.5).setScrollFactor(0).setDepth(300).setAlpha(0);
    this.tweens.add({ targets:msg, alpha:1, duration:800 });
  }

  update(time, delta) {
    if (!this.player) return;
    this.player.update(delta);

    // Campfire animation
    this.campfires.forEach(cf => {
      cf.timer += delta;
      if (cf.timer > 200) {
        cf.timer = 0; cf.frame = 1 - cf.frame;
        cf.imgs[0].setVisible(cf.frame===0);
        cf.imgs[1].setVisible(cf.frame===1);
      }
    });

    // Water animation
    this.waterTimer = (this.waterTimer || 0) + delta;
    if (this.waterTimer > 500) {
      this.waterTimer = 0;
      const wkey = Math.floor(time/500)%2===0 ? 'tile_water0' : 'tile_water1';
      this.waterTiles.forEach(t => t.setTexture(wkey));
    }

    this.updateDayNight(delta);
    this.checkBossZones();
    this.checkNPCInteraction();

    // Update chests
    if (this.chests && this.eKey) {
      this.chests.forEach(chest => chest.update(this.player, this.eKey));
    }
  }
}
