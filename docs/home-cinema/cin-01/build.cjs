const { PNG } = require('pngjs');
const { GIFEncoder, quantize, applyPalette } = require('gifenc');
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
    outline: [[76,321],[106,298],[151,277],[201,263],[248,259],[294,264],[292,254],[317,272],[343,289],[367,313],[403,332],[404,355],[359,365],[333,357],[292,350],[258,348],[240,354],[232,364],[229,350],[217,333],[200,320],[178,310],[154,302],[130,299],[112,303],[95,313]]
  },
  right: {
    pivot: [129, 88],
    outline: [[485,354],[502,337],[516,327],[528,323],[543,302],[559,274],[568,246],[571,213],[551,207],[556,198],[572,199],[577,176],[586,158],[594,161],[586,181],[604,174],[627,151],[655,131],[690,110],[730,90],[773,73],[820,58],[867,50],[916,46],[957,47],[916,56],[872,70],[849,90],[828,115],[816,141],[808,166],[807,190],[821,210],[789,208],[764,219],[736,235],[711,258],[689,282],[674,306],[666,326],[667,363],[653,357],[630,351],[610,352],[585,363],[550,391],[523,383],[496,367]]
  },
  tail: {
    pivot: [145, 105],
    outline: [[544,395],[566,390],[581,402],[605,420],[629,433],[657,442],[681,442],[703,433],[719,421],[708,419],[715,411],[730,404],[747,400],[763,402],[780,409],[795,421],[809,437],[799,431],[784,419],[765,412],[750,412],[737,419],[724,436],[709,450],[692,459],[668,466],[641,467],[616,463],[587,453],[560,441],[545,423]]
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
      for (const dy of [0.5, 1.5, 2.5, 3.5]) for (const dx of [0.5, 1.5, 2.5, 3.5]) {
        if (inside(part.outline, x * 4 + dx, y * 4 + dy)) count++;
      }
      if (!count) continue;
      const pixel = y * width + x;
      const offset = pixel * 4;
      crop.data.copy(part.image.data, offset, offset, offset + 3);
      part.image.data[offset + 3] = Math.round(count * 255 / 16);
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
// Cloud bands rise to the right. Reconstruct along their tangent, blending
// nearby tangent traces to avoid copying a single row across the wing.
const sample = (x, y, c) => crop.data[(y * width + x) * 4 + c];
const valid = (x, y) => x >= 0 && x < width && y >= 0 && y < height && !remove[y * width + x];
const slopes = [-0.50, -0.39, -0.61, -0.27, -0.73];
for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
  const pixel = y * width + x;
  if (!remove[pixel]) continue;
  const rgb = [0, 0, 0];
  let total = 0;
  for (const slope of slopes) {
    const endpoints = [-1, 1].map(sign => {
      for (let d = 1; d < width; d++) {
        const sx = x + sign * d, sy = y + Math.round(sign * d * slope);
        if (sx < 0 || sx >= width || sy < 0 || sy >= height) break;
        if (valid(sx, sy) && valid(sx, sy + 1) && valid(sx, sy - 1)) return [sx, sy, d];
      }
      return null;
    });
    const [a, b] = endpoints;
    for (const [i, endpoint] of endpoints.entries()) {
      if (!endpoint) continue;
      const [sx, sy, d] = endpoint;
      const opposite = i === 0 ? b : a;
      const weight = (opposite ? 1 : 0.30) / ((d + 7) * (1 + 10 * (slope + 0.50) ** 2) ** 2);
      for (let c = 0; c < 3; c++) {
        rgb[c] += weight * (sample(sx, sy - 1, c) + 2 * sample(sx, sy, c) + sample(sx, sy + 1, c)) / 4;
      }
      total += weight;
    }
  }
  assert.ok(total > 0);
  for (let c = 0; c < 3; c++) sky.data[pixel * 4 + c] = Math.round(rgb[c] / total);
}
// Relax the diagonal traces inside the mask only. Smoothing is stronger
// along the bands so their edges retain contrast across the wing.
const relaxed = Buffer.from(sky.data);
for (let pass = 0; pass < 9; pass++) {
  for (let y = 2; y < height - 2; y++) for (let x = 2; x < width - 2; x++) {
    const pixel = y * width + x;
    if (!remove[pixel]) continue;
    const center = pixel * 4;
    for (let c = 0; c < 3; c++) {
      const i = center + c;
      const along = (width - 2) * 4;
      relaxed[i] = Math.round((4 * sky.data[i] + 2 * (sky.data[i + along] + sky.data[i - along]) +
        sky.data[i + 4] + sky.data[i - 4] + sky.data[i + width * 4] + sky.data[i - width * 4]) / 12);
    }
  }
  relaxed.copy(sky.data);
}
// Transfer fine cloud texture from a nearby, parallel stretch of sky.
// The source patches and the feather are restricted to known sky pixels.
const donors = [[-42,-8],[-54,27],[46,23],[-29,43],[26,46]];
for (let y = 4; y < height - 4; y++) for (let x = 4; x < width - 4; x++) {
  const pixel = y * width + x;
  if (!remove[pixel]) continue;
  let distance = 5;
  for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
    if (!remove[(y + dy) * width + x + dx]) distance = Math.min(distance, Math.hypot(dx, dy));
  }
  const detail = [0, 0, 0];
  let weight = 0;
  for (const [dx, dy] of donors) {
    const sx = x + dx, sy = y + dy;
    if (![[-3,-2],[-3,0],[-3,2],[0,-2],[0,0],[0,2],[3,-2],[3,0],[3,2]]
      .every(([u,v]) => valid(sx + u, sy + v))) continue;
    for (let c = 0; c < 3; c++) {
      const low = (sample(sx - 3, sy, c) + sample(sx + 3, sy, c) +
        sample(sx, sy - 2, c) + sample(sx, sy + 2, c)) / 4;
      detail[c] += sample(sx, sy, c) - low;
    }
    weight++;
  }
  if (!weight) continue;
  for (let c = 0; c < 3; c++) {
    const offset = pixel * 4 + c;
    sky.data[offset] = Math.min(255, Math.max(0,
      Math.round(sky.data[offset] + 1.35 * (distance / 5) * detail[c] / weight)));
  }
}
for (let pixel = 0; pixel < remove.length; pixel++) {
  if (!remove[pixel]) assert.equal(sky.data.readUInt32LE(pixel * 4), crop.data.readUInt32LE(pixel * 4));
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
  const coverage = new Float32Array(width * height);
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
      const pixel = y * width + x;
      coverage[pixel] += (1 - coverage[pixel]) * rgba[3];
      const dest = pixel * 4;
      for (let c = 0; c < 3; c++) image.data[dest + c] = Math.round(rgba[c] + (1 - rgba[3]) * image.data[dest + c]);
    }
  }
  for (const [x, y] of [[98, 85], [129, 88], [145, 105]]) {
    for (let dx = -1; dx <= 1; dx++) {
      const pixel = Math.round(y + float) * width + x + dx;
      assert.ok(coverage[pixel] > 0.93, 'background leak at anatomical joint');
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
const rendered = [];
const animation = GIFEncoder();
for (let i = 0; i < 12; i++) {
  const im = frame(i * Math.PI / 6);
  const filename = 'frame-' + String(i + 1).padStart(2, '0') + '.png';
  save(filename, im);
  frames.push(filename);
  rendered.push(im);
  const palette = quantize(im.data, 256);
  animation.writeFrame(applyPalette(im.data, palette), width, height, {palette, delay: 110});
  PNG.bitblt(im, sheet, 0, 0, width, height, (i % 3) * width, (1 + Math.floor(i / 3)) * height);
}
assert.equal(new Set(frames.map(name => files[name])).size, 12);
const frameDeltas = rendered.map(({data}, i) => {
  const next = rendered[(i + 1) % rendered.length].data;
  let sum = 0;
  for (let j = 0; j < data.length; j += 4) {
    for (let c = 0; c < 3; c++) sum += Math.abs(data[j + c] - next[j + c]);
  }
  return Number((sum / (width * height * 3)).toFixed(4));
});
assert.ok(frameDeltas.every(delta => delta > 0 && delta < 5), 'unexpected jump in animation loop');
save('inspection.png', sheet);
animation.finish();
const gif = Buffer.from(animation.bytes());
fs.writeFileSync(path.join(output, 'inspection.gif'), gif);
files['inspection.gif'] = hash(gif);

function comparison(images, [x, y, w, h], zoom) {
  const result = png(w * zoom * images.length, h * zoom);
  images.forEach((image, panel) => {
    for (let row = 0; row < result.height; row++) for (let col = 0; col < w * zoom; col++) {
      const from = ((y + Math.floor(row / zoom)) * width + x + Math.floor(col / zoom)) * 4;
      const to = (row * result.width + panel * w * zoom + col) * 4;
      image.data.copy(result.data, to, from, from + 4);
    }
  });
  return result;
}

save('sky-100.png', comparison([crop, sky], [0, 0, width, height], 1));
save('sky-200.png', comparison([crop, sky], [117, 4, 128, 113], 2));
save('joints-extremes.png', comparison([crop, rendered[3], rendered[9]], [78, 70, 90, 51], 4));
assert.equal(hash(fs.readFileSync(sourcePath)), originalHash);
fs.writeFileSync(path.join(output, 'manifest.json'), JSON.stringify({
  originalHash, origin, size: [width, height], frames, frameDeltas,
  pivots: Object.fromEntries(Object.entries(anatomy).map(([name, part]) => [name, part.pivot])),
  files
}, null, 2) + '\n');
console.log('PASS: original SHA-256, 4 RGBA layers, 12 distinct frames, no geometric clipping, joint coverage and unmasked sky pixels');
