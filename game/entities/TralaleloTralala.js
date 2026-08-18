class TralaleloTralala {
  constructor(scene, x, y) {
    this.scene = scene;
    this.hp = 400;
    this.maxHp = 400;
    this.atk = 25;
    this.speed = 80;
    this.phase = 1;
    this.state = 'swim'; // swim | rush | spin | hurt | dead
    this.swimAngle = 0;
    this.swimRadius = 120;
    this.centerX = x;
    this.centerY = y;
    this.rushTimer = 0;
    this.rushDir = { x:0, y:0 };
    this.attackCooldown = 0;
    this.throwCooldown = 0;
    this.stunTime = 0;
    this.animFrame = 0;
    this.animTimer = 0;
    this.spinAngle = 0;
    this.dialogShown = false;

    this.body = scene.physics.add.existing(
      scene.add.rectangle(x, y, 70, 70, 0x000000, 0)
    );
    this.body.body.setCollideWorldBounds(true);
    this.sprite = scene.add.graphics().setDepth(5);
    this.sprite.setScale(3.5);

    this.nameLabel = scene.add.text(x, y - 50, '🦈 TRALALELO TRALALA', {
      fontFamily: 'Cinzel, serif', fontSize: '18px', color: '#4488ff',
      stroke: '#000', strokeThickness: 3,
    }).setOrigin(0.5).setDepth(10);

    this.hpBarBg = scene.add.rectangle(x, y-38, 70, 8, 0x001133).setDepth(9);
    this.hpBar   = scene.add.rectangle(x-35, y-38, 70, 8, 0x2266cc).setOrigin(0, 0.5).setDepth(10);

    this.dialogText = null;
    this.drawSprite(0);
  }

  drawSprite(frame) {
    const g = this.sprite;
    g.clear();
    const px = this.body.x, py = this.body.y;
    g.setPosition(px, py);

    const r = (x,y,w,h,c) => { g.fillStyle(c,1); g.fillRect(x-14,y-14,w,h); };

    if (this.state === 'dead') {
      g.fillStyle(0xa08060,0.5); g.fillEllipse(0,14,30,12);
      return;
    }

    const wobble = Math.sin(Date.now()/200) * 2;
    const spin = this.state === 'spin' ? this.spinAngle : 0;

    if (spin) { g.rotation = spin; }

    // Cat body
    r(4,8,20,14,0xa08060);
    // Cat head
    r(4+wobble,-4,20,16,0xa08060);
    // Ears
    r(6+wobble,-10,4,6,0xa08060); r(18+wobble,-10,4,6,0xa08060);
    // Inner ears
    r(7+wobble,-8,2,4,0xe0a0a0); r(19+wobble,-8,2,4,0xe0a0a0);
    // Eyes
    const eyeCol = this.phase === 2 ? 0xff0000 : 0x000000;
    r(8+wobble,2,4,4,eyeCol); r(16+wobble,2,4,4,eyeCol);
    if (this.phase !== 2) { r(9+wobble,2,2,2,0xffffff); r(17+wobble,2,2,2,0xffffff); }
    // Nose/Mouth
    r(13+wobble,6,2,2,0xe0a0a0);

    // Legs
    const lw = frame===1?-2:frame===2?2:0;
    r(6,22,4,6+lw,0xa08060); r(18,22,4,6-lw,0xa08060);

    // Tail
    r(24,10,8,4,0xa08060); r(28,6,4,6,0xa08060);

    g.rotation = 0;
  }

  showDialog(text, duration) {
    if (this.dialogText) this.dialogText.destroy();
    const px = this.body.x, py = this.body.y;
    this.dialogText = this.scene.add.text(px, py - 70, text, {
      fontFamily: 'Cinzel, serif', fontSize: '20px', color: '#aaccff',
      stroke: '#000', strokeThickness: 4,
      backgroundColor: '#00000088', padding: {x:8, y:4}
    }).setOrigin(0.5).setDepth(20);
    this.scene.time.delayedCall(duration||2000, () => {
      if (this.dialogText) { this.dialogText.destroy(); this.dialogText = null; }
    });
  }

  takeDamage(amount) {
    if (this.state === 'dead' || this.stunTime > 0) return;
    this.hp = Math.max(0, this.hp - amount);
    this.stunTime = 250;
    this.state = 'hurt';

    const pct = this.hp / this.maxHp;
    this.hpBar.setScale(pct, 1);
    this.hpBar.setFillStyle(pct > 0.5 ? 0x2266cc : 0x4488ff);

    const dmgTxt = this.scene.add.text(
      this.body.x + Phaser.Math.Between(-10,10), this.body.y - 30,
      `-${amount}`, { fontFamily:'Cinzel,serif', fontSize:'20px', color:'#88ccff', stroke:'#000',strokeThickness:3 }
    ).setDepth(100);
    this.scene.tweens.add({ targets:dmgTxt, y:'-=50', alpha:0, duration:900, onComplete:()=>dmgTxt.destroy() });

    if (this.hp <= this.maxHp * 0.5 && this.phase === 1) {
      this.phase = 2;
      this.speed = 130;
      this.atk = 38;
      this.swimRadius = 180;
      this.showDialog('TRALALELO TRALAAAAAA!!! 🦈💀', 3000);
      this.scene.cameras.main.shake(600, 0.02);
      // Spin attack on phase 2 entry
      this.state = 'spin';
      this.spinAngle = 0;
      this.scene.time.delayedCall(2500, () => {
        if (this.state !== 'dead') this.state = 'rush';
      });
    }

    if (this.hp <= 0) { this.die(); return; }
    this.scene.time.delayedCall(250, () => {
      if (this.state !== 'dead') this.state = this.phase===2 ? 'rush' : 'swim';
    });
  }

  throwShark(targetX, targetY) {
    if(this.state === 'dead') return;
    const px = this.body.x;
    const py = this.body.y;
    
    const proj = this.scene.add.graphics();
    proj.fillStyle(0x2266cc, 1);
    proj.fillRect(-8, -4, 16, 8);
    proj.fillStyle(0x88ccff, 1);
    proj.fillRect(-4, -2, 8, 4);
    
    this.scene.physics.add.existing(proj);
    proj.body.setSize(16, 8);
    proj.setPosition(px, py);
    
    const angle = Math.atan2(targetY - py, targetX - px);
    proj.rotation = angle;
    
    const speed = 320;
    proj.body.setVelocity(Math.cos(angle) * speed, Math.sin(angle) * speed);
    
    proj.damage = this.atk * 0.7;
    this.scene.bossProjectiles.add(proj);

    this.scene.time.delayedCall(2500, () => {
      if (proj.active) proj.destroy();
    });
  }

  die() {
    this.state = 'dead';
    this.body.body.setVelocity(0, 0);
    this.showDialog('TRALA... lelo...', 2500);
    this.scene.cameras.main.shake(800, 0.02);
    this.scene.tweens.add({
      targets: [this.sprite, this.nameLabel, this.hpBar, this.hpBarBg],
      alpha: 0, duration: 1500, delay: 1000,
      onComplete: () => {
        window.GameState.bossesDefeated.push('tralalelo');
        this.scene.events.emit('boss-defeated', 'tralalelo');
        this.cleanup();
      }
    });
  }

  cleanup() {
    this.sprite.destroy(); this.nameLabel.destroy();
    this.hpBar.destroy(); this.hpBarBg.destroy();
    this.body.destroy();
    if (this.dialogText) this.dialogText.destroy();
  }

  update(delta, playerX, playerY) {
    if (this.state === 'dead') return;
    this.animTimer += delta;
    if (this.animTimer > 180) { this.animTimer = 0; this.animFrame = (this.animFrame+1)%3; }
    if (this.attackCooldown > 0) this.attackCooldown -= delta;
    if (this.throwCooldown > 0) this.throwCooldown -= delta;
    if (this.stunTime > 0) { this.stunTime -= delta; return; }

    const dx = playerX - this.body.x;
    const dy = playerY - this.body.y;
    const dist = Math.sqrt(dx*dx + dy*dy);

    switch(this.state) {
      case 'swim': {
        // Circular swim pattern
        this.swimAngle += delta * 0.0015 * (this.phase===2?1.8:1);
        const nx = this.centerX + Math.cos(this.swimAngle) * this.swimRadius;
        const ny = this.centerY + Math.sin(this.swimAngle) * this.swimRadius;
        const sdx = nx - this.body.x, sdy = ny - this.body.y;
        const sd = Math.sqrt(sdx*sdx+sdy*sdy)+0.1;
        this.body.body.setVelocity((sdx/sd)*this.speed, (sdy/sd)*this.speed);

        if (dist < 350 && !this.dialogShown) {
          this.dialogShown = true;
          this.showDialog('Tralalelo... Tralala! 🦈', 2000);
          this.scene.time.delayedCall(2000, () => { this.state = 'rush'; });
        }
        break;
      }
      case 'rush': {
        if (this.phase === 2 && this.throwCooldown <= 0 && dist > 120 && dist < 300) {
          this.throwCooldown = 2000;
          this.state = 'throw';
          this.body.body.setVelocity(0,0);
          this.scene.time.delayedCall(200, () => {
            this.throwShark(playerX, playerY);
            // throw spread
            this.scene.time.delayedCall(150, () => this.throwShark(playerX + 50, playerY + 50));
            this.scene.time.delayedCall(300, () => {
              if (this.state!=='dead') this.state='rush';
            });
          });
          break;
        }

        if (dist < 38) {
          this.body.body.setVelocity(0,0);
          if (this.attackCooldown <= 0) {
            this.attackCooldown = this.phase===1?1500:900;
            this.scene.events.emit('boss-attack', this, this.atk);
            // Return to swim
            this.scene.time.delayedCall(500, () => {
              if (this.state!=='dead') this.state='swim';
            });
          }
        } else {
          const speed = this.speed * (this.phase===2?1.5:1);
          this.body.body.setVelocity((dx/dist)*speed, (dy/dist)*speed);
        }
        break;
      }
      case 'throw': {
        this.body.body.setVelocity(0, 0);
        break;
      }
      case 'spin': {
        this.spinAngle += delta * 0.008;
        this.body.body.setVelocity(
          Math.cos(this.spinAngle)*150, Math.sin(this.spinAngle)*150
        );
        // Damage player on contact during spin
        if (dist < 50 && this.attackCooldown <= 0) {
          this.attackCooldown = 600;
          this.scene.events.emit('boss-attack', this, this.atk * 0.8);
        }
        break;
      }
      case 'hurt': {
        this.body.body.setVelocity(-(dx/dist)*100, -(dy/dist)*100);
        break;
      }
    }

    const px = this.body.x, py = this.body.y;
    this.nameLabel.setPosition(px, py - 52);
    this.hpBarBg.setPosition(px, py-40);
    this.hpBar.setPosition(px-35, py-40);
    if (this.dialogText) this.dialogText.setPosition(px, py-72);

    this.drawSprite(this.animFrame);
  }
}
