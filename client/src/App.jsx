import { useEffect, useState } from "react";
import GameCanvas from "./components/GameCanvas.jsx";
import StartMenu from "./startMenu.jsx";
import SettingsPage from "./settings.jsx";

export default function App() {
  const [started, setStarted] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [player, setPlayer] = useState(null);

  useEffect(() => {
    async function loadSavedPlayer() {
      const playerId = localStorage.getItem("playerId");

      if (!playerId) {
        return;
      }

      try {
        const response = await fetch(`/api/players/${playerId}`);

        if (response.status === 404) {
          localStorage.removeItem("playerId");
          return;
        }

        if (!response.ok) {
          throw new Error("Failed to load saved player");
        }

        const savedPlayer = await response.json();
        setPlayer(savedPlayer);
      } catch (error) {
        console.error("Failed to load saved player", error);
      }
    }

    loadSavedPlayer();
  }, []);

  if (settingsOpen) {
    return (
      <SettingsPage
        onBack={() => setSettingsOpen(false)}
        onSave={(savedPlayer) => {
          localStorage.setItem("playerId", String(savedPlayer.id));
          setPlayer(savedPlayer);
          setSettingsOpen(false);
        }}
      />
    );
  }

  if (!started) {
    return (
      <StartMenu
        playerName={player?.displayName ?? "Chef"}
        onStart={() => setStarted(true)}
        onSettings={() => setSettingsOpen(true)}
        backgroundUrl="/assets/images/cozy_christmas_kitchen.png"
      />
    );
  }

  return (
    <main>
      <GameCanvas />
    </main>
  );
}
