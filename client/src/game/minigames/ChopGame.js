import MiniGame from './MiniGame.js';

const VEGGIES_BY_RECIPE = {
    chicken_pot_pie: ['carrot', 'celery'],
    roasted_winter_veggies: ['carrot', 'potato'],
    salad: ['lettuce', 'carrot', 'celery'],
    elf_potato_pancakes: ['potato'],
};

const CUTS_PER_VEGGIE = { carrot: 5, celery: 6, lettuce: 4, potato: 4 };

const VEGGIE_SIZE = 1.1;
const CLEAN_CUT_DISTANCE = 10;
const MAX_CUT_DISTANCE = 40;

export default class ChopGame extends MiniGame {
    build(screenWidth, screenHeight) {
        this.centerX = screenWidth / 2;
        this.centerY = screenHeight / 2;
        this.veggieList = VEGGIES_BY_RECIPE[this.recipe.id] || ['carrot'];
        this.veggieNumber = 0;
        this.swipeStartedAbove = false;
        this.isPaused = false;
        this.slices = [];

        this.title = this.scene.add.text(this.centerX, screenHeight * 0.25, '', {
            fontSize: '20px',
            color: '#ffffff',
        });
        this.title.setOrigin(0.5);

        const board = this.scene.add.image(this.centerX + 50, this.centerY, 'chop-board');
        board.setDisplaySize(620, 310);
        board.setTint(0xd8b090);

        this.dottedLines = this.scene.add.graphics();

        this.knife = this.scene.add.image(this.centerX + 200, this.centerY - 120, 'knife');
        this.knife.setOrigin(0.05, 0.95);
        this.knife.setScale(1.5);

        this.container.add([this.title, board, this.dottedLines, this.knife]);

        this.showNextVeggie();
    }

    showNextVeggie() {
        this.veggieName = this.veggieList[this.veggieNumber];
        this.pictureName = 'veg-' + this.veggieName;

        const picture = this.scene.textures.get(this.pictureName).getSourceImage();
        this.pictureWidth = picture.width;
        this.pictureHeight = picture.height;

        const veggieWidth = this.pictureWidth * VEGGIE_SIZE;
        const veggieHeight = this.pictureHeight * VEGGIE_SIZE;
        this.veggieLeft = this.centerX - veggieWidth / 2;
        this.veggieRight = this.centerX + veggieWidth / 2;
        this.cutTop = this.centerY - veggieHeight / 2 - 15;
        this.cutBottom = this.centerY + veggieHeight / 2 + 15;

        this.cutLines = [];
        const numberOfCuts = CUTS_PER_VEGGIE[this.veggieName];
        const gap = veggieWidth / (numberOfCuts + 1);
        for (let i = 1; i <= numberOfCuts; i++) {
            this.cutLines.push({ x: this.veggieLeft + gap * i, isCut: false });
        }

        this.title.setText('Swipe down to chop the ' + this.veggieName);
        this.drawSlices();
        this.drawDottedLines();
    }

    drawSlices() {
        for (const slice of this.slices) {
            slice.destroy();
        }
        this.slices = [];

        const edges = [this.veggieLeft];
        for (const line of this.cutLines) {
            if (line.isCut) edges.push(line.x);
        }
        edges.push(this.veggieRight);
        edges.sort((a, b) => a - b);

        const numberOfSlices = edges.length - 1;

        for (let i = 0; i < numberOfSlices; i++) {
            const sliceStart = (edges[i] - this.veggieLeft) / VEGGIE_SIZE;
            const sliceWidth = (edges[i + 1] - edges[i]) / VEGGIE_SIZE;
            const pushApart = (i - (numberOfSlices - 1) / 2) * 6;


            const shadow = this.scene.add.ellipse(
                this.centerX + pushApart,
                this.centerY + (this.pictureHeight * VEGGIE_SIZE) / 2,
                sliceWidth * VEGGIE_SIZE,
                8,
                0x000000,
                0.3,
            );
            this.container.add(shadow);
            this.slices.push(shadow);

            const slice = this.scene.add.image(this.centerX + pushApart, this.centerY, this.pictureName);
            slice.setScale(VEGGIE_SIZE);
            slice.setCrop(sliceStart, 0, sliceWidth, this.pictureHeight);

            this.container.add(slice);
            this.slices.push(slice);
        }

        this.container.bringToTop(this.dottedLines);
        this.container.bringToTop(this.knife);
    }

    drawDottedLines() {
        this.dottedLines.clear();
        this.dottedLines.lineStyle(2, 0xffffff, 0.8);

        for (const line of this.cutLines) {
            if (line.isCut) continue;
            for (let y = this.cutTop; y < this.cutBottom; y += 8) {
                this.dottedLines.lineBetween(line.x, y, line.x, y + 4);
            }
        }
    }

    onDown(pointer) {
        this.swipeStartedAbove = pointer.y < this.cutTop;
    }

    onMove(pointer) {
        this.knife.setPosition(pointer.x, pointer.y);

        if (this.isPaused) return;
        if (!pointer.isDown) return;

        if (pointer.y < this.cutTop) {
            this.swipeStartedAbove = true;
            return;
        }

        const swipedAllTheWay = this.swipeStartedAbove && pointer.y > this.cutBottom;
        if (swipedAllTheWay) {
            this.tryToCut(pointer.x);
            this.swipeStartedAbove = false;
        }
    }

    onUp() {
        this.swipeStartedAbove = false;
    }

    tryToCut(swipeX) {
        const line = this.findClosestLine(swipeX);
        if (line === null) return;

        const distance = Math.abs(line.x - swipeX);
        if (distance > MAX_CUT_DISTANCE) return;

        line.isCut = true;

        if (distance <= CLEAN_CUT_DISTANCE) {
            this.addPoints(50);
        } else {
            this.addPoints(10);
        }

        this.playChop();
        this.drawSlices();
        this.drawDottedLines();

        if (this.isVeggieDone()) {
            this.isPaused = true;
            this.scene.time.delayedCall(1000, () => this.goToNextVeggie());
        }
    }

    playChop() {
        this.scene.tweens.add({
            targets: this.knife,
            angle: -25,
            duration: 60,
            yoyo: true,
        });
        this.scene.cameras.main.shake(80, 0.003);
    }

    findClosestLine(swipeX) {
        let closestLine = null;
        let closestDistance = Infinity;

        for (const line of this.cutLines) {
            if (line.isCut) continue;

            const distance = Math.abs(line.x - swipeX);
            if (distance < closestDistance) {
                closestLine = line;
                closestDistance = distance;
            }
        }

        return closestLine;
    }

    isVeggieDone() {
        for (const line of this.cutLines) {
            if (!line.isCut) return false;
        }
        return true;
    }

    goToNextVeggie() {
        this.veggieNumber++;

        if (this.veggieNumber >= this.veggieList.length) {
            this.finish();
        } else {
            this.isPaused = false;
            this.showNextVeggie();
        }
    }
}