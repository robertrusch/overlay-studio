// Adapted from Remocn Brand Guidelines (MIT, see Remocn-LICENSE.txt).
// Keep the original 60 Hz picture clock. Round each boundary only once, so
// seeking, playing, chapter exports and the soundtrack agree at 25 fps.
export const chapters = [
  ['identity','Identity',0,118], ['palette','Palette',118,326],
  ['type','Typography',326,614], ['collage','Collage',614,926],
];
const cuts = [512,538,550,562,578,594];
// Linen leads the sweep. Forest follows Deep Forest over the opening logo.
const colours=['forest','deep-forest','magenta','mint','linen'];
const stops=[0,.304,.54,.69,.845,1];
const panelStart=(i,tall)=>tall?132+(4-i)*12:118+Math.max(0,i-1)*4;
const travel=tall=>tall?58:92;
const depart=(i,tall)=>tall?281+(4-i)*4:289+i;
const filmEnd=chapters.at(-1)[3];
const points = new Intl.Segmenter('en',{granularity:'grapheme'});
const split = text => Array.from(points.segment(text), part=>part.segment);
const progress = (f,a,b) => Math.max(0,Math.min(1,(f-a)/(b-a)));
export const defaults = {
  edition:'full', pace:'normal', reduced:false, guides:true, codes:true,
  specimen:'Every parcel,', specimen2:'a promise delivered.',
  line1:'See more.', line2:'Sell more.', line3:'Grow more.',
  photos:{}, background:'colour', bgColor:'linen'
};

export function plan(s,fps,M){
  const single=chapters.find(([id])=>id===s.edition);
  const list=single?[single]:chapters;
  const from=list[0][2], to=list.at(-1)[3];
  const factor=fps/60*({relaxed:1.25,brisk:.8}[s.pace]||1);
  const at=ref=>Math.round((ref-from)*factor);
  const total=at(to);
  const segments=list.map(([id,title,start,end])=>[id,title,at(start),at(end)-at(start)]);
  return {M,chapters:segments,from,to,at,total,exitStart:total,inF:total,holdF:0,
    outF:0,shortened:false,
    // Pin chapter cuts to their first output frame, even when rounded down.
    ref:frame=>{
      const [, ,start,end]=list.find(([, ,a,b])=>frame>=at(a)&&frame<at(b))||list.at(-1);
      return Math.min(end-.001,start+Math.max(0,frame-at(start))/factor);
    }};
}
function phrases(s){
  return [s.specimen,s.specimen2,s.line1,s.line1,s.line2,s.line2,s.line3,s.line3];
}
export function specimenState(f,s){
  const index=f<434?0:f<512?1:s.reduced?7:1+cuts.filter(a=>f>=a).length;
  const text=phrases(s)[index];
  const chars=split(text);
  const fraction=s.reduced?1:index===0?(f<395?progress(f,324,380):1-progress(f,395,430)):
    index===1?progress(f,443,493):1;
  const n=Math.floor(chars.length*fraction);
  const caret=!s.reduced&&f<594;
  return {index,text,visible:chars.slice(0,n).join(''),caret};
}
export function score(s,t){
  const events=[];
  function hit(ref,voice,gain=.7,rate=1,pan=0){
    if(ref<t.from||ref>=t.to)return;
    const at=t.at(ref);
    const part=ref<t.from+35?'In':'Move';
    if(at<t.total)events.push({at,part,voice,gain,rate,pan});
  }
  hit(18,'soft',.77);hit(37,'low',.6);
  hit(s.reduced?118:147,s.reduced?'stamp':'soft',.54);
  if(!s.reduced){
    for(let i=4;i>=1;i--){
      const tall=s.ratio==='9:16',a=panelStart(i,tall),duration=travel(tall);
      hit(a+duration*(tall ? .43 : .48+(4-i)*.103),'silk',.54,1.13-i*.055,-.23);
      hit(a+duration*(tall ? .87 : .72+(4-i)*.08),'click',.47,1.15-i*.055,stops[i]-.45);
    }
    hit(s.ratio==='9:16'?238:207,'low',.62);
    hit(304,'air',.78,1,.26);
  }
  hit(326,'pop',.51);
  if(s.reduced){
    hit(434,'pop');hit(512,'click');
  }else{
    for(const [a,b,text] of [[324,380,s.specimen],[443,493,s.specimen2]]){
      const n=Math.min(14,split(text).length);
      for(let i=1;i<=n;i++)hit(a+(b-a)*i/n,'key',.53,.94+i%3*.06,-.16+i/n*.32);
    }
    hit(410,'flutter',.5,1.25);
    cuts.forEach((a,i)=>hit(a,i===5?'clack':'tick',.61,.9+.06*i));
  }
  hit(622,'rush',.75);hit(641,'stamp',.73);
  if(!s.reduced)hit(792,'silk',.45,.78);
  return events.sort((a,b)=>a.at-b.at);
}

export const assets = {
  group:'brand/group.svg',
  qWhite:'brand/symbol-white.svg',
  robot:'brand/robot.jpg', poster:'brand/poster.jpg',
  bag:'brand/bag.webp', cards:'brand/cards.webp',
};
export const pictures = [['robot','Warehouse'],['poster','Billboard'],['bag','Tote bag'],['cards','Stationery']];

// Independent tracks in the two compositions. Each row is a plate at reference
// frame 710, its velocity, entry delay and the edge it comes from.
const wide = [
  ['forest',-42,-122,292,224,1.04,0,-1],
  ['type',663,-156,246,203,-1.16,3,-1],
  ['poster',708,338,310,180,-1.17,4,1],
  ['bag',688,54,247,256,-1.16,2,1],
  ['cards',-31,290,321,236,1.04,5,1],
  ['mint',26,126,226,146,1.04,3,-1],
  ['q',298,32,304,133,-.65,9,-1],
  ['forest',320,449,280,224,-1.23,7,1],
  ['robot',229,95,502,334,.26,12,1],
];
const tall = [
  ['forest',-90,66,270,201,1,0,-1],
  ['bag',194,24,313,254,-1,3,-1],
  ['type',18,623,213,145,-.68,4,1],
  ['cards',235,574,330,241,1,6,1],
  ['poster',-14,787,347,198,-1,2,1],
  ['mint',339,798,190,110,1,6,1],
  ['q',-20,-53,201,117,1,9,-1],
  ['robot',37,289,466,282,.28,12,1],
];
const typeStyles=[
  ['P22 Mackinac','Medium',500],['Helvetica Neue','Regular',400],
  ['P22 Mackinac','Book',400],['P22 Mackinac','Book Italic',400,true],
  ['Helvetica Neue','Regular',400],['Helvetica Neue','Bold',700],
  ['P22 Mackinac','Medium',500],['P22 Mackinac','Medium Italic',500,true],
];

// A fifth-order smoothstep gives each swatch a slow start and finish,
// with a faster middle. Positions use the same clock in either layout.
const flow=p=>p*p*p*(10+p*(6*p-15));
export function panelPositions(f,W,H,reduced){
  return colours.map((id,i)=>{
    const a=Math.round(stops[i]*(W<H?H:W));
    const b=Math.round(stops[i+1]*(W<H?H:W));
    const x=W<H?0:a, w=W<H?W:b-a;
    const start=panelStart(i,W<H),exit=depart(i,W<H);
    const enter=reduced?1:flow(progress(f,start,start+travel(W<H)));
    const leave=reduced?0:flow(progress(f,exit,exit+29));
    const left=Math.round(x+W*(enter-1+leave));
    return {id,x:left,y:W<H?a:0,w,h:W<H?b-a:H};
  });
}

export function paint(canvas,s,t,frame,{FONT,hex,swatchName,photos,pattern,curve}){
  const c=canvas.getContext('2d');
  const f=t.ref(frame), portrait=canvas.height>canvas.width;
  const W=canvas.width/2,H=canvas.height/2,X=W/2,Y=H/2;
  const deep=hex('deep-forest'),linen=hex('linen'),forest=hex('forest'),
    mint=hex('mint'),pink=hex('magenta'),white=hex('white');
  const slide=(a,b)=>s.reduced?Number(f>=a):curve(progress(f,a,b));
  const layer=fn=>{c.save();fn();c.restore()};
  const rect=(x,y,w,h,colour)=>{c.fillStyle=colour;c.fillRect(x,y,w,h)};
  const ground=colour=>rect(0,0,W,H,colour);
  const face=(size,weight=400,italic=false,sans=false)=>{
    c.font=(italic?'italic ':'')+weight+' '+size+'px '+(sans?FONT.sans:FONT.serif);
    c.letterSpacing=(-size*(sans?.018:.036))+'px';
  };
  const measure=str=>c.measureText(str).width;
  const text=(str,x,y,col,align='center',max=W*.86)=>{
    c.fillStyle=col;c.textAlign=align;c.fillText(str,x,y,max);
  };
  const image=(key,x,y,w,h,cover=false)=>{
    const img=photos.get(s.photos?.[key]||assets[key])?.img;
    if(!img)return;
    const k=(cover?Math.max:Math.min)(w/img.naturalWidth,h/img.naturalHeight);
    const dw=img.naturalWidth*k,dh=img.naturalHeight*k;
    c.drawImage(img,x+(w-dw)/2,y+(h-dh)/2,dw,dh);
  };
  function shape(index,x,y,size,colour){
    layer(()=>{
      c.translate(x,y);c.fillStyle=colour;c.beginPath();
      if(index===2)c.arc(0,0,size/2,0,Math.PI*2);
      else{
        if(index===1){c.rotate(Math.PI/4);size*=.78}
        c.roundRect(-size/2,-size/2,size,size,size*.16);
      }
      c.fill();
    });
  }
  function identity(){
    ground(linen);
    // Keep the master artwork intact. Start with a clean Linen frame.
    const reveal=s.reduced?Number(f>0):slide(0,43);
    const width=334*(.85+.15*reveal),height=width*422.52609/726.66724;
    c.globalAlpha=reveal;
    image('group',X-width/2,Y-height/2+24*(1-reveal),width,height);
  }
  function palette(){
    const panels=panelPositions(f,W,H,s.reduced);
    // Keep the previous picture underneath until the moving panels cover it.
    // A palette-only export starts and ends with a clean Linen background.
    if(s.edition==='palette')ground(linen);
    else if(f<depart(portrait?4:0,portrait))layer(identity);
    else layer(()=>typography());
    panels.forEach(({id,x:left,y:top,w,h},i)=>layer(()=>{
      if(left>=W||left+w<=0)return;
      c.translate(left,top);
      c.beginPath();c.rect(0,0,w,h);c.clip();
      const ink=i<3?white:deep;
      rect(0,0,w,h,hex(id));
      // Show the label only after the moving panel has room for it.
      if(!s.reduced){
        const start=panelStart(i,portrait);
        const labelAt=portrait?start+38:184+(4-i)*5;
        c.globalAlpha=progress(f,labelAt,labelAt+13);
      }
      const x=portrait?35:18;
      const y=portrait?h-38:h-(s.codes?64:32);
      face(portrait?12:11,700,false,true);
      text(['Primary','Secondary','Accent','Accent','Accent'][i],x,y-32,ink,'left');
      face(portrait?29:24,500);
      text(swatchName(id),x,y,ink,'left');
      if(s.codes){
        face(portrait?19:15,400,false,true);
        text(hex(id).toUpperCase(),portrait?W-x:x,portrait?y:y+31,ink,portrait?'right':'left');
      }
    }));
  }
  function typography(alpha=1){
    ground(linen);
    c.globalAlpha=alpha;
    const state=specimenState(f,s);
    const [family,weight,bold,italic]=typeStyles[state.index],sans=family==='Helvetica Neue';
    const margin=W*.065,max=W-2*margin;
    face(100,bold,italic,sans);
    const size=Math.min(portrait?66:94,100*(max-12)/Math.max(1,measure(state.text)));
    const base=Y+size*.32;
    if(s.guides&&alpha)layer(()=>{
      c.globalAlpha=s.edition==='type'?1:1-progress(f,600,620);
      face(15,700,false,true);
      text('Typography',X,Y-84,deep);
      face(16,400,false,true);
      text(family+'  /  '+weight,X,Y+102,deep);
      c.globalAlpha*=.24;
      for(const y of [-.74,-.48,0])rect(margin,base+y*size,max,.75,deep);
    });
    face(size,bold,italic,sans);
    text(state.visible,margin,base,deep,'left',max);
    if(state.caret){
      const pen=margin+measure(state.visible);
      rect(pen+4,base-size*.79,2.6,size*.95,pink);
    }
  }
  function collage(){
    const tracks=portrait?tall:wide;
    if(s.edition==='collage'||s.reduced)ground(linen);
    else layer(()=>typography(1-slide(622,645)));
    // Keep the quick entrance. Spread the drift over the extra two seconds
    // and decelerate into a composed final frame without leaving the collage.
    const u=progress(f,642,filmEnd);
    const drift=-68+125*(1-(1-u)**2);
    const scale=s.reduced?1:1+.045*slide(640,filmEnd);
    c.translate(X,Y);c.scale(scale,scale);c.translate(-X,-Y);
    for(const [key,x,y,w,h,v,delay,dir] of tracks)layer(()=>{
      const enter=slide(614+delay,642+delay);
      const dy=s.reduced?0:drift*v+(1-enter)*(H+310)*dir;
      c.translate(x,y+dy);
      layer(()=>{
        c.shadowColor='rgba(26,46,30,0.14)';c.shadowOffsetY=12;c.shadowBlur=36;
        rect(0,0,w,h,linen);
      });
      c.beginPath();c.rect(0,0,w,h);c.clip();
      if(key==='forest')c.drawImage(pattern,0,0,w,h);
      else if(key==='q'){
        rect(0,0,w,h,deep);
        image('qWhite',w*.35,h*.23,w*.30,h*.54);
      }else if(key==='mint'){
        rect(0,0,w,h,mint);
        for(let i=0;i<3;i++)shape(i,w/2+(i-1)*44,h/2,33,pink);
      }else if(key==='type'){
        rect(0,0,w,h,forest);face(92);text('Aa',w/2,h/2+28,white);
      }else{
        rect(0,0,w,h,key==='bag'?mint:linen);
        image(key,0,0,w,h,true);
      }
    });
  }
  c.save();c.setTransform(2,0,0,2,0,0);c.imageSmoothingQuality='high';
  if(f<118)identity();
  else if(f<326)palette();
  else if(f<614)typography();
  else collage();
  c.restore();
}
