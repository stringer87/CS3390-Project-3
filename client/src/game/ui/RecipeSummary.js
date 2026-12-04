const STATION_NAMES = {
    "fridge-door": "Fridge",
    "cutting-board": "Cutting board",
    "mixing-bowl": "Mixing bowl",
    "stove-pot": "Stove",
    "oven-door": "Oven",
    "recipesheet": "Recipe peek",
};

export default class RecipeSummary {
    constructor(scene, recipe, results, total, onClose) {
        this.scene = scene;
        this.recipe = recipe;
        this.results = results;
        this.total = total;
        this.onClose = onClose;
    }

    open() {
        const { width, height } = this.scene.scale.gameSize;
        const centerX = width / 2;
        const centerY = height / 2;

        this.container = this.scene.add.container(0, 0).setDepth(1000);

        const shade = this.scene.add
            .rectangle(centerX, centerY, width, height, 0x000000, 0.4)
            .setInteractive({ useHandCursor: true });

        const background = this.scene.add
            .image(centerX, centerY, "score-panel")
            .setDisplaySize(width * 0.32, height * 0.38);

        const title = this.scene.add
            .text(centerX, centerY - height * 0.12, `Finished!`, {
                fontSize: "24px",
                color: "#ffd677",
            })
            .setOrigin(0.5);

        const lines = this.results.map(
            ({ station, points }) => `${STATION_NAMES[station]}: ${points >= 0 ? "+" : ""}${points}`,
        );
        const stationTotal = this.results.reduce((sum, { points }) => sum + points, 0);
        const wrongPoints = stationTotal - this.total;
        if (wrongPoints > 0) {
            lines.push(`Wrong stations: -${wrongPoints}`);
        }

        const list = this.scene.add
            .text(centerX, centerY - 15, lines.join("\n"), {
                fontSize: "18px",
                color: "#ffffff",
                align: "center",
                lineSpacing: 4,
            })
            .setOrigin(0.5);

        const totalText = this.scene.add
            .text(centerX, centerY + height * 0.07, `Total: ${this.total}`, {
                fontSize: "24px",
                color: "#ffd677",
            })
            .setOrigin(0.5);

        const hint = this.scene.add
            .text(centerX, centerY + height * 0.13, "Click to continue", {
                fontSize: "14px",
                color: "#dddddd",
            })
            .setOrigin(0.5);

        shade.on("pointerdown", () => {
            this.container.destroy();
            this.onClose();
        });

        this.container.add([shade, background, title, list, totalText, hint]);
    }
}