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

async function createUser(name) {
  try {
    const response = await fetch("/api/players", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        username: name,
        displayName: name,
      }),
    });

    if (!response.ok) {
      throw new Error("Failed to create new player");
    }
    return await response.json();
  } catch (error) {
    console.error("Failed to create player", error);
    throw error;
  }
}

async function checkUserName(name) {
  try {
    const response = await fetch(
      `/api/players/username/${encodeURIComponent(name.trim())}`,
    );

    if (response.status === 404) {
      return false;
    }

    if (!response.ok) {
      throw new Error("Failed to check username");
    }

    return response.json();
  } catch (error) {
    console.error("Failed to check username", error);
    throw error;
  }
}

export { getPlayer, getPlayerById, createUser, checkUserName };
