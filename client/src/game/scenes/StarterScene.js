import Phaser from "phaser";
import FridgeGame from "../minigames/FridgeGame.js";
import ChopGame from "../minigames/ChopGame.js";
import MixGame from "../minigames/MixGame.js";
import OvenGame from "../minigames/OvenGame.js";
import recipes from "../data/recipes.json";
import RecipeMenu from "../ui/RecipeMenu.js";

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

//[x, y, width, height]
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

    this.load.image("controlCard", "assets/images/green-bell-message-box.png");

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
    this.load.image("bulb-glow", "assets/sprites/christmas-bulb-glow.png");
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

    this.add.image(0, 0, "kitchen").setOrigin(0).setDisplaySize(width, height);

    this.stationHighlights = STATION_HIGHLIGHTS.map(({ key, bounds }) => {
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
          ((x - horizontalPadding) / STATION_REFERENCE_SIZE.width) * width,
          ((y - verticalPadding) / STATION_REFERENCE_SIZE.height) * height,
          ((stationWidth + horizontalPadding * 2) /
            STATION_REFERENCE_SIZE.width) *
            width,
          ((stationHeight + verticalPadding * 2) /
            STATION_REFERENCE_SIZE.height) *
            height,
        ),
      };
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
      85 * scaleX,
      152 * scaleY,
      635 * scaleX,
      268 * scaleY,
    );

    this.chef = this.physics.add
      .sprite(170 * scaleX, 345 * scaleY, "chef", 0)
      .setScale(0.35);
    this.chef.setCollideWorldBounds(true);

    const { width: frameWidth, height: frameHeight } = this.chef.frame;
    this.chef.body.setSize(frameWidth * 0.25, frameHeight * 0.12);
    this.chef.body.setOffset(frameWidth * 0.375, frameHeight * 0.82);

    const addBlocker = (left, top, right, bottom) => {
      const blocker = this.add.rectangle(
        ((left + right) / 2) * scaleX,
        ((top + bottom) / 2) * scaleY,
        (right - left) * scaleX,
        (bottom - top) * scaleY,
        0xff0000,
        0,
      );

      this.physics.add.existing(blocker, true);
      this.physics.add.collider(this.chef, blocker);
    };

    addBlocker(250, 273, 539, 396); // Island
    addBlocker(202, 313, 245, 368); // Left stool
    addBlocker(545, 313, 589, 368); // Right stool

    // this leaves the ladder opening between x = 416 and x = 460
    // the counter collision boxes
    addBlocker(85, 152, 150, 245); // beside the sink
    addBlocker(150, 186, 416, 245); // below the sink and counter
    addBlocker(460, 186, 697, 245); // the stove and spice jars
    addBlocker(697, 152, 720, 245);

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

    const bulbs = [
      [63, 61],
      [348, 76],
      [513, 76],
      [754, 78],
      [1069, 76],
      [1264, 61],
      [1267, 210],
      [1264, 273],
      [1261, 310],
      [1286, 369],
    ];

    this.bulbGlows = bulbs.map(([x, y]) =>
      this.add
        .image((x * width) / 1366, (y * height) / 838, "bulb-glow")
        .setDisplaySize((26 * width) / 1366, (26 * height) / 838)
        .setAlpha(0),
    );

    this.activeStation = null;
    this.miniGame = null;
    this.recipeScore = 0;
    this.currentRecipe = null;
    this.stepIndex = 0;

    this.recipeInfo = this.add
      .text(16, 16, "Pick a recipe", {
        fontSize: "18px",
        color: "#ffffff",
        backgroundColor: "#17372b",
        padding: { x: 8, y: 5 },
      })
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
      this.currentRecipe = recipe;
      this.recipeScore = 0;
      this.stepIndex = 0;
      this.recipeInfo.setText(`Recipe: ${recipe.name}\nTest score: 0`);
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
      this.stepIndex += 1;
      this.recipeInfo.setText(
        `Recipe: ${this.currentRecipe.name}\nTest score: ${this.recipeScore}`,
      );
      if (points > 0) this.twinkleLights();
    });
    this.miniGame.textureKey = textureKey;
    this.miniGame.start();
  }

  cancelMiniGame() {
    if (!this.miniGame) return;
    this.miniGame.cancel();
    this.miniGame = null;
  }

  // makes the light twinkles
  // TODO: make this twinkle after an amount of points added
  twinkleLights() {
    this.tweens.killTweensOf(this.bulbGlows);
    this.bulbGlows.forEach((glow) => glow.setAlpha(0));

    this.tweens.add({
      targets: this.bulbGlows,
      alpha: 0.85,
      duration: 150,
      delay: this.tweens.stagger(25),
      yoyo: true,
    });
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

    if (this.recipeMenu.container || !this.currentRecipe) return;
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

    const horizontal =
      Number(this.arrows.right.isDown || this.wasd.right.isDown) -
      Number(this.arrows.left.isDown || this.wasd.left.isDown);
    const vertical =
      Number(this.arrows.down.isDown || this.wasd.down.isDown) -
      Number(this.arrows.up.isDown || this.wasd.up.isDown);

    if (horizontal || vertical) {
      this.chef.setVelocity(horizontal, vertical);
      this.chef.body.velocity.normalize().scale(120);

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
    this.activeStation = null;
    let closestDistance = Infinity;

    this.stationHighlights.forEach(({ key, image, zone }) => {
      const overlapping = Phaser.Geom.Intersects.RectangleToRectangle(
        chefBounds,
        zone,
      );
      image.setVisible(overlapping);

      if (STATION_GAMES[key] && overlapping) {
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

    this.interactPrompt.setVisible(this.activeStation !== null);
    if (this.activeStation) {
      this.interactPrompt.setText(
        `[E] ${STATION_GAMES[this.activeStation.key].label}`,
      );
    }

    if (pressedE && this.activeStation) {
      if (this.activeStation.key === this.nextStation()) {
        const { Game, textureKey } = STATION_GAMES[this.activeStation.key];
        this.openMiniGame(Game, textureKey);
      } else {
        this.recipeScore -= 10;
        this.recipeInfo.setText(
          `Recipe: ${this.currentRecipe.name}\nTest score: ${this.recipeScore}\nWrong station! -10`,
        );
      }
    }
  }
}
