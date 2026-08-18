// SpriteGen.js - Generates all pixel art sprites procedurally using Canvas API

const SpriteGen = {
  // Helper: draw pixel grid from string array + palette
  drawPixels(ctx, rows, palette, scale) {
    const s = scale || 1;
    rows.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        const c = row[x];
        if (c === '.' || !palette[c]) continue;
        ctx.fillStyle = palette[c];
        ctx.fillRect(x * s, y * s, s, s);
      }
    });
  },

  makeCanvas(w, h) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    return c;
  },

  // Register all sprites into Phaser scene
  generateAll(scene) {
    this.genTiles(scene);
    this.genKnight(scene);
    this.genTungTung(scene);
    this.genTralalelo(scene);
    this.genNPCs(scene);
    this.genProps(scene);
    this.genUI(scene);
    this.genParticles(scene);
  },

  genTiles(scene) {
    const P = {
      // Grass tile
      grass: ['#3a7d2c','#4a9d38','#2d6020','#5ab840'],
      // Stone path
      stone: ['#7a7060','#908070','#605848','#a09080'],
      // Dark stone (dungeon)
      dark:  ['#2a2830','#353040','#201e28','#404050'],
      // Wood floor
      wood:  ['#8b5e2a','#a06c30','#6b4010','#c07830'],
      // Water
      water: ['#1a4a8a','#2060aa','#1030608','#3080c0'],
      // Sand/dirt
      dirt:  ['#a0805a','#b89068','#806040','#c8a070'],
    };

    // GRASS (16x16)
    {
      const c = this.makeCanvas(16, 16);
      const ctx = c.getContext('2d');
      ctx.fillStyle = P.grass[0]; ctx.fillRect(0,0,16,16);
      ctx.fillStyle = P.grass[1];
      [[2,3],[7,1],[12,4],[4,8],[10,10],[1,13],[14,7],[8,14]].forEach(([x,y])=>ctx.fillRect(x,y,2,2));
      ctx.fillStyle = P.grass[2];
      [[5,5],[11,2],[3,11],[13,12]].forEach(([x,y])=>ctx.fillRect(x,y,1,1));
      scene.textures.addCanvas('tile_grass', c);
    }

    // STONE PATH (16x16)
    {
      const c = this.makeCanvas(16, 16);
      const ctx = c.getContext('2d');
      ctx.fillStyle = P.stone[1]; ctx.fillRect(0,0,16,16);
      ctx.fillStyle = P.stone[0]; ctx.fillRect(1,1,6,6); ctx.fillRect(9,1,6,6);
      ctx.fillRect(1,9,6,6); ctx.fillRect(9,9,6,6);
      ctx.fillStyle = P.stone[2]; ctx.fillRect(0,7,16,2); ctx.fillRect(7,0,2,16);
      ctx.fillStyle = P.stone[3]; ctx.fillRect(1,1,2,1); ctx.fillRect(9,1,2,1);
      scene.textures.addCanvas('tile_stone', c);
    }

    // DARK STONE / DUNGEON (16x16)
    {
      const c = this.makeCanvas(16, 16);
      const ctx = c.getContext('2d');
      ctx.fillStyle = P.dark[0]; ctx.fillRect(0,0,16,16);
      ctx.fillStyle = P.dark[1]; ctx.fillRect(1,1,6,6); ctx.fillRect(9,1,6,6);
      ctx.fillRect(1,9,6,6); ctx.fillRect(9,9,6,6);
      ctx.fillStyle = P.dark[2]; ctx.fillRect(0,7,16,2); ctx.fillRect(7,0,2,16);
      scene.textures.addCanvas('tile_dark', c);
    }

    // DIRT (16x16)
    {
      const c = this.makeCanvas(16, 16);
      const ctx = c.getContext('2d');
      ctx.fillStyle = P.dirt[0]; ctx.fillRect(0,0,16,16);
      ctx.fillStyle = P.dirt[1];
      [[3,2],[9,5],[6,11],[13,8],[1,14]].forEach(([x,y])=>ctx.fillRect(x,y,2,1));
      ctx.fillStyle = P.dirt[2];
      [[6,3],[12,9],[2,12]].forEach(([x,y])=>ctx.fillRect(x,y,1,1));
      scene.textures.addCanvas('tile_dirt', c);
    }

    // WATER (16x16, 2 frames)
    for (let f = 0; f < 2; f++) {
      const c = this.makeCanvas(16, 16);
      const ctx = c.getContext('2d');
      const shift = f * 3;
      ctx.fillStyle = '#1848a0'; ctx.fillRect(0,0,16,16);
      ctx.fillStyle = '#2060c8';
      for (let i = 0; i < 4; i++) {
        ctx.fillRect((i*4+shift)%16, 3+(i%2)*4, 4, 2);
        ctx.fillRect((i*4+shift+2)%16, 9+(i%2)*2, 3, 1);
      }
      ctx.fillStyle = '#4090e0'; ctx.fillRect(shift%16,1,3,1); ctx.fillRect((shift+8)%16,7,3,1);
      scene.textures.addCanvas(`tile_water${f}`, c);
    }

    // WOOD FLOOR (16x16)
    {
      const c = this.makeCanvas(16, 16);
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#9a6a30'; ctx.fillRect(0,0,16,16);
      ctx.fillStyle = '#7a4e18'; ctx.fillRect(0,0,16,1); ctx.fillRect(0,8,16,1);
      ctx.fillStyle = '#b07830'; ctx.fillRect(0,2,7,5); ctx.fillRect(9,10,7,5);
      ctx.fillStyle = '#c08840'; ctx.fillRect(1,3,2,1); ctx.fillRect(10,11,2,1);
      scene.textures.addCanvas('tile_wood', c);
    }
  },

  genKnight(scene) {
    // Knight sprite sheet: 4 directions x 3 frames (idle/walk1/walk2), 16x24 each
    // Spritesheet: 48 wide x 96 tall (3 cols x 4 rows)
    const SW = 48, SH = 96;
    const c = this.makeCanvas(SW, SH);
    const ctx = c.getContext('2d');

    const drawFrame = (ox, oy, dir, frame) => {
      const r = (x,y,w,h,col) => { ctx.fillStyle=col; ctx.fillRect(ox+x, oy+y, w, h); };
      const legSwing = (frame === 1) ? -1 : (frame === 2) ? 1 : 0;

      // Helmet
      r(4,0,8,1,'#8a9aaa'); r(3,1,10,1,'#9aaaba'); r(3,2,10,3,'#a8b8c8');
      r(4,2,8,3,'#c0d0d8'); // highlight
      r(3,5,10,1,'#7a8a98'); // visor top
      r(4,6,8,1,'#101820'); // visor slit
      r(3,7,10,1,'#7a8a98'); // visor bottom

      // Neck
      r(5,8,6,2,'#909aaa');

      // Pauldrons
      r(1,9,4,3,'#a0b0c0'); r(11,9,4,3,'#a0b0c0');
      r(1,9,4,1,'#c8d8e0'); r(11,9,4,1,'#c8d8e0');

      // Chest
      r(4,9,8,8,'#a8b8c8'); r(4,9,8,2,'#c8d8e0');
      r(7,12,2,4,'#6a7a8a'); // center line

      // Sword (right side, frame-animated)
      if (dir !== 3) { // not facing left
        r(14,10+frame,1,8,'#c0c8d0'); r(13,10+frame,1,1,'#d4a820'); r(14,9+frame,1,1,'#d4a820');
      } else {
        r(1,10+frame,1,8,'#c0c8d0'); r(2,10+frame,1,1,'#d4a820'); r(1,9+frame,1,1,'#d4a820');
      }

      // Arms
      r(2,12,2,6,'#8a9aaa'); r(12,12,2,6,'#8a9aaa');

      // Waist
      r(4,17,8,2,'#707a88'); r(3,19,4,3,'#808898'); r(9,19,4,3,'#808898');

      // Legs with walk animation
      r(4,22,4,6+legSwing,'#8090a0'); r(8,22,4,6-legSwing,'#8090a0');
      r(4,28+legSwing,4,1,'#909aaa'); r(8,28-legSwing,4,1,'#909aaa'); // boots top
      // Boot detail
      r(3,29+legSwing,5,2,'#606878'); r(7,29-legSwing,5,2,'#606878');

      // Cape (back, simple)
      if (frame > 0) {
        r(0,12,2,10,'#cc2020'); r(14,12,2,10,'#cc2020');
      } else {
        r(0,12,2,9,'#cc2020'); r(14,12,2,9,'#cc2020');
      }
    };

    // Row 0: down, Row 1: up, Row 2: right, Row 3: left
    const dirs = ['down','up','right','left'];
    dirs.forEach((dir,di) => {
      for (let f = 0; f < 3; f++) {
        ctx.clearRect(f*16, di*24, 16, 24);
        drawFrame(f*16, di*24, di, f);
      }
    });

    scene.textures.addCanvas('knight', c);
    scene.anims.create({ key: 'knight_down',  frames: scene.anims.generateFrameNumbers('knight', {start:0,end:2}), frameRate:6, repeat:-1 });
    scene.anims.create({ key: 'knight_up',    frames: scene.anims.generateFrameNumbers('knight', {start:3,end:5}), frameRate:6, repeat:-1 });
    scene.anims.create({ key: 'knight_right', frames: scene.anims.generateFrameNumbers('knight', {start:6,end:8}), frameRate:6, repeat:-1 });
    scene.anims.create({ key: 'knight_left',  frames: scene.anims.generateFrameNumbers('knight', {start:9,end:11}), frameRate:6, repeat:-1 });
    scene.anims.create({ key: 'knight_idle',  frames: [{ key: 'knight', frame: 0 }], frameRate:1, repeat:0 });
  },

  genTungTung(scene) {
    // Tung Tung Sahur - weird brown creature with wooden bat, 32x40
    const c = this.makeCanvas(128, 40);
    const ctx = c.getContext('2d');

    const drawFrame = (ox, phase) => {
      const r = (x,y,w,h,col) => { ctx.fillStyle=col; ctx.fillRect(ox+x,y,w,h); };
      // Body (blob-like)
      r(4,8,24,26,'#7a4e28'); // main body
      r(6,6,20,4,'#8a5e32'); // head top
      r(4,6,26,2,'#7a4e28'); // head wide
      r(8,5,16,3,'#9a6e42'); // top head lighter

      // Big eyes (white + pupils)
      r(8,8,6,5,'#e8e8d0'); r(18,8,6,5,'#e8e8d0');
      r(10+phase,10,3,3,'#1a1010'); r(20-phase,10,3,3,'#1a1010'); // animated pupils
      r(10,9,1,1,'#ffffff'); r(20,9,1,1,'#ffffff'); // glint

      // Mouth
      r(10,16,12,2,'#3a1a08'); r(10,18,2,2,'#e8c8a0'); r(20,18,2,2,'#e8c8a0');

      // Ears (pointy)
      r(2,5,4,6,'#6a3e18'); r(26,5,4,6,'#6a3e18');

      // Arms
      r(0,14,5,8,'#6a3e18'); r(27,14,5,8,'#6a3e18');

      // Legs
      r(8,34,6,6,'#5a2e08'); r(18,34,6,6,'#5a2e08');
      r(7,38,8,2,'#3a1a00'); r(17,38,8,2,'#3a1a00');

      // WOODEN BAT (right side, animated angle)
      const batY = phase * 2;
      r(30, 6+batY, 3, 20-batY, '#c8903a'); // bat handle
      r(28, 4+batY, 7, 5, '#d8a040'); // bat head
      r(28, 3+batY, 7, 2, '#e8b850'); // bat highlight

      // Stripes on body (warning pattern)
      ctx.fillStyle = '#5a3418';
      for (let i = 0; i < 3; i++) {
        ctx.fillRect(ox+6, 20+i*4, 20, 2);
      }
    };

    drawFrame(0, 0);   // frame 0: idle
    drawFrame(32, 1);  // frame 1: walk1
    drawFrame(64, 0);  // frame 2: walk2
    drawFrame(96, 2);  // frame 3: attack

    scene.textures.addCanvas('tungtung', c);
    scene.anims.create({ key: 'tungtung_walk', frames: scene.anims.generateFrameNumbers('tungtung', {start:0,end:2}), frameRate:5, repeat:-1 });
    scene.anims.create({ key: 'tungtung_attack', frames: [{ key:'tungtung', frame:3 }], frameRate:4, repeat:0 });
    scene.anims.create({ key: 'tungtung_idle', frames: [{ key:'tungtung', frame:0 }], frameRate:1, repeat:0 });
  },

  genTralalelo(scene) {
    // Tralalelo Tralala - shark-like creature, 40x32
    const c = this.makeCanvas(160, 32);
    const ctx = c.getContext('2d');

    const drawFrame = (ox, wobble) => {
      const r = (x,y,w,h,col) => { ctx.fillStyle=col; ctx.fillRect(ox+x, y+wobble, w, h); };
      // Body (shark/dolphin shape)
      r(4,8,32,16,'#2a6a9a');
      r(4,8,32,4,'#3a8abe'); // top lighter
      r(4,20,32,2,'#e0e8ff'); // belly
      // Head
      r(28,6,12,18,'#2a6a9a'); r(36,10,8,8,'#1a5a8a');
      // Snout
      r(36,12,8,6,'#3a7aaa');
      // Teeth
      r(37,17,1,3,'#f0f0f0'); r(39,17,1,3,'#f0f0f0'); r(41,17,1,3,'#f0f0f0');
      // Eye
      r(31,9,4,4,'#f0f000'); r(32,10,2,2,'#101010');
      // Fin (top)
      r(14, 2-wobble, 8, 8,'#1a5a8a');
      r(14, 2-wobble, 8, 3,'#2a7ab8');
      // Tail
      r(0,6,8,6,'#2a6a9a'); r(0,18,8,6,'#2a6a9a');
      r(0,4,6,4,'#1a5a8a'); r(0,22,6,4,'#1a5a8a');
      // Legs (it's a shark with legs - lol)
      r(16,24,4,8,'#2a6a9a'); r(24,24,4,8,'#2a6a9a');
      r(15,30,6,2,'#1a3a6a'); r(23,30,6,2,'#1a3a6a');
      // Stripes
      ctx.fillStyle='#1a4a7a';
      r(10,10,2,12,'#1a4a7a'); r(18,10,2,12,'#1a4a7a');
    };

    drawFrame(0, 0);
    drawFrame(40, -1);
    drawFrame(80, 1);
    drawFrame(120, 0);

    scene.textures.addCanvas('tralalelo', c);
    scene.anims.create({ key:'tralalelo_walk', frames:scene.anims.generateFrameNumbers('tralalelo',{start:0,end:2}), frameRate:5, repeat:-1 });
    scene.anims.create({ key:'tralalelo_idle', frames:[{key:'tralalelo',frame:0}], frameRate:1, repeat:0 });
  },

  genNPCs(scene) {
    // Generic NPC - peasant/villager (12x20)
    const c = this.makeCanvas(48, 20);
    const ctx = c.getContext('2d');
    const r = (x,y,w,h,col) => { ctx.fillStyle=col; ctx.fillRect(x,y,w,h); };

    // NPC skin tones + clothes variety
    const npcs = [
      { skin:'#f0c080', hair:'#3a2010', shirt:'#c04030', pants:'#4040a0' },
      { skin:'#d4a060', hair:'#101010', shirt:'#308030', pants:'#604020' },
      { skin:'#e8b870', hair:'#80502010', shirt:'#8030a0', pants:'#303030' },
    ];

    npcs.forEach((npc, i) => {
      const ox = i * 16;
      r(ox+3,0,6,6,npc.skin);   // head
      r(ox+4,1,4,4,npc.hair);    // hair
      r(ox+3,0,6,1,'#00000030');
      r(ox+2,6,8,8,npc.shirt);   // body
      r(ox+3,14,3,6,npc.pants);  // legs
      r(ox+6,14,3,6,npc.pants);
      r(ox+3,18,3,2,'#3a2010');  // boots
      r(ox+6,18,3,2,'#3a2010');
    });
    scene.textures.addCanvas('npc', c);
  },

  genProps(scene) {
    // Campfire (16x16, 2 frames)
    for (let f = 0; f < 2; f++) {
      const c = this.makeCanvas(16, 16);
      const ctx = c.getContext('2d');
      const r = (x,y,w,h,col) => { ctx.fillStyle=col; ctx.fillRect(x,y,w,h); };
      // Logs
      r(1,12,14,3,'#6a3a10'); r(3,11,10,3,'#8a5020');
      // Ember
      r(4,10,8,3,'#e04000'); r(6,9,4,2,'#ff6000');
      // Flame (animated)
      if (f===0) {
        r(5,4,6,7,'#ff8000'); r(6,2,4,5,'#ffb000'); r(7,1,2,3,'#ffff80');
        r(4,6,2,4,'#ff4000'); r(10,5,2,5,'#ff4000');
      } else {
        r(4,5,8,7,'#ff8000'); r(5,3,6,5,'#ffb000'); r(7,2,2,3,'#ffff80');
        r(3,7,2,3,'#ff4000'); r(11,6,2,4,'#ff4000');
      }
      scene.textures.addCanvas(`campfire${f}`, c);
    }

    // Tree (24x32)
    {
      const c = this.makeCanvas(24, 32);
      const ctx = c.getContext('2d');
      const r = (x,y,w,h,col) => { ctx.fillStyle=col; ctx.fillRect(x,y,w,h); };
      r(9,22,6,10,'#5a3010'); // trunk
      r(8,20,8,4,'#4a2808');
      // Foliage layers
      r(4,14,16,10,'#2a7020'); r(6,8,12,10,'#348028'); r(8,3,8,9,'#3a9030');
      // Highlights
      r(5,14,6,4,'#3a9030'); r(7,8,5,4,'#40a038'); r(9,3,4,4,'#50b040');
      // Dark sides
      r(17,14,3,10,'#1a5010'); r(15,8,3,10,'#1a5010');
      scene.textures.addCanvas('tree', c);
    }

    // House (48x40)
    {
      const c = this.makeCanvas(48, 40);
      const ctx = c.getContext('2d');
      const r = (x,y,w,h,col) => { ctx.fillStyle=col; ctx.fillRect(x,y,w,h); };
      // Wall
      r(2,18,44,22,'#c8a870'); r(2,18,44,3,'#d8b880');
      // Roof
      r(0,8,48,12,'#803020'); r(4,4,40,8,'#983830'); r(10,1,28,6,'#b04038');
      r(0,8,48,2,'#602010');
      // Door
      r(18,26,12,14,'#6a3a10'); r(20,28,8,12,'#8a5020');
      r(23,33,2,3,'#d4a830'); // door handle
      // Windows
      r(4,22,10,8,'#80c0e8'); r(34,22,10,8,'#80c0e8');
      r(4,22,10,1,'#5a3010'); r(4,22,1,8,'#5a3010');
      r(34,22,10,1,'#5a3010'); r(34,22,1,8,'#5a3010');
      // Chimney
      r(36,0,8,10,'#907060'); r(36,0,8,2,'#706050');
      scene.textures.addCanvas('house', c);
    }

    // Well (16x20)
    {
      const c = this.makeCanvas(16, 20);
      const ctx = c.getContext('2d');
      const r = (x,y,w,h,col) => { ctx.fillStyle=col; ctx.fillRect(x,y,w,h); };
      r(2,8,12,12,'#909090'); r(0,10,16,10,'#808080');
      r(0,10,16,2,'#a0a0a0');
      r(0,8,4,4,'#707070'); r(12,8,4,4,'#707070');
      r(1,2,2,10,'#6a4020'); r(13,2,2,10,'#6a4020');
      r(0,2,16,3,'#5a3010'); r(6,0,4,4,'#8a5020');
      scene.textures.addCanvas('well', c);
    }

    // Chest (16x12)
    {
      const c = this.makeCanvas(16, 12);
      const ctx = c.getContext('2d');
      const r = (x,y,w,h,col) => { ctx.fillStyle=col; ctx.fillRect(x,y,w,h); };
      r(0,3,16,9,'#8a5020'); r(0,3,16,3,'#aa6828');
      r(0,3,16,2,'#4a2808');
      r(6,4,4,3,'#d4a820'); r(7,5,2,2,'#ffd040'); // lock
      r(0,0,16,4,'#aa6828'); r(0,0,16,1,'#c07830');
      scene.textures.addCanvas('chest', c);
    }

    // Chest Open (16x16)
    {
      const c = this.makeCanvas(16, 16);
      const ctx = c.getContext('2d');
      const r = (x,y,w,h,col) => { ctx.fillStyle=col; ctx.fillRect(x,y,w,h); };
      // Base
      r(0,7,16,9,'#8a5020'); r(0,7,16,3,'#aa6828');
      // Open lid (shifted up and back)
      r(0,0,16,5,'#aa6828'); r(0,0,16,1,'#c07830');
      // Inside darkness
      r(2,5,12,3,'#2a1808');
      // Loot glow inside
      r(6,6,4,2,'#ffd040');
      scene.textures.addCanvas('chest_open', c);
    }

    // Bow (arc_inceput) (8x16)
    {
      const c = this.makeCanvas(8, 16);
      const ctx = c.getContext('2d');
      const r = (x,y,w,h,col) => { ctx.fillStyle=col; ctx.fillRect(x,y,w,h); };
      r(3,0,2,1,'#6a4020'); r(2,1,2,2,'#6a4020'); r(1,3,2,3,'#6a4020');
      r(0,6,2,4,'#5a3010'); // handle
      r(1,10,2,3,'#6a4020'); r(2,13,2,2,'#6a4020'); r(3,15,2,1,'#6a4020');
      // String
      r(4,1,1,14,'#d0d0d0');
      scene.textures.addCanvas('arc_inceput', c);
    }

    // Bat (bata_tung_tung) (8x20)
    {
      const c = this.makeCanvas(8, 20);
      const ctx = c.getContext('2d');
      const r = (x,y,w,h,col) => { ctx.fillStyle=col; ctx.fillRect(x,y,w,h); };
      r(3,10,2,10,'#8a5020'); // handle
      r(2,0,4,10,'#c8903a');  // head
      r(2,0,4,2,'#e8b850');   // highlight
      // Thorns/spikes
      r(1,2,2,1,'#d0d0d0'); r(5,4,2,1,'#d0d0d0'); r(1,6,2,1,'#d0d0d0');
      scene.textures.addCanvas('bata_tung_tung', c);
    }

    // Arrow (projectile) (12x4)
    {
      const c = this.makeCanvas(12, 4);
      const ctx = c.getContext('2d');
      const r = (x,y,w,h,col) => { ctx.fillStyle=col; ctx.fillRect(x,y,w,h); };
      r(0,1,2,2,'#ffffff'); // feathers
      r(2,1,8,1,'#6a4020'); // shaft
      r(10,1,2,2,'#a0a0a0'); // arrowhead
      scene.textures.addCanvas('arrow', c);
    }

    // Vlad Tepes (32x40) - final NPC / reward
    {
      const c = this.makeCanvas(32, 40);
      const ctx = c.getContext('2d');
      const r = (x,y,w,h,col) => { ctx.fillStyle=col; ctx.fillRect(x,y,w,h); };
      // Cape (dramatic red)
      r(0,12,32,28,'#8a0010'); r(2,10,28,30,'#aa0018');
      r(4,12,24,26,'#cc001e');
      // Body/armor
      r(10,16,12,14,'#1a1a2a'); r(11,17,10,12,'#252535');
      // Head
      r(8,2,16,14,'#d4a060');
      // Mustache / face features
      r(11,10,4,2,'#1a0a00'); r(17,10,4,2,'#1a0a00'); // mustache
      r(13,7,2,3,'#1a1010'); r(17,7,2,3,'#1a1010'); // eyes (piercing)
      r(12,7,1,1,'#ff2020'); r(18,7,1,1,'#ff2020'); // red glint
      r(14,12,4,2,'#c09050'); // mouth stern
      // Crown / hat
      r(7,0,18,5,'#1a1a28'); r(9,0,14,3,'#252535');
      r(12,0,2,5,'#d4a820'); r(18,0,2,5,'#d4a820'); // crown spikes gold
      // Impaling spike (he holds one)
      r(26,10,2,30,'#8a6020'); r(25,8,4,4,'#a07030');
      r(26,0,2,10,'#c09040'); // spike tip
      scene.textures.addCanvas('vlad', c);
    }
  },

  genUI(scene) {
    // HP bar fill (1x1 scalable)
    const hpFill = this.makeCanvas(1, 1);
    hpFill.getContext('2d').fillStyle = '#cc2020';
    hpFill.getContext('2d').fillRect(0,0,1,1);
    scene.textures.addCanvas('hp_fill', hpFill);

    // Boss HP bar fill
    const bossFill = this.makeCanvas(1, 1);
    bossFill.getContext('2d').fillStyle = '#8800cc';
    bossFill.getContext('2d').fillRect(0,0,1,1);
    scene.textures.addCanvas('boss_fill', bossFill);

    // White pixel
    const white = this.makeCanvas(1, 1);
    white.getContext('2d').fillStyle = '#ffffff';
    white.getContext('2d').fillRect(0,0,1,1);
    scene.textures.addCanvas('white_px', white);
  },

  genParticles(scene) {
    // Blood/hit particle
    for (let i = 0; i < 3; i++) {
      const c = this.makeCanvas(4, 4);
      const ctx = c.getContext('2d');
      const colors = ['#cc0000','#ff4040','#ffaa00'];
      ctx.fillStyle = colors[i];
      ctx.fillRect(0,0,4,4);
      ctx.clearRect(0,0,1,1); ctx.clearRect(3,0,1,1);
      ctx.clearRect(0,3,1,1); ctx.clearRect(3,3,1,1);
      scene.textures.addCanvas(`particle${i}`, c);
    }
  }
};
