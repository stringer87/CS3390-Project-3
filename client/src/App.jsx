import { useState } from "react";
import GameCanvas from "./components/GameCanvas.jsx";
import StartMenu from "./startMenu.jsx";
import SettingsPage from "./settings.jsx";

export default function App() {
  const [started, setStarted] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  if (settingsOpen) {
    return <SettingsPage onBack={() => setSettingsOpen(false)} />;
  }

  if (!started) {
    return (
      <StartMenu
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
