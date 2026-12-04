// PixelChef / Phaser 3. Creates visual layers only; no score or input hooks.
const FRAMES = {
  full: { width: 1672, height: 941, x: 0, y: 0 },
  cropped: { width: 1366, height: 838, x: 153, y: 64 },
};
const KEY = '__pixelchef_lantern_amber_v1';
const LANTERN = [688, 625];
// Absolute coordinates on the full 1672 × 941 kitchen art.
export const CANDLES = [
  { x:327, y:186, width:92, height:78, flame:10, phase:.35 }, // left shelf
  { x:721, y:314, width:65, height:55, flame:7, phase:2.2 }, // small window candle
  { x:972, y:311, width:105, height:83, flame:15, phase:4.1 }, // large window candle
];
export const OVEN = {x:1124,y:461,width:100,height:28};

export function warmLight(t, phase = 0) {
  return .5 + .25*Math.sin(t*4.8 + phase) + .16*Math.sin(t*8.9+phase*2) + .09*Math.sin(t*14.3+phase*3);
}
export function ovenLight(t) {
  return .48 + .18*Math.sin(t*2.6) + .12*Math.sin(t*4.7+1.2) + .06*Math.sin(t*9+.9);
}
export function candleFlame(t, c, level) {
  const height = Math.max(3,Math.round(c.flame*(.45+.55*level)));
  const lean = Math.round(Math.sin(t*6.7+c.phase)*2);
  return { height, lean };
}
const GLASS = [
  [[611,165],[669,165],[669,209],[611,209]],
  [[690,165],[726,165],[727,185],[738,199],[750,209],[690,209]],
  [[870,165],[899,165],[899,209],[845,209],[857,193]],
  [[921,165],[987,165],[987,209],[921,209]],
  [[612,225],[669,225],[669,286],[612,286]],
  [[690,225],[755,225],[765,233],[765,286],[690,286]],
  [[838,225],[899,225],[899,286],[829,286],[829,237]],
  [[921,225],[987,225],[987,286],[921,286]],
];
const W = 386, H = 133, LEFT = 607, TOP = 159;

function contains(polygon, x, y) {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [a,b] = polygon[i], [c,d] = polygon[j];
    if ((b > y) !== (d > y) && x < (c-a)*(y-b)/(d-b)+a) inside = !inside;
  }
  return inside;
}
function onGlass(x,y,s) {
  return GLASS.some(p => contains(p,x,y) && contains(p,x+s,y)
    && contains(p,x,y+s) && contains(p,x+s,y+s));
}
function wrap(v, n) { return ((v % n) + n) % n; }

export function sampleSink(seconds, emit) {
  const clock = wrap(seconds, 10.4);
  const x = 493, nozzle = 323, floor = 379;
  const water = 0x7eb0c7, gleam = 0xd6f3f5;
  function pixel(px,py,w,h,c,a) {
    if(w>0 && h>0 && a>.015) emit(Math.round(px),Math.round(py),w,h,c,Math.min(1,a));
  }
  // Only the three spaced drops are visible above the basin.
  function ring(cx,cy,rx,ry,alpha,seed) {
    for(let i=0;i<30;i++) {
      const a=i*Math.PI/15;
      if((i+seed)%9<2) continue;
      pixel(cx+Math.cos(a)*rx,cy+Math.sin(a)*ry,2,1,i%5===2?gleam:water,alpha);
    }
  }
  for(const [i,start] of [.56,2.05,3.55].entries()) {
    const d = clock-start;
    if(d>=0 && d<.72) {
      const p=d/.72, px=x+(i===1?1:0), y=nozzle+54*p*p-3;
      pixel(px,y,1,2,gleam,.90);
      pixel(px-1,y+2,3,3,water,.96);
      pixel(px,y+2,1,2,gleam,1);
    }
    if(d>=.72 && d<1.29) {
      const p=(d-.72)/.57;
      ring(x,floor,3+13*p,1+4*p,(1-p)*.74,i);
      if(p<.38) {
        pixel(x-4-p*9,floor-3-p*9,1,2,gleam,.84*(1-p*2));
        pixel(x+4+p*10,floor-4-p*11,2,1,water,.8*(1-p*2));
      }
    }
  }
}

export function createAmbienceMotion(seed = 49271, count = 62) {
  const rng = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  const flakes = Array.from({length:count}, () => ({
    x:rng()*W, y:rng()*H, fall:8+rng()*12, drift:1.8+rng()*3.6,
    phase:rng()*Math.PI*2, size:rng()>.82?3:2, opacity:.30+rng()*.44
  }));
  return (seconds, drawSnow) => {
    for (const f of flakes) {
      const x = Math.floor(LEFT + wrap(f.x + f.drift*seconds + 5*Math.sin(f.phase+seconds*.62),W));
      const y = Math.floor(TOP + wrap(f.y + seconds*f.fall,H));
      if (onGlass(x,y,f.size)) drawSnow(x,y,f.size,f.opacity);
    }
    return .51 + .18*Math.sin(seconds*4.4) + .14*Math.sin(seconds*7.3+.5)
       + .09*Math.sin(seconds*12.7+.75);
  };
}

function ensureLantern(scene) {
  if (scene.textures.exists(KEY)) return KEY;
  const texture = scene.textures.createCanvas(KEY, 128, 128);
  const ctx = texture.getContext();
  const fill = ctx.createRadialGradient(64,64,0,64,64,60);
  fill.addColorStop(0,'rgba(255,219,145,.48)');
  fill.addColorStop(.24,'rgba(255,176,88,.36)');
  fill.addColorStop(.56,'rgba(244,124,41,.16)');
  fill.addColorStop(.86,'rgba(229,88,20,.025)');
  fill.addColorStop(1,'rgba(229,88,20,0)');
  ctx.fillStyle = fill;
  ctx.fillRect(0,0,128,128);
  texture.refresh();
  return KEY;
}
function ensureWarmTexture(scene, name, stops) {
  const key = '__pixelchef_warm_v2_' + name;
  if (scene.textures.exists(key)) return key;
  const texture = scene.textures.createCanvas(key,128,128);
  const ctx = texture.getContext();
  const fill = ctx.createRadialGradient(64,64,0,64,64,62);
  for (const [offset,color] of stops) fill.addColorStop(offset,color);
  ctx.fillStyle = fill;
  ctx.fillRect(0,0,128,128);
  texture.refresh();
  return key;
}
function selectFrame(bg, requested) {
  if (requested != null) {
    if (!Object.hasOwn(FRAMES, requested)) throw Error('sourceFrame must be "full" or "cropped".');
    return FRAMES[requested];
  }
  const ratio = bg.width/bg.height;
  const frame = Object.values(FRAMES).find(f => Math.abs(ratio - f.width/f.height) < .016);
  if (!frame) throw Error('Unrecognized kitchen art. Pass sourceFrame: "full" or "cropped".');
  return frame;
}

/**
 * Call once per scene after creating and sizing the background Image.
 * Pass the real kitchen Image, not a screen, sprite overlay, or camera.
 * Uses built-in WebGL Glow when supported, plus an alpha-only Canvas fallback.
 */
export function installKitchenAmbience(scene, background, options = {}) {
  const {sourceFrame, depth = background.depth + .005, useGlow = true, motion = true, sink = true} = options;
  const frame = selectFrame(background, sourceFrame);
  const snow = scene.add.graphics().setDepth(depth);
  const lantern = scene.add.image(0,0,ensureLantern(scene)).setDepth(depth);
  const fx = useGlow && scene.sys?.game?.renderer?.gl && lantern.preFX?.addGlow ? lantern.preFX.addGlow(0xffa04b,.24,0) : null;
  if (fx) lantern.preFX.setPadding(10);

  const ovenKey = ensureWarmTexture(scene,'oven',[
    [0,'rgba(255,228,141,.54)'],[.44,'rgba(255,157,54,.46)'],
    [.78,'rgba(255,115,25,.23)'],[1,'rgba(255,115,25,0)']
  ]);
  const candleKey = ensureWarmTexture(scene,'candle',[
    [0,'rgba(255,222,154,.54)'],[.3,'rgba(255,160,65,.28)'],
    [.67,'rgba(255,122,35,.11)'],[1,'rgba(255,122,35,0)']
  ]);
  const oven = scene.add.image(0,0,ovenKey).setDepth(depth);
  const candles = CANDLES.map(() => scene.add.image(0,0,candleKey).setDepth(depth));
  const flames = scene.add.graphics().setDepth(depth);
  const sinkLayer = sink ? scene.add.graphics().setDepth(depth) : null;
  const sample = createAmbienceMotion();
  let seconds = 0, moving = Boolean(motion), disposed = false;
  function draw(delta = 0) {
    if (disposed) return;
    if (moving) seconds += Math.min(Math.max(delta,0),100)/1000;
    const sx = background.displayWidth/frame.width;
    const sy = background.displayHeight/frame.height;
    const x = background.x - background.originX*background.displayWidth;
    const y = background.y - background.originY*background.displayHeight;
    const visible = background.visible && background.active;
    const alpha = background.alpha;
    snow.setVisible(visible).setAlpha(alpha).clear()
      .setPosition(x,y).setScale(sx,sy)
      .setScrollFactor(background.scrollFactorX,background.scrollFactorY);
    lantern.setVisible(visible).setPosition(
      x+(LANTERN[0]-frame.x)*sx,y+(LANTERN[1]-frame.y)*sy
    ).setDisplaySize(112*sx,104*sy).setScrollFactor(background.scrollFactorX,background.scrollFactorY);
    const level = sample(seconds,(px,py,size,opacity) => {
      if (visible) snow.fillStyle(0xdae8fa,opacity).fillRect(px-frame.x,py-frame.y,size,size);
    });
    const renderOverlay = (sprite, px, py, width, height, strength) =>
      sprite.setVisible(visible).setPosition(x+(px-frame.x)*sx,y+(py-frame.y)*sy)
        .setDisplaySize(width*sx,height*sy).setAlpha(alpha*strength)
        .setScrollFactor(background.scrollFactorX,background.scrollFactorY);
    renderOverlay(oven,OVEN.x,OVEN.y,OVEN.width,OVEN.height,.32+.63*ovenLight(seconds));
    flames.setVisible(visible).setAlpha(alpha).clear().setPosition(x,y).setScale(sx,sy)
      .setScrollFactor(background.scrollFactorX,background.scrollFactorY);
    for (let i=0;i<CANDLES.length;i++) {
      const c=CANDLES[i], f=warmLight(seconds,c.phase);
      const { height, lean }=candleFlame(seconds,c,f);
      renderOverlay(candles[i],c.x+lean*.45,c.y-1,c.width,c.height,.12+.84*f);
      if (!visible) continue;
      const fx=c.x-frame.x, fy=c.y-frame.y, tip=fy-height;
      flames.fillStyle(0xffd586,.08+.42*f).fillRect(fx-2,tip+2,5,height-2);
      flames.fillStyle(0xfff3cb,.08+.55*f).fillRect(fx-1,tip+3,3,height-3);
      flames.fillStyle(0xffde85,.18+.65*f).fillRect(fx+lean,tip,2,3);
    }
    if (sinkLayer) {
      sinkLayer.setVisible(visible).setAlpha(alpha).clear().setPosition(x,y).setScale(sx,sy)
        .setScrollFactor(background.scrollFactorX,background.scrollFactorY);
      if (visible) sampleSink(seconds,(px,py,w,h,color,a) =>
        sinkLayer.fillStyle(color,a).fillRect(px-frame.x,py-frame.y,w,h));
    }
    lantern.setAlpha(alpha*(.32 + .52*level));
    if (fx) fx.outerStrength = .10 + .44*level;
  }
  function update(_time, delta) { draw(delta); }
  function destroy() {
    if (disposed) return;
    disposed = true;
    scene.events.off('update',update);
    scene.events.off('shutdown',destroy);
    scene.events.off('destroy',destroy);
    background.off('destroy',destroy);
    if (snow.scene) snow.destroy();
    for (const layer of [lantern,oven,flames,sinkLayer,...candles]) if (layer?.scene) layer.destroy();
  }
  background.once('destroy',destroy);
  scene.events.on('update',update);
  scene.events.once('shutdown',destroy);
  scene.events.once('destroy',destroy);
  draw();
  return { lantern, snow, oven, candles, flames, sinkLayer, destroy, setMotion(enabled) { moving = Boolean(enabled); } };
}
