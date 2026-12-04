export const FRAME_SIZE = 313;

const FILES = {
  'left-stool': 'climb_left',
  'right-stool': 'climb_right',
  'fridge-right': 'climb_fridge',
};

// Positions are measured in the full 1672 × 941 kitchen artwork.
export const KITCHEN_ART_ROUTES = {
  'left-stool': {
    approach: [484, 753],
    waypoints: [[533, 671], [588, 612], [626, 622]],
    surface: 'table',
    facing: 'right',
    sole: 276,
    idleFrame: 13,
    ms: 700,
    times: [0, 0.43, 0.70, 1],
  },
  'right-stool': {
    approach: [1172, 753],
    waypoints: [[1118, 671], [1058, 611], [1029, 622]],
    surface: 'table',
    facing: 'left',
    sole: 274,
    idleFrame: 9,
    ms: 700,
    times: [0, 0.43, 0.70, 1],
  },
  'fridge-right': {
    approach: [414, 516],
    waypoints: [[409, 418], [407, 329], [398, 230], [368, 241]],
    surface: 'fridge',
    facing: 'left',
    sole: 274,
    idleFrame: 9,
    ms: 1120,
    times: [0, 0.29, 0.52, 0.76, 1],
  },
};

export function preloadClimbs(scene, directory = 'assets/sprites') {
  for (const key of Object.values(FILES)) {
    scene.load.spritesheet(key, `${directory}/${key}.png`, {
      frameWidth: FRAME_SIZE,
      frameHeight: FRAME_SIZE,
    });
  }
}

export function kitchenClimbPoint(background, point, format) {
  const cropped = format === 'cropped' || (
    format == null
    && background.frame.realWidth === 1366
    && background.frame.realHeight === 838
  );

  if (
    format == null
    && !cropped
    && (background.frame.realWidth !== 1672 || background.frame.realHeight !== 941)
  ) {
    throw new Error('Specify full or cropped kitchen art format.');
  }

  const { displayWidth, displayHeight } = background;
  const [x, y] = point;

  return [
    background.x - background.originX * displayWidth
      + (x - (cropped ? 153 : 0)) * displayWidth / (cropped ? 1366 : 1672),
    background.y - background.originY * displayHeight
      + (y - (cropped ? 64 : 0)) * displayHeight / (cropped ? 838 : 941),
  ];
}

const mix = (a, b, t) => a + (b - a) * t;

export function playClimb(scene, chef, route, waypoints, onLand) {
  if (scene.climbActive) return false;

  const meta = KITCHEN_ART_ROUTES[route];
  if (
    !meta
    || waypoints.length !== meta.times.length - 1
    || !waypoints.every(point => point.length === 2 && point.every(Number.isFinite))
  ) {
    throw new Error('Unknown climb or missing world-space waypoints.');
  }

  // Waypoints track the chef's visible feet.
  const ox = (0.5 - chef.originX) * chef.displayWidth;
  const oy = (meta.sole / FRAME_SIZE - chef.originY) * chef.displayHeight;
  const path = [[chef.x + ox, chef.y + oy], ...waypoints];

  const pose = scene.add.sprite(chef.x, chef.y, FILES[route], 0)
    .setOrigin(chef.originX, chef.originY)
    .setDisplaySize(chef.displayWidth, chef.displayHeight)
    .setDepth(chef.depth + 1)
    .setScrollFactor(chef.scrollFactorX, chef.scrollFactorY)
    .setAlpha(chef.alpha);

  const wasVisible = chef.visible;
  const wasEnabled = chef.body?.enable;
  scene.climbActive = true;

  chef.setVelocity(0, 0);
  chef.anims.stop();
  if (chef.body) chef.body.enable = false;
  chef.setVisible(false);

  let finished = false;
  let tween;

  function finish(landed) {
    if (finished) return;
    finished = true;

    scene.events.off('shutdown', cancel);
    if (pose.scene) pose.destroy();
    scene.climbActive = false;

    if (!chef.scene) return;
    if (chef.body) chef.body.enable = wasEnabled;

    if (landed) {
      const [x, y] = path.at(-1);
      if (chef.body) chef.body.reset(x - ox, y - oy);
      else chef.setPosition(x - ox, y - oy);

      scene.chefDirection = meta.facing;
      chef.setFrame(meta.idleFrame);
    }

    chef.setVisible(wasVisible);
    if (landed) onLand?.(meta.surface);
  }

  function cancel() {
    tween?.stop();
    finish(false);
  }

  const beats = route === 'fridge-right'
    ? [0, 0.10, 0.23, 0.41, 0.63, 0.79, 0.93]
    : [0, 0.09, 0.24, 0.40, 0.58, 0.78, 0.93];

  scene.events.once('shutdown', cancel);

  tween = scene.tweens.addCounter({
    from: 0,
    to: 1,
    duration: meta.ms,
    ease: 'Linear',
    onUpdate(counter) {
      const t = counter.getValue();
      let i = 0;

      while (i < meta.times.length - 2 && t > meta.times[i + 1]) i++;

      const progress = (t - meta.times[i]) / (meta.times[i + 1] - meta.times[i]);
      const u = Math.min(1, Math.max(0, progress));

      pose.setPosition(
        mix(path[i][0], path[i + 1][0], u) - ox,
        mix(path[i][1], path[i + 1][1], u) - oy,
      );

      let frame = 0;
      while (frame < 6 && t >= beats[frame + 1]) frame++;
      pose.setFrame(frame);
    },
    onComplete() {
      finish(true);
    },
  });

  return true;
}