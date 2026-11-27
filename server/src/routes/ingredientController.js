import { Router } from "express";
import { db } from "../db.js";

const router = Router();

async function getIngredients(req, res) {
  const ingredients = await db.ingredient.findMany({
    orderBy: { name: "asc" },
  });

  res.json(ingredients);
}

async function getIngredientById(req, res) {
  const ingredientId = Number(req.params.id);

  if (!Number.isInteger(ingredientId) || ingredientId <= 0) {
    return res.status(400).json({
      error: "Ingredient Id must a positive integer",
    });
  }

  const ingredient = await db.ingredient.findUnique({
    where: { id: ingredientId },
  });

  if (!ingredient) {
    return res.status(404).json({
      error: "Ingredient not found",
    });
  }

  res.json(ingredient);
}

async function addIngredient(req, res) {
  const { name, category, assetKey } = req.body ?? {};

  try {
    const ingredient = await db.ingredient.create({
      data: { name, category, assetKey },
    });
    return res.status(201).json(ingredient);
  } catch (error) {
    console.error("Failed to add ingredient", error.name);
    return res.status(500).json({
      error: "Failed to add Ingredient",
    });
  }
}

async function updateIngredient(req, res) {
  const ingredientId = Number(req.params.id);

  const { name, category, assetKey } = req.body ?? {};

  try {
    const existingIngredient = await db.ingredient.findUnique({
      where: { id: ingredientId },
    });

    if (!existingIngredient) {
      return res.status(404).json({ error: "Ingredient not found" });
    }

    const ingredient = await db.ingredient.update({
      where: { id: ingredientId },
      data: { name, category, assetKey },
    });

    return res.json(ingredient);
  } catch (error) {
    console.error("Failed to update ingredient", error.name);

    return res.status(500).json({
      error: "Failed to update ingredient",
    });
  }
}

async function deleteIngredient(req, res) {
  const ingredientId = Number(req.params.id);

  try {
    const existingIngredient = await db.ingredient.findUnique({
      where: { id: ingredientId },
    });

    if (!existingIngredient) {
      return res.status(404).json({ error: "Ingredient not found" });
    }

    await db.ingredient.delete({
      where: { id: ingredientId },
    });

    return res.status(204).send();
  } catch (error) {
    console.error("Failed to to delete ingredient:", error.name);

    return res.status(500).json({
      error: "Failed to delete ingredient",
    });
  }
}

router.get("/", getIngredients);
router.get("/:id", getIngredientById);

router.post("/", addIngredient);

router.patch("/:id", updateIngredient);

router.delete("/:id", deleteIngredient);

export default router;
