async function getPlayer() {
  const response = await fetch("/api/players");

  if (!response.ok) {
    throw new Error("Failed to load players");
  }

  return response.json();
}

async function getPlayerById(id) {
  const response = await fetch(`/api/players/${id}`);
  if (!response.ok) {
    throw new Error("Failed to load Player");
  }

  return response.json();
}

export { getPlayer, getPlayerById };
