import "./leaderBoard.css";
import { getPlayerById } from "./dbHelper/playerUtils";

const testData = [
  {
    id: 1,
    playerId: 1,
    recipeId: "sugar_cookies",
    recipeVersion: 1,
    score: 850,
    completed: true,
    durationMs: 45000,
    finishedAt: "2026-12-01T11:00:00.000Z",
  },
  {
    id: 2,
    playerId: 2,
    recipeId: "sugar_cookies",
    recipeVersion: 1,
    score: 920,
    completed: true,
    durationMs: 38000,
    finishedAt: "2026-12-01T11:05:00.000Z",
  },
  {
    id: 3,
    playerId: 1,
    recipeId: "sugar_cookies",
    recipeVersion: 1,
    score: 980,
    completed: true,
    durationMs: 32000,
    finishedAt: "2026-12-01T11:10:00.000Z",
  },
  {
    id: 4,
    playerId: 3,
    recipeId: "sugar_cookies",
    recipeVersion: 1,
    score: 920,
    completed: true,
    durationMs: 41000,
    finishedAt: "2026-12-01T11:15:00.000Z",
  },
  {
    id: 5,
    playerId: 2,
    recipeId: "sugar_cookies",
    recipeVersion: 1,
    score: 150,
    completed: false,
    durationMs: 60000,
    finishedAt: "2026-12-01T11:20:00.000Z",
  },
  {
    id: 6,
    playerId: 3,
    recipeId: "sugar_cookies",
    recipeVersion: 1,
    score: 0,
    completed: false,
    durationMs: 16000,
    finishedAt: "2026-12-01T11:25:00.000Z",
  },
];

const playerData = [
  {
    id: 1,
    username: "cookie_master",
    displayName: "CookieMaster",
    createdAt: "2026-12-01T10:00:00.000Z",
  },
  {
    id: 2,
    username: "chef_snowflake",
    displayName: "ChefSnowflake",
    createdAt: "2026-12-01T10:05:00.000Z",
  },
  {
    id: 3,
    username: "elf_chef",
    displayName: "ElfChef",
    createdAt: "2026-12-01T10:10:00.000Z",
  },
  {
    id: 4,
    username: "new_chef",
    displayName: "NewChef",
    createdAt: "2026-12-01T10:15:00.000Z",
  },
];

export default function LeaderBoard({ onBack, entries = [] }) {
  entries = [...testData].sort((a, b) => b.score - a.score);
  return (
    <main className='leaderboard-page'>
      <header className='leaderboard-page__header'>
        <h1>Leaderboard</h1>
        <button type='button' onClick={onBack} disabled={!onBack}>
          Back
        </button>
      </header>

      <div className='leaderboard-page__table'>
        <table>
          <caption>Player scores</caption>
          <thead>
            <tr>
              <th scope='col'>Rank</th>
              <th scope='col'>Player</th>
              <th scope='col'>Score</th>
            </tr>
          </thead>
          <tbody>
            {entries.length === 0 ? (
              <tr>
                <td colSpan='3' className='leaderboard-page__empty'>
                  No scores yet.
                </td>
              </tr>
            ) : (
              entries.map((entry, index) => (
                <tr key={entry.id}>
                  <td>{index + 1}</td>
                  <td>
                    {playerData.find((player) => player.id === entry.playerId)
                      ?.displayName ?? "Unknown player"}
                  </td>
                  <td>{entry.score}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </main>
  );
}
