import Phaser from "phaser";
import { playClimb, preloadClimbs, kitchenClimbPoint } from "./climbMech.js";
import { installKitchenAmbience } from "./kitchenAmbience.js";
import {
  preloadKitchenTwinkle,
  createKitchenTwinkle,
} from "./kitchenTwinkle.js";
import FridgeGame from "../minigames/FridgeGame.js";
import ChopGame from "../minigames/ChopGame.js";
import MixGame from "../minigames/MixGame.js";
import OvenGame from "../minigames/OvenGame.js";
import recipes from "../data/recipes.json";
import RecipeMenu from "../ui/RecipeMenu.js";
import RecipeCard from "../ui/RecipeCard.js";
import RecipeSummary from "../ui/RecipeSummary.js";
import { addRecipeAttempt } from "../../dbHelper/leaderboardUtils.js";

const STATION_GAMES = {
  "fridge-door": { Game: FridgeGame, label: "Open fridge" },
  "cutting-board": { Game: ChopGame, label: "Chop ingredients" },
  "mixing-bowl": { Game: MixGame, label: "Mix ingredients" },
  "stove-pot": { Game: MixGame, label: "Stir soup" },
  "oven-door": { Game: OvenGame, label: "Use oven" },
};

const STEPS_BY_RECIPE = {
  sugar_cookies: ["fridge-door", "mixing-bowl", "oven-door"],
  chicken_pot_pie: ["fridge-door", "cutting-board", "oven-door"],
  roasted_winter_veggies: ["fridge-door", "cutting-board", "oven-door"],
  salad: ["fridge-door", "cutting-board", "mixing-bowl"],
  winter_potato_soup: ["fridge-door", "cutting-board", "stove-pot"],
};

// [x, y, width, height]
const STATION_HIGHLIGHTS = [
  { key: "fridge-door", bounds: [115, 335, 100, 80] },
  { key: "oven-door", bounds: [890, 364, 156, 70] },
  { key: "stove-pot", bounds: [888, 286, 86, 32] },
  { key: "mixing-bowl", bounds: [754, 484, 110, 91] },
  { key: "cutting-board", bounds: [598, 296, 70, 50] },
  { key: "snow-globe", bounds: [205, 139, 71, 24] },
  { key: "upper-pantry-jar", bounds: [356, 134, 56, 23] },
  { key: "lower-pantry-jar", bounds: [357, 217, 55, 22] },
  { key: "sink-side-jars", bounds: [281, 219, 75, 21] },
  { key: "counter-spice-jars", bounds: [1073, 295, 102, 24] },
  {
    key: "book",
    bounds: [378, 125, 15, 51],
    referenceSize: { width: 1365, height: 768 },
  },
];

const STATION_REFERENCE_SIZE = { width: 1366, height: 838 };
const MOVEMENT_REFERENCE_SIZE = { width: 800, height: 450 };
const IDLE_FRAMES = { down: 0, up: 4, left: 8, right: 12 };

export default class StarterScene extends Phaser.Scene {
  constructor() {
    super("starter");
  }

  preload() {
    const gameSettings = JSON.parse(localStorage.getItem("gameSettings"));
    const characterModel = `${gameSettings?.characterKey ?? "human_chef"}_sheet.png`;

    preloadClimbs(this, "assets/sprites");
    preloadKitchenTwinkle(this, "assets/sprites/christmas-bulb-glow.png");

    this.load.image("controlCard", "assets/images/green-bell-message-box.png");
    this.load.image("score-panel", "assets/images/cozy-kitchen-score-panel-no-divider.png");

    this.load.image(
      "forest-background",
      "assets/images/forest-green-background.png",
    );

    this.load.image("kitchen", "assets/images/cozy_christmas_kitchen.png");
    this.load.image(
      "cooking-board",
      "assets/images/STATIONS/cooking_board.png",
    );
    this.load.image("ladder", "assets/images/ladder.png");
    this.load.image(
      "fridge-curtain",
      "assets/images/STATIONS/fridge-curtain.png",
    );
    this.load.image("clock-frame", "assets/images/STATIONS/clock-frame.png");
    this.load.image("recipesheet", "assets/images/STATIONS/recipesheet.png");
    this.load.image(
      "station-recipesheet",
      "assets/images/STATIONS/Station Highlights/recipesheet.png",
    );
    this.load.image(
      "fridge-inside",
      "assets/images/MINIGAMES/open-fridge-no-door.png",
    );
    this.load.image(
      "food-egg",
      "assets/images/MINIGAMES/christmas-egg-carton.png",
    );
    this.load.image("food-milk", "assets/images/FOOD/Ingredients/Milk.png");
    this.load.image("food-butter", "assets/images/FOOD/Ingredients/Butter.png");
    this.load.image(
      "food-chicken",
      "assets/images/FOOD/Ingredients/Chicken.png",
    );
    this.load.image(
      "food-mixed_veggies",
      "assets/images/FOOD/Ingredients/Mixed Veggies.png",
    );
    this.load.image("food-potato", "assets/images/MINIGAMES/whole-potato.png");

    this.load.image("veg-carrot", "assets/images/MINIGAMES/whole-carrot.png");
    this.load.image("veg-celery", "assets/images/MINIGAMES/celery-stalk.png");
    this.load.image("veg-lettuce", "assets/images/MINIGAMES/whole-lettuce.png");
    this.load.image("veg-potato", "assets/images/MINIGAMES/whole-potato.png");
    this.load.image(
      "knife",
      "assets/images/MINIGAMES/chopping-chefs-knife.png",
    );
    this.load.image("chop-board", "assets/images/STATIONS/cooking_board.png");

    this.load.spritesheet(
      "bowl-mix",
      "assets/images/MINIGAMES/bowl_mix_sheet.png",
      {
        frameWidth: 128,
        frameHeight: 128,
      },
    );
    this.load.spritesheet(
      "salad-mix",
      "assets/images/MINIGAMES/winter-salad-mix-pour-matching-ingredients.png",
      {
        frameWidth: 256,
        frameHeight: 192,
      },
    );
    this.load.spritesheet(
      "soup-mix",
      "assets/images/MINIGAMES/winter-potato-soup-combined-sprite-sheet.png",
      { frameWidth: 256, frameHeight: 192 },
    );

    // Recipe sheets
    this.load.image(
      "sheet-sugar_cookies",
      "assets/images/RECIPE_SHEETS/sugar-cookies-recipe-clipboard.png",
    );
    this.load.image(
      "sheet-chicken_pot_pie",
      "assets/images/RECIPE_SHEETS/chicken-pot-pie-recipe-clipboard.png",
    );
    this.load.image(
      "sheet-roasted_winter_veggies",
      "assets/images/RECIPE_SHEETS/roasted-winter-veggies-recipe-clipboard.png",
    );
    this.load.image(
      "sheet-salad",
      "assets/images/RECIPE_SHEETS/holiday-salad-recipe-clipboard.png",
    );
    this.load.image(
      "sheet-winter_potato_soup",
      "assets/images/RECIPE_SHEETS/winter-potato-soup-recipe-clipboard.png",
    );

    this.load.image("wooden-spoon", "assets/images/MINIGAMES/wooden_spoon.png");
    this.load.spritesheet(
      "pot-mix",
      "assets/images/MINIGAMES/winter-potato-soup-six-frame-sprite-sheet.png",
      { frameWidth: 128, frameHeight: 128 },
    );

    // Oven, switch, mitt and baking sheets
    this.load.spritesheet(
      "oven-closed",
      "assets/images/MINIGAMES/oven-off-on-solid-black-window-sprite-sheet.png",
      { frameWidth: 320, frameHeight: 256 },
    );
    this.load.spritesheet(
      "oven-switch",
      "assets/images/MINIGAMES/oven-matched-light-switch-sprite-sheet.png",
      { frameWidth: 64, frameHeight: 96 },
    );
    this.load.image(
      "oven-mitt",
      "assets/images/MINIGAMES/christmas-oven-mitt.png",
    );
    this.load.spritesheet(
      "bake-sugar_cookies",
      "assets/images/MINIGAMES/sugar-cookies-raw-to-burnt.png",
      { frameWidth: 192, frameHeight: 128 },
    );
    this.load.spritesheet(
      "bake-chicken_pot_pie",
      "assets/images/MINIGAMES/chicken-pot-pie-baking-sprite-sheet.png",
      { frameWidth: 192, frameHeight: 128 },
    );
    this.load.spritesheet(
      "bake-roasted_winter_veggies",
      "assets/images/MINIGAMES/roasted-winter-veggies-baking-sprite-sheet.png",
      { frameWidth: 192, frameHeight: 128 },
    );

    // Finished dishes for the recipe menu
    this.load.image(
      "dish-sugar_cookies",
      "assets/images/FOOD/Dishes/Sugar Cookies.png",
    );
    this.load.image(
      "dish-chicken_pot_pie",
      "assets/images/FOOD/Dishes/Chicken Pot Pie.png",
    );
    this.load.image(
      "dish-roasted_winter_veggies",
      "assets/images/FOOD/Dishes/Roasted Winter Veggies.png",
    );
    this.load.image("dish-salad", "assets/images/FOOD/Dishes/Salad.png");
    this.load.image(
      "dish-winter_potato_soup",
      "assets/images/FOOD/Dishes/Winter Potato Soup.png",
    );

    STATION_HIGHLIGHTS.forEach(({ key }) => {
      this.load.image(
        `station-${key}`,
        `assets/images/STATIONS/Station Highlights/${key}.png`,
      );
    });

    this.load.spritesheet("chef", `assets/sprites/CHEF/${characterModel}`, {
      frameWidth: 313,
      frameHeight: 313,
    });
  }

  create() {
    const { width, height } = this.scale.gameSize;
    const scaleX = width / MOVEMENT_REFERENCE_SIZE.width;
    const scaleY = height / MOVEMENT_REFERENCE_SIZE.height;

    this.controlCard = this.add
      .image(width - 30, height - 30, "controlCard")
      .setOrigin(1, 1)
      .setScale(1)
      .setDepth(20);

    const cardBounds = this.controlCard.getBounds();

    this.add
      .image(0, 0, "forest-background")
      .setOrigin(0)
      .setDisplaySize(width, height)
      .setDepth(0);

    const kitchen = this.add
      .image(0, 0, "kitchen")
      .setOrigin(0)
      .setDisplaySize(width, height);
    this.kitchenAmbience = installKitchenAmbience(this, kitchen);
    this.christmasTwinkle = createKitchenTwinkle(this, kitchen);

    const point = (x, y) => kitchenClimbPoint(kitchen, [x, y]);
    const toWorld = ([x, y]) => [x * scaleX, y * scaleY];
    const fridgeCurtainX = (166 * width) / 1366;
    const fridgeCurtainY = (251 * height) / 838;
    this.add
      .image(fridgeCurtainX, fridgeCurtainY, "fridge-curtain")
      .setDisplaySize((100 * width) / 1366, (76 * height) / 838)
      .setDepth(1.5);
    this.add
      .image(fridgeCurtainX, fridgeCurtainY, "clock-frame")
      .setDisplaySize((132 * width) / 1366, (64 * height) / 838)
      .setDepth(1.6);
    this.clockElapsedMilliseconds = 0;
    this.clockDisplayedSeconds = 0;
    this.clockText = this.add
      .text(fridgeCurtainX, fridgeCurtainY, "00:00", {
        fontFamily: "Orbitron",
        fontSize: "24px",
        fontStyle: "bold",
        color: "#4d3025",
        align: "center",
      })
      .setOrigin(0.5)
      .setDepth(1.7);

    const areaFromPoints = (start, end) =>
      new Phaser.Geom.Rectangle(
        start[0],
        start[1],
        end[0] - start[0],
        end[1] - start[1],
      );
    this.upperShelfBounds = areaFromPoints(point(223, 145), point(575, 233));
    // Walking left across this area on the sink starts the fridge climb.
    const [triggerLeft, triggerTop] = point(422, 345);
    const [triggerRight, triggerBottom] = point(462, 412);
    this.fridgeClimbZone = new Phaser.Geom.Rectangle(
      triggerLeft,
      triggerTop,
      triggerRight - triggerLeft,
      triggerBottom - triggerTop,
    );

    this.fridgeClimbWaypoints = [
      point(431, 326),
      point(412, 278),
      point(398, 230),
      point(380, 216),
    ];

    this.fridgeExitX = point(420, 216)[0];
    this.fridgeReturn = null;
    this.onUpperShelf = false;

    // These four edges contain the chef while walking on the tabletop.
    this.islandBounds = new Phaser.Geom.Rectangle(
      254 * scaleX,
      275 * scaleY,
      281 * scaleX,
      62 * scaleY,
    );
    this.onIsland = false;
    this.islandReturn = null;
    this.queuedStool = null;
    this.climbActive = false;

    this.stationHighlights = STATION_HIGHLIGHTS.map(
      ({ key, bounds, referenceSize = STATION_REFERENCE_SIZE }) => {
        const [x, y, stationWidth, stationHeight] = bounds;
        const horizontalPadding = Math.max(12, stationWidth * 0.2);
        const verticalPadding = Math.max(18, stationHeight * 0.35);

        return {
          key,
          image: this.add
            .image(0, 0, `station-${key}`)
            .setOrigin(0)
            .setDisplaySize(width, height)
            .setDepth(1)
            .setVisible(false),
          zone: new Phaser.Geom.Rectangle(
            ((x - horizontalPadding) / referenceSize.width) * width,
            ((y - verticalPadding) / referenceSize.height) * height,
            ((stationWidth + horizontalPadding * 2) / referenceSize.width) *
            width,
            ((stationHeight + verticalPadding * 2) / referenceSize.height) *
            height,
          ),
        };
      },
    );

    const recipeSheetWidth = width * 0.07;
    const recipeSheetHeight = recipeSheetWidth * (68 / 88);
    const recipeSheetX = width * 0.5;
    const recipeSheetY = height * 0.68;
    this.add
      .image(recipeSheetX, recipeSheetY, "recipesheet")
      .setDisplaySize(recipeSheetWidth, recipeSheetHeight)
      .setDepth(1);
    this.stationHighlights.push({
      key: "recipesheet",
      image: this.add
        .image(recipeSheetX, recipeSheetY, "station-recipesheet")
        .setDisplaySize(recipeSheetWidth, recipeSheetHeight)
        .setDepth(1.1)
        .setVisible(false),
      zone: new Phaser.Geom.Rectangle(
        recipeSheetX - recipeSheetWidth * 0.8,
        recipeSheetY - recipeSheetHeight * 0.8,
        recipeSheetWidth * 1.6,
        recipeSheetHeight * 1.6,
      ),
    });

    const boardWidth = width * 0.085;
    this.add
      .image(width * 0.477, height * 0.363, "cooking-board")
      .setDisplaySize(boardWidth, boardWidth * (887 / 1774));

    const ladderWidth = width * 0.1;
    this.add
      .image(width * 0.547, height * 0.49, "ladder")
      .setDisplaySize(ladderWidth, ladderWidth * (1222 / 1287));

    this.physics.world.setBounds(
      20 * scaleX,
      152 * scaleY,
      760 * scaleX,
      268 * scaleY,
    );
    this.chef = this.physics.add
      .sprite(170 * scaleX, 345 * scaleY, "chef", 0)
      .setScale(0.35)
      .setDepth(2);
    this.chef.setCollideWorldBounds(true);

    const { width: frameWidth, height: frameHeight } = this.chef.frame;
    this.chef.body.setSize(frameWidth * 0.25, frameHeight * 0.12);
    this.chef.body.setOffset(frameWidth * 0.375, frameHeight * 0.82);

    const addBlocker = (left, top, right, bottom, onTouch, canCollide) => {
      const blocker = this.add.rectangle(
        ((left + right) / 2) * scaleX,
        ((top + bottom) / 2) * scaleY,
        (right - left) * scaleX,
        (bottom - top) * scaleY,
        0xff0000,
        0,
      );

      this.physics.add.existing(blocker, true);
      this.physics.add.collider(this.chef, blocker, onTouch, canCollide);
    };

    const addStool = (bounds, route, start, waypoints, floorReturn) => {
      const stool = {
        route,
        start: toWorld(start),
        waypoints: waypoints.map(toWorld),
        floorReturn: toWorld(floorReturn),
      };

      addBlocker(
        ...bounds,
        () => {
          this.queuedStool = stool;
        },
        () => !this.onIsland,
      );
    };

    // The island blocks the chef on the floor.
    addBlocker(250, 273, 539, 396, undefined, () => !this.onIsland);

    addStool(
      [202, 313, 245, 368],
      "left-stool",
      [234, 379],
      [
        [234, 352],
        [251, 326],
        [275, 316],
      ],
      [186, 379],
    );

    addStool(
      [545, 313, 589, 368],
      "right-stool",
      [555, 379],
      [
        [555, 352],
        [537, 326],
        [515, 316],
      ],
      [605, 379],
    );

    // Leave the ladder opening between x = 416 and x = 460.
    addBlocker(20, 110, 145, 245);
    addBlocker(150, 186, 416, 245);
    addBlocker(460, 186, 697, 245);
    addBlocker(680, 98, 780, 260);

    this.arrows = this.input.keyboard.createCursorKeys();
    this.wasd = this.input.keyboard.addKeys({
      up: "W",
      down: "S",
      left: "A",
      right: "D",
    });

    Object.entries(IDLE_FRAMES).forEach(([direction, start]) => {
      const key = `chef-${direction}`;
      if (this.anims.exists(key)) return;

      this.anims.create({
        key,
        frames: this.anims.generateFrameNumbers("chef", {
          frames: [start + 1, start + 2, start + 3, start + 2],
        }),
        frameRate: 8,
        repeat: -1,
      });
    });

    this.chefDirection = "down";

    this.activeStation = null;
    this.miniGame = null;
    this.recipeScore = 0;
    this.currentRecipe = null;
    this.stepIndex = 0;

    this.recipeName = this.add
      .text(cardBounds.centerX, cardBounds.top + 15, "Pick a recipe", {
        fontSize: "18px",
        color: "#ffd677",
        align: "center",
        wordWrap: { width: cardBounds.width - 40 },
      })
      .setOrigin(0.5, 0)
      .setDepth(21);

    this.interactPrompt = this.add
      .text(cardBounds.centerX, cardBounds.centerY + 10, "[E] Interact", {
        fontSize: "16px",
        color: "#ffd677",
        align: "center",
        wordWrap: { width: cardBounds.width - 40 },
      })
      .setOrigin(0.5)
      .setDepth(21)
      .setVisible(false);

    this.interactKey = this.input.keyboard.addKey(
      Phaser.Input.Keyboard.KeyCodes.E,
    );
    this.closeKey = this.input.keyboard.addKey(
      Phaser.Input.Keyboard.KeyCodes.ESC,
    );
    this.mainMenuKey = this.input.keyboard.addKey(
      Phaser.Input.Keyboard.KeyCodes.M,
    );
    this.recipePickerKey = this.input.keyboard.addKey(
      Phaser.Input.Keyboard.KeyCodes.N,
    );

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      if (this.miniGame) {
        this.miniGame.cancel();
        this.miniGame = null;
      }
    });

    this.recipeMenu = new RecipeMenu(this, recipes, (recipe) => {
      const card = new RecipeCard(this, recipe, (seconds) => {
        this.currentRecipe = recipe;
        this.recipeScore = 0;
        this.clockElapsedMilliseconds = 0;
        this.clockDisplayedSeconds = 0;
        this.clockText.setText("00:00");
        this.stepIndex = 0;
        this.results = [];
        this.timeLeft = seconds;
        this.recipeName.setText(recipe.name);
      });
      card.open();
    });
    this.openRecipeMenu();
  }

  openRecipeMenu() {
    if (this.recipeMenu.container) return;

    this.cancelMiniGame();
    this.chef.setVelocity(0, 0);
    this.chef.stop();
    this.chef.setFrame(IDLE_FRAMES[this.chefDirection]);
    this.activeStation = null;
    this.interactPrompt.setVisible(false);
    this.recipeMenu.open();
  }


  showRecipeAgain() {
    this.recipeScore -= 25;
    this.results.push({ station: "recipesheet", points: -25 });
    this.viewingRecipe = true;
    this.chef.setVelocity(0, 0);
    this.chef.stop();
    this.interactPrompt.setVisible(false);
    new RecipeCard(this, this.currentRecipe, () => {
      this.viewingRecipe = false;
    }).open();
  }

  nextStation() {
    const steps = STEPS_BY_RECIPE[this.currentRecipe.id] ?? [];
    return steps[this.stepIndex] ?? null;
  }

  openMiniGame(Game, textureKey) {
    if (this.miniGame || !this.currentRecipe) return;

    this.chef.setVelocity(0, 0);
    this.chef.stop();
    this.chef.setFrame(IDLE_FRAMES[this.chefDirection]);
    this.interactPrompt.setVisible(false);

    this.miniGame = new Game(this, this.currentRecipe, (points) => {
      this.recipeScore += points;
      this.miniGame = null;
      this.results.push({ station: this.nextStation(), points });
      this.stepIndex += 1;
      this.christmasTwinkle.flashOnEarn(points);

      if (this.nextStation() === null) {
        const recipe = this.currentRecipe;
        this.currentRecipe = null;
        const playerId = Number(localStorage.getItem("playerId"));
        if (Number.isInteger(playerId) && playerId > 0) {
          addRecipeAttempt(
            playerId,
            recipe.id,
            recipe.version,
            this.recipeScore,
            true,
            Math.floor(this.clockElapsedMilliseconds),
          ).catch((error) => {
            console.error("Failed to save completed recipe", error);
          });
        }

        new RecipeSummary(this, recipe, this.results, this.recipeScore, () =>
          this.openRecipeMenu(),
        ).open();
      }
    });
    this.miniGame.textureKey = textureKey;
    this.miniGame.start();
  }

  cancelMiniGame() {
    if (!this.miniGame) return;
    this.miniGame.cancel();
    this.miniGame = null;
  }

  climbStool(stool) {
    const body = this.chef.body;
    const [x, y] = stool.start;

    body.reset(this.chef.x + x - body.center.x, this.chef.y + y - body.bottom);

    playClimb(this, this.chef, stool.route, stool.waypoints, () => {
      this.islandReturn = stool.floorReturn;
      this.onIsland = true;
      body.setBoundsRectangle(this.islandBounds);
    });
  }

  climbToUpperShelf() {
    const sinkPosition = { x: this.chef.x, y: this.chef.y };

    playClimb(
      this,
      this.chef,
      "fridge-right",
      this.fridgeClimbWaypoints,
      () => {
        this.fridgeReturn = sinkPosition;
        this.onUpperShelf = true;
        this.chef.body.setBoundsRectangle(this.upperShelfBounds);
      },
    );
  }

  update(time, delta) {
    if (Phaser.Input.Keyboard.JustDown(this.mainMenuKey)) {
      this.cancelMiniGame();
      this.game.events.emit("main-menu");
      return;
    }

    if (Phaser.Input.Keyboard.JustDown(this.recipePickerKey)) {
      this.openRecipeMenu();
    }

    this.clockElapsedMilliseconds += delta;

    const elapsedSeconds = Math.floor(this.clockElapsedMilliseconds / 1000);

    if (elapsedSeconds !== this.clockDisplayedSeconds) {
      this.clockDisplayedSeconds = elapsedSeconds;

      const minutes = String(Math.floor(elapsedSeconds / 60)).padStart(2, "0");

      const seconds = String(elapsedSeconds % 60).padStart(2, "0");

      this.clockText.setText(`${minutes}:${seconds}`);
    }

    if (this.recipeMenu.container || !this.currentRecipe || this.viewingRecipe) return;
    const pressedE = Phaser.Input.Keyboard.JustDown(this.interactKey);
    const pressedEscape = Phaser.Input.Keyboard.JustDown(this.closeKey);

    if (this.miniGame) {
      if (pressedEscape) {
        this.cancelMiniGame();
      } else {
        this.miniGame.update(time, delta);
      }
      return;
    }

    if (this.climbActive) return;

    if (this.queuedStool) {
      const stool = this.queuedStool;
      this.queuedStool = null;
      this.interactPrompt.setVisible(false);
      this.climbStool(stool);
      return;
    }

    const body = this.chef.body;

    const horizontal =
      Number(this.arrows.right.isDown || this.wasd.right.isDown) -
      Number(this.arrows.left.isDown || this.wasd.left.isDown);
    const vertical =
      Number(this.arrows.down.isDown || this.wasd.down.isDown) -
      Number(this.arrows.up.isDown || this.wasd.up.isDown);

    const atSinkClimbPoint = Phaser.Geom.Rectangle.Contains(
      this.fridgeClimbZone,
      body.center.x,
      body.bottom,
    );

    if (
      !this.onIsland &&
      !this.onUpperShelf &&
      horizontal < 0 &&
      atSinkClimbPoint
    ) {
      this.interactPrompt.setVisible(false);
      this.climbToUpperShelf();
      return;
    }

    if (
      this.onUpperShelf &&
      vertical > 0 &&
      body.center.x <= this.fridgeExitX &&
      body.bottom >= this.upperShelfBounds.bottom - 1
    ) {
      this.onUpperShelf = false;
      body.setBoundsRectangle(null);
      body.reset(this.fridgeReturn.x, this.fridgeReturn.y);
      this.interactPrompt.setVisible(false);
      return;
    }

    if (horizontal || vertical) {
      this.chef.setVelocity(horizontal, vertical);
      body.velocity.normalize().scale(120);

      if (horizontal < 0) this.chefDirection = "left";
      else if (horizontal > 0) this.chefDirection = "right";
      else if (vertical < 0) this.chefDirection = "up";
      else this.chefDirection = "down";

      this.chef.play(`chef-${this.chefDirection}`, true);
    } else {
      this.chef.setVelocity(0, 0);
      this.chef.stop();
      this.chef.setFrame(IDLE_FRAMES[this.chefDirection]);
    }

    const chefBounds = this.chef.getBounds();
    const nextStation = this.nextStation();
    this.activeStation = null;
    let closestDistance = Infinity;

    this.stationHighlights.forEach(({ key, image, zone }) => {
      const overlapping = Phaser.Geom.Intersects.RectangleToRectangle(
        chefBounds,
        zone,
      );
      image.setVisible(overlapping);

      if ((STATION_GAMES[key] || key === "recipesheet") && overlapping && (!this.onIsland || key === nextStation || key === "recipesheet")) {
        const distance = Phaser.Math.Distance.Between(
          this.chef.x,
          this.chef.y,
          zone.centerX,
          zone.centerY,
        );
        if (distance < closestDistance) {
          closestDistance = distance;
          this.activeStation = { key, zone };
        }
      }
    });

    this.interactPrompt.setVisible(
      this.activeStation !== null || this.onIsland,
    );
    if (this.onIsland && !this.activeStation) {
      this.interactPrompt.setText("[E] Climb down");
      if (pressedE) {
        this.onIsland = false;
        body.setBoundsRectangle(null);
        body.reset(...this.islandReturn);
        this.interactPrompt.setVisible(false);
      }
      return;
    }
    if (this.activeStation) {
      const label = this.activeStation.key === "recipesheet"
        ? "Read recipe (-25)"
        : STATION_GAMES[this.activeStation.key].label;
      this.interactPrompt.setText(`[E] ${label}`);
    }

    if (pressedE && this.activeStation) {
      if (this.activeStation.key === "recipesheet") {
        this.showRecipeAgain();
      } else if (this.activeStation.key === nextStation) {
        const { Game, textureKey } = STATION_GAMES[this.activeStation.key];
        this.openMiniGame(Game, textureKey);
      } else {
        this.recipeScore -= 10;
        this.registry.get('soundController')?.playBackSound();
      }
    }
  }
}
