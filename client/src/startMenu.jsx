import { useEffect, useState } from "react";
import "./startMenu.css";
import {
  ChefHat,
  Gift,
  Settings,
  Play,
  Volume2,
  Star,
  Trophy,
} from "lucide-react";

import { getPlayerById } from "./dbHelper/playerUtils.js";

const snowflakes = Array.from({ length: 28 }, (_, index) => index);

// The parent owns gameplay and saved scores. This component only displays the menu.
export default function StartMenu({
  onStart,
  onNewGame,
  onLeaderboard,
  onGift,
  onSettings,
  onToggleSound,
  soundOn = true,
  playerName = "Chef",
  playerTitle = "Head Baker",
  level,
  score = 0,
  day,
  chapter,
  seasonProgress,
  daysLeft,
  backgroundUrl = "/assets/images/cozy_christmas_kitchen.png",
}) {
  const [loadedPlayerName, setLoadedPlayerName] = useState(null);

  useEffect(() => {
    let active = true;

    getPlayerById(1)
      .then((player) => {
        if (active) {
          setLoadedPlayerName(player.displayName || null);
        }
      })
      .catch((error) => {
        console.error("Failed to load player name", error);
      });

    return () => {
      active = false;
    };
  }, []);

  const hasSave = day != null && chapter;
  const displayedScore = Number.isFinite(score) ? score : 0;
  const earned = Number.isFinite(seasonProgress?.earned)
    ? seasonProgress.earned
    : 0;
  const total = Number.isFinite(seasonProgress?.total)
    ? seasonProgress.total
    : 0;
  const progress =
    total > 0 ? Math.max(0, Math.min(100, (earned / total) * 100)) : 0;

  return (
    <main
      className='start-menu'
      style={{ backgroundImage: `url("${backgroundUrl}")` }}>
      <div className='start-menu__atmosphere' aria-hidden='true' />
      <div className='start-menu__snow' aria-hidden='true'>
        {snowflakes.map((index) => (
          <i key={index} />
        ))}
      </div>

      <header className='start-menu__topbar'>
        <div className='start-menu__profile'>
          <span className='start-menu__avatar'>
            <ChefHat aria-hidden='true' />
          </span>
          <span>
            <strong>{loadedPlayerName ?? playerName}</strong>
            <small>
              {playerTitle}
              {level != null && ` · Lv. ${level}`}
            </small>
          </span>
        </div>

        <div className='start-menu__status'>
          <div
            className='start-menu__currency'
            aria-label={`${displayedScore.toLocaleString()} stars`}>
            <Star aria-hidden='true' />
            <strong>{displayedScore.toLocaleString()}</strong>
          </div>
          <button
            className='start-menu__round'
            type='button'
            aria-label='Daily gift'
            onClick={onGift}
            disabled={!onGift}>
            <Gift aria-hidden='true' />
          </button>
          <button
            className='start-menu__round start-menu__leaderboard'
            type='button'
            aria-label='Leaderboard'
            onClick={onLeaderboard}
            disabled={!onLeaderboard}>
            <Trophy aria-hidden='true' />
          </button>
          <button
            className='start-menu__round'
            type='button'
            aria-label='Settings'
            onClick={onSettings}
            disabled={!onSettings}>
            <Settings aria-hidden='true' />
          </button>
        </div>
      </header>

      <section className='start-menu__panel' aria-labelledby='start-menu-title'>
        <div className='start-menu__eyebrow'>
          <span /> North Pole Bakery <span />
        </div>
        <h1 id='start-menu-title'>
          <span>Christmas</span>
          <strong>Cooking</strong>
        </h1>
        <p className='start-menu__tagline'>Bake a little holiday magic</p>

        <button
          className='start-menu__play'
          type='button'
          onClick={onStart}
          disabled={!onStart}>
          <span className='start-menu__play-icon'>
            <Play aria-hidden='true' />
          </span>
          <span>
            <small>{hasSave ? "Continue" : "Start"}</small>
            {hasSave ? `Day ${day}: ${chapter}` : "Start Cooking"}
          </span>
          <span className='start-menu__chevron' aria-hidden='true'>
            ›
          </span>
        </button>

        {hasSave && (
          <button
            className='start-menu__new-game'
            type='button'
            onClick={onNewGame}
            disabled={!onNewGame}>
            New Game
          </button>
        )}

        {total > 0 && (
          <div className='start-menu__progress'>
            <div className='start-menu__progress-copy'>
              <span>Season progress</span>
              <strong>
                {earned} / {total} stars
              </strong>
            </div>
            <div className='start-menu__progress-track'>
              <span style={{ width: `${progress}%` }} />
            </div>
            {seasonProgress.nextReward != null && (
              <p>
                <Gift aria-hidden='true' /> Next reward at{" "}
                {seasonProgress.nextReward} stars
              </p>
            )}
          </div>
        )}
      </section>

      <footer className='start-menu__footer'>
        <span>
          {daysLeft != null && `Holiday season · ${daysLeft} days left`}
        </span>
        <button
          type='button'
          onClick={onToggleSound}
          disabled={!onToggleSound}
          aria-label={soundOn ? "Mute sound" : "Turn sound on"}>
          <Volume2 aria-hidden='true' /> Sound {soundOn ? "on" : "off"}
        </button>
      </footer>
    </main>
  );
}
