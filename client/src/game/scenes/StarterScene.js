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
  }
}
