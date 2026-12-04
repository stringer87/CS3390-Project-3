import Phaser from 'phaser';
import { playClimb, preloadClimbs, kitchenClimbPoint } from './climbMech.js';
import { installKitchenAmbience } from './kitchenAmbience.js';
import { preloadKitchenTwinkle, createKitchenTwinkle } from './kitchenTwinkle.js';

// [x, y, width, height]
const STATION_HIGHLIGHTS = [
  { key: 'fridge-door', bounds: [115, 335, 100, 80] },
  { key: 'oven-door', bounds: [890, 364, 156, 70] },
  { key: 'stove-pot', bounds: [888, 286, 86, 32] },
  { key: 'mixing-bowl', bounds: [754, 484, 110, 91] },
  { key: 'cutting-board', bounds: [598, 296, 70, 50] },
  { key: 'snow-globe', bounds: [205, 139, 71, 24] },
  { key: 'upper-pantry-jar', bounds: [356, 134, 56, 23] },
  { key: 'lower-pantry-jar', bounds: [357, 217, 55, 22] },
  { key: 'sink-side-jars', bounds: [281, 219, 75, 21] },
  { key: 'counter-spice-jars', bounds: [1073, 295, 102, 24] },
  { key: 'book', bounds: [378, 125, 15, 51], referenceSize: { width: 1365, height: 768 } },
];

const STATION_REFERENCE_SIZE = { width: 1366, height: 838 };
const MOVEMENT_REFERENCE_SIZE = { width: 800, height: 450 };
const IDLE_FRAMES = { down: 0, up: 4, left: 8, right: 12 };

export default class StarterScene extends Phaser.Scene {
  constructor() {
    super('starter');
  }

  preload() {
    preloadClimbs(this, 'assets/sprites');
    preloadKitchenTwinkle(this, 'assets/sprites/christmas-bulb-glow.png');

    this.load.image('forest-background', 'assets/images/forest-green-background.png');
    this.load.image('kitchen', 'assets/images/cozy_christmas_kitchen.png');
    this.load.image('cooking-board', 'assets/images/STATIONS/cooking_board.png');
    this.load.image('fridge-curtain', 'assets/images/STATIONS/fridge-curtain.png');
    this.load.image('clock-frame', 'assets/images/STATIONS/clock-frame.png');
    this.load.image('recipesheet', 'assets/images/STATIONS/recipesheet.png');
    this.load.image(
      'station-recipesheet',
      'assets/images/STATIONS/Station Highlights/recipesheet.png',
    );
    this.load.image('ladder', 'assets/images/ladder.png');

    STATION_HIGHLIGHTS.forEach(({ key }) => {
      this.load.image(
        `station-${key}`,
        `assets/images/STATIONS/Station Highlights/${key}.png`,
      );
    });

    this.load.spritesheet('chef', 'assets/sprites/CHEF/snow_spirit_sheet.png', {
      frameWidth: 313,
      frameHeight: 313,
    });
  }

  create() {
    this.recipePoints = 0;

    const { width, height } = this.scale.gameSize;
    const scaleX = width / MOVEMENT_REFERENCE_SIZE.width;
    const scaleY = height / MOVEMENT_REFERENCE_SIZE.height;

    this.add.image(0, 0, 'forest-background')
      .setOrigin(0)
      .setDisplaySize(width, height);

    const kitchen = this.add.image(0, 0, 'kitchen')
      .setOrigin(0)
      .setDisplaySize(width, height);
    this.kitchenAmbience = installKitchenAmbience(this, kitchen);
    this.christmasTwinkle = createKitchenTwinkle(this, kitchen);

    const point = (x, y) => kitchenClimbPoint(kitchen, [x, y]);
    const toWorld = ([x, y]) => [x * scaleX, y * scaleY];
    const fridgeCurtainX = 166 * width / 1366;
    const fridgeCurtainY = 251 * height / 838;
    this.add.image(fridgeCurtainX, fridgeCurtainY, 'fridge-curtain')
      .setDisplaySize(100 * width / 1366, 76 * height / 838)
      .setDepth(1.5);
    this.add.image(fridgeCurtainX, fridgeCurtainY, 'clock-frame')
      .setDisplaySize(132 * width / 1366, 64 * height / 838)
      .setDepth(1.6);
    this.clockElapsedMilliseconds = 0;
    this.clockDisplayedSeconds = 0;
    this.clockText = this.add.text(fridgeCurtainX, fridgeCurtainY, '00:00', {
      fontFamily: 'Orbitron',
      fontSize: '24px',
      fontStyle: 'bold',
      color: '#4d3025',
      align: 'center',
    })
      .setOrigin(0.5)
      .setDepth(1.7);

    const areaFromPoints = (start, end) => new Phaser.Geom.Rectangle(
      start[0],
      start[1],
      end[0] - start[0],
      end[1] - start[1],
    );
    this.upperShelfBounds = areaFromPoints(point(223, 145), point(575, 233));
    // Walking left across this area on the sink starts the fridge climb.
    const [triggerLeft, triggerTop] = point(422, 345);
    const [triggerRight, triggerBottom] = point(462, 412);
    this.fridgeClimbZone = new Phaser.Geom.Rectangle(
      triggerLeft, triggerTop, triggerRight - triggerLeft, triggerBottom - triggerTop,
    );

    this.fridgeClimbWaypoints = [
      point(431, 326),
      point(412, 278),
      point(398, 230),
      point(380, 216),
    ];

    this.fridgeExitX = point(420, 216)[0];
    this.fridgeReturn = null;
    this.onUpperShelf = false;

    // These four edges contain the chef while walking on the tabletop.
    this.islandBounds = new Phaser.Geom.Rectangle(
      254 * scaleX,
      275 * scaleY,
      281 * scaleX,
      62 * scaleY,
    );
    this.onIsland = false;
    this.islandReturn = null;
    this.queuedStool = null;
    this.climbActive = false;

    this.stationHighlights = STATION_HIGHLIGHTS.map(({ key, bounds, referenceSize = STATION_REFERENCE_SIZE }) => {
      const [x, y, stationWidth, stationHeight] = bounds;
      const horizontalPadding = Math.max(12, stationWidth * 0.2);
      const verticalPadding = Math.max(18, stationHeight * 0.35);

      return {
        image: this.add.image(0, 0, `station-${key}`)
          .setOrigin(0)
          .setDisplaySize(width, height)
          .setDepth(1)
          .setVisible(false),
        zone: new Phaser.Geom.Rectangle(
            (x - horizontalPadding) / referenceSize.width * width,
            (y - verticalPadding) / referenceSize.height * height,
            (stationWidth + horizontalPadding * 2) / referenceSize.width * width,
            (stationHeight + verticalPadding * 2) / referenceSize.height * height,
        ),
      };
    });

    const recipeSheetWidth = width * 0.07;
    const recipeSheetHeight = recipeSheetWidth * (68 / 88);
    const recipeSheetX = width * 0.5;
    const recipeSheetY = height * 0.68;
    this.add.image(recipeSheetX, recipeSheetY, 'recipesheet')
      .setDisplaySize(recipeSheetWidth, recipeSheetHeight)
      .setDepth(1);
    this.stationHighlights.push({
      image: this.add.image(recipeSheetX, recipeSheetY, 'station-recipesheet')
        .setDisplaySize(recipeSheetWidth, recipeSheetHeight)
        .setDepth(1.1)
        .setVisible(false),
      zone: new Phaser.Geom.Rectangle(
        recipeSheetX - recipeSheetWidth * 0.8,
        recipeSheetY - recipeSheetHeight * 0.8,
        recipeSheetWidth * 1.6,
        recipeSheetHeight * 1.6,
      ),
    });

    const boardWidth = width * 0.085;
    this.add.image(width * 0.477, height * 0.363, 'cooking-board')
      .setDisplaySize(boardWidth, boardWidth * (887 / 1774));

    const ladderWidth = width * 0.1;
    this.add.image(width * 0.547, height * 0.49, 'ladder')
      .setDisplaySize(ladderWidth, ladderWidth * (1222 / 1287));

    this.physics.world.setBounds(
      20 * scaleX,
      152 * scaleY,
      760 * scaleX,
      268 * scaleY,
    );
    this.chef = this.physics.add.sprite(170 * scaleX, 345 * scaleY, 'chef', 0)
      .setScale(0.35)
      .setDepth(2);
    this.chef.setCollideWorldBounds(true);

    const { width: frameWidth, height: frameHeight } = this.chef.frame;
    this.chef.body.setSize(frameWidth * 0.25, frameHeight * 0.12);
    this.chef.body.setOffset(frameWidth * 0.375, frameHeight * 0.82);

    const addBlocker = (left, top, right, bottom, onTouch, canCollide) => {
      const blocker = this.add.rectangle(
        (left + right) / 2 * scaleX,
        (top + bottom) / 2 * scaleY,
        (right - left) * scaleX,
        (bottom - top) * scaleY,
        0xff0000,
        0,
      );

      this.physics.add.existing(blocker, true);
      this.physics.add.collider(this.chef, blocker, onTouch, canCollide);
    };

    const addStool = (bounds, route, start, waypoints, floorReturn) => {
      const stool = {
        route,
        start: toWorld(start),
        waypoints: waypoints.map(toWorld),
        floorReturn: toWorld(floorReturn),
      };

      addBlocker(
        ...bounds,
        () => { this.queuedStool = stool; },
        () => !this.onIsland,
      );
    };

    // The island blocks the chef on the floor.
    addBlocker(250, 273, 539, 396, undefined, () => !this.onIsland);

    addStool(
      [202, 313, 245, 368],
      'left-stool',
      [234, 379],
      [[234, 352], [251, 326], [275, 316]],
      [186, 379],
    );

    addStool(
      [545, 313, 589, 368],
      'right-stool',
      [555, 379],
      [[555, 352], [537, 326], [515, 316]],
      [605, 379],
    );

    // Leave the ladder opening between x = 416 and x = 460.
    addBlocker(20, 110, 145, 245);
    addBlocker(150, 186, 416, 245);
    addBlocker(460, 186, 697, 245);
    addBlocker(680, 98, 780, 260);

    this.arrows = this.input.keyboard.createCursorKeys();
    this.wasd = this.input.keyboard.addKeys({
      up: 'W',
      down: 'S',
      left: 'A',
      right: 'D',
    });
    this.islandExitKey = this.input.keyboard.addKey(
      Phaser.Input.Keyboard.KeyCodes.E,
    );

    Object.entries(IDLE_FRAMES).forEach(([direction, start]) => {
      const key = `chef-${direction}`;
      if (this.anims.exists(key)) return;

      this.anims.create({
        key,
        frames: this.anims.generateFrameNumbers('chef', {
          frames: [start + 1, start + 2, start + 3, start + 2],
        }),
        frameRate: 8,
        repeat: -1,
      });
    });

    this.chefDirection = 'down';

  }

  twinkleLights(previousPoints, currentPoints) {
    this.christmasTwinkle?.onScoreChange(previousPoints, currentPoints);
  }

  resetRecipePoints(recipeTarget) {
    this.recipePoints = 0;
    this.recipeTarget = recipeTarget;
  }

  addRecipePoints(stationPoints) {
    const previousPoints = this.recipePoints;
    this.recipePoints += stationPoints;

    if (this.recipePoints > previousPoints) {
      this.twinkleLights(previousPoints, this.recipePoints, this.recipeTarget);
    }
  }

  climbStool(stool) {
    const body = this.chef.body;
    const [x, y] = stool.start;

    body.reset(
      this.chef.x + x - body.center.x,
      this.chef.y + y - body.bottom,
    );

    playClimb(this, this.chef, stool.route, stool.waypoints, () => {
      this.islandReturn = stool.floorReturn;
      this.onIsland = true;
      body.setBoundsRectangle(this.islandBounds);
    });
  }

  climbToUpperShelf() {
    const sinkPosition = { x: this.chef.x, y: this.chef.y };

    playClimb(this, this.chef, 'fridge-right', this.fridgeClimbWaypoints, () => {
      this.fridgeReturn = sinkPosition;
      this.onUpperShelf = true;
      this.chef.body.setBoundsRectangle(this.upperShelfBounds);
    });
  }

  update(_time, delta) {
    this.clockElapsedMilliseconds += delta;
    const elapsedSeconds = Math.floor(this.clockElapsedMilliseconds / 1000);
    if (elapsedSeconds !== this.clockDisplayedSeconds) {
      this.clockDisplayedSeconds = elapsedSeconds;
      const minutes = String(Math.floor(elapsedSeconds / 60)).padStart(2, '0');
      const seconds = String(elapsedSeconds % 60).padStart(2, '0');
      this.clockText.setText(`${minutes}:${seconds}`);
    }

    if (this.climbActive) return;

    if (this.queuedStool) {
      const stool = this.queuedStool;
      this.queuedStool = null;
      this.climbStool(stool);
      return;
    }

    const body = this.chef.body;

    if (Phaser.Input.Keyboard.JustDown(this.islandExitKey) && this.onIsland) {
      this.onIsland = false;
      body.setBoundsRectangle(null);
      body.reset(...this.islandReturn);
      return;
    }

    const horizontal = Number(this.arrows.right.isDown || this.wasd.right.isDown)
      - Number(this.arrows.left.isDown || this.wasd.left.isDown);
    const vertical = Number(this.arrows.down.isDown || this.wasd.down.isDown)
      - Number(this.arrows.up.isDown || this.wasd.up.isDown);

    const atSinkClimbPoint = Phaser.Geom.Rectangle.Contains(
      this.fridgeClimbZone,
      body.center.x,
      body.bottom,
    );

    if (!this.onIsland && !this.onUpperShelf && horizontal < 0 && atSinkClimbPoint) {
      this.climbToUpperShelf();
      return;
    }

    if (
      this.onUpperShelf
      && vertical > 0
      && body.center.x <= this.fridgeExitX
      && body.bottom >= this.upperShelfBounds.bottom - 1
    ) {
      this.onUpperShelf = false;
      body.setBoundsRectangle(null);
      body.reset(this.fridgeReturn.x, this.fridgeReturn.y);
      return;
    }

    if (horizontal || vertical) {
      this.chef.setVelocity(horizontal, vertical);
      body.velocity.normalize().scale(120);

      if (horizontal < 0) this.chefDirection = 'left';
      else if (horizontal > 0) this.chefDirection = 'right';
      else if (vertical < 0) this.chefDirection = 'up';
      else this.chefDirection = 'down';

      this.chef.play(`chef-${this.chefDirection}`, true);
    } else {
      this.chef.setVelocity(0, 0);
      this.chef.stop();
      this.chef.setFrame(IDLE_FRAMES[this.chefDirection]);
    }

    const chefBounds = this.chef.getBounds();
    this.stationHighlights.forEach(({ image, zone }) => {
      image.setVisible(
        Phaser.Geom.Intersects.RectangleToRectangle(chefBounds, zone),
      );
    });
  }
}