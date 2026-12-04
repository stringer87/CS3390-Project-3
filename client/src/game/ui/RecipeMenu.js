import Phaser from "phaser";

const CARD_WIDTH = 150;
const CARD_HEIGHT = 200;
const CARD_GAP = 20;
const DISH_BOX_SIZE = 110;
const DISH_SIZE_BOOST = { salad: 1.8 };
const DISH_MOVE_UP = { salad: 20 };

export default class RecipeMenu {
    constructor(scene, recipes, onPick) {
        this.scene = scene;
        this.recipes = recipes;
        this.onPick = onPick;
        this.container = null;
    }

    open() {
        const { width, height } = this.scene.scale.gameSize;
        const centerX = width / 2;
        const centerY = height / 2;

        this.container = this.scene.add.container(0, 0).setDepth(1000);
        const shade = this.scene.add
            .rectangle(centerX, centerY, width, height, 0x000000, 0.4)
            .setInteractive();
        this.container.add(shade);

        const background = this.scene.add
            .rectangle(centerX, centerY, width * 0.6, height * 0.6, 0x000000, 0.6)
            .setInteractive();
        this.container.add(background);

        const title = this.scene.add
            .text(centerX, centerY - height * 0.23, "Pick a recipe", {
                fontSize: "24px",
                color: "#ffffff",
                backgroundColor: "#000000",
                padding: { x: 10, y: 5 },
            })
            .setOrigin(0.5);
        this.container.add(title);

        const totalWidth =
            this.recipes.length * CARD_WIDTH + (this.recipes.length - 1) * CARD_GAP;
        const firstX = centerX - totalWidth / 2 + CARD_WIDTH / 2;

        this.recipes.forEach((recipe, index) => {
            const cardX = firstX + index * (CARD_WIDTH + CARD_GAP);
            this.addCard(recipe, cardX, centerY + 10);
        });
    }

    addCard(recipe, cardX, cardY) {
        const card = this.scene.add
            .rectangle(cardX, cardY, CARD_WIDTH, CARD_HEIGHT, 0x000000, 0)
            .setInteractive({ useHandCursor: true });

        const dish = this.scene.add.image(
            cardX,
            cardY - 25 - (DISH_MOVE_UP[recipe.id] ?? 0),
            `dish-${recipe.id}`,
        );
        const fitScale = Math.min(
            DISH_BOX_SIZE / dish.width,
            DISH_BOX_SIZE / dish.height,
        );
        dish.setScale(fitScale * (DISH_SIZE_BOOST[recipe.id] ?? 1));

        const name = this.scene.add
            .text(cardX, cardY + 65, recipe.name, {
                fontSize: "15px",
                color: "#ffffff",
                align: "center",
                wordWrap: { width: CARD_WIDTH - 16 },
            })
            .setOrigin(0.5);

    
        card.on("pointerdown", () => this.pick(recipe));

        this.container.add([card, dish, name]);
    }

    pick(recipe) {
        this.container.destroy();
        this.container = null;
        this.onPick(recipe);
    }
}