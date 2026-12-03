export default class MiniGame {
    constructor(scene, recipe, onFinish) {
        this.scene = scene;
        this.recipe = recipe;
        this.onFinish = onFinish;
        this.points = 0;
        this.isOver = false;
        this.container = null;
    }

    start() {
        const screenWidth = this.scene.scale.width;
        const screenHeight = this.scene.scale.height;

        this.container = this.scene.add.container(0, 0);
        this.container.setDepth(1000);

        const background = this.scene.add.rectangle(
            screenWidth / 2, screenHeight / 2,
            screenWidth * 0.6, screenHeight * 0.6,
            0x000000, 0.8,
        );
        this.container.add(background);

        this.build(screenWidth, screenHeight);

        this.scene.input.on('pointerdown', this.mousePressed, this);
        this.scene.input.on('pointermove', this.mouseMoved, this);
        this.scene.input.on('pointerup', this.mouseReleased, this);
    }

    build(screenWidth, screenHeight) { }
    update(time, delta) { }
    onDown(pointer) { }
    onMove(pointer) { }
    onUp(pointer) { }

    mousePressed(pointer) {
        if (this.isOver) return;
        this.onDown(pointer);
    }

    mouseMoved(pointer) {
        if (this.isOver) return;
        this.onMove(pointer);
    }

    mouseReleased(pointer) {
        if (this.isOver) return;
        this.onUp(pointer);
    }

    addPoints(amount) {
        this.points = this.points + amount;
    }

    finish() {
        if (this.isOver) return;
        this.isOver = true;

        this.scene.input.off('pointerdown', this.mousePressed, this);
        this.scene.input.off('pointermove', this.mouseMoved, this);
        this.scene.input.off('pointerup', this.mouseReleased, this);

        this.container.destroy();
        this.onFinish(this.points);
    }
}