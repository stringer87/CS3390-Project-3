import MiniGame from './MiniGame.js';

const SECONDS_TO_GOLDEN = 5;

export default class OvenGame extends MiniGame {
    build(screenWidth, screenHeight) {
        this.centerX = screenWidth / 2;
        this.centerY = screenHeight / 2;
        this.cookTime = this.recipe.cookingTime;
        this.burnTime = this.recipe.burnTime;

        this.isOn = false;
        this.isDone = false;
        this.hasDinged = false;
        this.isHoldingMitt = false;
        this.secondsBaked = 0;

        /*
        this.title = this.scene.add.text(this.centerX, screenHeight * 0.22, 'Turn the oven ON', {
            fontSize: '20px',
            color: '#ffffff',
            backgroundColor: '#3e2418',
            padding: { x: 10, y: 4 },
        });
        this.title.setOrigin(0.5);
        */

        // Oven sprite: frame 0 is off, frame 1 has fire.
        this.ovenX = this.centerX - 60;
        this.ovenY = this.centerY + 20;
        this.oven = this.scene.add.sprite(this.ovenX, this.ovenY, 'oven-closed', 0);
        this.oven.setScale(1.5);

        // Food sits on the rack, drawn on top of the oven.
        this.food = this.scene.add.sprite(this.ovenX, this.ovenY + 40, 'bake-' + this.recipe.id, 0);
        this.food.setScale(0.9);
        this.food.setTint(0xdddddd);

        this.switchX = this.centerX + 260;
        this.switchY = this.centerY - 40;
        this.switchPicture = this.scene.add.sprite(this.switchX, this.switchY, 'oven-switch', 0);
        this.switchPicture.setScale(1.2);

        this.mittHomeX = this.centerX + 260;
        this.mittHomeY = this.centerY + 110;
        this.mitt = this.scene.add.image(this.mittHomeX, this.mittHomeY, 'oven-mitt');
        this.mitt.setScale(1.2);
        this.mitt.setAlpha(0.4);

        this.container.add([this.oven, this.food, this.switchPicture, this.mitt]);
    }

    update(time, delta) {
        if (this.finalFrame !== undefined) return;
        if (!this.isOn || this.isDone) return;

        this.secondsBaked += (delta / 1000) * (this.cookTime / SECONDS_TO_GOLDEN);
        this.food.setFrame(this.getFoodFrame());

        if (!this.hasDinged && this.secondsBaked >= this.cookTime) {
            this.hasDinged = true;
            //this.title.setText('Ding! Turn it OFF and grab the tray');
        }
    }

    onDown(pointer) {
        if (this.isDone) return;

        if (this.switchPicture.getBounds().contains(pointer.x, pointer.y)) {
            this.flipSwitch();
            return;
        }

        if (this.secondsBaked > 0 && this.mitt.getBounds().contains(pointer.x, pointer.y)) {
            this.isHoldingMitt = true;
            return;
        }

        if (this.secondsBaked > 0 && this.oven.getBounds().contains(pointer.x, pointer.y)) {
            this.addPoints(-25);
            // this.title.setText('Ouch! Use the oven mitt');
            this.scene.cameras.main.shake(100, 0.005);
        }
    }

    onMove(pointer) {
        if (this.isHoldingMitt) {
            this.mitt.setPosition(pointer.x, pointer.y);
        }
    }

    onUp() {
        if (!this.isHoldingMitt) return;
        this.isHoldingMitt = false;

        if (this.oven.getBounds().contains(this.mitt.x, this.mitt.y)) {
            this.takeOutFood();
        } else {
            this.mitt.setPosition(this.mittHomeX, this.mittHomeY);
        }
    }

    // Turns the oven on or off and updates the switch and fire.
    flipSwitch() {
        this.isOn = !this.isOn;
        this.showSwitch();
        this.getSoundController()?.playOvenOn();

        if (this.isOn) {
            if (this.secondsBaked === 0) this.addPoints(50);
            this.mitt.setAlpha(1);
            // this.title.setText('Baking... watch the food');
        } else {
            //this.title.setText('Oven OFF. Grab the tray with the mitt');
        }
    }

    showSwitch() {
        const frame = this.isOn ? 1 : 0;
        this.switchPicture.setFrame(frame);
        this.oven.setFrame(frame);
    }

    takeOutFood() {
        // Stops the oven and scores the dish before pulling it out.
        this.isDone = true;
        this.isOn = false;
        this.showSwitch();
        this.mitt.setVisible(false);
        this.scoreFood();

        // Pulls the dish out toward the player to show the finished food.
        this.food.clearTint();
        this.container.bringToTop(this.food);
        this.scene.tweens.add({
            targets: this.food,
            y: this.ovenY + 270,
            scale: 1.9,
            duration: 600,
        });

        this.scene.time.delayedCall(3600, () => this.finish());
    }

    scoreFood() {
        // Saves the finished picture so it stays the same after the dish comes out.
        const frame = this.getFoodFrame();
        this.finalFrame = frame;
        this.food.setFrame(frame);

        if (frame <= 1) {
            //this.title.setText('Still raw!');
        } else if (frame === 2) {
            this.addPoints(300);
            // this.title.setText('Golden! +300');
        } else if (frame === 3) {
            this.addPoints(100);
            //this.title.setText('A bit dark +100');
        } else {
            this.addPoints(-50);
            //this.title.setText('Burnt! -50');
        }
    }

    getFoodFrame() {
        const seconds = this.secondsBaked;
        if (seconds < this.cookTime * 0.6) return 0;
        if (seconds < this.cookTime) return 1;
        if (seconds < this.burnTime) return 2;
        if (seconds < this.burnTime + 4) return 3;
        return 4;
    }
}