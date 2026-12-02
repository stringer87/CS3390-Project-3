import { Router } from "express";
import { db } from "../db.js";

const router = Router();

function IdCheck(id) {
  if (!Number.isInteger(id) || id <= 0) {
    return false;
  }

  return true;
}

async function getPlayers(req, res) {
  const players = await db.player.findMany({
    orderBy: { username: "asc" },
  });

  res.json(players);
}

async function getPlayerById(req, res) {
  const playerId = Number(req.params.id);

  if (!IdCheck(playerId)) {
    return res.status(400).json({ error: "Player Id must be positive" });
  }

  const player = await db.player.findUnique({
    where: { id: playerId },
  });

  if (!player) {
    return res.status(404).json({ error: `Player: ${playerId} not found` });
  }

  res.json(player);
}

async function getPlayerByName(req, res) {
  const username = req.params.username;

  const player = await db.player.findUnique({
    where: { username },
  });

  if (!player) {
    return res.status(404).json({
      error: `Player: ${username} not found`,
    });
  }

  res.json(player);
}

async function addPlayer(req, res) {
  const { username, displayName } = req.body ?? {};

  try {
    const player = await db.player.create({
      data: { username, displayName },
    });

    return res.status(201).json(player);
  } catch (error) {
    console.error(`Failed to create PLayer: ${username}`);
    return res
      .status(500)
      .json({ error: `Failed to create PLayer: ${username}` });
  }
}

async function updatePlayer(req, res) {
  const playerId = Number(req.params.id);

  if (!IdCheck(playerId)) {
    return res.status(400).json({ error: "Player Id must be positive" });
  }

  const { username, displayName } = req.body ?? {};

  try {
    const existingPlayer = await db.player.findUnique({
      where: { id: playerId },
    });

    if (!existingPlayer) {
      return res.status(404).json({ error: `Player: ${playerId} not found` });
    }

    const player = await db.player.update({
      where: { id: playerId },
      data: { username, displayName },
    });

    return res.json(player);
  } catch (error) {
    console.error(`Failed to update Player: ${username}`);
    return res
      .status(500)
      .json({ error: `Failed to update Player: ${username}` });
  }
}

async function deletePlayer(req, res) {
  const playerId = Number(req.params.id);

  if (!IdCheck(playerId)) {
    return res.status(400).json({ error: "Player Id must be positive" });
  }

  try {
    const existingPlayer = await db.player.findUnique({
      where: { id: playerId },
    });

    if (!existingPlayer) {
      return res.status(404).json({ error: `Player: ${playerId} not found` });
    }

    await db.player.delete({
      where: { id: playerId },
    });

    return res.status(204).send();
  } catch (error) {
    console.error(`Failed to delete PlayerID: ${playerId}`);

    return res
      .status(500)
      .json({ error: `Failed to delete PlayerID: ${playerId}` });
  }
}

router.get("/", getPlayers);
router.get("/:id", getPlayerById);
router.get("/username/:username", getPlayerByName);
router.post("/", addPlayer);
router.patch("/:id", updatePlayer);
router.delete("/:id", deletePlayer);

export default router;
