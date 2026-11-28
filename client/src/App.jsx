import { useState } from 'react';
import GameCanvas from './components/GameCanvas.jsx';
import StartMenu from './startMenu.jsx';

export default function App() {
  const [started, setStarted] = useState(false);

  if (!started) {
    return (
      <StartMenu
        onStart={() => setStarted(true)}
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
