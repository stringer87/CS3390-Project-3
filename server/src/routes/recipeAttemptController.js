import { Router } from "express";
import { db } from "../db.js";

const router = Router();

function IdCheck(id) {
  if (!Number.isInteger(id) || id <= 0) {
    return false;
  }

  return true;
}

async function getRecipeAttempts(req, res) {
  const recipeAttempts = await db.recipeAttempt.findMany({
    orderBy: { id: "asc" },
  });

  res.json(recipeAttempts);
}

async function getRecipeAttemptById(req, res) {
  const recipeAttemptId = Number(req.params.id);

  if (!IdCheck(recipeAttemptId)) {
    return res.status(400).json({ error: "Recipe Attempt Id must be positive" });
  }

  const recipeAttempt = await db.recipeAttempt.findUnique({
    where: { id: recipeAttemptId },
  });

  if (!recipeAttempt) {
    return res.status(404).json({ error: `Recipe Attempt: ${recipeAttemptId} not found` });
  }

  res.json(recipeAttempt);
}

async function addRecipeAttempt(req, res) {
  const { playerId, recipeId, recipeVersion, score, completed, durationMs } = req.body ?? {};

  try {
    const recipeAttempt = await db.recipeAttempt.create({
      data: { playerId, recipeId, recipeVersion, score, completed, durationMs },
    });

    return res.status(201).json(recipeAttempt);
  } catch (error) {
    console.error(`Failed to create Recipe Attempt for Player: ${playerId}`);
    return res
      .status(500)
      .json({ error: `Failed to create Recipe Attempt for Player: ${playerId}` });
  }
}

async function updateRecipeAttempt(req, res) {
  const recipeAttemptId = Number(req.params.id);

  if (!IdCheck(recipeAttemptId)) {
    return res.status(400).json({ error: "Recipe Attempt Id must be positive" });
  }

  const { playerId, recipeId, recipeVersion, score, completed, durationMs } = req.body ?? {};

  try {
    const existingRecipeAttempt = await db.recipeAttempt.findUnique({
      where: { id: recipeAttemptId },
    });

    if (!existingRecipeAttempt) {
      return res.status(404).json({ error: `Recipe Attempt: ${recipeAttemptId} not found` });
    }

    const recipeAttempt = await db.recipeAttempt.update({
      where: { id: recipeAttemptId },
      data: { playerId, recipeId, recipeVersion, score, completed, durationMs },
    });

    return res.json(recipeAttempt);
  } catch (error) {
    console.error(`Failed to update Recipe Attempt: ${recipeAttemptId}`);
    return res
      .status(500)
      .json({ error: `Failed to update Recipe Attempt: ${recipeAttemptId}` });
  }
}

async function deleteRecipeAttempt(req, res) {
  const recipeAttemptId = Number(req.params.id);

  if (!IdCheck(recipeAttemptId)) {
    return res.status(400).json({ error: "Recipe Attempt Id must be positive" });
  }

  try {
    const existingRecipeAttempt = await db.recipeAttempt.findUnique({
      where: { id: recipeAttemptId },
    });

    if (!existingRecipeAttempt) {
      return res.status(404).json({ error: `Recipe Attempt: ${recipeAttemptId} not found` });
    }

    await db.recipeAttempt.delete({
      where: { id: recipeAttemptId },
    });

    return res.status(204).send();
  } catch (error) {
    console.error(`Failed to delete Recipe Attempt: ${recipeAttemptId}`);
    return res
      .status(500)
      .json({ error: `Failed to delete Recipe Attempt: ${recipeAttemptId}` });
  }
}

router.get("/", getRecipeAttempts);
router.get("/:id", getRecipeAttemptById);
router.post("/", addRecipeAttempt);
router.patch("/:id", updateRecipeAttempt);
router.delete("/:id", deleteRecipeAttempt);

export default router;
