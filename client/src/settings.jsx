import { useState } from "react";
import "./settings.css";
import { createUser, checkUserName } from "./dbHelper/playerUtils";

export default function SettingsPage({
  onBack,
  onSave,
  settings,
  onSaveSettings,
}) {
  const [username, setUsername] = useState("");
  const [formSettings, setFormSettings] = useState(settings);

  async function handleSaveSettings(name) {
    const trimmedName = name.trim();

    if (!trimmedName) {
      onSaveSettings(formSettings);
      onBack();
      return;
    }

    try {
      const checkedUser = await checkUserName(trimmedName);

      if (checkedUser) {
        onSaveSettings(formSettings);
        onSave(checkedUser);
        return;
      }

      const savedPlayer = await createUser(trimmedName);
      onSaveSettings(formSettings);
      onSave(savedPlayer);
    } catch (error) {
      alert(error.message);
    }
  }

  return (
    <main className="settings-page">
      <header className="settings-page__header">
        <h1>Settings</h1>
        <button type="button" onClick={onBack}>
          Back
        </button>
      </header>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          handleSaveSettings(username);
        }}
      >
        <fieldset>
          <legend>Player</legend>

          <label htmlFor="display-name">Display name</label>
          <input
            id="display-name"
            name="displayName"
            type="text"
            placeholder="Enter your player name"
            onChange={(e) => setUsername(e.target.value)}
          />

          <label htmlFor="player-model">Player model</label>
          <select
            id="player-model"
            name="characterKey"
            value={formSettings.characterKey}
            onChange={(event) =>
              setFormSettings({
                ...formSettings,
                characterKey: event.target.value,
              })
            }
          >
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
            value={formSettings.musicVolume}
            onChange={(event) =>
              setFormSettings({
                ...formSettings,
                musicVolume: Number(event.target.value),
              })
            }
          />

          <label htmlFor="sound-volume">Sound effects volume</label>
          <input
            id="sound-volume"
            name="soundVolume"
            type="range"
            min="0"
            max="100"
            value={formSettings.soundVolume}
            onChange={(event) =>
              setFormSettings({
                ...formSettings,
                soundVolume: Number(event.target.value),
              })
            }
          />

          <label className="settings-page__checkbox">
            <input
              name="muted"
              type="checkbox"
              checked={formSettings.muted}
              onChange={(event) =>
                setFormSettings({
                  ...formSettings,
                  muted: event.target.checked,
                })
              }
            />
            Mute all sounds
          </label>
        </fieldset>
        <button
          type="submit"
          // disabled
        >
          Save settings
        </button>
      </form>
    </main>
  );
}
