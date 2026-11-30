import MiniGame from './MiniGame.js';

const VEGGIES_BY_RECIPE = {
    chicken_pot_pie: ['carrot', 'celery'],
    roasted_winter_veggies: ['carrot', 'potato'],
    salad: ['lettuce', 'carrot', 'celery'],
    elf_potato_pancakes: ['potato'],
};

const VEGGIE_LOOKS = {
    carrot: { color: 0xf08a30, width: 260, height: 40, cuts: 5 }, // TODO (art): Remove color once images are added.
    potato: { color: 0xd9b070, width: 180, height: 70, cuts: 4 }, // TODO (art): Remove color once images are added.
    celery: { color: 0x9ccc5a, width: 280, height: 26, cuts: 6 }, // TODO (art): Remove color once images are added.
    lettuce: { color: 0x6fbf4a, width: 200, height: 90, cuts: 4 }, // TODO (art): Remove color once images are added.
};

const CLEAN_CUT_DISTANCE = 10;
const MAX_CUT_DISTANCE = 40;

export default class ChopGame extends MiniGame {
    build(screenWidth, screenHeight) {
        this.centerX = screenWidth / 2;
        this.centerY = screenHeight / 2;
        this.veggieList = VEGGIES_BY_RECIPE[this.recipe.id] || ['carrot'];
        this.veggieIndex = 0;
        this.swipeStartedAbove = false;

        this.title = this.scene.add.text(this.centerX, screenHeight * 0.25, '', {
            fontSize: '20px',
            color: '#ffffff',
        });
        this.title.setOrigin(0.5);

        const board = this.scene.add.rectangle(this.centerX, this.centerY, 420, 160, 0xc8925a); // TODO (art): Replace with the cutting board image.
        board.setStrokeStyle(4, 0x3e2418); // TODO (art): Remove this line.

        this.lineDrawer = this.scene.add.graphics();
        this.container.add([this.title, board, this.lineDrawer]);

        this.loadVeggie();
    }

    loadVeggie() {
        const veggieName = this.veggieList[this.veggieIndex];
        const look = VEGGIE_LOOKS[veggieName];

        if (this.veggie) {
            this.veggie.destroy();
        }

        this.veggie = this.scene.add.rectangle(this.centerX, this.centerY, look.width, look.height, look.color); // TODO (art): Replace with the vegetable image.
        this.veggie.setStrokeStyle(3, 0x3e2418); // TODO (art): Remove this line.
        this.container.add(this.veggie);
        this.container.bringToTop(this.lineDrawer);

        this.cutTop = this.centerY - look.height / 2 - 15;
        this.cutBottom = this.centerY + look.height / 2 + 15;

        this.cutLines = [];
        const veggieLeft = this.centerX - look.width / 2;
        const spaceBetweenCuts = look.width / (look.cuts + 1);
        for (let i = 1; i <= look.cuts; i++) {
            this.cutLines.push({ x: veggieLeft + spaceBetweenCuts * i, isCut: false });
        }

        this.title.setText('Swipe down to chop the ' + veggieName);
        this.drawLines();
    }

    drawLines() {
        this.lineDrawer.clear();

        for (const line of this.cutLines) {
            if (line.isCut) {
                this.lineDrawer.lineStyle(3, 0x3e2418, 1);
                this.lineDrawer.lineBetween(line.x, this.cutTop + 10, line.x, this.cutBottom - 10);
            } else {
                this.lineDrawer.lineStyle(2, 0xffffff, 0.8);
                for (let y = this.cutTop; y < this.cutBottom; y += 8) {
                    this.lineDrawer.lineBetween(line.x, y, line.x, y + 4);
                }
            }
        }
    }

    onDown(pointer) {
        this.swipeStartedAbove = pointer.y < this.cutTop;
    }

    onMove(pointer) {
        if (!pointer.isDown) return;

        if (pointer.y < this.cutTop) {
            this.swipeStartedAbove = true;
            return;
        }

        const swipedThroughVeggie = this.swipeStartedAbove && pointer.y > this.cutBottom;
        if (swipedThroughVeggie) {
            this.tryCut(pointer.x);
            this.swipeStartedAbove = false;
        }
    }

    onUp() {
        this.swipeStartedAbove = false;
    }

    tryCut(swipeX) {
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

        this.scene.cameras.main.shake(80, 0.003);
        this.drawLines();

        if (this.allLinesCut()) {
            this.nextVeggie();
        }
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

    allLinesCut() {
        for (const line of this.cutLines) {
            if (!line.isCut) return false;
        }
        return true;
    }

    nextVeggie() {
        this.veggieIndex++;

        if (this.veggieIndex >= this.veggieList.length) {
            this.finish();
        } else {
            this.loadVeggie();
        }
    }
}