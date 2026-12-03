import MiniGame from './MiniGame.js';

const FRIDGE_ITEMS = ['egg', 'milk', 'butter', 'chicken', 'mixed_veggies', 'cheese'];

export default class FridgeGame extends MiniGame {
    build(screenWidth, screenHeight) {
        this.neededItems = [];
        this.grabbedItems = [];
        this.itemBoxes = [];

        for (const ingredient of this.recipe.ingredients) {
            if (FRIDGE_ITEMS.includes(ingredient.ingredientId)) {
                this.neededItems.push(ingredient.ingredientId);
            }
        }

        const title = this.scene.add.text(screenWidth / 2, screenHeight * 0.25, 'Grab what you need', {
            fontSize: '20px',
            color: '#ffffff',
        });
        title.setOrigin(0.5);
        this.container.add(title);

        for (let i = 0; i < FRIDGE_ITEMS.length; i++) {
            const itemName = FRIDGE_ITEMS[i];
            const column = i % 3;
            const row = Math.floor(i / 3);
            const x = screenWidth / 2 + (column - 1) * 120;
            const y = screenHeight / 2 + (row - 0.5) * 90;

            const box = this.scene.add.rectangle(x, y, 90, 60, 0xfaf0d7);
            box.setStrokeStyle(3, 0x3e2418);

            // TODO (art): Replace label with an image of the ingredient.
            const label = this.scene.add.text(x, y, itemName.replace('_', ' '), {
                fontSize: '14px',
                color: '#3e2418',
            });
            label.setOrigin(0.5); // TODO (art): Remove this line.

            this.container.add([box, label]); // TODO (art): Change label to picture.
            this.itemBoxes.push({ name: itemName, box: box, label: label }); // TODO (art): Change label to picture.
        }
    }

    onDown(pointer) {
        const clickedItem = this.findClickedItem(pointer);
        if (clickedItem === null) return;

        if (this.neededItems.includes(clickedItem.name)) {
            this.addPoints(50);
            this.grabbedItems.push(clickedItem.name);
            clickedItem.box.setVisible(false);
            clickedItem.label.setVisible(false); // TODO (art): Change label to picture.
        } else {
            this.addPoints(-10);
            this.scene.cameras.main.shake(100, 0.005);
        }

        if (this.grabbedItems.length === this.neededItems.length) {
            this.finish();
        }
    }

    findClickedItem(pointer) {
        for (const item of this.itemBoxes) {
            const isShowing = item.box.visible;
            const wasClicked = item.box.getBounds().contains(pointer.x, pointer.y);
            if (isShowing && wasClicked) return item;
        }
        return null;
    }
}