window.addEventListener('load', () => {
  const canvas = document.getElementById('canvas1');
  const ctx = canvas.getContext('2d');

  // Load images
  const playerImage = new Image();
  playerImage.src = 'https://www.frankslaboratory.co.uk/downloads/103/player.png';

  const projectileImage = new Image();
  projectileImage.src = 'https://www.frankslaboratory.co.uk/downloads/103/projectile.png';

  const backgroundLayersSrc = [
    'https://www.frankslaboratory.co.uk/downloads/103/layer1.png',
    'https://www.frankslaboratory.co.uk/downloads/103/layer2.png',
    'https://www.frankslaboratory.co.uk/downloads/103/layer3.png',
    'https://www.frankslaboratory.co.uk/downloads/103/layer4.png'
  ];
  const backgroundLayers = [];

  // Load background images
  backgroundLayersSrc.forEach(src => {
    const img = new Image();
    img.src = src;
    backgroundLayers.push(img);
  });

  class InputHandler {
    constructor(game) {
      this.game = game;
      window.addEventListener('keydown', (e) => {
        if ((e.key === 'ArrowUp' || e.key === 'ArrowDown') && !this.game.keys.includes(e.key)) {
          this.game.keys.push(e.key);
        } else if (e.key === ' ') {
          this.game.player.shootTop();
        }
      });

      window.addEventListener('keyup', (e) => {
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
      // Draw projectile image instead of rectangle
      context.drawImage(projectileImage, this.x, this.y, this.width * 2, this.height * 2);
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
      this.ammo = 20;
      this.maxAmmo = 50;
      this.ammoTimer = 0;
      this.ammoInterval = 500;
      this.image = playerImage;
      this.frameX = 0;
      this.frameY = 0;
      this.maxFrame = 37;
      this.frameTimer = 0;
      this.frameInterval = 100;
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

      // Handle projectiles
      this.projectiles.forEach(p => p.update());
      this.projectiles = this.projectiles.filter(p => !p.markedForDeletion);

      // Ammo recharging
      if (this.ammoTimer > this.ammoInterval) {
        if (this.ammo < this.maxAmmo) this.ammo++;
        this.ammoTimer = 0;
      } else {
        this.ammoTimer += deltaTime;
      }

      // Animate player sprite
      if (this.frameTimer > this.frameInterval) {
        if (this.frameX < this.maxFrame) this.frameX++;
        else this.frameX = 0;
        this.frameTimer = 0;
      } else {
        this.frameTimer += deltaTime;
      }
    }
    draw(context) {
      context.drawImage(
        this.image,
        this.frameX * this.width,
        this.frameY * this.height,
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
        this.projectiles.push(new Projectile(this.game, this.x + this.width, this.y + this.height / 2));
        this.ammo--;
      }
    }
  }

  class Layer {
    constructor(game, image, speedModifier) {
      this.game = game;
      this.image = image;
      this.speedModifier = speedModifier;
      this.width = 2400;
      this.height = 500;
      this.x = 0;
      this.y = 0;
    }
    update() {
      this.x -= this.game.speed * this.speedModifier;
      if (this.x <= -this.width) this.x = 0;
    }
    draw(context) {
      context.drawImage(this.image, this.x, this.y, this.width, this.height);
      context.drawImage(this.image, this.x + this.width, this.y, this.width, this.height);
    }
  }

  class Background {
    constructor(game) {
      this.game = game;
      this.layers = backgroundLayers.map((img, index) => new Layer(game, img, 0.2 + index * 0.2));
    }
    update() {
      this.layers.forEach(layer => layer.update());
    }
    draw(context) {
      this.layers.forEach(layer => layer.draw(context));
    }
  }

  class UI {
    constructor(game) {
      this.game = game;
      this.fontSize = 25;
      this.fontFamily = 'Helvetica';
      this.color = 'white';
    }
    draw(context) {
      context.save();
      context.fillStyle = this.color;
      context.font = `${this.fontSize}px ${this.fontFamily}`;
      context.fillText('Ammo: ' + this.game.player.ammo, 20, 40);
      context.restore();
    }
  }

  class Game {
    constructor(width, height) {
      this.width = width;
      this.height = height;
      this.player = new Player(this);
      this.input = new InputHandler(this);
      this.background = new Background(this);
      this.ui = new UI(this);
      this.keys = [];
      this.speed = 2;
      this.lastTime = 0;
    }
    update(deltaTime) {
      this.background.update();
      this.player.update(deltaTime);
    }
    draw(context) {
      this.background.draw(context);
      this.player.draw(context);
      this.ui.draw(context);
    }
  }

  const game = new Game(canvas.width, canvas.height);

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
