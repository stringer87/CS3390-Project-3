import express from "express";
import playerController from "./routes/playerController.js";
import recipeAttemptController from "./routes/recipeAttemptController.js";
import playerRecipeProgressController from "./routes/playerRecipeProgressController.js";

const app = express();
const host = "127.0.0.1";
const port = Number(process.env.PORT || 3001);

app.use(express.json());

app.use("/api/players", playerController);
app.use("/api/recipe-attempts", recipeAttemptController);
app.use("/api/player-recipe-progress", playerRecipeProgressController);

app.use((req, res) => {
  res.status(404).json({
    error: "Route not found",
  });
});

app.listen(port, host, () => {
  console.log(`API listening at http://${host}:${port}`);
});
