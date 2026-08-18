class Player {
  constructor(scene, x, y) {
    this.scene = scene;
    this.hp = window.GameState.playerHP;
    this.maxHp = window.GameState.playerMaxHP;
    this.atk = window.GameState.playerATK;
    this.def = window.GameState.playerDEF;
    this.speed = 130;
    this.isAttacking = false;
    this.isHurt = false;
    this.attackCooldown = 0;
    this.facing = 'down';
    this.invincibleTime = 0;
    this.projectiles = [];

    // Create sprite using graphics
    this.sprite = scene.add.graphics();
    this.sprite.setScale(4);
    this.container = scene.add.container(x, y);
    this.container.add(this.sprite);

    // Physics body
    this.body = scene.physics.add.existing(
      scene.add.rectangle(x, y, 40, 60, 0x000000, 0)
    );
    this.body.body.setCollideWorldBounds(true);

    this.drawSprite('down', 0);
    this.animFrame = 0;
    this.animTimer = 0;

    // Attack hitbox (melee)
    this.attackBox = scene.add.rectangle(x, y, 80, 80, 0xff0000, 0);
    scene.physics.add.existing(this.attackBox, true);

    // Keys
    this.keys = scene.input.keyboard.addKeys({
      up: Phaser.Input.Keyboard.KeyCodes.W,
      down: Phaser.Input.Keyboard.KeyCodes.S,
      left: Phaser.Input.Keyboard.KeyCodes.A,
      right: Phaser.Input.Keyboard.KeyCodes.D,
      attack: Phaser.Input.Keyboard.KeyCodes.SPACE,
      switchWeapon: Phaser.Input.Keyboard.KeyCodes.Q,
    });

    // Mouse attack
    scene.input.on('pointerdown', () => this.attack());
  }

  getWeapon() {
    const key = window.GameState.equippedWeapon || 'sabie_ruginita';
    return window.GameWeapons[key] || window.GameWeapons['sabie_ruginita'];
  }

  drawSprite(dir, frame) {
    const g = this.sprite;
    g.clear();
    const r = (x,y,w,h,c) => { g.fillStyle(c,1); g.fillRect(x,y,w,h); };

    if (this.isHurt && Math.floor(Date.now()/80)%2===0) return;

    const lw = (frame===1)?-1:(frame===2)?1:0;
    const weapon = this.getWeapon();

    // Helmet
    r(-5,-16,10,2,0x8a9aaa); r(-6,-14,12,6,0xa8b8c8); r(-5,-14,10,3,0xc0d0d8);
    r(-5,-8,10,1,0x7a8a98); r(-4,-7,8,1,0x101820); r(-5,-6,10,1,0x7a8a98);

    // Neck
    r(-3,-5,6,2,0x909aaa);

    // Pauldrons
    r(-8,-4,4,3,0xa0b0c0); r(4,-4,4,3,0xa0b0c0);

    // Chest
    r(-5,-3,10,8,0xa8b8c8); r(-5,-3,10,2,0xc8d8e0); r(-1,0,2,5,0x6a7a8a);

    // Cape
    r(-7,5,3,8,0xaa1010); r(4,5,3,8,0xaa1010);

    // Arms
    r(-7,0,2,6,0x8a9aaa); r(5,0,2,6,0x8a9aaa);

    // --- Weapon rendering based on equipped weapon ---
    const wKey = window.GameState.equippedWeapon || 'sabie_ruginita';
    if (!this.isAttacking) {
      if (wKey === 'sabie_ruginita') {
        // Rusted sword
        if (dir === 'left') { r(-9,2,1,8,0xa08060); r(-10,2,1,1,0xd4a820); }
        else { r(8,2,1,8,0xa08060); r(8,1,1,1,0xd4a820); }
      } else if (wKey === 'arc_inceput') {
        // Bow
        if (dir === 'left') {
          r(-10,-4,2,16,0x6a4020); r(-11,0,1,8,0xd0d0d0); // bow stave + string
        } else {
          r(9,-4,2,16,0x6a4020); r(11,0,1,8,0xd0d0d0);
        }
      } else if (wKey === 'bata_tung_tung') {
        // Tung Tung's bat — big and brown
        if (dir === 'left') {
          r(-14,-6,5,14,0xc8903a); r(-15,-8,7,5,0xd8a040); r(-16,-9,9,2,0xe8b850);
          // Spikes
          r(-12,-10,2,2,0xd0d0d0); r(-11,-8,2,2,0xd0d0d0);
        } else {
          r(9,-6,5,14,0xc8903a); r(8,-8,7,5,0xd8a040); r(7,-9,9,2,0xe8b850);
          // Spikes
          r(10,-10,2,2,0xd0d0d0); r(9,-8,2,2,0xd0d0d0);
        }
      }
    } else {
      // ATTACKING swing
      if (wKey === 'bata_tung_tung') {
        if (dir === 'right' || dir === 'down') { r(4,-8,14,5,0xc8903a); r(17,-10,5,8,0xd8a040); }
        else if (dir === 'left' || dir === 'up') { r(-18,-8,14,5,0xc8903a); r(-23,-10,5,8,0xd8a040); }
      } else if (wKey === 'arc_inceput') {
        // Bow drawn back
        if (dir === 'right' || dir === 'down') { r(9,-6,2,14,0x6a4020); r(11,-4,1,10,0xffd070); }
        else { r(-11,-6,2,14,0x6a4020); r(-12,-4,1,10,0xffd070); }
      } else {
        // Sword swing
        if (dir === 'right' || dir === 'down') { r(6,-4,8,2,0xc0c8d0); r(13,-5,2,2,0xd4a820); }
        else if (dir === 'left' || dir === 'up') { r(-14,-4,8,2,0xc0c8d0); r(-16,-5,2,2,0xd4a820); }
      }
    }

    // Waist
    r(-5,5,10,2,0x707a88); r(-6,7,4,3,0x808898); r(2,7,4,3,0x808898);

    // Legs
    r(-5,10,4,6+lw,0x8090a0); r(1,10,4,6-lw,0x8090a0);
    // Boots
    r(-6,15+lw,5,2,0x505868); r(1,15-lw,5,2,0x505868);
  }

  attack() {
    if (this.isAttacking || this.attackCooldown > 0) return;
    const weapon = this.getWeapon();
    this.isAttacking = true;
    this.attackCooldown = weapon.cooldown;

    if (weapon.type === 'ranged') {
      // Fire a projectile
      const px = this.body.x;
      const py = this.body.y;
      const dmg = Math.floor(this.atk * weapon.damageMult);
      const proj = new Projectile(this.scene, px, py, this.facing, dmg, weapon.speed || 400);
      this.projectiles.push(proj);
      // Notify scene of active projectiles
      this.scene.events.emit('player-projectile', proj);
    } else {
      // Melee hitbox
      const offset = 60;
      const bx = this.body.x + (this.facing==='right' ? offset : this.facing==='left' ? -offset : 0);
      const by = this.body.y + (this.facing==='down' ? offset : this.facing==='up' ? -offset : 0);
      this.attackBox.setPosition(bx, by);
      this.attackBox.body.reset(bx, by);
      const dmg = Math.floor(this.atk * weapon.damageMult);
      this.scene.events.emit('player-attack', this.attackBox, dmg);
    }

    this.scene.time.delayedCall(200, () => {
      this.isAttacking = false;
      this.attackBox.setPosition(-9999, -9999);
    });
  }

  takeDamage(amount) {
    if (this.invincibleTime > 0 || this.isHurt) return;
    const dmg = Math.max(1, amount - this.def);
    this.hp = Math.max(0, this.hp - dmg);
    window.GameState.playerHP = this.hp;
    this.isHurt = true;
    this.invincibleTime = 1500;

    this.scene.time.delayedCall(600, () => { this.isHurt = false; });

    const dmgTxt = this.scene.add.text(
      this.body.x, this.body.y - 20, `-${dmg}`,
      { fontFamily:'Cinzel,serif', fontSize:'22px', color:'#ff4040', stroke:'#000',strokeThickness:3 }
    ).setDepth(100);
    this.scene.tweens.add({ targets:dmgTxt, y:'-=40', alpha:0, duration:1000, onComplete:()=>dmgTxt.destroy() });

    if (this.hp <= 0) {
      this.scene.events.emit('player-dead');
    }
  }

  switchWeapon() {
    const gs = window.GameState;
    const inv = gs.inventory;
    if (inv.length <= 1) return;
    const idx = inv.indexOf(gs.equippedWeapon);
    gs.equippedWeapon = inv[(idx + 1) % inv.length];
    const wData = window.GameWeapons[gs.equippedWeapon];
    // Show toast
    const toast = this.scene.add.text(960, 200,
      `Armă echipată: ${wData ? wData.name : gs.equippedWeapon}`,
      { fontFamily:'Cinzel,serif', fontSize:'22px', color:'#ffd700', stroke:'#000', strokeThickness:3 }
    ).setOrigin(0.5).setScrollFactor(0).setDepth(200).setAlpha(0);
    this.scene.tweens.add({ targets:toast, alpha:1, duration:300, yoyo:true, hold:1200, onComplete:()=>toast.destroy() });
  }

  update(delta) {
    const { up, down, left, right, attack, switchWeapon } = this.keys;
    let vx = 0, vy = 0;

    if (up.isDown)    { vy = -this.speed; this.facing = 'up'; }
    if (down.isDown)  { vy =  this.speed; this.facing = 'down'; }
    if (left.isDown)  { vx = -this.speed; this.facing = 'left'; }
    if (right.isDown) { vx =  this.speed; this.facing = 'right'; }

    if (vx !== 0 && vy !== 0) { vx *= 0.707; vy *= 0.707; }

    this.body.body.setVelocity(vx, vy);

    this.container.setPosition(this.body.x, this.body.y);
    this.sprite.setPosition(0, 0);

    if (Phaser.Input.Keyboard.JustDown(attack)) this.attack();
    if (Phaser.Input.Keyboard.JustDown(switchWeapon)) this.switchWeapon();

    if (this.attackCooldown > 0) this.attackCooldown -= delta;
    if (this.invincibleTime > 0) this.invincibleTime -= delta;

    // Clean up dead projectiles
    this.projectiles = this.projectiles.filter(p => p.alive);

    const moving = vx !== 0 || vy !== 0;
    this.animTimer += delta;
    if (moving && this.animTimer > 150) {
      this.animTimer = 0;
      this.animFrame = (this.animFrame + 1) % 3;
    } else if (!moving) {
      this.animFrame = 0;
    }

    this.drawSprite(this.facing, this.animFrame);
  }

  getPosition() {
    return { x: this.body.x, y: this.body.y };
  }
}
