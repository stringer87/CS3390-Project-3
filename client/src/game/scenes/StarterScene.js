import Phaser from 'phaser';

const STATION_HIGHLIGHTS = [
  { key: 'fridge-door', bounds: [115, 335, 100, 80] },
  { key: 'oven-door', bounds: [890, 364, 156, 70] },
  { key: 'stove-pot', bounds: [888, 286, 86, 32] },
  { key: 'snow-globe', bounds: [205, 139, 71, 24] },
  { key: 'upper-pantry-jar', bounds: [356, 134, 56, 23] },
  { key: 'lower-pantry-jar', bounds: [357, 217, 55, 22] },
  { key: 'sink-side-jars', bounds: [281, 219, 75, 21] },
  { key: 'counter-spice-jars', bounds: [1073, 295, 102, 24] },
];

const STATION_REFERENCE_SIZE = { width: 1366, height: 838 };
const MOVEMENT_REFERENCE_SIZE = { width: 800, height: 450 };

export default class StarterScene extends Phaser.Scene {
  constructor() {
    super('starter');
  }

  preload() {
    this.load.image('forest-background', 'assets/images/forest-green-background.png');
    this.load.image('kitchen', 'assets/images/cozy_christmas_kitchen.png');
    this.load.image('cooking-board', 'assets/images/STATIONS/cooking_board.png');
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
    const { width, height } = this.scale.gameSize;
    const centerX = width / 2;
    const scaleX = width / MOVEMENT_REFERENCE_SIZE.width;
    const scaleY = height / MOVEMENT_REFERENCE_SIZE.height;

    this.add.image(0, 0, 'forest-background')
      .setOrigin(0)
      .setDisplaySize(width, height);

    this.add.image(0, 0, 'kitchen')
      .setOrigin(0)
      .setDisplaySize(width, height);

    this.stationHighlights = STATION_HIGHLIGHTS.map(({ key, bounds, offsetX = 0, offsetY = 0 }) => {
      const [x, y, stationWidth, stationHeight] = bounds;
      const horizontalPadding = Math.max(12, stationWidth * 0.2);
      const verticalPadding = Math.max(18, stationHeight * 0.35);

      return {
        image: this.add.image(0, 0, `station-${key}`)
          .setOrigin(0)
          .setPosition(offsetX * width, offsetY * height)
          .setDisplaySize(width, height)
          .setVisible(false),
        zone: new Phaser.Geom.Rectangle(
          (x - horizontalPadding) / STATION_REFERENCE_SIZE.width * width + offsetX * width,
          (y - verticalPadding) / STATION_REFERENCE_SIZE.height * height + offsetY * height,
          (stationWidth + horizontalPadding * 2) / STATION_REFERENCE_SIZE.width * width,
          (stationHeight + verticalPadding * 2) / STATION_REFERENCE_SIZE.height * height,
        ),
      };
    });

    const boardWidth = width * 0.085;
    this.add.image(centerX - width * 0.023, height * 0.363, 'cooking-board')
      .setDisplaySize(boardWidth, boardWidth * (887 / 1774));

    const ladderWidth = width * 0.1;
    this.add.image(width * 0.547, height * 0.49, 'ladder')
      .setDisplaySize(ladderWidth, ladderWidth * (1222 / 1287));

    this.physics.world.setBounds(
      85 * scaleX,
      245 * scaleY,
      635 * scaleX,
      175 * scaleY,
    );

    this.chef = this.physics.add.sprite(170 * scaleX, 345 * scaleY, 'chef', 0).setScale(0.35);
    this.chef.setCollideWorldBounds(true);

    const { width: frameWidth, height: frameHeight } = this.chef.frame;
    this.chef.body.setSize(frameWidth * 0.25, frameHeight * 0.12);
    this.chef.body.setOffset(frameWidth * 0.375, frameHeight * 0.82);

    const addBlocker = (x, y, blockWidth, blockHeight) => {
      const blocker = this.add.rectangle(
        x * scaleX,
        y * scaleY,
        blockWidth * scaleX,
        blockHeight * scaleY,
        0xff0000,
        0,
      );
      this.physics.add.existing(blocker, true);
      this.physics.add.collider(this.chef, blocker);
    };

    addBlocker(400, 342, 300, 115);
    addBlocker(220, 340, 48, 48);
    addBlocker(580, 340, 48, 48);

    this.arrows = this.input.keyboard.createCursorKeys();
    this.wasd = this.input.keyboard.addKeys({
      up: 'W',
      down: 'S',
      left: 'A',
      right: 'D',
    });

    const directions = [
      { name: 'down', start: 0 },
      { name: 'up', start: 4 },
      { name: 'left', start: 8 },
      { name: 'right', start: 12 },
    ];

    directions.forEach(({ name, start }) => {
      this.anims.create({
        key: `chef-${name}`,
        frames: this.anims.generateFrameNumbers('chef', {
          frames: [start + 1, start + 2, start + 3, start + 2],
        }),
        frameRate: 8,
        repeat: -1,
      });
    });

    this.chefDirection = 'down';
  }

  update() {
    const horizontal = Number(this.arrows.right.isDown || this.wasd.right.isDown)
      - Number(this.arrows.left.isDown || this.wasd.left.isDown);
    const vertical = Number(this.arrows.down.isDown || this.wasd.down.isDown)
      - Number(this.arrows.up.isDown || this.wasd.up.isDown);

    if (horizontal || vertical) {
      this.chef.setVelocity(horizontal * 120, vertical * 120);
      this.chef.body.velocity.normalize().scale(120);
      let direction = this.chefDirection;
      if (horizontal < 0) direction = 'left';
      else if (horizontal > 0) direction = 'right';
      else if (vertical < 0) direction = 'up';
      else if (vertical > 0) direction = 'down';

      if (direction !== this.chefDirection) {
        this.chefDirection = direction;
      }
      this.chef.play(`chef-${direction}`, true);
    } else {
      this.chef.setVelocity(0, 0);
      this.chef.stop();
      const idleFrames = {
        down: 0,
        up: 4,
        left: 8,
        right: 12,
      };
      this.chef.setFrame(idleFrames[this.chefDirection]);
    }

    const chefBounds = this.chef.getBounds();
    this.stationHighlights.forEach(({ image, zone }) => {
      image.setVisible(Phaser.Geom.Intersects.RectangleToRectangle(chefBounds, zone));
    });
  }
}