import Phaser from "phaser";
import { useEffect, useRef } from "react";
import { gameConfig } from "../game/config.js";

export default function GameCanvas({ onMainMenu, soundController }) {
  const container = useRef(null);

  useEffect(() => {
    let game;
    let cancelled = false;

    function handleMainMenu() {
      onMainMenu();
    }

    document.fonts.load('900 18px "Orbitron"').then(
      (loadedFonts) => {
        if (cancelled) return;

        if (loadedFonts.length === 0) {
          console.error("Orbitron bold font did not load.");
          return;
        }

        game = new Phaser.Game({
          ...gameConfig,
          parent: container.current,
        });

        game.registry.set("soundController", soundController);
        soundController?.attachSoundManager(game.sound);
        game.events.on("main-menu", handleMainMenu);
      },
      (error) => {
        console.error("Failed to load Orbitron bold font.", error);
      },
    );

    return () => {
      cancelled = true;

      if (game) {
        soundController?.detachSoundManager(game.sound);
        game.events.off("main-menu", handleMainMenu);
        game.destroy(true);
      }
    };
  }, [onMainMenu, soundController]);

  return <div ref={container} className="game-canvas" />;
}
