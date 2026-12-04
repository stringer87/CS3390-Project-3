const SECONDS_BY_RECIPE = {
    sugar_cookies: 90,
    chicken_pot_pie: 120,
    roasted_winter_veggies: 90,
    salad: 90,
    winter_potato_soup: 90,
};

export default class RecipeCard {
    constructor(scene, recipe, onStart) {
        this.scene = scene;
        this.recipe = recipe;
        this.onStart = onStart;
    }

    open() {
        const { width, height } = this.scene.scale.gameSize;

        this.container = this.scene.add.container(0, 0).setDepth(1000);

        const shade = this.scene.add
            .rectangle(width / 2, height / 2, width, height, 0x000000, 0.6)
            .setInteractive({ useHandCursor: true });

        const sheet = this.scene.add.image(width / 2, height / 2, `sheet-${this.recipe.id}`);
        sheet.setScale((height * 0.85) / sheet.height);

        shade.on("pointerdown", () => {
            this.container.destroy();
            this.onStart(SECONDS_BY_RECIPE[this.recipe.id]);
        });

        this.container.add([shade, sheet]);
    }
}