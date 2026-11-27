import { Router } from "express";
import { db } from "../db.js";

const router = Router();

async function getRecipes(req, res) {
  const recipes = await db.recipe.findMany({
    orderBy: { id: "asc" },
  });

  res.json(recipes);
}

async function getRecipeById(req, res) {
  const recipeId = Number(req.params.id);

  if (!Number.isInteger(recipeId) || recipeId <= 0) {
    return res.status(400).json({
      error: "Recipe Id must a positive integer",
    });
  }

  const recipe = await db.recipe.findUnique({
    where: { id: recipeId },
  });

  if (!recipe) {
    return res.status(404).json({
      error: "Recipe not found",
    });
  }
  res.json(recipe);
}

async function addRecipe(req, res) {
  const {
    name,
    description,
    cookingTime,
    burnTime,
    assetKey,
    difficulty = "EASY",
    isHidden = false,
  } = req.body ?? {};

  try {
    const recipe = await db.recipe.create({
      data: {
        name,
        description,
        cookingTime,
        burnTime,
        assetKey,
        difficulty,
        isHidden,
      },
    });
    return res.status(201).json(recipe);
  } catch (error) {
    console.error("Failed to add recipe:", error.name);
    return res.status(500).json({
      error: "Failed to add recipe",
    });
  }
}

async function updateRecipe(req, res) {
  const recipeId = Number(req.params.id);

  const {
    name,
    description,
    cookingTime,
    burnTime,
    assetKey,
    difficulty,
    isHidden,
  } = req.body ?? {};

  try {
    const existingRecipe = await db.recipe.findUnique({
      where: { id: recipeId },
    });

    if (!existingRecipe) {
      return res.status(404).json({ error: "Recipe not found" });
    }

    const recipe = await db.recipe.update({
      where: { id: recipeId },
      data: {
        name,
        description,
        cookingTime,
        burnTime,
        assetKey,
        difficulty,
        isHidden,
      },
    });

    return res.json(recipe);
  } catch (error) {
    console.error("Failed to update recipe:", error.name);

    return res.status(500).json({
      error: "Failed to update recipe",
    });
  }
}

async function deleteRecipe(req, res) {
  const recipeId = Number(req.params.id);

  try {
    const existingRecipe = await db.recipe.findUnique({
      where: { id: recipeId },
    });

    if (!existingRecipe) {
      return res.status(404).json({ error: "Recipe not found" });
    }

    await db.recipe.delete({
      where: { id: recipeId },
    });

    return res.status(204).send();
  } catch (error) {
    console.error("Failed to delete recipe:", error.name);

    return res.status(500).json({
      error: "Failed to delete recipe",
    });
  }
}

router.get("/", getRecipes);
router.get("/:id", getRecipeById);

router.post("/", addRecipe);

router.patch("/:id", updateRecipe);

router.delete("/:id", deleteRecipe);

export default router;
