export default class MiniGame {
    constructor(scene, recipe, onFinish) {
        this.scene = scene;
        this.recipe = recipe;
        this.onFinish = onFinish;
        this.points = 0;
        this.isOver = false;
        this.container = null;
        this.timers = [];
    }

    start() {
        const screenWidth = this.scene.scale.width;
        const screenHeight = this.scene.scale.height;

        this.container = this.scene.add.container(0, 0);
        this.container.setDepth(1000);

        const background = this.scene.add.rectangle(
            screenWidth / 2, screenHeight / 2,
            screenWidth, screenHeight,
            0x000000, 0.75,
        );
        this.container.add(background);

        const interactPrompt = this.scene.interactPrompt;
        const closeHint = this.scene.add.text(
            interactPrompt?.x ?? screenWidth / 2,
            interactPrompt?.y ?? screenHeight * 0.93,
            'Escape to cancel',
            {
                fontSize: interactPrompt?.style.fontSize ?? '16px',
                color: interactPrompt?.style.color ?? '#ffd677',
                align: 'center',
                wordWrap: { width: this.scene.controlCard ? this.scene.controlCard.displayWidth - 40 : screenWidth * 0.6 },
            },
        ).setOrigin(0.5);
        this.container.add(closeHint);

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
        if (amount < 0) {
            this.getSoundController()?.playBackSound();
        }
    }

    getSoundController() {
        return this.scene.registry.get('soundController') ?? null;
    }

    delayedCall(delay, callback) {
        const timer = this.scene.time.delayedCall(delay, () => {
            if (!this.isOver) callback();
        });
        this.timers.push(timer);
        return timer;
    }

    finish() {
        if (this.isOver) return;
        this.isOver = true;

        this.getSoundController()?.playStationComplete();
        this.cleanup();
        this.onFinish(this.points);
    }

    cancel() {
        if (this.isOver) return;
        this.isOver = true;
        this.cleanup();
    }

    cleanup() {
        for (const timer of this.timers) {
            timer.remove(false);
        }
        this.timers = [];

        this.scene.input.off('pointerdown', this.mousePressed, this);
        this.scene.input.off('pointermove', this.mouseMoved, this);
        this.scene.input.off('pointerup', this.mouseReleased, this);

        if (this.container) {
            for (const child of this.container.list) {
                this.scene.tweens.killTweensOf(child);
            }
            this.container.destroy();
            this.container = null;
        }
    }
}
