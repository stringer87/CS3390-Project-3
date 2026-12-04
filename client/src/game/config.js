import Phaser from 'phaser';
import StarterScene from './scenes/StarterScene.js';

export const gameConfig = {
  type: Phaser.AUTO,
  backgroundColor: '#262e2a',
  scale: {
    width: 1366,
    height: 838,
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  physics: {
    default: 'arcade',
    arcade: {
      gravity: { y: 0 },
      debug: false,
    },
  },
  scene: [StarterScene],
};
