window.addEventListener('load', function() {
  const canvas = document.getElementById('canvas1');
  const ctx = canvas.getContext('2d');

  const enemySprite = new Image();
  enemySprite.src = 'angler1.png'; // Make sure you download and put in your directory

  const playerSprite = new Image();
  playerSprite.src = 'player.png';

  class InputHandler {
    constructor(game) {
      this.game = game;
      window.addEventListener('keydown', e => {
        if ((e.key === 'ArrowUp' || e.key === 'ArrowDown') &&
            !this.game.keys.includes(e.key)) {
          this.game.keys.push(e.key);
        } else if (e.key === ' ' || e.key === "Spacebar") {
          this.game.player.shootTop();
        }
      });

      window.addEventListener('keyup', e => {
        const index = this.game.keys.indexOf(e.key);
        if (index > -1) this.game.keys.splice(index, 1);
      });
    }
  }

  class Projectile {
    constructor(game, x, y) {
      this.game = game;
      this.x = x;
      this.y = y;
      this.width = 10;
      this.height = 3;
      this.speed = 5;
      this.markedForDeletion = false;
    }
    update() {
      this.x += this.speed;
      if (this.x > this.game.width * 0.8) this.markedForDeletion = true;
    }
    draw(context) {
      context.fillStyle = 'yellow';
      context.fillRect(this.x, this.y, this.width, this.height);
    }
  }

  class Enemy {
    constructor(game) {
      this.game = game;
      this.spriteWidth = 228;
      this.spriteHeight = 169;
      this.width = this.spriteWidth / 2;
      this.height = this.spriteHeight / 2;
      this.x = this.game.width;
      this.y = Math.random() * (this.game.height - this.height);
      this.frameX = 0;
      this.maxFrame = 37; // Frames in sprite sheet
      this.frameTimer = 0;
      this.frameInterval = 100; // ms
      this.speedX = Math.random() * -1.5 - 0.5;
      this.markedForDeletion = false;
    }
    update(deltaTime) {
      this.x += this.speedX;
      if (this.x + this.width < 0) this.markedForDeletion = true;

      // Animate sprite
      if (this.frameTimer > this.frameInterval) {
        this.frameX = (this.frameX + 1) % this.maxFrame;
        this.frameTimer = 0;
      } else {
        this.frameTimer += deltaTime;
      }
    }
    draw(context) {
      context.drawImage(
        enemySprite,
        this.frameX * this.spriteWidth,
        0,
        this.spriteWidth,
        this.spriteHeight,
        this.x,
        this.y,
        this.width,
        this.height
      );
    }
  }

  class Player {
    constructor(game) {
      this.game = game;
      this.width = 120;
      this.height = 190;
      this.x = 20;
      this.y = 100;
      this.speedY = 0;
      this.maxSpeed = 3;
      this.projectiles = [];
      this.frameX = 0;
      this.frameY = 0;
      this.maxFrame = 37;
      this.frameTimer = 0;
      this.frameInterval = 100;
      this.ammo = 20;
      this.maxAmmo = 50;
      this.ammoTimer = 0;
      this.ammoInterval = 500;
    }
    update(deltaTime) {
      if (this.game.keys.includes('ArrowUp')) {
        this.speedY = -this.maxSpeed;
      } else if (this.game.keys.includes('ArrowDown')) {
        this.speedY = this.maxSpeed;
      } else {
        this.speedY = 0;
      }
      this.y += this.speedY;

      if (this.y < 0) this.y = 0;
      if (this.y > this.game.height - this.height) this.y = this.game.height - this.height;

      this.projectiles.forEach(p => p.update());
      this.projectiles = this.projectiles.filter(p => !p.markedForDeletion);

      if (this.ammoTimer > this.ammoInterval) {
        if (this.ammo < this.maxAmmo) this.ammo++;
        this.ammoTimer = 0;
      } else {
        this.ammoTimer += deltaTime;
      }

      // Animate player sprite
      if (this.frameTimer > this.frameInterval) {
        this.frameX = (this.frameX + 1) % this.maxFrame;
        this.frameTimer = 0;
      } else {
        this.frameTimer += deltaTime;
      }
    }
    draw(context) {
      context.drawImage(
        playerSprite,
        this.frameX * this.width,
        0,
        this.width,
        this.height,
        this.x,
        this.y,
        this.width,
        this.height
      );

      this.projectiles.forEach(p => p.draw(context));
    }
    shootTop() {
      if (this.ammo > 0) {
        this.projectiles.push(
          new Projectile(this.game, this.x + this.width, this.y + this.height / 2)
        );
        this.ammo--;
      }
    }
  }

  class Game {
    constructor(width, height) {
      this.width = width;
      this.height = height;
      this.player = new Player(this);
      this.input = new InputHandler(this);
      this.keys = [];
      this.enemies = [];
      this.enemyTimer = 0;
      this.enemyInterval = 1000; // Spawn every 1 second
      this.lastTime = 0;
      this.score = 0;
    }
    update(deltaTime) {
      this.player.update(deltaTime);

      if (this.enemyTimer > this.enemyInterval) {
        this.addEnemy();
        this.enemyTimer = 0;
      } else {
        this.enemyTimer += deltaTime;
      }

      this.enemies.forEach(enemy => {
        enemy.update(deltaTime);

        this.checkCollision(this.player, enemy);

        this.player.projectiles.forEach(projectile => {
          if (this.checkCollision(projectile, enemy)) {
            enemy.markedForDeletion = true;
            projectile.markedForDeletion = true;
            this.score++;
          }
        });
      });

      this.enemies = this.enemies.filter(enemy => !enemy.markedForDeletion);
    }
    draw(context) {
      this.player.draw(context);
      this.enemies.forEach(enemy => enemy.draw(context));

      // Draw score
      context.fillStyle = 'white';
      context.font = '25px Arial';
      context.fillText('Score: ' + this.score, 20, 40);

      // Draw ammo bar
      for (let i = 0; i < this.player.ammo; i++) {
        context.fillStyle = 'yellow';
        context.fillRect(20 + i * 10, 60, 8, 20);
      }
    }
    addEnemy() {
      this.enemies.push(new Enemy(this));
    }
    checkCollision(rect1, rect2) {
      return (
        rect1.x < rect2.x + rect2.width &&
        rect1.x + rect1.width > rect2.x &&
        rect1.y < rect2.y + rect2.height &&
        rect1.y + rect1.height > rect2.y
      );
    }
  }

  // Game instance
  const game = new Game(canvas.width, canvas.height);

  // Animation loop
  function animate(timeStamp = 0) {
    const deltaTime = timeStamp - game.lastTime;
    game.lastTime = timeStamp;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    game.update(deltaTime);
    game.draw(ctx);

    requestAnimationFrame(animate);
  }

  animate();
});
