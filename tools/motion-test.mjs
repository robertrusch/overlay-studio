import * as Brand from "../brand-film.mjs";
// Run with node tools/motion-test.mjs from the editor directory.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import * as engine from "../vendor/studio/engine.js";
const source=fs.readFileSync("index.html","utf8").split('<script type="module">')[1].split('</script>')[0];
const js = source.slice(source.indexOf('const { useState'),source.lastIndexOf('createRoot(document'))
  .replaceAll("const data = useWorldMap();","const data = null;");
const env={...engine,Brand,window:{}, React:{...engine.React,useMemo:fn=>fn()}};
const app = Function(...Object.keys(env),js+";return {TEMPLATES,TEMPLATE_GROUPS,galleryOrder,settingsFor,timing,calloutGeometry,CountDigits,parseStat,fmtNum,Control}")( ...Object.values(env));
const {TEMPLATES,TEMPLATE_GROUPS,galleryOrder,settingsFor,timing,calloutGeometry,CountDigits,parseStat,fmtNum,Control}=app;
assert.equal(galleryOrder.length,30);
assert.deepEqual(galleryOrder.slice().sort(),Object.keys(TEMPLATES).sort());
assert.deepEqual(galleryOrder.slice().sort(),[...new Set(TEMPLATE_GROUPS.flatMap(g=>g[1]))].sort());
function elements(value) {
 if(Array.isArray(value))return value.flatMap(elements);
 if(!value?.props)return [];
 return [value,...elements(value.props.children)];
}
const cs=settingsFor("callout");
const picker=Control({s:cs,c:TEMPLATES.callout.controls.find(c=>c.key==="direction"),set:()=>{}});
assert.equal(elements(picker).filter(el=>el.type==="button").length,8);
for (let direction of ["nw","n","ne","e","se","s","sw","w"]) {
 for (let lineShape of ["straight","elbow"])for(let lineLength of [80,300,600]){
   const s={...cs,direction,lineShape,lineLength};
   const g=calloutGeometry(s);
   const [a,b]=g.path.slice(1).split(' L')[0].split(' ').map(Number);
   assert(Math.abs(Math.hypot(a,b)-33)<1e-6);
   assert.equal(g.path.includes(" H"),Boolean(g.dx && g.dy && lineShape==="elbow"));
   assert.equal(Math.sign(g.x),g.dx);assert.equal(Math.sign(g.y),g.dy);
   const t=timing(TEMPLATES.callout,s);
   for (let f=0;f<=t.inF;f++){
     const el=elements(TEMPLATES.callout.Component({s,f,t,w:1920,h:1080}));
     const path=el.find(n=>n.type==="path");
     assert.equal(path.props.d,g.path);
     assert(el.find(n=>n.type==="circle").props.r<=22);
   }
 }
}
console.log('30 templates, 8 direction controls and 48 line configurations passed');
for(const raw of ['12,500+','99.8%','24h','−€3,030.01M','-123.45','0','$2.5M','9,999,999']){
 const st=parseStat(raw);
 let widths;
 for(let frame=0;frame<=250;frame++){
   const value=st.value*(frame/250);
   const slots=elements(CountDigits({st,value})).slice(1);
   const text=slots.filter(n=>n.props.style.opacity!==0).map(n=>n.props.children).join("");
   assert.equal(text,fmtNum(value,st.decimals,st.sep));
   const metrics=slots.map(n=>n.props.style.width||n.props.children);
   widths??=metrics;
   assert.deepEqual(metrics,widths);
 }
}
console.log("Stable numeric slots across 2,008 counts");
for (const [w,h] of [[1920,1080],[1080,1920]]) for (const push of [true,false]) {
 const s={...settingsFor("pins"),push};
 const t=timing(TEMPLATES.pins,s);
 const offsets=new Map();
 for(let f=t.total-1;f>=0;f--){
   const nodes=elements(TEMPLATES.pins.Component({s,t,f,w,h}));
   const labels=nodes.filter(el=>el.props.style?.whiteSpace==="nowrap");
   const containers=nodes.filter(el=>el.props.style?.width===28 && el.props.style?.height===28);
   assert.equal(containers.length,labels.length);
   labels.forEach((el,i)=>{
     const name=el.props.children;
     const style=el.props.style, pin=containers[i].props.style;
     const xy=[style.left-pin.left-14,style.top-pin.top-14].map(v=>Math.round(v*1000)/1000);
     if(offsets.has(name))assert.deepEqual(xy,offsets.get(name));
     offsets.set(name,xy);
   });
 }
 assert.equal(offsets.size,5);
 console.log(w,push,t.total,Object.fromEntries(offsets));
}
for(const node of ["dot","tick","number"])for(const track of [false,true]){
 for(const [w,h] of [[1920,1080],[1080,1920]]){
  const s={...settingsFor("steps"),node,track,ratio:w>h?"16:9":"9:16"};
  const t=timing(TEMPLATES.steps,s),d=s.size*1.3;
  const row=w>h, delta=row?w*(1-2*s.margin/100)*s.length/400:d+s.size*1.5;
  for(let f=0;f<t.total;f++){
   const view=elements(TEMPLATES.steps.Component({s,t,f,w,h}));
   const lines=view.map(el=>el.props?.style).filter(b=>b?.position==="absolute"&&b.width&&b.height);
   assert.equal(lines.length,3);
   lines.forEach((line,i)=>{
    const start=row?line.left:line.top, length=row?line.width:line.height;
    const centre=(i+(row?0.5:0))*delta;
    assert(start>centre+d/2&&start+length<centre+delta-d/2);
   });
  }
 }
}
console.log("Process step connectors clear all node styles in both orientations");

// A long composition has its own timeline, independent of overlay trim handles.
const film=TEMPLATES.brand;
const sFilm=settingsFor('brand');
assert.equal(timing(film,sFilm).total,386);
assert.deepEqual([sFilm.line1,sFilm.line2,sFilm.line3],['See more.','Sell more.','Grow more.']);
for(const edition of ['full', ...Brand.chapters.map(c=>c[0])]){
  for(const pace of ['relaxed','normal','brisk']){
    const s=settingsFor('brand',{edition,pace});
    const t=timing(film,s);
    assert.equal(t.chapters.reduce((sum,c)=>sum+c[3],0),t.total);
    assert.equal(t.ref(0),t.from);
    for(let i=1;i<t.total;i++)assert(t.ref(i)>t.ref(i-1)&&t.ref(i)<t.to);
    for(const [key,,start] of t.chapters){
      assert.equal(t.ref(start),Brand.chapters.find(([k])=>k===key)[2]);
    }
    for(const reduced of [true,false]){
      const events=Brand.score({...s,reduced},t);
      assert(events.length>0);
      for(const hit of events)assert(hit.at>=0 && hit.at<t.total);
    }
  }
}
assert.equal(Brand.specimenState(380,sFilm).visible,'Every parcel,');
assert.equal(Brand.specimenState(432,sFilm).visible,'');
assert.equal(Brand.specimenState(614,sFilm).visible,'Grow more.');
console.log('Film duration, chapter boundaries, cues and type cuts passed at every pace');

assert(!film.controls.some(c=>c.key==="intro"));
for(const [W,H] of [[960,540],[540,960]]){
  const start=Brand.panelPositions(118,W,H,false);
  const held=Brand.panelPositions(252,W,H,false);
  assert.deepEqual(held.map(p=>p.id),['forest','deep-forest','magenta','mint','linen']);
  assert(start.every(p=>p.x+p.w<=0));
  assert.deepEqual(held,Brand.panelPositions(118,W,H,true));
  assert.equal(held.reduce((sum,p)=>sum+p.w*p.h,0),W*H);
  let prev=start;
  for(let f=119;f<326;f++){
    const cards=Brand.panelPositions(f,W,H,false);
    assert(cards.every((p,i)=>p.x>=prev[i].x),'All panels travel from left to right');
    prev=cards;
  }
  assert(prev.every(p=>p.x>=W));
}
assert.deepEqual(Brand.chapters.map(row=>row[0]),['identity','palette','type','collage']);
assert.equal(timing(film,settingsFor('brand',{edition:'collage'})).total,130);
assert.equal(settingsFor('brand',{edition:'closing'}).edition,'full');
assert(!film.controls.some(c=>c.key==='footer'));
for(const [W,H] of [[960,540],[540,960]]){
  const arrivals=Brand.panelPositions(118,W,H,false).map((_,i)=>{
    for(let f=118;f<253;f++){
      const p=Brand.panelPositions(f,W,H,false)[i];
      if(p.x+p.w>0)return f;
    }
  });
  assert(arrivals.every((n,i)=>!i||n<arrivals[i-1]));
}
console.log('Five swatches roll over the identity, Forest last. The film ends on a 130-frame collage.');
