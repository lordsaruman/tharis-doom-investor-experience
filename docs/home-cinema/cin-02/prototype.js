'use strict';
const el = id => document.getElementById(id);
const scene = el('scene'), canvas = el('effects'), status = el('status');
const ctx = canvas.getContext('2d', {alpha:true});
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const layers = ['water','foam','mist'];
let manifest, tiles, animation, frame = 0, previous = -1, start = 0, paused = false;

function render() {
  if (!tiles) return;
  const mode = el('mode').value;
  const visible = mode !== 'original' && !motion.matches;
  canvas.hidden = !visible;
  if (!visible) return;
  ctx.clearRect(0,0,canvas.width,canvas.height);
  for (const region of tiles) {
    const {x,y,w,h,background,images} = region;
    ctx.drawImage(background,x,y);
    if (mode !== 'composed') continue;
    layers.forEach((name,i) => {
      if (el(name).checked && images[i]) ctx.drawImage(images[i],0,frame*h,w,h,x,y,w,h);
    });
  }
  if (mode === 'composed' && el('mist').checked) {
    for (const region of tiles) {
      if (region.haze) ctx.drawImage(region.haze[frame],region.hazeX,region.hazeY);
    }
  }
}
function animate(now) {
  frame = Math.floor((now-start)/manifest.duration*manifest.frames)%manifest.frames;
  if (frame !== previous) {
    render();
    previous = frame;
    status.dataset.frame = frame;
  }
  animation = requestAnimationFrame(animate);
}
function sync() {
  cancelAnimationFrame(animation);
  status.dataset.running = 'false';
  if (!tiles) return;
  render();
  if (paused || document.hidden || motion.matches || el('mode').value !== 'composed') return;
  start = performance.now()-frame*manifest.duration/manifest.frames;
  status.dataset.running = 'true';
  animation = requestAnimationFrame(animate);
}
function resize() {
  if (!manifest) return;
  const [w,h] = manifest.scene;
  const scale = Math.min(1,scene.clientWidth*Math.min(devicePixelRatio,1.5)/w);
  canvas.width = Math.max(1,Math.round(w*scale));
  canvas.height = Math.max(1,Math.round(h*scale));
  ctx.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);
  render();
}
// Apply the original fractional coverage to legacy opaque water atlases.
function maskedWater(image, mask, region) {
  const surface = document.createElement('canvas');
  surface.width = region.w;
  surface.height = region.h * manifest.frames;
  const c = surface.getContext('2d');
  c.drawImage(image,0,0);
  c.globalCompositeOperation = 'destination-in';
  const coverage = document.createElement('canvas');
  coverage.width = surface.width; coverage.height = surface.height;
  const m = coverage.getContext('2d');
  for(let f=0;f<manifest.frames;f++) m.drawImage(mask,0,f*region.h);
  c.drawImage(coverage,0,0);
  return surface;
}
// Localized, feathered impact haze. Reject warm, green and dark foreground
// pixels using the original artwork; never modify the original image.
function impactHaze(region, art) {
  if (!region.impact) return null;
  const [cx,cy,rx,ry] = region.impact;
  const x=Math.floor(cx-rx*2), y=Math.floor(cy-ry*4);
  const w=Math.ceil(rx*4)+1, h=Math.ceil(ry*5)+1;
  const source=document.createElement('canvas');
  source.width=w; source.height=h;
  const sc=source.getContext('2d');
  sc.drawImage(art,x,y,w,h,0,0,w,h);
  const original=sc.getImageData(0,0,w,h).data;
  const clamp=v=>Math.max(0,Math.min(1,v));
  const haze=Array.from({length:manifest.frames},(_,f)=>{
    const tile=document.createElement('canvas');
    tile.width=w; tile.height=h;
    const c=tile.getContext('2d'), data=c.createImageData(w,h);
    const phase=2*Math.PI*f/manifest.frames;
    for(let j=0;j<h;j++) for(let i=0;i<w;i++){
      const p=(j*w+i)*4, [r,g,b]=original.subarray(p,p+3);
      const eligible=clamp((b-r+3)/20)*clamp((b-g+10)/20)*clamp((Math.max(r,g,b)-55)/65);
      const dx=(x+i-cx)/(rx*1.8), dy=(y+j-cy+ry*1.1)/(ry*2.5);
      const envelope=clamp(1-dx*dx-dy*dy)**2;
      const pulse=.65+.35*Math.sin(phase+(x+i)*.13+(y+j)*.19);
      data.data.set([154,176,186,Math.round(38*eligible*envelope*pulse)],p);
    }
    c.putImageData(data,0,0);
    return tile;
  });
  return {haze,hazeX:x,hazeY:y};
}
function load(url) {
  const image = new Image();
  image.src = url;
  return image.decode().then(()=>image);
}
for (const id of ['mode',...layers]) el(id).addEventListener('change',sync);
el('zoom').addEventListener('change', event => scene.classList.toggle('zoom',event.target.checked));
el('pause').addEventListener('click', event=>{
  paused = !paused;
  event.currentTarget.setAttribute('aria-pressed',String(paused));
  event.currentTarget.textContent = paused ? 'Continuar' : 'Pausar';
  sync();
});
motion.addEventListener('change',sync);
document.addEventListener('visibilitychange',sync);
new ResizeObserver(resize).observe(scene);

(async()=>{
  if (!ctx) throw new Error('Canvas2D indisponível');
  const response = await fetch('evidence/manifest.json');
  if (!response.ok) throw new Error('Manifesto indisponível');
  manifest = await response.json();
  const art = el('art');
  await art.decode();
  tiles = await Promise.all(manifest.regions.map(async region=>{
    const background = await load('evidence/patches/'+region.id+'.png');
    const images = await Promise.all(layers.map(name=>region.id==='river'&&name!=='water' ? null :
      load('evidence/atlas/'+region.id+'-'+name+'.png')));
    const mask = await load('evidence/layers/'+region.id+'.png');
    images[0] = maskedWater(images[0],mask,region);
    return {...region,background,images,...impactHaze(region,art)};
  }));
  status.textContent = 'Camadas prontas';
  status.dataset.ready = 'true';
  resize();
  sync();
})().catch(error=>{
  console.error(error);
  status.textContent = 'Camadas indisponíveis. Exibindo a ilustração original.';
  status.dataset.ready = 'fallback';
});
