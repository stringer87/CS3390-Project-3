async function getRecipeAttempts() {
  const response = await fetch("/api/recipe-attempts");

  if (!response.ok) {
    throw new Error("Failed to get Recipe Attempts");
  }

  return response.json();
}

async function addRecipeAttempt(
  playerId,
  recipeId,
  recipeVersion = 1,
  score = 0,
  completed = false,
  durationMs,
) {
  try {
    const response = await fetch("/api/recipe-attempts", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        playerId: playerId,
        recipeId: recipeId,
        recipeVersion: recipeVersion,
        score: score,
        completed: completed,
        durationMs: durationMs,
      }),
    });

    if (!response.ok) {
      throw new Error("Failed to create new recipe attempt");
    }

    return await response.json();
  } catch (error) {
    console.error("Failed to create new recipe attempt", error);
    throw error;
  }
}

export { getRecipeAttempts, addRecipeAttempt };
