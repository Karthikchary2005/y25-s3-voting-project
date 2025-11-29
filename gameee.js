// --- Canvas Setup
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
canvas.width = 800;
canvas.height = 500;

// --- Asset Loading
const backgroundLayers = [
    "layer1.png", "layer2.png", "layer3.png", "layer4.png"
].map(src => {
    let img = new Image();
    img.src = src;
    return img;
});

const playerImg = new Image();
playerImg.src = "player.png";

// --- Parallax Background Class
class Layer {
    constructor(image, speedModifier) {
        this.x = 0;
        this.y = 0;
        this.width = 800;
        this.height = 500;
        this.image = image;
        this.speedModifier = speedModifier;
        this.speed = 2 * this.speedModifier;
    }
    update() {
        this.speed = 2 * this.speedModifier;
        if (this.x <= -this.width) {
            this.x = 0;
        }
        this.x = Math.floor(this.x - this.speed);
    }
    draw() {
        ctx.drawImage(this.image, this.x, this.y, this.width, this.height);
        ctx.drawImage(this.image, this.x + this.width, this.y, this.width, this.height);
    }
}
// Instantiate layers (adjust speed modifiers as in the video)
let layers = backgroundLayers.map((img, i) => new Layer(img, 0.2 * (i+1)));

// --- Player Class
class Player {
    constructor() {
        this.width = 120;
        this.height = 190;
        this.x = 20;
        this.y = 100;
        this.img = playerImg;
        this.frameY = 0;
        this.frameX = 0;
    }
    draw() {
        ctx.drawImage(this.img, this.frameX * this.width, this.frameY * this.height, this.width, this.height, this.x, this.y, this.width, this.height);
    }
    update() {
        // Add player controls and animation here as shown in the video
    }
}
const player = new Player();

// --- Animation Loop
function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    layers.forEach(layer => {
        layer.update();
        layer.draw();
    });
    player.update();
    player.draw();
    requestAnimationFrame(animate);
}

// --- Start Animation After All Images Loaded
window.onload = () => {
    animate();
};
