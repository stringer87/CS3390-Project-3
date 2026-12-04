import { useEffect, useState } from "react";
import GameCanvas from "./components/GameCanvas.jsx";
import StartMenu from "./startMenu.jsx";
import SettingsPage from "./settings.jsx";
import LeaderBoard from "./leaderBoard.jsx";
import SoundController from "./soundController.js";

const defaultSettings = {
  characterKey: "human_chef",
  musicVolume: 70,
  soundVolume: 70,
  muted: false,
};

export default function App() {
  const [started, setStarted] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [leaderboardOpen, setLeaderboardOpen] = useState(false);
  const [player, setPlayer] = useState(null);
  const [settings, setSettings] = useState(() => {
    try {
      const saved = localStorage.getItem("gameSettings");
      return saved ? { ...defaultSettings, ...JSON.parse(saved) } : defaultSettings;
    } catch {
      return defaultSettings;
    }
  });
  const [soundController, setSoundController] = useState(null);

  useEffect(() => {
    return () => soundController?.dispose();
  }, [soundController]);

  function saveGameSettings(updatedSettings) {
    setSettings(updatedSettings);
    soundController?.applySettings(updatedSettings);
    localStorage.setItem("gameSettings", JSON.stringify(updatedSettings));
  }

  function startGame() {
    const controller = soundController ?? new SoundController(settings);
    if (!soundController) setSoundController(controller);
    controller.applySettings(settings);
    controller.playMusic();
    setStarted(true);
  }

  function returnToMainMenu() {
    soundController?.pauseMusic();
    setStarted(false);
  }

  useEffect(() => {
    async function loadSavedPlayer() {
      const playerId = localStorage.getItem("playerId");
      if (!playerId) return;

      try {
        const response = await fetch(`/api/players/${playerId}`);

        if (response.status === 404) {
          localStorage.removeItem("playerId");
          localStorage.removeItem("playerName");
          return;
        }

        if (!response.ok) {
          throw new Error("Failed to load saved player");
        }

        const savedPlayer = await response.json();
        localStorage.setItem("playerName", savedPlayer.displayName);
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
        settings={settings}
        onSaveSettings={saveGameSettings}
        onBack={() => setSettingsOpen(false)}
        onSave={(savedPlayer) => {
          localStorage.setItem("playerId", String(savedPlayer.id));
          localStorage.setItem("playerName", savedPlayer.displayName);
          setPlayer(savedPlayer);
          setSettingsOpen(false);
        }}
      />
    );
  }

  if (leaderboardOpen) {
    return <LeaderBoard onBack={() => setLeaderboardOpen(false)} />;
  }

  if (!started) {
    return (
      <StartMenu
        playerName={player?.displayName ?? "Chef"}
        onStart={startGame}
        onLeaderboard={() => setLeaderboardOpen(true)}
        onSettings={() => setSettingsOpen(true)}
        backgroundUrl="/assets/images/cozy_christmas_kitchen.png"
      />
    );
  }

  return (
    <main>
      <GameCanvas
        onMainMenu={returnToMainMenu}
        soundController={soundController}
      />
    </main>
  );
}
