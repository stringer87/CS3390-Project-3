import "./leaderBoard.css";
import { getPlayer } from "./dbHelper/playerUtils";
import { getRecipeAttempts } from "./dbHelper/leaderboardUtils";
import { useEffect, useState } from "react";
import recipes from "./game/data/recipes.json";

export default function LeaderBoard({ onBack }) {
  const [leaderBoardData, setLeaderboardData] = useState([]);
  const [playerData, setPlayerData] = useState([]);
  useEffect(() => {
    async function leaderBoard() {
      try {
        const leaderBoardData = await getRecipeAttempts();
        const playerData = await getPlayer();

        setLeaderboardData(leaderBoardData);
        setPlayerData(playerData);
      } catch (error) {
        console.error("Failed to load leaderboard data", error);
      }
    }

    leaderBoard();
  }, []);

  const entries = leaderBoardData
    .filter((entry) => entry.completed)
    .sort((a, b) => b.score - a.score);

  return (
    <main className="leaderboard-page">
      <header className="leaderboard-page__header">
        <h1>Leaderboard</h1>
        <button type="button" onClick={onBack} disabled={!onBack}>
          Back
        </button>
      </header>

      <div className="leaderboard-page__table">
        <table>
          <caption>Player scores</caption>
          <thead>
            <tr>
              <th scope="col">Rank</th>
              <th scope="col">Player</th>
              <th scope="col">Recipe</th>
              <th scope="col">Score</th>
            </tr>
          </thead>
          <tbody>
            {entries.length === 0 ? (
              <tr>
                <td colSpan="4" className="leaderboard-page__empty">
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
                  <td>
                    {recipes.find((recipe) => recipe.id === entry.recipeId)
                      ?.name ?? entry.recipeId}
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
