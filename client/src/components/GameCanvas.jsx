import Phaser from "phaser";
import { useEffect, useRef } from "react";
import { gameConfig } from "../game/config.js";

export default function GameCanvas({ onMainMenu }) {
  const container = useRef(null);

  useEffect(() => {
    const game = new Phaser.Game({
      ...gameConfig,
      parent: container.current,
    });

    function handleMainMenu() {
      onMainMenu();
    }

    game.events.on("main-menu", handleMainMenu);

    return () => {
      game.events.off("main-menu", handleMainMenu);
      game.destroy(true);
    };
  }, [onMainMenu]);

  return <div ref={container} className="game-canvas" />;
}
