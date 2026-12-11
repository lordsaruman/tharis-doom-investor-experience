const { PNG } = require('pngjs');
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const assert = require('node:assert/strict');

const sourcePath = path.join(__dirname, '../../../assets/inicio/inicio-cenario-meredith-v3.png');
const output = path.join(__dirname, 'evidence');
const hash = data => createHash('sha256').update(data).digest('hex');
const original = fs.readFileSync(sourcePath);
const originalHash = hash(original);
assert.equal(originalHash, '6426e319ce5c35a4a19701e70ef498e2da2433680bf7ea2e5777179ec5094329');
const scene = PNG.sync.read(original);
assert.deepEqual([scene.width, scene.height], [1672, 941]);

const origin = [1085, 65];
const width = 250;
const height = 150;
const png = (w = width, h = height) => new PNG({width: w, height: h});
const crop = png();
PNG.bitblt(scene, crop, ...origin, width, height, 0, 0);

// Coordinates traced on the nearest-neighbor 4x view of the original crop.
const anatomy = {
  left: {
    pivot: [98, 85],
    outline: [[76,321],[106,298],[151,277],[201,263],[248,259],[294,264],[292,254],[317,272],[343,289],[367,313],[391,328],[391,353],[359,365],[333,357],[292,350],[258,348],[240,354],[232,364],[229,350],[217,333],[200,320],[178,310],[154,302],[130,299],[112,303],[95,313]]
  },
  right: {
    pivot: [129, 88],
    outline: [[501,345],[516,327],[528,323],[543,302],[559,274],[568,246],[571,213],[551,207],[556,198],[572,199],[577,176],[586,158],[594,161],[586,181],[604,174],[627,151],[655,131],[690,110],[730,90],[773,73],[820,58],[867,50],[916,46],[957,47],[916,56],[872,70],[849,90],[828,115],[816,141],[808,166],[807,190],[821,210],[789,208],[764,219],[736,235],[711,258],[689,282],[674,306],[666,326],[667,363],[653,357],[630,351],[610,352],[585,363],[558,383],[527,371]]
  },
  tail: {
    pivot: [145, 105],
    outline: [[556,390],[581,402],[605,420],[629,433],[657,442],[681,442],[703,433],[719,421],[708,419],[715,411],[730,404],[747,400],[763,402],[780,409],[795,421],[809,437],[799,431],[784,419],[765,412],[750,412],[737,419],[724,436],[709,450],[692,459],[668,466],[641,467],[616,463],[587,453],[563,436]]
  },
  body: {
    pivot: [119, 96],
    outline: [[359,373],[368,351],[375,338],[370,326],[380,330],[393,325],[403,312],[409,317],[426,292],[430,298],[419,320],[438,309],[450,306],[446,313],[430,325],[454,329],[479,336],[501,345],[506,336],[507,327],[515,318],[519,323],[516,337],[529,343],[548,359],[562,369],[578,383],[590,400],[594,416],[583,439],[587,459],[592,475],[607,493],[610,501],[599,499],[590,494],[583,502],[571,499],[566,493],[562,484],[567,476],[579,475],[574,461],[563,451],[556,440],[542,437],[535,442],[530,454],[525,458],[518,447],[503,443],[485,438],[475,448],[469,462],[478,469],[493,471],[505,477],[508,484],[503,491],[491,495],[482,489],[472,484],[462,472],[463,485],[456,479],[452,469],[456,456],[465,439],[466,430],[454,423],[451,411],[449,396],[441,381],[420,371],[403,370],[391,378],[382,381],[377,392],[371,408],[365,404],[360,391]]
  }
};

function inside(outline, x, y) {
  let hit = false;
  for (let i = 0, j = outline.length - 1; i < outline.length; j = i++) {
    const [ax, ay] = outline[i];
    const [bx, by] = outline[j];
    if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) hit = !hit;
  }
  return hit;
}

const union = new Uint8Array(width * height);
for (const part of Object.values(anatomy)) {
  part.image = png();
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      let count = 0;
      for (const dy of [1, 3]) for (const dx of [1, 3]) {
        if (inside(part.outline, x * 4 + dx, y * 4 + dy)) count++;
      }
      if (!count) continue;
      const pixel = y * width + x;
      const offset = pixel * 4;
      crop.data.copy(part.image.data, offset, offset, offset + 3);
      part.image.data[offset + 3] = Math.round(count * 255 / 4);
      union[pixel] = 1;
    }
  }
}

// Exclude a three-pixel fringe of the original silhouette from all sky samples.
const remove = new Uint8Array(union.length);
for (let y = 3; y < height - 3; y++) for (let x = 3; x < width - 3; x++) {
  if (!union[y * width + x]) continue;
  for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
    if (dx * dx + dy * dy <= 10) remove[(y + dy) * width + x + dx] = 1;
  }
}
assert.ok(union.every((value, i) => !value || remove[i]));
const sky = png();
crop.data.copy(sky.data);
const directions = [[1,0],[0,1],[1,1],[1,-1],[2,1],[2,-1],[1,2],[1,-2]];
for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
  const pixel = y * width + x;
  if (!remove[pixel]) continue;
  const rgb = [0, 0, 0];
  let total = 0;
  for (const [dx, dy] of directions) {
    let a = 1, b = 1;
    const isMasked = (sx, sy) => sx >= 0 && sx < width && sy >= 0 && sy < height && remove[sy * width + sx];
    while (isMasked(x - a * dx, y - a * dy)) a++;
    while (isMasked(x + b * dx, y + b * dy)) b++;
    const [ax, ay, bx, by] = [x - a * dx, y - a * dy, x + b * dx, y + b * dy];
    if (Math.min(ax,bx,ay,by) < 0 || Math.max(ax,bx) >= width || Math.max(ay,by) >= height) continue;
    const weight = 1 / ((a + b) ** 2 * (dx * dx + dy * dy));
    for (let c = 0; c < 3; c++) {
      rgb[c] += weight * (crop.data[(ay * width + ax) * 4 + c] * b + crop.data[(by * width + bx) * 4 + c] * a) / (a + b);
    }
    total += weight;
  }
  assert.ok(total > 0);
  for (let c = 0; c < 3; c++) sky.data[pixel * 4 + c] = Math.round(rgb[c] / total);
}
const files = {};
fs.mkdirSync(output, {recursive: true});
function save(name, image) {
  const bytes = PNG.sync.write(image);
  fs.writeFileSync(path.join(output, name), bytes);
  files[name] = hash(bytes);
}

function frame(phase) {
  const image = png();
  sky.data.copy(image.data);
  const flap = Math.sin(phase);
  const float = 2 * Math.sin(phase - 0.45);
  const motion = {
    left: [0.095 * flap, 1 - 0.12 * flap],
    right: [-0.088 * flap, 1 - 0.10 * flap],
    tail: [0.052 * Math.sin(phase - 0.65), 1],
    body: [0, 1]
  };
  for (const [name, part] of Object.entries(anatomy)) {
    const [angle, scale] = motion[name];
    const [px, py] = part.pivot;
    const cos = Math.cos(angle), sin = Math.sin(angle);
    for (let sy = 0; sy < height; sy++) for (let sx = 0; sx < width; sx++) {
      if (part.image.data[(sy * width + sx) * 4 + 3] === 0) continue;
      const tx = px + (sx - px) * cos - (sy - py) * scale * sin;
      const ty = py + float + (sx - px) * sin + (sy - py) * scale * cos;
      assert.ok(tx > 1 && tx < width - 2 && ty > 1 && ty < height - 2, 'articulation clips foreground');
    }
    for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
      const dx = x - px, dy = y - py - float;
      const sx = px + dx * cos + dy * sin, sy = py + (dy * cos - dx * sin) / scale;
      const ix = Math.floor(sx), iy = Math.floor(sy);
      if (ix < 0 || iy < 0 || ix + 1 >= width || iy + 1 >= height) continue;
      const rgba = [0, 0, 0, 0];
      for (let j = 0; j <= 1; j++) for (let i = 0; i <= 1; i++) {
        const at = ((iy + j) * width + ix + i) * 4;
        const alpha = part.image.data[at + 3] / 255 * (1 - Math.abs(sx - ix - i)) * (1 - Math.abs(sy - iy - j));
        for (let c = 0; c < 3; c++) rgba[c] += alpha * part.image.data[at + c];
        rgba[3] += alpha;
      }
      const dest = (y * width + x) * 4;
      for (let c = 0; c < 3; c++) image.data[dest + c] = Math.round(rgba[c] + (1 - rgba[3]) * image.data[dest + c]);
    }
  }
  return image;
}

save('original-crop.png', crop);
for (const [name, {image}] of Object.entries(anatomy)) {
  assert.ok(image.data.some((value, i) => i % 4 === 3 && value === 255));
  save(name + '.png', image);
}
save('clean-sky.png', sky);
const sheet = png(width * 3, height * 5);
const partsOnWhite = png();
partsOnWhite.data.fill(255);
for (const {image} of Object.values(anatomy)) {
  for (let i = 0; i < image.data.length; i += 4) {
    const a = image.data[i + 3] / 255;
    for (let c = 0; c < 3; c++) partsOnWhite.data[i + c] = Math.round(a * image.data[i + c] + (1 - a) * partsOnWhite.data[i + c]);
  }
}
[crop, sky, partsOnWhite].forEach((im, i) => PNG.bitblt(im, sheet, 0, 0, width, height, i * width, 0));
const frames = [];
for (let i = 0; i < 12; i++) {
  const im = frame(i * Math.PI / 6);
  const filename = 'frame-' + String(i + 1).padStart(2, '0') + '.png';
  save(filename, im);
  frames.push(filename);
  PNG.bitblt(im, sheet, 0, 0, width, height, (i % 3) * width, (1 + Math.floor(i / 3)) * height);
}
assert.equal(new Set(frames.map(name => files[name])).size, 12);
save('inspection.png', sheet);
assert.equal(hash(fs.readFileSync(sourcePath)), originalHash);
fs.writeFileSync(path.join(output, 'manifest.json'), JSON.stringify({
  originalHash, origin, size: [width, height], frames,
  pivots: Object.fromEntries(Object.entries(anatomy).map(([name, part]) => [name, part.pivot])),
  files
}, null, 2) + '\n');
console.log('PASS: original SHA-256, 4 RGBA layers, 12 distinct frames, no geometric clipping');
