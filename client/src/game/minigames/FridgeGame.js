import MiniGame from './MiniGame.js';

const FRIDGE_ITEMS = ['egg', 'milk', 'butter', 'chicken', 'mixed_veggies', 'potato'];

export default class FridgeGame extends MiniGame {
    build(screenWidth, screenHeight) {
        this.neededItems = [];
        this.grabbedItems = [];
        this.itemPictures = [];
        this.isDoneGrabbing = false;

        for (const ingredient of this.recipe.ingredients) {
            if (FRIDGE_ITEMS.includes(ingredient.ingredientId)) {
                this.neededItems.push(ingredient.ingredientId);
            }
        }

        const centerX = screenWidth / 2;
        const centerY = screenHeight / 2;

        const title = this.scene.add.text(centerX, screenHeight * 0.22, 'Grab what you need', {
            fontSize: '20px',
            color: '#ffffff',
            backgroundColor: '#3e2418',
            padding: { x: 10, y: 4 },
        });
        title.setOrigin(0.5);

        const fridge = this.scene.add.image(centerX + 78, centerY + 10, 'fridge-inside');
        fridge.setScale(1.1);

        this.container.add([fridge, title]);

        const fridgeMiddle = centerX;

        const shelfSpots = [
            { x: fridgeMiddle - 48, y: centerY - 56 },
            { x: fridgeMiddle + 48, y: centerY - 50 },
            { x: fridgeMiddle - 48, y: centerY + 31 },
            { x: fridgeMiddle + 48, y: centerY + 31 },
            { x: fridgeMiddle - 48, y: centerY + 95 },
            { x: fridgeMiddle + 48, y: centerY + 95 },
        ];

        for (let i = 0; i < FRIDGE_ITEMS.length; i++) {
            const itemName = FRIDGE_ITEMS[i];
            const spot = shelfSpots[i];

            const picture = this.scene.add.image(spot.x, spot.y, 'food-' + itemName);
            const biggestSide = Math.max(picture.width, picture.height);
            picture.setScale(70 / biggestSide);
            picture.setOrigin(0.5, 1);

            this.container.add(picture);
            this.itemPictures.push({ name: itemName, picture: picture });
        }
    }

    onDown(pointer) {
        if (this.isDoneGrabbing) return;

        const clickedItem = this.findClickedItem(pointer);
        if (clickedItem === null) return;

        if (this.neededItems.includes(clickedItem.name)) {
            this.addPoints(50);
            this.grabbedItems.push(clickedItem.name);
            clickedItem.picture.setVisible(false);
        } else {
            this.addPoints(-10);
            this.scene.cameras.main.shake(100, 0.005);
        }

        if (this.grabbedItems.length === this.neededItems.length) {
            this.isDoneGrabbing = true;
            this.scene.time.delayedCall(500, () => this.finish());
        }
    }

    findClickedItem(pointer) {
        for (const item of this.itemPictures) {
            const isShowing = item.picture.visible;
            const wasClicked = item.picture.getBounds().contains(pointer.x, pointer.y);
            if (isShowing && wasClicked) return item;
        }
        return null;
    }
}