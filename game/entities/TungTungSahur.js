class TungTungSahur {
  constructor(scene, x, y) {
    this.scene = scene;
    this.hp = 300;
    this.maxHp = 300;
    this.atk = 20;
    this.speed = 60;
    this.phase = 1;
    this.state = 'patrol'; // patrol | charge | attack | hurt | dead
    this.patrolTimer = 0;
    this.patrolDir = { x: 1, y: 0 };
    this.patrolOriginX = x;
    this.patrolOriginY = y;
    this.chargeTimer = 0;
    this.attackCooldown = 0;
    this.throwCooldown = 0;
    this.screenShakeOnCharge = true;
    this.stunTime = 0;
    this.animFrame = 0;
    this.animTimer = 0;
    this.dialogShown = false;

    // Physics body
    this.body = scene.physics.add.existing(
      scene.add.rectangle(x, y, 60, 80, 0x000000, 0)
    );
    this.body.body.setCollideWorldBounds(true);

    // Graphics
    this.sprite = scene.add.graphics().setDepth(5);
    this.sprite.setScale(3.5);

    // Name label
    this.nameLabel = scene.add.text(x, y - 50, '🪵 TUNG TUNG SAHUR', {
      fontFamily: 'Cinzel, serif', fontSize: '18px', color: '#ff8800',
      stroke: '#000', strokeThickness: 3,
    }).setOrigin(0.5).setDepth(10);

    // HP bar bg
    this.hpBarBg = scene.add.rectangle(x, y - 38, 60, 8, 0x330000).setDepth(9);
    this.hpBar   = scene.add.rectangle(x - 30, y - 38, 60, 8, 0xcc3000).setOrigin(0, 0.5).setDepth(10);

    // Dialog bubble for boss cry
    this.dialogText = null;

    this.drawSprite(0);
  }

  drawSprite(frame) {
    const g = this.sprite;
    g.clear();
    const px = this.body.x, py = this.body.y;
    g.setPosition(px, py);

    const r = (x,y,w,h,c) => { g.fillStyle(c,1); g.fillRect(x-14,y-16,w,h); };

    if (this.state === 'dead') {
      g.fillStyle(0xe0ac69,0.5); g.fillEllipse(0,16,36,12);
      return;
    }

    const bob = Math.sin(Date.now()/300) * 2;

    // Body (shirtless guy)
    r(6+bob*0.2,8,16,14,0xe0ac69);
    // Head
    r(8,0,12,12,0xe0ac69);
    // Hair
    r(8,-2,12,4,0x101010); r(6,0,4,6,0x101010);
    // Eyes
    const eyeCol = this.phase === 2 ? 0xff1010 : 0xffffff;
    r(10,4,3,3,eyeCol); r(15,4,3,3,eyeCol);
    if(this.phase !== 2) { r(11,5,1,1,0x000000); r(16,5,1,1,0x000000); }
    // Sarong (pants)
    r(6,22,16,8,0x804040);
    // Legs (walk anim)
    const lw = frame===1?-2:frame===2?2:0;
    r(7,30,5,8+lw,0xe0ac69); r(16,30,5,8-lw,0xe0ac69);

    // Left arm & Bucket
    r(2,10,4,8,0xe0ac69);
    r(-4,14,10,14,0x6080a0); // plastic gallon/bucket
    r(-2,12,6,2,0x406080); // bucket cap

    // Right arm & BAT
    if (this.state === 'attack') {
      // Raised bat
      r(22,4,4,6,0xe0ac69);
      g.fillStyle(0xb87830,1); g.fillRect(10,-24,4,20); // bat
    } else {
      // Lowered bat
      r(22,10,4,8,0xe0ac69);
      g.fillStyle(0xb87830,1); g.fillRect(16,2,4,18);
    }
  }

  showDialog(text, duration) {
    if (this.dialogText) this.dialogText.destroy();
    const px = this.body.x, py = this.body.y;
    this.dialogText = this.scene.add.text(px, py - 70, text, {
      fontFamily: 'Cinzel, serif', fontSize: '20px', color: '#ffffff',
      stroke: '#000', strokeThickness: 4,
      backgroundColor: '#00000088', padding: { x:8, y:4 }
    }).setOrigin(0.5).setDepth(20);
    this.scene.time.delayedCall(duration || 2000, () => {
      if (this.dialogText) { this.dialogText.destroy(); this.dialogText = null; }
    });
  }

  takeDamage(amount) {
    if (this.state === 'dead' || this.stunTime > 0) return;
    this.hp = Math.max(0, this.hp - amount);
    this.stunTime = 300;
    this.state = 'hurt';

    // Update HP bar
    const pct = this.hp / this.maxHp;
    this.hpBar.setScale(pct, 1);
    this.hpBar.setFillStyle(pct > 0.5 ? 0xcc3000 : 0xff1010);

    // Damage number
    const dmgTxt = this.scene.add.text(
      this.body.x + Phaser.Math.Between(-10,10),
      this.body.y - 30,
      `-${amount}`,
      { fontFamily:'Cinzel,serif', fontSize:'20px', color:'#ffcc00', stroke:'#000',strokeThickness:3 }
    ).setDepth(100);
    this.scene.tweens.add({ targets:dmgTxt, y:'-=50', alpha:0, duration:900, onComplete:()=>dmgTxt.destroy() });

    // Phase 2 at 50% HP
    if (this.hp <= this.maxHp * 0.5 && this.phase === 1) {
      this.phase = 2;
      this.speed = 100;
      this.atk = 32;
      this.showDialog('TUNG TUNG TUNG TUNG!!! 🪵🔥', 3000);
      this.scene.cameras.main.shake(500, 0.015);
    }

    if (this.hp <= 0) {
      this.die();
      return;
    }

    this.scene.time.delayedCall(300, () => {
      if (this.state !== 'dead') this.state = 'patrol';
    });
  }

  throwBat(targetX, targetY) {
    if(this.state === 'dead') return;
    const px = this.body.x;
    const py = this.body.y;
    
    const bat = this.scene.add.graphics();
    bat.fillStyle(0xb87830, 1);
    bat.fillRect(-4, -12, 8, 24);
    
    this.scene.physics.add.existing(bat);
    bat.body.setSize(16, 24);
    bat.setPosition(px, py);
    
    this.scene.tweens.add({
      targets: bat,
      rotation: Math.PI * 4,
      duration: 800,
      repeat: -1
    });

    const angle = Math.atan2(targetY - py, targetX - px);
    const speed = 280;
    bat.body.setVelocity(Math.cos(angle) * speed, Math.sin(angle) * speed);
    
    bat.damage = this.atk * 0.8;
    this.scene.bossProjectiles.add(bat);

    this.scene.time.delayedCall(3000, () => {
      if (bat.active) bat.destroy();
    });
  }

  die() {
    this.state = 'dead';
    this.body.body.setVelocity(0, 0);
    this.showDialog('AAAAAAAHHH...', 2500);
    this.scene.cameras.main.shake(800, 0.02);

    this.scene.tweens.add({
      targets: [this.sprite, this.nameLabel, this.hpBar, this.hpBarBg],
      alpha: 0, duration: 1500, delay: 1000,
      onComplete: () => {
        window.GameState.bossesDefeated.push('tungtung');
        this.scene.events.emit('boss-defeated', 'tungtung');
        this.cleanup();
      }
    });
  }

  cleanup() {
    this.sprite.destroy();
    this.nameLabel.destroy();
    this.hpBar.destroy();
    this.hpBarBg.destroy();
    this.body.destroy();
    if (this.dialogText) this.dialogText.destroy();
  }

  update(delta, playerX, playerY) {
    if (this.state === 'dead') return;

    this.animTimer += delta;
    if (this.animTimer > 200) { this.animTimer = 0; this.animFrame = (this.animFrame+1)%3; }
    if (this.attackCooldown > 0) this.attackCooldown -= delta;
    if (this.throwCooldown > 0) this.throwCooldown -= delta;
    if (this.stunTime > 0) { this.stunTime -= delta; return; }

    const dx = playerX - this.body.x;
    const dy = playerY - this.body.y;
    const dist = Math.sqrt(dx*dx + dy*dy);

    // State machine
    switch (this.state) {
      case 'patrol': {
        this.patrolTimer += delta;
        // Move toward player when in range
        if (dist < 300) {
          this.state = 'charge';
          if (!this.dialogShown) {
            this.dialogShown = true;
            this.showDialog('TUNG TUNG SAHUR!!! 🪵', 2000);
            if (this.screenShakeOnCharge) {
              this.scene.cameras.main.shake(300, 0.008);
              this.screenShakeOnCharge = false;
            }
          }
        } else {
          // Patrol back and forth
          if (this.patrolTimer > 1500) {
            this.patrolTimer = 0;
            this.patrolDir.x = -this.patrolDir.x;
          }
          this.body.body.setVelocity(this.patrolDir.x * 40, 0);
        }
        break;
      }
      case 'charge': {
        if (dist > 400) { this.state = 'patrol'; this.dialogShown = false; break; }
        
        if (this.phase === 2 && this.throwCooldown <= 0 && dist > 100 && dist < 350) {
          this.throwCooldown = 2500;
          this.state = 'throw';
          this.body.body.setVelocity(0, 0);
          this.scene.time.delayedCall(200, () => {
            this.throwBat(playerX, playerY);
            this.scene.time.delayedCall(300, () => {
              if (this.state !== 'dead') this.state = 'charge';
            });
          });
          break;
        }

        if (dist < 36) {
          // Attack!
          this.body.body.setVelocity(0, 0);
          if (this.state !== 'attack' && this.attackCooldown <= 0) {
            this.state = 'attack';
            this.attackCooldown = this.phase === 1 ? 1200 : 800;
            this.scene.events.emit('boss-attack', this, this.atk);
            this.scene.time.delayedCall(400, () => {
              if (this.state !== 'dead') this.state = 'charge';
            });
          }
        } else {
          // Chase
          const speed = this.speed * (this.phase === 2 ? 1.4 : 1);
          this.body.body.setVelocity((dx/dist)*speed, (dy/dist)*speed);
        }
        break;
      }
      case 'throw':
      case 'attack': {
        this.body.body.setVelocity(0, 0);
        break;
      }
      case 'hurt': {
        this.body.body.setVelocity(
          -(dx/dist) * 80, -(dy/dist) * 80
        );
        break;
      }
    }

    // Update label/bar positions
    const px = this.body.x, py = this.body.y;
    this.nameLabel.setPosition(px, py - 52);
    this.hpBarBg.setPosition(px, py - 40);
    this.hpBar.setPosition(px - 30, py - 40);
    if (this.dialogText) this.dialogText.setPosition(px, py - 72);

    this.drawSprite(this.animFrame);
  }
}
