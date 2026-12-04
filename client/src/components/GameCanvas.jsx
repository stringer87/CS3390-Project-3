import Phaser from 'phaser';
import { useEffect, useRef } from 'react';
import { gameConfig } from '../game/config.js';

export default function GameCanvas() {
  const container = useRef(null);

  useEffect(() => {
    let game;
    let cancelled = false;

    document.fonts.load('900 18px "Orbitron"').then(
      (loadedFonts) => {
        if (loadedFonts.length === 0) {
          console.error('Orbitron bold font did not load; the game was not started.');
          return;
        }
        if (!cancelled) {
          game = new Phaser.Game({ ...gameConfig, parent: container.current });
        }
      },
      (error) => {
        console.error('Failed to load the Orbitron bold font; the game was not started.', error);
      },
    );

    return () => {
      cancelled = true;
      game?.destroy(true);
    };
  }, []);

  return <div ref={container} className="game-canvas" />;
}
