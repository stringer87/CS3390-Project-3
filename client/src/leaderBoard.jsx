import "./leaderBoard.css";

export default function LeaderBoard({ onBack, entries = [] }) {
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
              <th scope="col">Score</th>
            </tr>
          </thead>
          <tbody>
            {entries.length === 0 ? (
              <tr>
                <td colSpan="3" className="leaderboard-page__empty">
                  No scores yet.
                </td>
              </tr>
            ) : (
              entries.map((entry, index) => (
                <tr key={entry.id}>
                  <td>{index + 1}</td>
                  <td>{entry.displayName}</td>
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
