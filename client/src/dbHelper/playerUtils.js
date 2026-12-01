export default async function getPlayer() {
  const response = await fetch("/api/players");

  if (!response.ok) {
    throw new Error("Failed to load player");
  }

  return response.json();
}
