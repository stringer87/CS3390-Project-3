const GLOW_KEY = 'pixelchef-christmas-bulb-glow';
const FRAMES = {
  cropped: { width: 1366, height: 838, offsetX: 0, offsetY: 0 },
  full: { width: 1672, height: 941, offsetX: 153, offsetY: 64 },
};

// Coordinates in the cropped kitchen PNG: [x, y, hue, string].
const BULBS = 
[
  [63, 61, 'warm', 'garland'],
  [80, 69, 'warm', 'garland'],
  [108, 76, 'warm', 'garland'],
  [136, 70, 'warm', 'garland'],
  [153, 59, 'warm', 'garland'],
  [171, 47, 'warm', 'garland'],
  [265, 47, 'warm', 'garland'],
  [284, 47, 'red', 'garland'],
  [301, 61, 'warm', 'garland'],
  [317, 69, 'warm', 'garland'],
  [348, 76, 'warm', 'garland'],
  [382, 70, 'warm', 'garland'],
  [401, 59, 'warm', 'garland'],
  [420, 49, 'warm', 'garland'],
  [437, 29, 'warm', 'garland'],
  [450, 45, 'red', 'garland'],
  [468, 60, 'warm', 'garland'],
  [485, 70, 'warm', 'garland'],
  [513, 76, 'warm', 'garland'],
  [546, 71, 'warm', 'garland'],
  [561, 59, 'warm', 'garland'],
  [581, 47, 'warm', 'garland'],
  [595, 72, 'warm', 'garland'],
  [707, 60, 'warm', 'garland'],
  [724, 70, 'warm', 'garland'],
  [754, 78, 'warm', 'garland'],
  [783, 69, 'warm', 'garland'],
  [798, 60, 'warm', 'garland'],
  [816, 48, 'warm', 'garland'],
  [832, 26, 'warm', 'garland'],
  [846, 47, 'red', 'garland'],
  [864, 60, 'warm', 'garland'],
  [879, 70, 'warm', 'garland'],
  [911, 77, 'warm', 'garland'],
  [943, 72, 'warm', 'garland'],
  [1021, 60, 'warm', 'garland'],
  [1036, 70, 'warm', 'garland'],
  [1069, 76, 'warm', 'garland'],
  [1100, 70, 'warm', 'garland'],
  [1119, 59, 'warm', 'garland'],
  [1134, 49, 'warm', 'garland'],
  [1151, 26, 'warm', 'garland'],
  [1165, 47, 'red', 'garland'],
  [1185, 60, 'warm', 'garland'],
  [1264, 61, 'warm', 'garland'],
  [1291, 49, 'warm', 'garland'],
  [1267, 210, 'topper', 'tree'],
  [1249, 251, 'warm', 'tree'],
  [1286, 247, 'red', 'tree'],
  [1240, 263, 'red', 'tree'],
  [1264, 273, 'warm', 'tree'],
  [1281, 282, 'red', 'tree'],
  [1299, 269, 'red', 'tree'],
  [1307, 292, 'warm', 'tree'],
  [1225, 293, 'warm', 'tree'],
  [1248, 302, 'red', 'tree'],
  [1261, 310, 'warm', 'tree'],
  [1274, 316, 'warm', 'tree'],
  [1312, 318, 'red', 'tree'],
  [1209, 338, 'warm', 'tree'],
  [1238, 354, 'warm', 'tree'],
  [1255, 359, 'red', 'tree'],
  [1286, 369, 'warm', 'tree'],
  [1316, 364, 'warm', 'tree'],
  [1330, 354, 'warm', 'tree'],
  [1203, 383, 'warm', 'tree'],
  [1234, 392, 'warm', 'tree'],
  [1263, 403, 'red', 'tree'],
  [1280, 404, 'warm', 'tree'],
  [1297, 400, 'red', 'tree'],
  [1320, 387, 'red', 'tree'],
];

export function preloadKitchenTwinkle(scene, glowUrl) {
  if (!scene.textures.exists(GLOW_KEY)) scene.load.image(GLOW_KEY, glowUrl);
}

/**
 * Attach to the baked kitchen background Image. Both can move with the
 * world camera. The background must be an unrotated, unflipped Scene Image
 * without a parent Container (not the Phaser viewport or the fridge overlay).
 *
 * sourceFrame is auto-detected for the two original kitchen PNG sizes.
 * Pass it explicitly if you downsampled the PNG without changing its crop.
 */
export function createKitchenTwinkle(scene, background, {
  sourceFrame,
  depth = background.depth + 0.01,
} = {}) {
  if (!scene.textures.exists(GLOW_KEY)) {
    throw new Error('Call preloadKitchenTwinkle() in the scene preload first.');
  }
  const width = background.frame.realWidth;
  const height = background.frame.realHeight;
  const name = sourceFrame ?? Object.keys(FRAMES).find(key => (
    FRAMES[key].width === width && FRAMES[key].height === height
  ));
  const frame = FRAMES[name];
  if (!frame) {
    throw new Error(`Unknown kitchen frame (${width} × ${height}). Choose 'cropped' or 'full'.`);
  }

  const glows = BULBS.map(([x, y, hue, string], index) => {
    const image = scene.add.image(0, 0, GLOW_KEY)
      .setDepth(depth)
      .setScrollFactor(background.scrollFactorX, background.scrollFactorY)
      .setAlpha(0);
    if (hue === 'red') image.setTint(0xff8b6b);
    return {
      image,
      u: (x + frame.offsetX + 0.5) / frame.width,
      v: (y + frame.offsetY + 0.5) / frame.height,
      size: hue === 'topper' ? 40 : hue === 'red' ? 21 : 26,
      peak: hue === 'topper' ? 0.76 : 0.84,
      // Ripple across both strings, with a slight offset for nearby bulbs.
      delay: Math.round((string === 'tree' ? 55 + ((y - 210) / 195) * 130 : x / 1290 * 215) + index % 3 * 8),
    };
  });
  let pulse = null;
  let disposed = false;

  // Reuse the kitchen Image's actual layout, not the window size.
  function sync() {
    if (disposed || !background.scene) return;
    const w = background.displayWidth;
    const h = background.displayHeight;
    const left = background.x - w * background.originX;
    const top = background.y - h * background.originY;
    for (const g of glows) {
      g.image.setPosition(left + g.u * w, top + g.v * h)
        .setDisplaySize(g.size * w / frame.width, g.size * h / frame.height);
    }
  }

  // Pass points awarded, not the player's total score. A rejected submission,
  // a penalty, or a zero-point update should never show the glow.
  function flashOnEarn(points) {
    if (disposed || !Number.isFinite(points) || points <= 0) return false;
    sync();
    const previousAlpha = glows.map(g => g.image.alpha);
    pulse?.stop();
    pulse = scene.tweens.addCounter({
      from: 0,
      to: 560,
      duration: 560,
      ease: 'Linear',
      onUpdate(tween) {
        const t = tween.getValue();
        for (let i = 0; i < glows.length; i++) {
          const g = glows[i];
          const elapsed = t - g.delay;
          let a = 0;
          if (elapsed > 0 && elapsed < 295) {
            if (elapsed < 90) a = g.peak * Math.sin(elapsed / 90 * Math.PI / 2);
            else a = g.peak * (1 - (elapsed - 90) / 205) ** 2;
          }
          const carry = previousAlpha[i] * Math.max(0, 1 - t / 145);
          g.image.setAlpha(Math.max(a, carry));
        }
      },
      onComplete() {
        for (const g of glows) g.image.setAlpha(0);
        pulse = null;
      },
    });
    return true;
  }

  function onScoreChange(previous, current) {
    if (!Number.isFinite(previous) || !Number.isFinite(current)) return false;
    return flashOnEarn(current - previous);
  }

  function destroy() {
    if (disposed) return;
    disposed = true;
    scene.events.off('shutdown', destroy);
    pulse?.stop();
    pulse = null;
    for (const g of glows) if (g.image.scene) g.image.destroy();
  }

  sync();
  scene.events.once('shutdown', destroy);
  return { flashOnEarn, onScoreChange, sync, destroy };
}
