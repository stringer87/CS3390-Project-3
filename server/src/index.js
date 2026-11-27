import express from "express";
import recipeController from "./routes/recipeController.js";
import ingredientController from "./routes/ingredientController.js";
import stationController from "./routes/stationController.js";

const app = express();
const host = "127.0.0.1";
const port = Number(process.env.PORT || 3001);

app.use(express.json());

app.use("/api/recipes", recipeController);
app.use("/api/ingredients", ingredientController);
app.use("/api/stations", stationController);

app.use((req, res) => {
  res.status(404).json({
    error: "Route not found",
  });
});

app.listen(port, host, () => {
  console.log(`API listening at http://${host}:${port}`);
});
