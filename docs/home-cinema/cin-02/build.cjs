'use strict';
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const {createHash} = require('node:crypto');
const {PNG} = require('pngjs');
const {GIFEncoder, quantize, applyPalette} = require('gifenc');

const output = path.join(__dirname, 'evidence');
const original = process.argv[2] || path.join(__dirname, '../../../assets/inicio/inicio-cenario-meredith-v3.png');
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const bytes = fs.readFileSync(original);
const sourceHash = hash(bytes);
assert.equal(sourceHash, '6426e319ce5c35a4a19701e70ef498e2da2433680bf7ea2e5777179ec5094329');
const scene = PNG.sync.read(bytes);
assert.deepEqual([scene.width, scene.height], [1672, 941]);
const png = (width, height) => new PNG({width,height});
const files = {};
const seed = 2902;
let randomState = seed;
const rand = () => ((randomState = (Math.imul(1664525, randomState) + 1013904223) >>> 0) / 4294967296);
const frames = 24;
const duration = 2400;
const tau = 2 * Math.PI;
const clamp = (x, min=0, max=1) => Math.max(min, Math.min(max, x));
const smooth = x => clamp(x) ** 2 * (3 - 2 * clamp(x));
const source = (x,y) => (y * scene.width + x) * 4;

// Traced against the original in scene pixels. Interior notches leave foreground objects intact.
const regions = [
  {id:'w01', path:[[1260,353],[1254,395],[1249,432]], speed:10,
    outline:[[1241,355],[1269,350],[1273,350],[1264,366],[1258,390],[1257,410],[1253,431],[1250,441],[1239,441],[1236,432],[1238,420],[1229,416],[1231,398],[1235,378]],
    impact:[1247,434,9,5]},
  {id:'w02', path:[[1245,478],[1238,514],[1228,559]], speed:13,
    outline:[[1226,478],[1258,473],[1266,473],[1256,485],[1250,505],[1246,533],[1245,554],[1241,553],[1238,555],[1236,565],[1225,567],[1202,575],[1203,568],[1210,558],[1212,543],[1215,516],[1219,493]],
    impact:[1221,565,12,5]},
  {id:'w03', path:[[1335,583],[1323,606],[1308,649]], speed:12,
    outline:[[1324,583],[1353,580],[1343,592],[1333,599],[1331,613],[1324,617],[1320,631],[1317,647],[1312,653],[1310,659],[1304,659],[1300,650],[1295,653],[1297,637],[1303,624],[1308,604],[1315,591]],
    impact:[1304,651,10,5]},
  {id:'w04', path:[[688,674],[697,719],[707,782]], speed:16,
    outline:[[666,672],[720,671],[724,681],[726,704],[729,734],[732,764],[735,788],[720,794],[698,796],[686,787],[675,775],[668,760],[670,741],[670,723],[667,708],[667,690]],
    impact:[714,785,14,7]},
  {id:'w05', path:[[1326,750],[1329,767],[1328,783]], speed:9,
    outline:[[1317,751],[1336,751],[1342,753],[1337,758],[1334,772],[1330,782],[1324,787],[1320,781],[1320,769]],
    impact:[1328,782,6,4]},
  {id:'river', path:[[1241,805],[1085,837],[985,862],[852,864]], speed:15,
    outline:[[1317,800],[1303,810],[1260,821],[1231,828],[1217,832],[1214,849],[1203,856],[1167,855],[1114,855],[1067,863],[1034,866],[1010,871],[981,874],[960,881],[934,882],[909,877],[889,879],[865,875],[848,867],[867,866],[884,867],[905,865],[922,868],[946,868],[966,864],[985,860],[1015,853],[1036,853],[1060,846],[1090,841],[1117,838],[1135,828],[1159,828],[1182,826],[1215,819],[1241,815],[1263,809],[1289,805]],
    impact:null}
];

function inside(points,x,y) {
  let hit = false;
  for (let i=0,j=points.length-1; i<points.length; j=i++) {
    const [a,b]=points[i], [c,d]=points[j];
    if ((b>y)!==(d>y) && x<(c-a)*(y-b)/(d-b)+a) hit=!hit;
  }
  return hit;
}
function direction(points,x,y) {
  let best = Infinity, result;
  for(let i=1;i<points.length;i++){
    const [ax,ay]=points[i-1], [bx,by]=points[i], dx=bx-ax, dy=by-ay;
    const length=Math.hypot(dx,dy);
    const t=clamp(((x-ax)*dx+(y-ay)*dy)/(length*length));
    const distance=(x-ax-dx*t)**2+(y-ay-dy*t)**2;
    if(distance<best){best=distance;result=[dx/length,dy/length];}
  }
  return result;
}
function save(name, bytes) {
  const target=path.join(output,name);
  fs.mkdirSync(path.dirname(target),{recursive:true});
  fs.writeFileSync(target,bytes);
  files[name]=hash(bytes);
}
const savePng=(name,image)=>save(name,PNG.sync.write(image));
const union = new Uint8Array(scene.width*scene.height);
for(const [z,region] of regions.entries()){
  const {outline,id,impact}=region;
  const x=Math.min(...outline.map(p=>p[0]))-2, y=Math.min(...outline.map(p=>p[1]))-2;
  const w=Math.max(...outline.map(p=>p[0]))-x+3, h=Math.max(...outline.map(p=>p[1]))-y+3;
  Object.assign(region,{x,y,w,h,z, pixels:[], maps:[], sprites:[]});
  const rgba=png(w,h), protect=png(w,h), patch=png(w,h), flow=png(w,h), impactMask=png(w,h);
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
    const sx=x+i,sy=y+j,index=j*w+i, at=source(sx,sy);
    let samples=0;
    for(const dx of [.125,.375,.625,.875])for(const dy of [.125,.375,.625,.875]){
      if(inside(outline,sx+dx,sy+dy))samples++;
    }
    const [r,g,b]=scene.data.subarray(at,at+3);
    // Reject the warm cape and stone, green foliage and near-black rock occluders.
    const color = smooth((b-r+4)/16)*smooth((b-g+17)/15)*smooth((Math.max(r,g,b)-40)/40);
    const alpha=Math.round(255*samples/16*color);
    const p=index*4;
    protect.data.fill(alpha?0:255,p,p+3);
    protect.data[p+3]=255;
    if(!alpha)continue;
    assert.equal(union[at/4],0,'overlapping editable masks');
    union[at/4]=1;
    const [dx,dy]=direction(region.path,sx,sy);
    const effect=impact?clamp(1-((sx-impact[0])/impact[2])**2-((sy-impact[1])/impact[3])**2):0;
    const mist=impact?clamp(1-((sx-impact[0])/(impact[2]*1.65))**2-((sy-impact[1]+4)/(impact[3]*2.6))**2):0;
    const pixel={i,j,p,sx,sy,alpha,dx,dy,effect,mist,rgb:[r,g,b]};
    region.pixels.push(pixel);
    region.maps[index]=pixel;
    scene.data.copy(rgba.data,p,at,at+3); rgba.data[p+3]=alpha;
    flow.data.set([Math.round(127+127*dx),Math.round(127+127*dy),0,alpha],p);
    impactMask.data.set([255,255,255,Math.round(effect*alpha)],p);
  }
  assert.ok(region.pixels.length>50,id+' missing water');
  for(const p of region.pixels){
    // Sample neighboring dry context across the local flow, excluding every editable pixel.
    const donors=[];
    for(const side of [-1,1]){
      for(let distance=1;distance<36;distance++){
        const sx=Math.round(p.sx-side*p.dy*distance),sy=Math.round(p.sy+side*p.dx*distance);
        const i=sx-x,j=sy-y;
        if(i<0||i>=w||j<0||j>=h||region.maps[j*w+i])continue;
        const at=source(sx,sy), rgb=Array.from(scene.data.subarray(at,at+3));
        if(rgb[2]-rgb[0]>24||Math.max(...rgb)>164)continue;
        donors.push({rgb,weight:1/distance});break;
      }
    }
    const weight=donors.reduce((n,d)=>n+d.weight,0);
    p.floor=p.rgb.map((value,c)=>weight?Math.round(donors.reduce((sum,d)=>sum+d.rgb[c]*d.weight,0)/weight):Math.round(value*.43));
    patch.data.set([...p.floor,p.alpha],p.p);
  }
  for(let n=0;impact&&n<22;n++)region.sprites.push([rand(),rand(),rand(),rand()]);
  for(const [name,image] of Object.entries({['layers/'+id]:rgba,['masks/'+id+'-protect']:protect,['masks/'+id+'-impact']:impactMask,['patches/'+id]:patch,['flow/'+id]:flow})){
    savePng(name+'.png',image);
  }
}

function waterPixel(region,p,phase){
  // Two advected samples crossfade each half cycle. Zero opacity at neutral pose returns the source.
  const height=Math.max(1,region.h-1);
  const along=region.id==='river'?p.i/(region.w-1):p.j/height;
  const anchor=smooth(Math.min(along,1-along)*7);
  const sample = t => {
    const travel=t*region.speed*anchor;
    const ix=p.i-travel*p.dx, iy=p.j-travel*p.dy;
    const x=Math.floor(ix), y=Math.floor(iy), result=[0,0,0];
    for(let j=0;j<2;j++)for(let i=0;i<2;i++){
      const w=(1-Math.abs(ix-x-i))*(1-Math.abs(iy-y-j));
      const px=x+i,py=y+j;
      const neighbor=px>=0&&px<region.w&&py>=0&&py<region.h?region.maps[py*region.w+px]:null;
      const rgb=neighbor?.rgb||p.rgb;
      for(let c=0;c<3;c++)result[c]+=rgb[c]*w;
    }
    return result;
  };
  const a=phase%1,b=(a+.5)%1, blend=.5-.5*Math.cos(tau*a);
  const left=sample(a),right=sample(b);
  const strength=p.alpha/255*anchor;
  return p.rgb.map((rgb,c)=>Math.round(rgb*(1-strength)+strength*(blend*left[c]+(1-blend)*right[c])));
}
function render(region,step){
  const phase=step/frames, w=png(region.w,region.h), foam=png(region.w,region.h), mist=png(region.w,region.h);
  const particles=region.sprites.map(([offset,angle,size,brightness])=>{
    const age=(phase*2+offset)%1,[x,y,rx,ry]=region.impact;
    return [x+Math.cos(tau*angle)*rx*age,y+Math.sin(tau*angle)*ry*age,
      .5+size,Math.sin(Math.PI*age)**2*brightness];
  });
  for(const p of region.pixels){
    const water=waterPixel(region,p,phase);
    w.data.set([...water,255],p.p);
    if(p.effect){
      const turbulence=(.5+.5*Math.sin(tau*phase*2+p.sx*.43+p.sy*.16))**3;
      const spray=particles.reduce((sum,[x,y,r,a])=>sum+Math.max(0,1-Math.hypot(p.sx-x,p.sy-y)/r)*a,0);
      const a=Math.round(p.alpha*p.effect*clamp(.18*turbulence+.43*spray,0,.55));
      foam.data.set([174,195,202,a],p.p);
    }
    if(p.mist){
      const cloud=.5+.5*Math.sin(tau*phase+p.sx*.15+p.sy*.11);
      mist.data.set([142,166,177,Math.round(p.alpha*p.mist*(.06+.12*cloud))],p.p);
    }
  }
  for(const im of [w,foam,mist])for(let p=0;p<im.data.length;p+=4)if(!region.maps[p/4])assert.equal(im.data[p+3],0);
  return [w,foam,mist];
}

const atlases = regions.map(r=>[0,1,2].map(()=>png(r.w,r.h*frames)));
const clip=[650,340,720,574];
const crop=png(clip[2],clip[3]);
PNG.bitblt(scene,crop,...clip,0,0);
const compositions=[];
for(let f=0;f<=frames;f++){
  const image=png(crop.width,crop.height);
  crop.data.copy(image.data);
  regions.forEach((r,n)=>{
    const cells=render(r,f%frames);
    cells.forEach((cell,layer)=>{
      if(f<frames)PNG.bitblt(cell,atlases[n][layer],0,0,r.w,r.h,0,r.h*f);
      for(const p of r.pixels){
        const a=cell.data[p.p+3]/255;
        const offset=((p.sy-clip[1])*clip[2]+p.sx-clip[0])*4;
        for(let c=0;c<3;c++)image.data[offset+c]=Math.round(image.data[offset+c]*(1-a)+cell.data[p.p+c]*a);
      }
    });
  });
  for(let j=0;j<clip[3];j++)for(let i=0;i<clip[2];i++){
    if(!union[source(clip[0]+i,clip[1]+j)/4]){
      const k=(j*clip[2]+i)*4;
      assert.equal(image.data.readUInt32LE(k),crop.data.readUInt32LE(k));
    }
  }
  compositions.push(image);
}
assert.deepEqual(compositions.pop().data,compositions[0].data,'loop endpoint');
assert.equal(new Set(compositions.map(i=>hash(i.data))).size,frames);
const deltas=compositions.map((im,i)=>{
  const next=compositions[(i+1)%frames];
  let total=0;
  for(let k=0;k<im.data.length;k++)total+=Math.abs(im.data[k]-next.data[k]);
  return total;
});
assert.ok(Math.max(...deltas)<2.5*deltas.toSorted((a,b)=>a-b)[frames/2],'loop jump');

regions.forEach((r,n)=>['water','foam','mist'].forEach((layer,i)=>{
  savePng('atlas/'+r.id+'-'+layer+'.png',atlases[n][i]);
}));
function comparison(name,rect,scale){
  const [x,y,w,h]=rect,out=png(w*scale*3,h*scale);
  [crop,compositions[0],compositions[frames/2]].forEach((im,n)=>{
    for(let j=0;j<h*scale;j++)for(let i=0;i<w*scale;i++){
      const from=((y-clip[1]+Math.floor(j/scale))*clip[2]+x-clip[0]+Math.floor(i/scale))*4;
      im.data.copy(out.data,(j*out.width+n*w*scale+i)*4,from,from+4);
    }
  });
  savePng(name,out);
}
comparison('inspection.png',[650,340,720,574],1);
comparison('close-100.png',[1190,345,175,440],1);
comparison('close-200.png',[652,664,105,139],2);
comparison('close-400.png',[1309,744,40,48],4);
const gif=GIFEncoder();
for(const im of compositions){
  const reduced=png(360,287);
  for(let y=0;y<287;y++)for(let x=0;x<360;x++){
    const start=(y*2*im.width+x*2)*4;
    im.data.copy(reduced.data,(y*360+x)*4,start,start+4);
  }
  const palette=quantize(reduced.data,128);
  gif.writeFrame(applyPalette(reduced.data,palette),360,287,{palette,delay:duration/frames});
}
gif.finish();
save('inspection.gif',Buffer.from(gif.bytes()));
assert.equal(hash(fs.readFileSync(original)),sourceHash);
fs.writeFileSync(path.join(output,'manifest.json'),JSON.stringify({
  version:1,sourceHash,scene:[scene.width,scene.height],seed,frames,duration,
  regions:regions.map(({id,x,y,w,h,z,path,speed,impact,pixels})=>({id,x,y,w,h,z,path,speed,impact,pixels:pixels.length})),
  deltas,files
},null,2)+'\n');
console.log('PASS original SHA-256; six masks; protected pixels byte-identical in all frames; 24 distinct frames and exact cycle endpoint');
