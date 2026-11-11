import Phaser from 'phaser';
import { useEffect, useRef } from 'react';
import { gameConfig } from '../game/config.js';

export default function GameCanvas() {
  const container = useRef(null);

  useEffect(() => {
    const game = new Phaser.Game({ ...gameConfig, parent: container.current });
    return () => game.destroy(true);
  }, []);

  return <div ref={container} className="game-canvas" />;
}
