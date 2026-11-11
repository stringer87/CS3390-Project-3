import Phaser from 'phaser';
import StarterScene from './scenes/StarterScene.js';

export const gameConfig = {
  type: Phaser.AUTO,
  backgroundColor: '#262e2a',
  scale: {
    width: 800,
    height: 450,
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  scene: [StarterScene],
};
