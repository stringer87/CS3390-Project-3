import MiniGame from './MiniGame.js';

const CIRCLES_NEEDED = 10;
const FULL_CIRCLE = Math.PI * 2;
const BOWL_BY_RECIPE = {
    salad: 'salad-mix',
    winter_potato_soup: 'soup-mix',
};

export default class MixGame extends MiniGame {
    build(screenWidth, screenHeight) {
        this.centerX = screenWidth / 2;
        this.centerY = screenHeight / 2;
        this.amountMixed = 0;
        this.lastAngle = null;
        this.secondsPassed = 0;
        this.isMixed = false;

        const title = this.scene.add.text(this.centerX, screenHeight * 0.22, 'Hold and draw circles to mix', {
            fontSize: '20px',
            color: '#ffffff',
        });
        title.setOrigin(0.5);

        const bowlName = BOWL_BY_RECIPE[this.recipe.id] || 'bowl-mix';
        this.bowl = this.scene.add.sprite(this.centerX, this.centerY, bowlName, 0);
        this.isSoup = this.recipe.id === 'winter_potato_soup';
        this.bowl.setScale(this.isSoup ? 2 : 2);

        this.spoon = this.scene.add.image(this.centerX + 120, this.centerY - 60, 'wooden-spoon');
        this.spoon.setOrigin(0.25, 0.85);
        this.spoon.setScale(1.5);

        this.container.add([title, this.bowl, this.spoon]);
    }

    update(time, delta) {
        this.secondsPassed += delta / 1000;
    }

    onDown(pointer) {
        this.lastAngle = this.getAngle(pointer);
    }

    onMove(pointer) {
        this.spoon.setPosition(pointer.x, pointer.y);

        if (this.isMixed) return;
        if (!pointer.isDown || this.lastAngle === null) return;

        const newAngle = this.getAngle(pointer);
        this.amountMixed += this.getTurn(this.lastAngle, newAngle);
        this.lastAngle = newAngle;

        this.bowl.setFrame(this.getFrame());

        if (this.getProgress() >= 1) {
            this.endMixing();
        }
    }

    onUp() {
        this.lastAngle = null;
    }

    getAngle(pointer) {
        return Math.atan2(pointer.y - this.centerY, pointer.x - this.centerX);
    }

    getTurn(oldAngle, newAngle) {
        let turn = newAngle - oldAngle;
        if (turn > Math.PI) turn -= FULL_CIRCLE;
        if (turn < -Math.PI) turn += FULL_CIRCLE;
        return Math.abs(turn);
    }

    getProgress() {
        return Math.min(1, this.amountMixed / (FULL_CIRCLE * CIRCLES_NEEDED));
    }

    getFrame() {
        if (this.getProgress() >= 1) return 3;
        return Math.min(2, Math.floor(this.getProgress() * 4));
    }

    endMixing() {
        this.isMixed = true;

        const speedBonus = Math.max(0, 150 - Math.floor(this.secondsPassed * 10));
        this.addPoints(100 + speedBonus);

        if (this.isSoup) {
            this.playSoupEnding();
            return;
        }

        this.sparkle();
        this.scene.time.delayedCall(2000, () => this.finish());
    }

    playSoupEnding() {
        this.spoon.setVisible(false);

        if (!this.scene.anims.exists('soup-ending')) {
            this.scene.anims.create({
                key: 'soup-ending',
                frames: this.scene.anims.generateFrameNumbers('soup-mix', { start: 4, end: 17 }),
                frameRate: 6,
                repeat: 0,
            });
        }

        this.bowl.play('soup-ending');
        this.bowl.once('animationcomplete', () => {
            this.scene.time.delayedCall(1000, () => this.finish());
        });
    }

    sparkle() {
        this.bowl.setFrame(4);
        this.scene.time.addEvent({
            delay: 250,
            repeat: 7,
            callback: () => {
                const nextFrame = this.bowl.frame.name === 4 ? 5 : 4;
                this.bowl.setFrame(nextFrame);
            },
        });
    }
}