import Phaser from 'phaser';

export default class StarterScene extends Phaser.Scene {
  constructor() {
    super('starter');
  }

  create() {
    const { width, height } = this.scale.gameSize;
    const centerX = width / 2;
    const centerY = height / 2;

    const message = this.add.text(centerX, centerY - 45, 'Tap the plate', {
      fontFamily: 'sans-serif',
      fontSize: '32px',
      color: '#f7f3ed',
    }).setOrigin(0.5);

    const plate = this.add.circle(centerX, centerY + 45, 48, 0xf7f3ed);
    plate.setStrokeStyle(4, 0xbcaa93);
    plate.setInteractive({ useHandCursor: true });
    plate.on('pointerdown', () => {
      plate.setFillStyle(0xffc875);
      message.setText('Ready to cook!');
    });

    this.ingredient = this.add.circle(100, 100, 20, 0xe74c3c);
    this.arrows = this.input.keyboard.createCursorKeys();
  }

  update(_time, delta) {
    const distance = 200 * delta / 1000;

    if (this.arrows.left.isDown) this.ingredient.x -= distance;
    if (this.arrows.right.isDown) this.ingredient.x += distance;
    if (this.arrows.up.isDown) this.ingredient.y -= distance;
    if (this.arrows.down.isDown) this.ingredient.y += distance;

    this.ingredient.x = Phaser.Math.Clamp(this.ingredient.x, 20, this.scale.width - 20);
    this.ingredient.y = Phaser.Math.Clamp(this.ingredient.y, 20, this.scale.height - 20);
  }
}