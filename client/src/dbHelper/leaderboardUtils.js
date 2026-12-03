async function getRecipeAttempts() {
  const response = await fetch("/api/recipe-attempts");

  if (!response.ok) {
    throw new Error("Failed to get Recipe Attempts");
  }

  return response.json();
}

export { getRecipeAttempts };
