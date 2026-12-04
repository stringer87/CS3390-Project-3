import Phaser from 'phaser';
import FridgeGame from '../minigames/FridgeGame.js';
import ChopGame from '../minigames/ChopGame.js';
import MixGame from '../minigames/MixGame.js';
import OvenGame from '../minigames/OvenGame.js';
import recipes from '../data/recipes.json';

const TEST_RECIPES = ['sugar_cookies', 'chicken_pot_pie', 'roasted_winter_veggies', 'salad', 'winter_potato_soup'];

export default class MiniGameTestScene extends Phaser.Scene {
    constructor() {
        super('minigame-test');
    }

    preload() {
        this.load.spritesheet('bowl-mix', 'assets/images/MINIGAMES/bowl_mix_sheet.png', { frameWidth: 128, frameHeight: 128 });
        this.load.image('wooden-spoon', 'assets/images/MINIGAMES/wooden_spoon.png');
        this.load.image('veg-carrot', 'assets/images/MINIGAMES/whole-carrot.png');
        this.load.image('veg-celery', 'assets/images/MINIGAMES/celery-stalk.png');
        this.load.image('veg-lettuce', 'assets/images/MINIGAMES/whole-lettuce.png');
        this.load.image('veg-potato', 'assets/images/MINIGAMES/whole-potato.png');
        this.load.image('knife', 'assets/images/MINIGAMES/chopping-chefs-knife.png');
        this.load.image('chop-board', 'assets/images/STATIONS/cooking_board.png');
        this.load.image('fridge-inside', 'assets/images/MINIGAMES/open-fridge-no-door.png');
        this.load.image('food-egg', 'assets/images/MINIGAMES/christmas-egg-carton.png');
        this.load.image('food-milk', 'assets/images/FOOD/Ingredients/Milk.png');
        this.load.image('food-butter', 'assets/images/FOOD/Ingredients/Butter.png');
        this.load.image('food-chicken', 'assets/images/FOOD/Ingredients/Chicken.png');
        this.load.image('food-mixed_veggies', 'assets/images/FOOD/Ingredients/Mixed Veggies.png');
        this.load.image('food-potato', 'assets/images/MINIGAMES/whole-potato.png');
        this.load.spritesheet('oven-closed', 'assets/images/MINIGAMES/oven-off-on-solid-black-window-sprite-sheet.png', { frameWidth: 320, frameHeight: 256 }); this.load.image('oven-mitt', 'assets/images/MINIGAMES/christmas-oven-mitt.png');
        this.load.spritesheet('bake-sugar_cookies', 'assets/images/MINIGAMES/sugar-cookies-raw-to-burnt.png', { frameWidth: 192, frameHeight: 128 });
        this.load.spritesheet('bake-chicken_pot_pie', 'assets/images/MINIGAMES/chicken-pot-pie-baking-sprite-sheet.png', { frameWidth: 192, frameHeight: 128 });
        this.load.spritesheet('bake-roasted_winter_veggies', 'assets/images/MINIGAMES/roasted-winter-veggies-baking-sprite-sheet.png', { frameWidth: 192, frameHeight: 128 });
        this.load.spritesheet('oven-switch', 'assets/images/MINIGAMES/oven-matched-light-switch-sprite-sheet.png', { frameWidth: 64, frameHeight: 96 });
        this.load.image('dish-winter_potato_soup', 'assets/images/FOOD/Dishes/Winter Potato Soup.png');
        this.load.image('dish-salad', 'assets/images/FOOD/Dishes/Salad.png');
        this.load.spritesheet('soup-mix', 'assets/images/MINIGAMES/winter-potato-soup-combined-sprite-sheet.png', { frameWidth: 256, frameHeight: 192 });
        this.load.spritesheet('salad-mix', 'assets/images/MINIGAMES/winter-salad-mix-pour-matching-ingredients.png', { frameWidth: 256, frameHeight: 192 });
    }

    create() {
        this.recipeIndex = 0;
        this.miniGame = null;

        this.info = this.add.text(20, 20, '', { fontSize: '18px', color: '#ffffff' });
        this.showInfo();

    this.input.keyboard.on('keydown', (event) => {
      const key = event.key.toLowerCase();
      if (this.miniGame) {
        if (event.key === 'Escape') {
          this.miniGame.cancel();
          this.miniGame = null;
        }
        return;
      }

            if (event.key >= '1' && event.key <= '5') {
                this.recipeIndex = Number(event.key) - 1;
                this.showInfo();
            }
            if (key === 'f') this.openGame(FridgeGame);
            if (key === 'c') this.openGame(ChopGame);
            if (key === 'm') this.openGame(MixGame);
            if (key === 'o') this.openGame(OvenGame);
        });
    }

    update(time, delta) {
        if (this.miniGame) this.miniGame.update(time, delta);
    }

    getRecipe() {
        return recipes.find((r) => r.id === TEST_RECIPES[this.recipeIndex]);
    }

    openGame(Game) {
        this.miniGame = new Game(this, this.getRecipe(), (points) => {
            console.log('Points:', points);
            this.info.setText(this.info.text + '\nLast score: ' + points);
            this.miniGame = null;
        });
        this.miniGame.start();
    }

    showInfo() {
        this.info.setText(
            'Recipe: ' + TEST_RECIPES[this.recipeIndex] + '\n' +
            '1-5 = pick recipe\n' +
            'F = fridge   C = chop   M = mix   O = oven',
        );
    }
}
