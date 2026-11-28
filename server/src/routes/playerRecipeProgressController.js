import { Router } from "express";
import { db } from "../db.js";

const router = Router();

function IdCheck(id) {
  if (!Number.isInteger(id) || id <= 0) {
    return false;
  }

  return true;
}

async function getPlayerRecipeProgress(req, res) {
  const playerRecipeProgress = await db.playerRecipeProgress.findMany({
    orderBy: [{ playerId: "asc" }, { recipeId: "asc" }],
  });

  res.json(playerRecipeProgress);
}

async function getPlayerRecipeProgressById(req, res) {
  const playerId = Number(req.params.playerId);
  const recipeId = req.params.recipeId;

  if (!IdCheck(playerId)) {
    return res.status(400).json({ error: "Player Id must be positive" });
  }

  const playerRecipeProgress = await db.playerRecipeProgress.findUnique({
    where: { playerId_recipeId: { playerId, recipeId } },
  });

  if (!playerRecipeProgress) {
    return res.status(404).json({ error: `Recipe Progress: ${playerId}/${recipeId} not found` });
  }

  res.json(playerRecipeProgress);
}

async function addPlayerRecipeProgress(req, res) {
  const { playerId, recipeId, unlockedAt } = req.body ?? {};

  try {
    const playerRecipeProgress = await db.playerRecipeProgress.create({
      data: { playerId, recipeId, unlockedAt },
    });

    return res.status(201).json(playerRecipeProgress);
  } catch (error) {
    console.error(`Failed to create Recipe Progress: ${playerId}/${recipeId}`);
    return res
      .status(500)
      .json({ error: `Failed to create Recipe Progress: ${playerId}/${recipeId}` });
  }
}

async function updatePlayerRecipeProgress(req, res) {
  const playerId = Number(req.params.playerId);
  const recipeId = req.params.recipeId;

  if (!IdCheck(playerId)) {
    return res.status(400).json({ error: "Player Id must be positive" });
  }

  const { unlockedAt } = req.body ?? {};

  try {
    const existingPlayerRecipeProgress = await db.playerRecipeProgress.findUnique({
      where: { playerId_recipeId: { playerId, recipeId } },
    });

    if (!existingPlayerRecipeProgress) {
      return res.status(404).json({ error: `Recipe Progress: ${playerId}/${recipeId} not found` });
    }

    const playerRecipeProgress = await db.playerRecipeProgress.update({
      where: { playerId_recipeId: { playerId, recipeId } },
      data: { unlockedAt },
    });

    return res.json(playerRecipeProgress);
  } catch (error) {
    console.error(`Failed to update Recipe Progress: ${playerId}/${recipeId}`);
    return res
      .status(500)
      .json({ error: `Failed to update Recipe Progress: ${playerId}/${recipeId}` });
  }
}

async function deletePlayerRecipeProgress(req, res) {
  const playerId = Number(req.params.playerId);
  const recipeId = req.params.recipeId;

  if (!IdCheck(playerId)) {
    return res.status(400).json({ error: "Player Id must be positive" });
  }

  try {
    const existingPlayerRecipeProgress = await db.playerRecipeProgress.findUnique({
      where: { playerId_recipeId: { playerId, recipeId } },
    });

    if (!existingPlayerRecipeProgress) {
      return res.status(404).json({ error: `Recipe Progress: ${playerId}/${recipeId} not found` });
    }

    await db.playerRecipeProgress.delete({
      where: { playerId_recipeId: { playerId, recipeId } },
    });

    return res.status(204).send();
  } catch (error) {
    console.error(`Failed to delete Recipe Progress: ${playerId}/${recipeId}`);
    return res
      .status(500)
      .json({ error: `Failed to delete Recipe Progress: ${playerId}/${recipeId}` });
  }
}

router.get("/", getPlayerRecipeProgress);
router.get("/:playerId/:recipeId", getPlayerRecipeProgressById);
router.post("/", addPlayerRecipeProgress);
router.patch("/:playerId/:recipeId", updatePlayerRecipeProgress);
router.delete("/:playerId/:recipeId", deletePlayerRecipeProgress);

export default router;
