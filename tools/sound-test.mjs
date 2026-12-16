import * as Brand from "../brand-film.mjs";
// Run node tools/sound-test.mjs from the project root. No npm install required.
import fs from "node:fs";
import assert from "node:assert/strict";
import * as SFX from "../sound.mjs";
import * as engine from "../vendor/studio/engine.js";
const html=fs.readFileSync("index.html","utf8");
const js=html.slice(html.indexOf("const { useState"),html.lastIndexOf("createRoot(document"));
const env={...engine,Brand,window:{},SFX};
const {settingsFor,soundCues,TEMPLATES,timing,trailPlan,galleryOrder}=Function(...Object.keys(env),js+";return {settingsFor,soundCues,TEMPLATES,timing,trailPlan,galleryOrder}")(...Object.values(env));
const file=fs.readFileSync("sound-bank.wav");
const pcm=SFX.unpack(file.buffer.slice(file.byteOffset,file.byteOffset+file.byteLength));
const plan=(id,patch={})=>{
  const s=settingsFor(id,patch),t=timing(TEMPLATES[id],s);
  const raw=soundCues(id,s,t);
  const hits=SFX.score(raw,s);
  return {s,t,hits,raw};
};
const render=({hits,t,s})=>SFX.render(hits,t.total,25,s.sfxVolume,pcm);
for(const id of galleryOrder){
  const a=plan(id);
  assert.equal(a.s.soundOn,false);
  assert(a.hits.some(h=>h.part==="Move"),id);
  assert(a.hits.some(h=>h.part==="In"),id);
  assert.equal(a.hits.some(h=>h.part==="Out"),a.t.outF>0);
  assert(!plan(id,{animateOut:false}).hits.some(h=>h.part==="Out"));
  assert(!plan(id,{sfxMove:"off"}).hits.some(h=>h.part==="Move"));
  assert.equal(render(plan(id,{sfxVolume:0})).peak,0);
  const mix=render(a);
  const energy=mix.left.reduce((x,v)=>x+v*v,0)/mix.left.length;
  console.log(id,a.t.total,a.hits.length,(20*Math.log10(mix.peak)).toFixed(1),(10*Math.log10(energy)).toFixed(1));
  assert(mix.peak>.01&&mix.peak<=.89);
  assert.equal(mix.left.length,1920*a.t.total);
  assert.equal(mix.right.at(-1),0);
  assert.deepEqual(SFX.wave(mix),SFX.wave(render(a)));
  for(const [i,style] of Object.keys(SFX.styles).entries()){
    const p=plan(id,{sfxStyle:style,inPace:[.4,1,1.7,2.5][i],ratio:"9:16",hold:0,outSec:1});
    for(const h of p.hits){
      assert(h.at>=0&&h.at<p.t.total&&h.voice in SFX.bank);
      assert.equal(h.at>=p.t.exitStart,h.part==="Out");
    }
    assert(render(p).peak>0);
  }
}
const words=plan("trail",{text:"Pack. | Ship *today.*",sentencePause:.6,beat:.2});
assert.deepEqual(trailPlan(words.s,words.t.M).starts.map(Math.round),[5,40,45]);
assert.deepEqual(words.hits.filter(h=>h.part==="Move"&&h.voice!=="zip").map(h=>h.at),[5,40,45]);
const sentence=plan("trail",{text:"Pack it. Send it.",reveal:"sentence"});
assert.equal(sentence.hits.filter(h=>h.voice==="slam").length,2);
assert.deepEqual(plan("clock",{seconds:3,hold:4}).hits.filter(h=>h.part==="Move").map(h=>h.at),[25,50,75]);
assert.deepEqual(plan("pins",{pins:"Northampton, UK\nVenlo, NL",hub:"none"}).hits.filter(h=>h.part==="Move").map(h=>h.at),[4,10]);
assert.equal(plan("changing",{words:"a\nb\nc",interval:.8}).hits.filter(h=>h.voice==="clack").length,2);
for(const part of SFX.parts)for(const voice of Object.keys(SFX.bank)){
  const p=plan("trail",{["sfx"+part]:voice});
  const hits=p.hits.filter(h=>h.part===part);
  assert(hits.length&&hits.every(h=>h.voice===voice));
  assert(render({...p,hits}).peak>0);
}
console.log("All template plans, four mixes, voice overrides, levels, pauses and muted exits passed.");
