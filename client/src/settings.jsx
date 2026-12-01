import { useEffect, useState } from "react";
import "./settings.css";

export default function SettingsPage({ onBack }) {
  return (
    <main className="settings-page">
      <header className="settings-page__header">
        <h1>Settings</h1>
        <button type="button" onClick={onBack}>
          Back
        </button>
      </header>

      <form onSubmit={(event) => event.preventDefault()}>
        <fieldset>
          <legend>Player</legend>

          <label htmlFor="display-name">Display name</label>
          <input
            id="display-name"
            name="displayName"
            type="text"
            placeholder="Enter your player name"
          />

          <label htmlFor="player-model">Player model</label>
          <select id="player-model" name="characterKey" defaultValue="">
            <option value="" disabled>
              Choose a player model
            </option>
            <option value="human_chef">Human Chef</option>
            <option value="elf">Elf</option>
            <option value="snow_spirit">Snow Spirit</option>
          </select>
        </fieldset>

        <fieldset>
          <legend>Audio</legend>

          <label htmlFor="music-volume">Music volume</label>
          <input
            id="music-volume"
            name="musicVolume"
            type="range"
            min="0"
            max="100"
            defaultValue="70"
          />

          <label htmlFor="sound-volume">Sound effects volume</label>
          <input
            id="sound-volume"
            name="soundVolume"
            type="range"
            min="0"
            max="100"
            defaultValue="70"
          />

          <label className="settings-page__checkbox">
            <input name="muted" type="checkbox" />
            Mute all sounds
          </label>
        </fieldset>
        <button type="submit" disabled>
          Save settings
        </button>
      </form>
    </main>
  );
}
