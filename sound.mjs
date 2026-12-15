// Local stereo samples, triggered at the same frame positions for preview and export.
import {bank} from "./sound-bank.mjs";
export {bank};
export const rate=48000;
export const parts=["In","Move","Out"];
export const styles={
  kinetic:["Recommended",{}],
  quiet:["Soft",{click:"oak",key:"tick",snap:"click",clack:"pop",thunk:"oak",stamp:"low",slam:"low",lock:"pop",rush:"soft",air:"soft",zip:"soft",whoosh:"silk",flutter:"soft",flick:"soft"}],
  tactile:["Mechanical",{click:"key",oak:"snap",pop:"clack",tick:"key",clack:"thunk",slam:"stamp",low:"lock",soft:"flick",air:"flutter",silk:"zip",rush:"whoosh",zip:"flick"}],
  bold:["Punchy",{click:"clack",oak:"thunk",pop:"lock",key:"snap",clack:"stamp",thunk:"stamp",slam:"drift",low:"slam",lock:"slam",soft:"silk",air:"rush",silk:"whoosh",flick:"zip",zip:"flutter"}]
};
let decoded,loading;
export function unpack(buffer){
  const h=new DataView(buffer);
  const samples=Object.values(bank).reduce((n,[,,a,b])=>Math.max(n,a+b),0);
  if(h.getUint32(0)!==0x52494646||h.getUint16(20,true)!==1||h.getUint16(22,true)!==2||
    h.getUint32(24,true)!==rate||h.getUint16(34,true)!==16||h.getUint32(36)!==0x64617461||
    buffer.byteLength!==44+samples*4)throw Error("Invalid sound bank. Refresh Overlay Studio.");
  return new Int16Array(buffer,44);
}
export function load(){
  if(!loading)loading=fetch(new URL("./sound-bank.wav",import.meta.url)).then(async r=>{
    if(!r.ok)throw Error("Could not load sound-bank.wav. Check your connection or local files.");
    return decoded=unpack(await r.arrayBuffer());
  }).catch(e=>{loading=null;throw e});
  return loading;
}
export function score(cues,s){
  const style=styles[s.sfxStyle]||styles.kinetic;
  const result=[], last={};
  for(const event of cues){
    const {part,at,voice}=event;
    const override=s["sfx"+part]||"auto";
    const chosen=bank[override]?override:style[1][voice]||voice;
    const level=s["level"+part]??100;
    if(override==="off"||!level)continue;
    // A manual choice replaces all layers at each beat. Keep dense counts
    // readable and avoid the same long sound stacking on top of itself.
    const family=bank[chosen][1], spacing=family==="Sweeps"?4:family==="Impacts"?3:1;
    const prev=last[part+chosen];
    if(prev&&at-prev.at<spacing){
      if(event.gain>prev.originalGain)result.splice(result.indexOf(prev),1);
      else continue;
    }
    const item={...event,voice:chosen,originalGain:event.gain,
      gain:event.gain*level/100*(style===styles.quiet ? .69 : 1),
      rate:(event.rate||1)*(style===styles.quiet ? .92 : 1)};
    last[part+chosen]=item;
    result.push(item);
  }
  return result;
}
export function render(events,total,fps,volume,pcm=decoded){
  if(!pcm)throw Error("Sound bank has not loaded.");
  const n=Math.round(total*rate/fps);
  const left=new Float32Array(n),right=new Float32Array(n);
  for(const {at,voice,gain=1,rate:speed=1,pan=0} of events){
    const [,,offset,len,contact]=bank[voice];
    const start=Math.max(0,Math.round(at*rate/fps-contact/speed));
    const end=Math.min(n,start+Math.floor((len-1)/speed));
    const l=gain*Math.sqrt(1-pan)/32768,r=gain*Math.sqrt(1+pan)/32768;
    for(let i=start;i<end;i++){
      const p=(i-start)*speed, base=Math.floor(p),j=2*(offset+base),q=p-base;
      left[i]+=l*(pcm[j]+(pcm[j+2]-pcm[j])*q);
      right[i]+=r*(pcm[j+1]+(pcm[j+3]-pcm[j+1])*q);
    }
  }
  const master=volume/100;
  let peak=0;
  for(let i=0;i<n;i++){
    const a=master*Math.min(1,i/18,(n-1-i)/480);
    left[i]*=a;right[i]*=a;
    peak=Math.max(peak,Math.abs(left[i]),Math.abs(right[i]));
  }
  // Linked attenuation leaves the balance intact, even with several hits on one frame.
  if(peak>.89)for(let i=0;i<n;i++){left[i]*=.89/peak;right[i]*=.89/peak}
  return {left,right,peak:Math.min(peak,.89)};
}
export function wave({left,right}){
  const size=left.length*4,b=new Uint8Array(44+size),v=new DataView(b.buffer);
  const str=(i,x)=>b.set(Array.from(x,c=>c.charCodeAt(0)),i);
  const u32=(i,x)=>v.setUint32(i,x,true),u16=(i,x)=>v.setUint16(i,x,true);
  str(0,"RIFF");u32(4,size+36);str(8,"WAVEfmt ");u32(16,16);u16(20,1);u16(22,2);
  u32(24,rate);u32(28,rate*4);u16(32,4);u16(34,16);str(36,"data");u32(40,size);
  for(let i=0;i<left.length;i++){
    v.setInt16(44+i*4,Math.round(left[i]*32767),true);
    v.setInt16(46+i*4,Math.round(right[i]*32767),true);
  }
  return b;
}
let context,active;
export function unlock(){
  if(!context)context=new AudioContext({latencyHint:"interactive"});
  if(context.state==="suspended")context.resume().catch(()=>{});
  return context;
}
export function stop(){
  if(!active)return;
  const {src,gain}=active,now=context.currentTime;
  active=null;
  gain.gain.setTargetAtTime(0,now,.003);src.stop(now+.014);
}
export function play(mix,offset=0){
  stop();
  const ctx=unlock();
  if(offset>=mix.left.length/rate)return;
  const buf=ctx.createBuffer(2,mix.left.length,rate);
  buf.copyToChannel(mix.left,0);buf.copyToChannel(mix.right,1);
  const src=ctx.createBufferSource(),gain=ctx.createGain();
  src.buffer=buf;src.connect(gain);gain.connect(ctx.destination);
  const now=ctx.currentTime;
  if(offset>0){gain.gain.setValueAtTime(0,now);gain.gain.linearRampToValueAtTime(1,now+.004)}
  src.start(now,offset);
  active={src,gain};
  src.onended=()=>{if(active?.src===src)active=null;src.disconnect();gain.disconnect()};
  return ()=>ctx.currentTime-now+offset;
}
// Add a soundtrack only after the existing alpha correction. Packet copy
// avoids any video recompression and preserves the ProRes alpha channel.
export async function mux(ff,video,format,mix,signal){
  const input="silent."+format,out="mixed."+format;
  const codec=["-c:a","pcm_s16le"];
  const abort=()=>ff.terminate();
  signal.throwIfAborted();
  signal.addEventListener("abort",abort,{once:true});
  try{
    await ff.writeFile(input,new Uint8Array(await video.arrayBuffer()));
    await ff.writeFile("mix.wav",wave(mix));
    const status=await ff.exec(["-i",input,"-i","mix.wav","-map","0:v:0","-map","1:a:0","-c:v","copy",...codec,"-y",out]);
    if(status!==0)throw Error("Could not add sound to the video. Try the other video format.");
    const data=await ff.readFile(out);
    return new Blob([data],{type:video.type});
  }finally{
    signal.removeEventListener("abort",abort);
    if(!signal.aborted)for(const name of [input,out,"mix.wav"])await ff.deleteFile(name).catch(()=>{});
  }
}
