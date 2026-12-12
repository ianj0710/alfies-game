'use strict';
const $=id=>document.getElementById(id),can=$('scene'),gl=can.getContext('webgl',{antialias:true,alpha:false});
const V=(x,y,z)=>[x,y,z],norm=a=>{let n=Math.hypot(...a)||1;return a.map(v=>v/n)},sub=(a,b)=>a.map((v,i)=>v-b[i]),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
const I=()=>[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],mul=(a,b)=>b.flatMap((_,i)=>{let c=i>>2,r=i%4;return a[r]*b[c*4]+a[r+4]*b[c*4+1]+a[r+8]*b[c*4+2]+a[r+12]*b[c*4+3]}),T=(x,y,z)=>[1,0,0,0,0,1,0,0,0,0,1,0,x,y,z,1],S=(x,y,z)=>[x,0,0,0,0,y,0,0,0,0,z,0,0,0,0,1],R=a=>[Math.cos(a),0,-Math.sin(a),0,0,1,0,0,Math.sin(a),0,Math.cos(a),0,0,0,0,1];
let p, vpLoc, buf, staticBuffer; if(gl){p=gl.createProgram();for(let [type,src] of [[gl.VERTEX_SHADER,'attribute vec3 pos,nor,col;uniform mat4 vp;varying vec3 c;void main(){c=col*(0.70+0.30*max(dot(normalize(nor),normalize(vec3(-0.42,1.,0.68))),0.));gl_Position=vp*vec4(pos,1.);}'],[gl.FRAGMENT_SHADER,'precision mediump float;varying vec3 c;void main(){gl_FragColor=vec4(c,1.);}']]){let sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);gl.attachShader(p,sh)}gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));gl.useProgram(p);vpLoc=gl.getUniformLocation(p,'vp');buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);['pos','nor','col'].forEach((s,i)=>{let l=gl.getAttribLocation(p,s);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,3,gl.FLOAT,false,36,i*12)});
staticBuffer=gl.createBuffer()}
let geometry=[],M=I(),cache={},STATIC,back=[],ctx=gl?null:can.getContext("2d");const rgb=h=>cache[h]||(cache[h]=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255)),pt=([x,y,z])=>[M[0]*x+M[4]*y+M[8]*z+M[12],M[1]*x+M[5]*y+M[9]*z+M[13],M[2]*x+M[6]*y+M[10]*z+M[14]];
function tri(a,b,c,h){a=pt(a);b=pt(b);c=pt(c);let n=norm(cross(sub(b,a),sub(c,a)));for(let q of [a,b,c])geometry.push(...q,...n,...rgb(h))}
function group(x,y,z,a,s,fn){let old=M;M=mul(mul(mul(M,T(x,y,z)),R(a)),S(s,s,s));fn();M=old}
function box(x,y,z,w,h,d,col){let a=[];for(let i=0;i<8;i++)a.push([x+(i&1?w:-w)/2,y+(i&2?h:-h)/2,z+(i&4?d:-d)/2]);for(let f of [[4,5,7,6],[1,0,2,3],[2,6,7,3],[0,1,5,4],[5,1,3,7],[0,4,6,2]]){tri(a[f[0]],a[f[1]],a[f[2]],col);tri(a[f[0]],a[f[2]],a[f[3]],col)}}
function tube(x,y,z,r,b,h,col,n=12,stretch=1){for(let i=0;i<n;i++){let u=i*6.283185/n,v=(i+1)*6.283185/n,ring=(a,rr,yy)=>[x+rr*Math.cos(a),yy,z+rr*Math.sin(a)*stretch],A=ring(u,r,y),B=ring(v,r,y),C=ring(v,b,y+h),D=ring(u,b,y+h);tri(A,D,C,col);tri(A,C,B,col);if(b)tri([x,y+h,z],C,D,col);if(r)tri([x,y,z],A,B,col)}}
const cream='#fff0cc',gold='#edc168',red='#be343c',pine='#216553',wood='#83523b',dark='#253f42',skin='#ffbb8a',ink='#392e33';
function present(x,z,c,s=.68){box(x,s/2,z,s,s,s*.85,c);box(x,s*.505,z,s*.16,s*1.02,s*.86,gold);box(x,s*1.02,z,s*.99,.04,s*.15,gold);tube(x,s,z,.16,.07,.14,gold,6)}
function tree(x,z){tube(x,0,z,.36,.32,.85,wood);for(let i=0;i<4;i++)tube(x,.47+i*.77,z,1.42-i*.26,.10,1.48-i*.12,i%2?pine:'#2e8062',11);for(let i=0;i<23;i++){let y=1+(i%9)*.28,r=(4.25-y)*.33+.12,a=i*2.39;tube(x+Math.cos(a)*r,y,z+Math.sin(a)*r,.115,.08,.16,i%3?gold:red,7)}star(x,4.26,z,.44);present(x-1,z+.7,red);present(x+.65,z+.97,'#488b87',.55)}
function star(x,y,z,s){for(let i=0;i<10;i++){let a=Math.PI/2+i*Math.PI/5,b=a+Math.PI/5,r=i%2?.44:1,q=i%2?1:.44;tri([x,y,z+.1],[x+Math.cos(a)*r*s,y+Math.sin(a)*r*s,z],[x+Math.cos(b)*q*s,y+Math.sin(b)*q*s,z],gold)}}
function window3(x){box(x,2.5,-4.96,3.45,2.78,.16,wood);box(x,2.5,-4.84,3.15,2.48,.12,'#294763');for(let i=0;i<18;i++)box(x+(i*1.37%2.9)-1.45,1.43+(i*.61%2.16),-4.75,.055,.055,.04,cream);box(x,2.5,-4.70,.10,2.5,.10,cream);box(x,2.50,-4.70,3.15,.10,.10,cream);box(x,1.17,-4.69,3.67,.18,.42,cream)}
function hearth(x){box(x,1.12,-4.33,3.26,2.24,1.0,'#ad6752');for(let i=0;i<4;i++)box(x,.3+i*.51,-3.81,3.2,.045,.02,'#d69875');box(x,.84,-3.76,1.90,1.62,.11,ink);for(let i=0;i<5;i++)tube(x+(i-2)*.28,.08,-3.59,.27,.025,.52+(i%3)*.22,i%2?gold:'#ef8051',6);box(x,2.29,-4.26,3.65,.22,1.33,cream);for(let k of [-1,0,1]){box(x+k*.8,1.91,-3.60,.32,.62,.15,red);box(x+k*.8+.09,1.63,-3.59,.49,.23,.17,red);box(x+k*.8,2.16,-3.59,.38,.17,.2,cream)}}
function couch(x){box(x,.40,-3.22,3.5,.65,1.5,'#b25244');box(x,.99,-3.75,3.5,1.22,.40,'#c46954');for(let a of [-1,1]){box(x+a*1.55,.75,-3.21,.40,.76,1.5,'#d0775a');box(x+a*.65,.79,-3.13,1.23,.20,1.09,'#e89876');box(x+a*.80,1.08,-3.49,.72,.66,.32,iCol(a))}}function iCol(a){return a<0?cream:pine}
// Sculpted forms are rings of varying radius and offset, including bent sleeves, the hat and pointed ears.
const TAU=Math.PI*2;
function loft(rings,c,n=14){for(let j=1;j<rings.length;j++){let l=rings[j-1],u=rings[j];for(let i=0;i<n;i++){let q=(p,k)=>[p[0]+p[3]*Math.cos(k*TAU/n),p[1],p[2]+p[4]*Math.sin(k*TAU/n)],a=q(l,i),b=q(l,i+1),d=q(u,i),e=q(u,i+1);tri(a,d,e,c);tri(a,e,b,c)}}}
function egg(x,y,z,rx,ry,rz,c,n=12,m=8){let rings=[];for(let j=0;j<=m;j++){let a=-Math.PI/2+j*Math.PI/m;rings.push([x,y+ry*Math.sin(a),z,rx*Math.cos(a),rz*Math.cos(a)])}loft(rings,c,n)}
const outfits=[['Red',0,'#d52b3e'],['Green',0,'#32865c'],['Pink',0,'#e970a2'],['Blue',0,'#387ebc'],['Candy Cane',100,'#c8344d'],['Snowflake',300,'#438fbb'],['Sugarplum Velvet',600,'#8156aa'],['Golden Bells',900,'#d8a538'],['Starlight',1200,'#394a91'],['Northern Lights',1500,'#347d88']];
const medalKey='alfies-game.progress.v1',earned=Array(9).fill(false);let wearing=0,resumed=false,storageOK=true,closetReturn='play',rewardTimer=null;
const points=()=>allEarned.filter(Boolean).length*100;
function saveNight(){writeProgress()}
function loadNight(){try{let s=JSON.parse(localStorage.getItem(medalKey)||'null');if(!s)return;let flags=(v,n)=>Array.isArray(v)&&v.length===n&&v.every(k=>typeof k==='boolean');if(!flags(s.done,9)||!flags(s.earned,9)||!flags(s.taken,4)||!Array.isArray(s.bag)||s.bag.length!==4||!s.bag.every((k,i)=>Number.isInteger(k)&&k>=0&&k<=supplies[i].uses))return;for(let i=0;i<9;i++){earned[i]=s.earned[i]||s.done[i];done[i]=s.done[i]}for(let i=0;i<4;i++){taken[i]=s.taken[i];bag[i]=s.bag[i]}wearing=outfits[s.wearing]&&outfits[s.wearing][1]<=points()?Number(s.wearing):0;lives=Math.max(1,Math.min(3,Number(s.lives)||3));resumed=true}catch{storageOK=false}}
function reward(i){let id=offsets[chapter]+i,first=!allEarned[id];allEarned[id]=true;let n=points(),unlock=first&&outfits.find(o=>o[1]===n);let label=first?'+100 Mischief Points':'Prank complete';if(unlock)label+=' · '+unlock[0]+' unlocked!';set('rewardToast',label);$('rewardToast').hidden=false;clearTimeout(rewardTimer);rewardTimer=setTimeout(()=>{$('rewardToast').hidden=true},5200);return label}
function wardrobeUI(){let n=points(),next=outfits.find((o,i)=>!available(i));set('wardrobeGuide',next?(next[1]-n)+' more points to unlock '+next[0]+'.':'Every fancy suit collected!');set('wardrobeScore',n+' Mischief Points');$('wardrobeProgress').value=n;set('saveInfo',storageOK?'Saved in this browser on this device.':'Progress is available for this session. Browser saving is unavailable.');$('clothes').innerHTML=outfits.map(([name,need,col],i)=>'<button type="button" data-fit="'+i+'" '+(need>n?'disabled':'')+' aria-pressed="'+(i===wearing)+'"><span class="swatch" style="background:'+col+'"></span><span>'+name+'<small>'+(i===wearing?'Wearing':need>n?need+' points':'Wear outfit')+'</small></span></button>').join('');$('clothes').querySelectorAll('[data-fit]').forEach(b=>b.onclick=()=>{let i=Number(b.dataset.fit);if(!available(i))return;wearing=i;saveNight();wardrobeUI();$('clothes').querySelector('[data-fit="'+i+'"]').focus()})}
function openWardrobe(){if(!['intro','play','win'].includes(state))return;closetReturn=state;state='wardrobe';keys.clear();touches.clear();resetStick();if(closetReturn==='win')$('veil').hidden=true;wardrobeUI();$('wardrobe').hidden=false;$('closetClose').focus();refresh()}
function closeWardrobe(){if(state!=='wardrobe')return;state=closetReturn;$('wardrobe').hidden=true;if(state==='win')$('veil').hidden=false;refresh();(state==='win'?$('winCloset'):$('closetBtn')).focus()}

let shapeCache=new Map();
function sculpt(elf,phase,style,aim,standing){let skinTone=elf&&complexion==='dark'?'#965a38':skin,cheek=elf&&complexion==='dark'?'#a65e45':'#ef9d80';let k=Math.sin(phase),s=elf?.50:1.32,shirt=elf?outfits[wearing][2]:style===1?'#60869f':'#538779',hair=elf?'#613724':style===1?'#644333':'#4d3434';group(0,.07,0,0,s,()=>{
for(let side of [-1,1]){let x=side*.19,v=k*side*.19;if(!elf&&!standing)v=.61;elf||standing?loft(Array.from({length:9},(_,j)=>[x,.18+j*.09,v*(1-j/8),.106+.015*j/8,.108]),elf?cream:'#39465b',10):loft([[x,.18,v,.15,.14],[x,.72,v,.155,.16],[x,.85,v,.168,.17],[x,.93,0,.19,.22]],'#39465b',12);
if(!elf&&!standing)egg(x,.82,.29,.17,.16,.41,'#39465b');if(elf)for(let j=0;j<4;j++)loft([[x,.20+j*.17,v*(1-(.02+j*.17)/.72),.115,.115],[x,.28+j*.17,v*(1-(.10+j*.17)/.72),.117,.116]],shirt,10);
egg(x,.18,v+.065,.16,.15,.27,ink);if(elf)loft([[x,.16,v+.21,.13,.13],[x+side*.035,.22,v+.32,.10,.13],[x+side*.07,.32,v+.44,.043,.055],[x+side*.085,.36,v+.45,0,0]],ink,9);
let ax=side*.39;if(aim&&side===1){egg(.44,1.43,.22,.14,.14,.32,shirt);egg(.49,1.43,.56,.13,.13,.17,cream);continue}loft([[ax+side*.105,.84,-v,.11,.11],[ax+side*.09,1.12,-v*.8,.13,.13],[ax,1.44,0,.15,.16],[ax*.8,1.53,0,.09,.10]],shirt,10);egg(ax+side*.105,.78,-v,.126,.16,.12,elf?cream:skinTone)}
loft([[0,.78,0,.28,.22],[0,.85,0,.40,.285],[0,1.05,0,.35,.26],[0,1.38,0,.405,.29],[0,1.50,0,.32,.245],[0,1.55,0,.21,.18]],shirt,18);
if(elf){loft([[0,.96,0,.371,.277],[0,1.075,0,.36,.274]],ink,16);box(0,1.014,.278,.156,.12,.034,gold);box(0,1.013,.30,.084,.06,.015,ink);
loft([[0,1.52,0,.47,.355],[0,1.63,0,.26,.21]],cream,18);
for(let i=0;i<8;i++){let a=i*TAU/8;tri([.47*Math.cos(a-.40),1.53,.36*Math.sin(a-.40)],[.48*Math.cos(a),1.31,.36*Math.sin(a)],[.47*Math.cos(a+.40),1.53,.36*Math.sin(a+.40)],cream)}}
else {loft([[0,1.42,0,.384,.282],[0,1.49,0,.334,.25]],cream,14);for(let i=0;i<3;i++)group((i-1)*.15,1.27,.259,0,1,()=>star(0,0,0,.052))}
let Y=elf?1.92:1.93;egg(0,Y,0,.44,.48,.385,skinTone,18,12);
for(let side of [-1,1]){let ear=side*.41;if(elf){loft([[ear,1.78,0,.09,.09],[side*.49,1.94,0,.135,.096],[side*.58,2.055,-.009,.105,.061],[side*.69,2.19,-.035,0,0]],skinTone);tri([side*.43,1.91,.093],[side*.63,2.12,.046],[side*.52,1.95,.092],elf&&complexion==='dark'?'#a86349':'#dd8875')}else egg(ear,Y,0,.095,.14,.07,skin);
egg(side*.175,Y+.045,.329,.109,.126,.061,'#fff7e1');egg(side*.17,Y+.047,.377,.065,.09,.034,elf?'#427dbf':'#57423a');egg(side*.17,Y+.043,.4,.037,.061,.019,ink);egg(side*.17-.016,Y+.079,.419,.017,.021,.009,'#ffffff',8,4);egg(side*.19,Y+.198,.30,.10,.025,.029,hair);egg(side*.275,Y-.097,.285,.082,.043,.034,cheek)}
egg(0,Y-.04,.386,.083,.079,.092,elf&&complexion==='dark'?'#a96a46':'#f5ac82');for(let j=0;j<9;j++){let x=(j-4)*.028;egg(x,Y-.157+.04*(j-4)**2/16,.362-.03*(j-4)**2/16,.025,.018,.017,'#93483e',8,4)}
egg(0,Y+.266,-.02,.448,.246,.393,hair,16,8);for(let i=0;i<4;i++)egg(-.27+i*.14,Y+.22+.045*i,.26,.13,.09,.10,hair,10,6);
if(elf&&gender==='girl'){for(let k of [-1,1]){egg(k*.34,1.76,-.16,.15,.28,.14,hair);egg(k*.37,1.55,-.18,.12,.19,.11,hair);egg(k*.36,1.66,-.17,.138,.047,.13,shirt)}}
if(elf&&wearing>=4){let trim=wearing===9?'#92f0c5':wearing>=6?gold:cream;loft([[0,1.10,0,.38,.283],[0,1.165,0,.37,.278]],trim,16);for(let j=0;j<8;j++){let a=j*TAU/8;group(.365*Math.sin(a),1.25,.277*Math.cos(a),a,1,()=>star(0,0,0,wearing>=6?.065:.045))}if(wearing>=6){tri([-.29,1.48,-.23],[.29,1.48,-.23],[.38,.61,-.33],trim);tri([-.29,1.48,-.23],[.38,.61,-.33],[-.38,.61,-.33],trim)}}
if(elf){loft([[0,2.24,0,.45,.389],[0,2.34,0,.437,.38],[.04,2.62,-.005,.34,.30],[.10,2.87,-.035,.24,.22],[.14,3.02,-.04,.155,.14],[.19,3.18,-.025,.08,.07],[.21,3.25,0,.03,.03],[.24,3.25,.02,0,0]],shirt,18);loft([[0,2.23,0,.46,.401],[0,2.32,0,.458,.394],[0,2.38,0,.428,.38]],cream,18);egg(.24,3.26,.025,.12,.13,.12,wearing>=6?gold:cream);if(wearing>=4){loft([[.045,2.62,-.005,.346,.308],[.064,2.69,-.009,.317,.28]],wearing===9?'#98ebc7':cream,18);if(wearing>=6)star(.10,2.65,.31,.095)}}
else if(style===1){egg(0,2.25,-.22,.41,.27,.31,hair);egg(0,2.36,-.41,.26,.25,.24,hair)}else{loft([[0,2.21,0,.46,.408],[0,2.43,0,.44,.37],[0,2.56,0,.31,.28],[0,2.61,0,.04,.04]],'#974b50');egg(0,2.63,0,.08,.085,.08,cream)}
})}
function doll(x, z, facing, elf, walk, t, style, look = 0, lift = 0, lean = 0, aim = false, standing = false, asleep = false) {
  const frame = walk ? 1 + Math.floor(t * 9) % 8 : 0;
  const key = [standing, aim, elf, frame, style, elf ? wearing : 0, elf ? gender : '', elf ? complexion : ''].join('/');
  let model = shapeCache.get(key);
  if (!model) {
    const destination = geometry;
    geometry = [];
    sculpt(elf, frame ? (frame - 1) * TAU / 8 : 0, style, aim, standing);
    model = new Float32Array(geometry);
    shapeCache.set(key, model);
    geometry = destination;
  }
  const pitchCos = Math.cos(lean), pitchSin = Math.sin(lean);
  const bodyCos = Math.cos(facing), bodySin = Math.sin(facing);
  const headCos = Math.cos(facing + look), headSin = Math.sin(facing + look);
  for (let i = 0; i < model.length; i += 9) {
    const localX = model[i], height = model[i + 1];
    let localY = height, localZ = model[i + 2];
    const normalX = model[i + 3];
    let normalY = model[i + 4], normalZ = model[i + 5];
    if (asleep) {
      localY = 1.42 + localZ;
      localZ = 1.25 - height;
      normalY = model[i+5];
      normalZ = -model[i+4];
    }
    if (lean) {
      // Pivot around Elfie's hips so the hat leads and the boots trail behind.
      const hipHeight = 0.52;
      const offset = height - hipHeight;
      localY = hipHeight + offset * pitchCos - localZ * pitchSin;
      localZ = offset * pitchSin + localZ * pitchCos;
      normalY = model[i + 4] * pitchCos - model[i + 5] * pitchSin;
      normalZ = model[i + 4] * pitchSin + model[i + 5] * pitchCos;
    }
    const turningHead = !elf && height > 2.13;
    const c = turningHead ? headCos : bodyCos, s = turningHead ? headSin : bodySin;
    geometry.push(x + c * localX + s * localZ, lift + localY, z - s * localX + c * localZ,
      c * normalX + s * normalZ, normalY, -s * normalX + c * normalZ,
      model[i + 6], model[i + 7], model[i + 8]);
  }
}
const spots=[[-15.35,-3.15],[-7.95,-2.75],[-2.9,-4.2],[3.9,-2.0],[8.4,-3.6],[15.1,-3.1],[-9.0,10.4],[1.5,11.15],[10.1,11.6]],names=['Christmas lounge','Gingerbread kitchen','Present workshop','Christmas hallway','Christmas dining room','Fireside library','Toy bedroom','Bubble bathroom'],items=['Wrap the Christmas tree in toilet roll','Give the cocoa a moustache','Stack the gingerbread gang','Turn the milk elf-green','Wrap a giant sock','Give the teddy a crown','Build a wobbly biscuit tower','Stack the storybooks sideways','Give the toy bunny a Santa hat'];
function prop(index,done){let level=Math.floor(index/2),i=index%2;let [x,z]=spots[index];group(x,0,z,0,1,()=>{tube(0,.015,0,1.03,1.03,.018,done?'#719989':'#f3ce74',32);tube(0,.038,0,.88,.88,.015,done?'#557a68':'#ae714e',32);if(level===0&&!i){group(0,0,0,0,.46,()=>tree(0,0));if(done)for(let k of [-1,1]){box(k*.39,.79,.30,.23,.37,.16,red);box(k*.39+.07,.65,.31,.35,.16,.16,cream)}}else if(level===0){tube(0,.06,0,.46,.49,.66,'#e7987f');tube(0,.73,0,.42,.42,.04,wood);box(.51,.44,0,.24,.30,.16,cream);if(done)box(0,.5,.46,.50,.1,.06,ink)}else if(level===1&&!i){for(let j=0;j<(done?4:1);j++){tube(0,.08+j*.21,0,.49,.47,.20,'#c77c40',8);for(let k of [-1,1])box(k*.18,.29+j*.21,.04,.09,.03,.09,ink)}}else if(level===1){tube(0,.06,0,.38,.38,.77,done?'#82dc75':cream);tube(0,.83,0,.38,.20,.24,done?'#82dc75':cream);tube(0,1.07,0,.22,.22,.13,red)}else if(!i){if(done)present(0,0,red,.86);else{box(0,.33,0,.40,.6,.29,cream);box(.17,.15,0,.70,.22,.29,red)}}else{tube(0,.06,0,.35,.36,.52,wood);tube(0,.57,0,.37,.35,.38,'#c38c61');for(let k of [-1,1]){tube(k*.30,.80,0,.13,.12,.19,wood);box(k*.12,.78,.33,.07,.07,.05,ink)}if(done)tube(0,.96,0,.32,.41,.25,gold,6)}})}
let walls=[],blocks=[],done=Array(9).fill(false),px=-12.05,pz=-.75,angle=Math.PI-.12,cx=px,cz=pz,time=0,lives=3,state='intro',near=-1,watch=false,moving=false,danger=0,keys=new Set(),touches=new Map(),guards=[],last=0,audio,audioOn=false,notice='',until=0;
function barrier(x,z,w,d,h,c,stone=true){box(x,h/2,z,w,h,d,c);if(stone)walls.push([x,z,w,d]);box(x,h+.045,z,w+.055,.09,d+.055,'#c09c70')}
function rug(x,z,w,d,c){box(x,.023,z,w,.044,d,gold);box(x,.053,z,w-.16,.023,d-.16,c);for(let k=-1;k<=1;k++)group(x+k*w*.26,.073,z,Math.PI/4,1,()=>box(0,0,0,.28,.01,.28,cream))}
function chair(x,z,a,c){group(x,0,z,a,1,()=>{for(let i of [-1,1])for(let k of [-1,1])box(i*.48,.43,k*.40,.14,.86,.14,wood);box(0,.89,0,1.22,.22,1.12,c);box(0,1.5,-.50,1.2,1.19,.17,c);box(0,2.12,-.5,1.34,.12,.22,gold)});blocks.push([x,z,1.15,1.05,1])}
function table(x,z){box(x,1.38,z,4.5,.23,1.92,wood);box(x,1.52,z,.85,.06,2.01,red);for(let a of [-1,1])for(let b of [-1,1])box(x+1.84*a,.69,z+.72*b,.22,1.38,.22,wood);for(let k of [-1,0,1]){tube(x+k*1.5,1.505,z,.36,.36,.04,cream);tube(x+k*1.5+.39,1.52,z-.37,.11,.115,.27,'#90b2ab')}blocks.push([x,z,4.5,1.92,1.495])}
function wing(){box(0,-.31,10.12,36.5,.6,9.3,wood);for(let j=0;j<17;j++)for(let i=0;i<12;i++)box(-16.5+i*3,-.055,5.72+j*.55,2.989,.1,.54,['#c69770','#cfa477','#b88a69'][(i+j)%3]);
for(let r=0;r<3;r++){let x=(r-1)*12,c=['#ab7668','#778a76','#8292a5'][r];for(let k of [-1,1]){barrier(x+k*3.7,5.6,4.60,.23,.65,c);box(x+k*1.38,.55,5.6,.24,1.1,.33,cream)}rug(x,10.2,7.8,4.0,['#9c5548','#617a6a','#72829e'][r])}
for(let x of [-6,6]){barrier(x,7.54,.25,3.82,1.05,'#829485');barrier(x,13.07,.25,3.18,.8,'#829485')}barrier(0,14.72,36.4,.22,.38,wood);for(let x of [-18.08,18.08])barrier(x,10.1,.22,9.28,.58,pine);
table(-12.9,9.55);chair(-12.9,8.0,0,'#a15b51');chair(-14.5,11.0,Math.PI,'#a15b51');chair(-11.3,11,Math.PI,'#a15b51');
chair(-3.7,8.0,.88,'#4e766f');for(let k=0;k<2;k++){let x=1.4+k*1.77;box(x,1.07,6.33,1.75,2.14,.72,wood);for(let j=0;j<3;j++){for(let i=0;i<6;i++){let height=.32+(i%3)*.075;box(x-.68+i*.265,.20+j*.64+height/2,6.73,.18,height,.29,[red,pine,gold,'#58808f'][((i+j+k)%4)])}box(x,.13+j*.64,6.66,1.74,.08,.58,cream)}}blocks.push([2.25,6.45,3.55,1.0]);
box(14,.43,9.2,3.4,.72,4.8,wood);box(14,.90,9.2,3.35,.32,4.75,cream);box(14,1.08,9.73,3.41,.16,3.52,'#977b9d');box(14,1.35,6.91,3.5,1.45,.26,wood);for(let k of [-1,1])egg(14+k*.78,1.18,7.48,.64,.15,.41,cream);blocks.push([14,9.2,3.45,4.85,1.16]);box(16.6,.66,7.62,1.10,1.3,1.15,wood);tube(16.6,1.32,7.62,.13,.13,.55,gold);tube(16.6,1.85,7.62,.43,.26,.54,'#edc98e');
group(-3.7,1.39,8,.88,1,()=>{box(-.22,0,.53,.43,.10,.58,red);box(.22,0,.53,.43,.10,.58,red);box(-.22,.069,.53,.39,.05,.52,cream);box(.22,.069,.53,.39,.05,.52,cream)});group(-8.4,1.12,-5,0,1,()=>{tube(.52,0,.28,.13,.145,.27,'#de926c');tube(.52,.273,.28,.117,.117,.01,wood)});chair(1.85,-4.07,.74,'#995f4f');chair(12.0,-3.98,-.38,'#739284');
}
function extraProp(i,finished){let [x,z]=spots[i];group(x,0,z,0,1,()=>{tube(0,.016,0,.84,.84,.023,finished?'#699779':gold,24);tube(0,.046,0,.73,.73,.024,'#ab785a',24);
if(i===6){tube(0,.08,0,.50,.46,.08,cream);for(let j=0;j<(finished?7:2);j++)tube((j%2)*.05,.16+j*.12,0,.37,.37,.10,'#c78850',12)}else if(i===7){for(let j=0;j<(finished?5:2);j++)group(.04*j,.1+j*.22,0,j*.23,1,()=>{box(0,.08,0,.91,.16,.57,cream);box(0,.19,0,.96,.06,.61,[pine,red,'#518ca0'][j%3])})}else{egg(0,.30,0,.47,.21,.27,cream);egg(.30,.53,0,.23,.25,.23,cream);for(let k of [-1,1])egg(.31+k*.12,.78,-.04,.082,.23,.083,cream);egg(.32,.54,.21,.065,.05,.04,'#ed9998');if(finished){tube(.30,.70,.03,.29,.02,.45,red,10);egg(.3,1.17,.03,.07,.07,.07,cream)}}})}

function interior(){
const cw='#739082',trim='#b59b7b',ceil='#e8d6b4';box(0,5.72,4.02,36.5,.16,21.3,ceil);
for(let x of [-18.1]){box(x,2.83,4.05,.22,5.64,21.4,cw);box(x-(x>0?.13:-.13),.19,4.05,.10,.35,21.2,cream)}
box(0,2.83,14.78,36,.1+5.54,.16,'#a6a28e');box(0,4.66,-6.52,36,1.95,.24,'#668777');
for(let row of [.95,5.6])for(let mid of [-12,0,12]){let col=row===.95?'#71988c':'#9e9f8d';for(let k of [-1,1]){box(mid+k*3.68,2.83,row,4.62,5.64,.24,col);box(mid+k*1.41,1.82,row,.14,3.65,.31,trim);box(mid+k*3.72,.17,row,4.47,.30,.29,cream)}box(mid,4.66,row,2.8,1.98,.24,col);box(mid,3.64,row,2.94,.18,.35,trim)}
for(let xx of [-6,6])for(let [z,dep] of [[-5.15,2.65],[-.54,2.83],[7.54,3.82],[13.07,3.18]])box(xx,2.83,z,.24,5.64,dep,'#809588');
for(let x of [-12,0,12])for(let z of [-2.9,3.1,10.4]){tube(x,5.18,z,.04,.04,.48,wood,8);tube(x,4.96,z,.45,.20,.24,'#ceb177',16);tube(x,4.92,z,.37,.37,.05,'#fff0ba',16)}for(let i=-2;i<=2;i++)box(i*8,5.52,4,.16,.19,21.22,trim)
}

function makeRoom(){geometry=[];M=I();walls=[];blocks=[];if(chapter){buildExtra()}else{box(0,-.31,-.5,36.5,.6,12.3,wood);
for(let j=0;j<22;j++){let z=-6.22+j*.55;for(let i=0;i<12;i++)box(-16.5+i*3,-.055,z,2.99,.1,.541,['#c39570','#cc9d75','#bd8c63','#d2a77f'][(j*7+i*3)%4])}
for(let i=0;i<3;i++){let x=(i-1)*12,c=['#628b73','#87a5a2','#809376'][i];barrier(x,-6.53,12,.23,3.85,c);for(let j=-5;j<=5;j++){box(x+j,1.96,-6.38,.025,3.7,.025,'#a1b49b')}box(x,.64,-6.29,12,1.28,.18,'#52786c');box(x,1.30,-6.25,12,.11,.24,cream);
group(x,0,-1.4,0,.9,()=>window3(0));for(let j=-5;j<=5;j++){let y=3.72-.16*Math.cos(j*.7);box(x+j,y,-6.25,.12,.17,.13,[gold,'#fb8b80',cream][(j+6)%3])}
// Low cutaway wall and a trimmed doorway on the hall side of each room.
for(let k of [-1,1]){barrier(x+k*3.66,.95,4.68,.25,.61,c);box(x+k*1.34,.63,.95,.25,1.26,.36,wood);tube(x+k*1.34,1.26,.95,.14,.08,.13,gold)}rug(x,-2.5,6.1,3.1,['#a84f4f','#79968b','#9a7861'][i])}
for(let x of [-6,6]){barrier(x,-5.14,.27,2.56,1.35,'#7c9789');barrier(x,-.54,.27,2.83,.9,'#7c9789')}
barrier(-18.08,-.5,.21,12,.52,pine);
group(-11.9,0,-1.6,0,1,()=>hearth(1));group(-8.05,0,-2.28,0,.87,()=>couch(0));tree(-16.45,-5.12);blocks.push([-10.9,-5.53,3.4,1.5],[-8.05,-5.1,3,1.25,0.94],[-16.45,-5.12,1.65,1.5]);
for(let i=0;i<6;i++){let x=-4.7+i*1.84;box(x,.62,-5.69,1.79,1.24,1.20,i===2?'#516477':'#ae5a51');box(x,1.31,-5.69,1.84,.15,1.36,cream);box(x,.99,-5.05,.32,.06,.075,gold);if(i===2)for(let k of [-1,1])tube(x+k*.39,1.39,-5.69,.22,.22,.04,ink);if(i===4||i===5)tube(x,1.4,-5.6,.24,.24,.49,i===4?pine:red)}blocks.push([0,-5.7,11,1.4,1.385]);
for(let i=0;i<6;i++)present(7.1+i%3*.79,-5.74+Math.floor(i/3)*.85,[red,pine,gold][i%3],.65+i%2*.23);
box(14,.94,-5.47,4,.25,1.4,wood);for(let k of [-1,1])box(14+k*1.64,.45,-5.45,.24,.9,1.06,wood);group(14.3,1.05,-5.4,0,.85,()=>present(0,0,pine));blocks.push([14,-5.47,4,1.4,1.065],[8.0,-5.3,2.5,1.55]);
rug(0,3.12,32.8,1.94,'#a55750');for(let j=-15;j<16;j+=3)group(j,.08,3.12,Math.PI/4,1,()=>box(0,0,0,.26,.014,.26,gold));wing();interior();bathroom();supplyProps();treePrank();for(const [x,z] of landedRolls)toiletRoll(x,surfaceAt(x,z)+.1,z,.46);for(let i=1;i<9;i++)i<6?prop(i,done[i]):extraProp(i,done[i]);}
STATIC=geometry.length/9;if(!gl){back=geometry;cached=null}else{gl.bindBuffer(gl.ARRAY_BUFFER,staticBuffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(geometry),gl.STATIC_DRAW)}geometry=[]}
function region(x,z){if(chapter)return x<0?0:1;if(x>18&&z<.95)return 7;let col=Math.max(0,Math.min(2,Math.floor((x+18)/12)));return z>5.6?4+col:z>1?3:col}
function surfaceAt(x,z){
  let height=0;
  for(const [cx,cz,w,d,top] of blocks){
    if(top&&Math.abs(x-cx)<=w/2&&Math.abs(z-cz)<=d/2)height=Math.max(height,top);
  }
  return height;
}
function blocked(x,z,height=0){if(chapter&&(Math.abs(x)>11.7||z< -6.1||z>5.1))return true;if(x< -17.65||x>25.65||z< -6.1||z>14.3||(x>17.65&&z>5.22))return true;return walls.concat(blocks).some(([a,b,w,d,top])=>!(top&&height>=top-.001)&&Math.abs(x-a)<w/2+(top ? 0 : .22)&&Math.abs(z-b)<d/2+(top ? 0 : .22))}
// Sight rays and the visible fan stop at the same house partitions.
function ray(g,a){let dx=Math.sin(a),dz=Math.cos(a),r=6.8;for(let [x,z,w,d] of walls.concat(blocks)){if(Math.abs(g.x-x)<=w/2+.04&&Math.abs(g.z-z)<=d/2+.04)continue;if(x===-12.9&&z===9.55)continue;let u=(x-w/2-g.x)/(dx||1e-8),v=(x+w/2-g.x)/(dx||1e-8),j=(z-d/2-g.z)/(dz||1e-8),k=(z+d/2-g.z)/(dz||1e-8),entry=Math.max(Math.min(u,v),Math.min(j,k),0),out=Math.min(Math.max(u,v),Math.max(j,k));if(out>=entry)r=Math.min(r,entry)}return r}
const seats=[[-8.4,-5.00,0],[1.85,-4.07,.74]];
// Routes use the openings between the lounge, kitchen, hall, bedroom and bathroom.
const houseRoutines = [0,1].map(i => {
  const seat = seats[i].slice(0,2), door = i ? 0 : -12;
  const aisle = [seat, [seat[0],-2.7], [door,-1.3], [door,3.1]];
  const bedside = [12,8.0+i*.7], pillowX=14+(i?.78:-.78);
  const bedRoute = [...aisle, [12,3.1], bedside, [pillowX,9.5]];
  const toiletRoute = [[pillowX,9.5], bedside,[12,3.1],[22,3.1],[22,-2.5],[19.6,-4.1]];
  const stroll = [...aisle, [i?5:-5,3.1]];
  const events=[];
  let clock=0;
  function hold(kind,seconds,point,body=0){
    events.push({kind,start:clock,end:clock+seconds,point,body});clock+=seconds;
  }
  function walk(points){
    for(let j=1;j<points.length;j++){
      const [x,z]=points[j-1],dx=points[j][0]-x,dz=points[j][1]-z;
      const duration=Math.hypot(dx,dz)/2.1;
      events.push({kind:'walk',start:clock,end:clock+duration,point:[x,z],dx,dz,body:Math.atan2(dx,dz)});
      clock+=duration;
    }
  }
  hold('sit',i?16:7,seat,seats[i][2]);
  walk(stroll);hold('stand',3,stroll.at(-1),i?-1.57:1.57);walk([...stroll].reverse());
  hold('sit',8,seat,seats[i][2]);walk(bedRoute);
  hold('sleep',(i?118:82)-clock,bedRoute.at(-1));
  walk(toiletRoute);hold('bath',5,toiletRoute.at(-1),Math.PI);
  walk([...toiletRoute].reverse());hold('sleep',170-clock,bedRoute.at(-1));
  return events;
});
function resident(t,i){
  if(chapter){
    const cycle=t%28;
    if(cycle<8)return seated(t,i);
    const u=(cycle-8)/20;
    const x=-4+2.2*Math.sin(u*2*Math.PI),z=-4.3+6*Math.sin(u*Math.PI);
    const body=Math.atan2(4.4*Math.cos(u*2*Math.PI),6*Math.cos(u*Math.PI));
    return {x,z,body,a:body,look:0,i,walk:true,standing:true};
  }
  const routine=houseRoutines[i], evening=routine.find(e=>e.kind==='sleep').start;
  // After the evening, repeat from the common sleeping period.
  const clock=t<170?t:65+(t-170)%105;
  const e=routine.find(step=>clock<step.end)||routine.at(-1);
  if(e.kind==='sit')return seated(t,i);
  const walking=e.kind==='walk', u=walking?(clock-e.start)/(e.end-e.start):0;
  return {x:e.point[0]+(walking?e.dx*u:0),z:e.point[1]+(walking?e.dz*u:0),
    body:e.body,a:e.body,look:0,i,walk:walking,sleep:e.kind==='sleep',
    standing:e.kind!=='sleep',bathTrip:clock>evening&&e.kind!=='sleep'};
}
function seated(t,i){let [x,z,body]=seats[i],u=(t*.60+i*1.71)%(2*Math.PI),look=1.12*Math.tanh(2.4*Math.sin(u));return{x,z,body,a:body+look,look,i:i%2,walk:false}}
// The puppy is a playful companion, independent of the human sight checks.
const puppyHome=[-12,3.1];
const puppy={x:puppyHome[0],z:puppyHome[1],a:Math.PI,mode:'idle',timer:0,cooldown:0,trail:[],moving:false};
function resetPuppy(){
  Object.assign(puppy,{x:puppyHome[0],z:puppyHome[1],a:Math.PI,mode:'idle',timer:0,cooldown:0,trail:[],moving:false});
}
function puppyCanSee(){
  const dx=px-puppy.x,dz=pz-puppy.z,d=Math.hypot(dx,dz);
  if(d>6||altitude>1.3)return false;
  for(let i=.2;i<d;i+=.2)if(blocked(puppy.x+dx*i/d,puppy.z+dz*i/d))return false;
  return true;
}
function puppyStep(x,z,speed,dt){
  const dx=x-puppy.x,dz=z-puppy.z,d=Math.hypot(dx,dz);
  if(d<.025)return true;
  puppy.a=Math.atan2(dx,dz);
  const step=Math.min(d,speed*dt),nx=puppy.x+dx/d*step,nz=puppy.z+dz/d*step;
  if(blocked(nx,nz))return false;
  puppy.x=nx;puppy.z=nz;puppy.moving=true;
  return d<=step+.025;
}
function updatePuppy(dt){
  puppy.moving=false;
  if(chapter!==0)return;
  puppy.cooldown=Math.max(0,puppy.cooldown-dt);
  if(puppy.mode==='idle'){
    if(!puppy.cooldown&&puppyCanSee()){
      puppy.mode='chase';puppy.timer=4;puppy.trail=[[puppy.x,puppy.z]];
      tone(420,.12);
    }
    return;
  }
  if(puppy.mode==='chase'){
    puppy.timer-=dt;
    if(puppy.timer<=0){puppy.mode='return';return}
    const dx=px-puppy.x,dz=pz-puppy.z,d=Math.hypot(dx,dz);
    if(d>.85&&puppyCanSee()){
      const before=[puppy.x,puppy.z];
      puppyStep(px-dx/d*.8,pz-dz/d*.8,3.7,dt);
      if(puppy.moving)puppy.trail.push(before);
    }
    return;
  }
  const next=puppy.trail.at(-1);
  if(next&&puppyStep(...next,2.5,dt))puppy.trail.pop();
  if(!puppy.trail.length){puppy.mode='idle';puppy.cooldown=9;puppy.a=Math.PI}
}
function drawPuppy(t){
  if(chapter!==0)return;
  const stride=puppy.moving?Math.sin(t*17):0;
  group(puppy.x,.04,puppy.z,puppy.a,1,()=>{
    const fur='#b77a48',dark='#754629',ivory='#f5dfbb';
    egg(0,.40,-.07,.24,.24,.43,fur);
    egg(0,.44,.18,.20,.23,.23,ivory);
    for(const side of [-1,1])for(const front of [-1,1]){
      const swing=side*front*stride*.12,z=front*.25+swing;
      egg(side*.16,.20,z,.085,.19,.09,fur,8,6);
      egg(side*.16,.075,z+.05,.10,.075,.12,ivory,8,5);
    }
    egg(0,.69,.30,.25,.25,.24,fur);
    for(const side of [-1,1]){
      egg(side*.22,.59,.27,.095,.20,.13,dark);
      egg(side*.105,.74,.49,.043,.049,.025,ink,8,6);
      egg(side*.105-.012,.755,.512,.012,.014,.009,'#ffffff',6,4);
    }
    egg(0,.59,.50,.16,.12,.14,ivory);
    egg(0,.64,.62,.084,.055,.045,ink);
    egg(0,.52,.56,.054,.056,.028,'#e57e87',8,6);
    tube(0,.51,.24,.185,.185,.075,red,12);
    egg(0,.52,.42,.065,.065,.035,gold,8,6);
    const wag=Math.sin(t*(puppy.mode==='chase'?19:9))*.19;
    egg(wag*.45,.53,-.45,.085,.10,.17,fur,8,6);
    egg(wag,.66,-.56,.085,.16,.09,fur,8,6);
  });
}
function visible(g){if(g.sleep)return false;let dx=px-g.x,dz=pz-g.z,r=Math.hypot(dx,dz),a=Math.atan2(dx,dz);return r<ray(g,a)&&Math.cos(a-g.a)>Math.cos(.58)}
function tone(f,d=.12){if(!audioOn||!audio)return;let o=audio.createOscillator(),g=audio.createGain();o.frequency.value=f;g.gain.setValueAtTime(.1,audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+d);o.connect(g);g.connect(audio.destination);o.start();o.stop(audio.currentTime+d)}
$('sound').onclick=()=>{audioOn=!audioOn;if(audioOn)try{audio=audio||new(window.AudioContext||window.webkitAudioContext)();audio.resume();tone(660)}catch{audioOn=false}$('sound').textContent='Sound '+(audioOn?'on':'off')};
function set(k,s){if($(k).textContent!==s)$(k).textContent=s}function closest(){let best=-1,min=Infinity;spots.forEach(([x,z],i)=>{let d=Math.hypot(px-x,pz-z);if(!done[i]&&d<min){min=d;best=i}});return best}
function refresh(){if($('puppyStatus')){const chasing=!chapter&&puppy.mode==='chase';$('puppyStatus').hidden=!chasing;if(chasing)set('puppyStatus','🐾 Puppy wants to play!')}if($('houseActivity')){
  const status=!chapter&&guards.length?(guards.every(g=>g.sleep)?'Everyone’s asleep':guards.some(g=>g.bathTrip)?'Someone’s up for the bathroom':''):'';
  set('houseActivity',status);$('houseActivity').hidden=!status;
}if($('hover')){const flying=hoverToggle||keys.has(' ');$('hover').disabled=state!=='play';$('hover').setAttribute('aria-pressed',String(flying));set('hoverText',flying?'Land':'Fly')}if ($('tossRoll')) {
  $('tossRoll').hidden = chapter !== 0 || !bag[0] || state !== 'play';
  $('tossRoll').disabled = watch;
  set('tossRoll', 'Toss roll · ' + bag[0]);
}set('points',points()+' pts');$('closetBtn').disabled=!['play','intro'].includes(state);$('winCloset').hidden=state!=='win';let r=region(px,pz),c=closest();$('warning').hidden=!(watch&&state==='play');if(watch)set('warning',moving?'Freeze! Let go of the controls':'Frozen · You’re safe');set('room',names[r]);set('count',done.filter(Boolean).length+' / '+done.length+' pranks');set('hudScore',points()+' pts');set('hudLevel',chapterNames[chapter]);$('levelBtn').hidden=!homeClear();$('levelBtn').disabled=!['play','intro'].includes(state);set('hearts','♥'.repeat(lives)+'♡'.repeat(3-lives));$('pause').disabled=state!=='play';let needs=near>=0?required[near]:-1,usable=pickup>=0||(needs>=0&&bag[needs]>0);$('act').disabled=state!=='intro'&&(state!=='play'||watch||!usable);set('act',state==='intro'?(resumed?'Continue sneaking':'Start sneaking'):pickup>=0?'Collect '+supplies[pickup].name.toLowerCase():near>=0&&usable?(!chapter&&near===0?'Fire toilet roll':'Use '+supplies[needs].name.toLowerCase()):near>=0?'Item needed':'Find supplies');set('bagBtn','🎒 Backpack · '+bag.reduce((a,b)=>a+b,0));$('bagBtn').disabled=state!=='play';
set('hint',state==='stream'?(shot?.free?'Whoooosh!':'Whoooosh! Decorating the tree…'):state==='flight'?'Flying to '+names[flight.room]+'…':state==='intro'?(resumed?'Welcome back! Your backpack, pranks and outfits are saved.':'Earn 100 points for each new prank. Start with a toilet roll from the bathroom.'):watch?'Freeze! A human is looking your way.':pickup>=0?'Collect '+supplies[pickup].name.toLowerCase()+' for your backpack.':near>=0&&!usable?'You need '+supplies[needs].name.toLowerCase()+'. Find it in the '+supplies[needs].room.toLowerCase()+'.':near>=0?items[near]:time<until?notice:chapter>=2?'Explore both rooms. Find the pranks in any order!':!chapter&&!taken[0]?'Walk or fly to the bathroom. Look for the rolls on the mint circle.':!chapter&&!done[0]?'Return to the Christmas tree in the lounge and fire your roll.':c>=0?(bag[required[c]]?items[c]:'Collect '+supplies[required[c]].name.toLowerCase()+' in the '+supplies[required[c]].room.toLowerCase()+'.'):'Mischief managed!');
$('fly').disabled=state!=='play'||watch;$('fly').title=watch?'Wait until nobody is looking':'Choose a room';let map=$('map');map.querySelector('#you').setAttribute('transform','translate('+(chapter?5+(px+12)*6.25:5+(px+18)*3.5)+' '+(chapter?5+(pz+6.5)*6:5+(pz+6.5)*3.5)+') rotate('+yaw*180/Math.PI+')');}
function modal(s,h,d,b){state=s;moving=false;keys.clear();touches.clear();resetStick();set('title',h);set('desc',d);set('next',b);$('veil').hidden=false;$('next').focus();refresh()}
function play(){state='play';$('veil').hidden=true;keys.clear();touches.clear();resetStick();$('act').blur();refresh()}
function restart(full){resetPuppy();altitude=0;hoverToggle=false;if(full){done.fill(false);bag.fill(0);taken.fill(false);lives=3}pickup=-1;shot=null;px=chapter?-5:-12.05;pz=chapter?2.9:-.75;cx=px;cz=pz;angle=Math.PI-.12;yaw=.12;pitch=-.31;arm=4.4;time=danger=until=0;watch=false;near=-1;makeRoom()}
function caught(){lives--;saveNight();tone(150,.3);modal(lives?'caught':'end',lives?'Quick, back to your spot!':'Oh, baubles!',lives?'A human spotted you moving. Start back at your level entrance. Your finished pranks are still there.':'Time for a breather. Your backpack, points and pranks are safe. Try again with three fresh hearts.',lives?'Try again':'Play again')}
function prank(){if(state==='intro'){if(done.every(Boolean)){completeLevel()}else play();return}if(state!=='play'||watch)return;findAction();if(pickup>=0){let i=pickup;bag[i]+=supplies[i].uses;taken[i]=true;notice=supplies[i].name+' packed!';until=time+3;pickup=-1;saveNight();tone(640,.18);makeRoom();findAction();refresh();return}if(near<0||bag[required[near]]<=0)return;let i=near;bag[required[i]]--;if(!chapter&&i===0){state='stream';keys.clear();touches.clear();resetStick();let a=Math.atan2(-16.45-px,-5.12-pz);angle=a;yaw=Math.PI-a;pitch=-.31;shot={t:0,origin:[px+Math.cos(a)*.18+.16*Math.sin(a),.72,pz-.18*Math.sin(a)+.16*Math.cos(a)]};tone(900,.18);refresh()}else finishPrank(i)}
$('act').onclick=prank;$('next').onclick=()=>{if(state==='win'){openLevels();return}if(state==='end')lives=3;if(state!=='paused'){restart(state==='win');saveNight()}play()};function pause(){if(state==='play')modal('paused','Quiet as a toy','The house will wait for you.','Keep sneaking')};$('pause').onclick=pause;window.onblur=pause;document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
let joyX=0,joyY=0,joyId=null;const stick=$('stick'),thumb=$('thumb');
function resetStick(){joyX=joyY=0;joyId=null;thumb.style.transform='translate(-50%,-50%)'}
function positionStick(e){let r=stick.getBoundingClientRect(),x=(e.clientX-r.left-r.width/2)/(r.width*.32),y=(e.clientY-r.top-r.height/2)/(r.height*.32),m=Math.hypot(x,y);joyX=m<.13?0:x/Math.max(1,m);joyY=m<.13?0:y/Math.max(1,m);thumb.style.transform='translate(calc(-50% + '+joyX*27+'px),calc(-50% + '+joyY*27+'px))'}
stick.onpointerdown=e=>{if(state!=='play'||joyId!==null)return;e.preventDefault();joyId=e.pointerId;stick.setPointerCapture(joyId);positionStick(e)};stick.onpointermove=e=>{if(e.pointerId===joyId)positionStick(e)};stick.onpointerup=stick.onpointercancel=stick.onlostpointercapture=e=>{if(e.pointerId===joyId)resetStick()};

const valid=['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'];onkeydown=e=>{let k=e.key.toLowerCase();if(k==='f'&&state==='play'){openFlight();return}if(k==='b'&&state==='play'){openBag();return}if(k==='escape'){if(state==='levels'){closeLevels();return}if(state==='wardrobe'){closeWardrobe();return}if(state==='bag'){closeBag();return}if(state==='choose'){closeFlight();return}if(state==='paused')play();else pause();return}if(valid.includes(k)&&state==='play'){e.preventDefault();keys.add(k)}if(k==='e'&&state==='play'){e.preventDefault();if(!e.repeat)prank()}
if(k===' '&&state==='play'&&!(e.target?.matches?.('button:focus-visible'))){e.preventDefault();keys.add(' ')}};onkeyup=e=>keys.delete(e.key.toLowerCase());for(let b of document.querySelectorAll('[data-k]')){b.onpointerdown=e=>{e.preventDefault();if(state==='play'){b.setPointerCapture(e.pointerId);touches.set(e.pointerId,b.dataset.k)}};b.onlostpointercapture=b.onpointerup=b.onpointercancel=e=>touches.delete(e.pointerId)}
function update(dt){if(state==='play')time+=dt;guards=seats.map((_,i)=>resident(time,i));moving=false;if(state==='stream'){shot.t+=dt;if(shot.free){if(shot.t>=1.35)settleRoll();return}if(shot.t>=2.45){shot=null;state='play';finishPrank(0)}return}if(state==='flight'){advanceFlight(dt);return}if(state!=='play')return;const fromX=px,fromZ=pz;let down=(a,b)=>keys.has(a)||keys.has(b)||[...touches.values()].includes(a),side=+down('d','d')-down('a','a')+joyX,forward=+down('arrowup','w')-down('arrowdown','s')-joyY;yaw+=(+down('arrowright','arrowright')-down('arrowleft','arrowleft'))*dt*1.88;let dx=Math.sin(yaw)*forward+Math.cos(yaw)*side,dz=-Math.cos(yaw)*forward+Math.sin(yaw)*side,n=Math.hypot(dx,dz);if(n){let speed=(3.15+altitude*.8)*Math.min(1,n);let x=px+dx/n*dt*speed,z=pz+dz/n*dt*speed,ox=px,oz=pz;if(!blocked(x,pz,altitude))px=x;if(!blocked(px,z,altitude))pz=z;moving=Math.hypot(ox-px,oz-pz)>.0001;if(moving){let turn=Math.atan2(dx,dz)-angle;angle+=Math.atan2(Math.sin(turn),Math.cos(turn))*(1-Math.exp(-16*dt))}}moving=updateHover(dt,fromX,fromZ)||moving;updatePuppy(dt);watch=guards.some(visible);danger=watch&&moving?danger+dt:0;if(danger>.9){caught();return}findAction();cx+=(px-cx)*(1-Math.exp(-5*dt));cz+=(pz-cz)*(1-Math.exp(-5*dt));refresh()}
// Perspective projection shared by the GPU and the software fallback.
let yaw=.12,pitch=-.31,drag=null,lastCam='',imageBuf,zbuf,baseImage,baseDepth,cam;
const nearClip=.065,farClip=90;
function look(dx,dy){yaw+=dx;pitch=Math.max(-.93,Math.min(-.10,pitch+dy))}
can.onpointerdown=e=>{if((state!=='play'&&state!=='intro')||drag)return;e.preventDefault();can.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,y:e.clientY}};
can.onpointermove=e=>{if(!drag||drag.id!==e.pointerId||!['play','intro'].includes(state))return;let gain=3.4/Math.max(360,can.clientWidth);look((e.clientX-drag.x)*gain,(drag.y-e.clientY)*gain);drag.x=e.clientX;drag.y=e.clientY};
can.onpointerup=can.onpointercancel=can.onlostpointercapture=e=>{if(drag&&drag.id===e.pointerId)drag=null};
function cameraRay(origin,dir,limit){
function clip(x,y,z,w,h,d){let low=0,high=limit;for(let k=0;k<3;k++){let mid=[x,y,z][k],half=[w,h,d][k]/2+.075,off=mid-origin[k],vel=dir[k];if(Math.abs(vel)<1e-7){if(Math.abs(off)>half)return;continue}let l=(off-half)/vel,r=(off+half)/vel;if(l>r)[l,r]=[r,l];low=Math.max(low,l);high=Math.min(high,r);if(low>high)return}if(high>=0)limit=Math.min(limit,Math.max(.04,low-.04))}
for(let [x,z,w,d] of walls)clip(x,2.82,z,w,5.64,d);for(let [x,z,w,d] of blocks)clip(x,1.0,z,w,2,d);
if(!chapter)for(let x of [-12,0,12])for(let z of [.95,5.6])clip(x,4.66,z,2.82,1.98,.25);return limit}
let arm=4.4;
function setupCamera(w,h,dt=.04){
let sy=Math.sin(yaw),cy=Math.cos(yaw),anchor=[px,1.18+altitude,pz],upAngle=-pitch,dir=[-sy*Math.cos(upAngle),Math.sin(upAngle),cy*Math.cos(upAngle)],free=cameraRay(anchor,dir,4.4);
arm=free<arm?free:arm+(free-arm)*(1-Math.exp(-6*dt));if(Math.abs(arm-free)<.001)arm=free;let eye=anchor.map((v,i)=>v+dir[i]*arm);
// Lift the camera when a wall is directly behind Elfie so his hat stays in frame.
let raise=Math.max(0,2.5-arm)*1.00;eye[1]+=Math.min(raise,cameraRay(eye,[0,1,0],Math.max(0,5.40-eye[1])));
let target=[px+sy*.4,1.17+altitude,pz-cy*.4],front=norm(sub(target,eye)),right=[cy,0,sy],up=norm(cross(right,front)),fx=1/Math.tan(52*Math.PI/180),fy=fx*w/h;return{eye,right,up,front,fx,fy}}
function bind(buffer){gl.bindBuffer(gl.ARRAY_BUFFER,buffer);['pos','nor','col'].forEach((s,i)=>gl.vertexAttribPointer(gl.getAttribLocation(p,s),3,gl.FLOAT,false,36,i*12))}
function matrix(c){let {eye,right:r,up:u,front:f,fx,fy}=c,az=(farClip+nearClip)/(farClip-nearClip),bz=-2*nearClip*farClip/(farClip-nearClip),v=[];for(let i=0;i<3;i++)v.push(r[i]*fx,u[i]*fy,az*f[i],f[i]);v.push(-dot(r,eye)*fx,-dot(u,eye)*fy,bz-az*dot(f,eye),-dot(f,eye),);return new Float32Array(v)}
function render(ts){if(ts-last<(gl?22:46)){requestAnimationFrame(render);return}let dt=Math.min(.09,(ts-last)/1000||0);last=ts;updateFlightDust(dt);update(dt);let w=gl?Math.round(can.clientWidth*Math.min(devicePixelRatio||1,1.4)):Math.min(710,Math.round(can.clientWidth)),h=Math.round(w*.50);if(can.width!==w||can.height!==h){can.width=w;can.height=h}cam=setupCamera(w,h,dt);
if(gl){gl.viewport(0,0,w,h);gl.clearColor(.14,.23,.24,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.uniformMatrix4fv(vpLoc,false,matrix(cam));bind(staticBuffer);gl.drawArrays(gl.TRIANGLES,0,STATIC)}
geometry=[];const liftAboveFloor=Math.max(0,altitude-surfaceAt(px,pz));tube(px,surfaceAt(px,pz)+.095,pz,.28,.28,.01,'#805f4d',16,.76);doll(px,pz,angle,true,moving && liftAboveFloor<.1,time,0,0,altitude,shot?.free?0:0.48*liftAboveFloor/1.75,Boolean(shot?.free));drawFlightDust();drawPuppy(time);for(let g of guards){if(Math.hypot(g.x-px,g.z-pz)>29)continue;if(!g.sleep){let edge=[];for(let i=0;i<=36;i++){let a=g.a-.58+1.16*i/36,r=ray(g,a);edge.push([g.x+Math.sin(a)*r,.096,g.z+Math.cos(a)*r])}for(let i=0;i<36;i++)tri([g.x,.096,g.z],edge[i],edge[i+1],'#ecc071')}if((g.x-px)*cam.front[0]+(g.z-pz)*cam.front[2]>-2.6)doll(g.x,g.z,g.body,false,g.walk,time,g.i,g.look,0,0,false,g.standing||g.sleep,g.sleep)}
spots.forEach(([x,z],i)=>{if(!done[i]&&(chapter<2||Math.hypot(x-px,z-pz)<4.5)&&!(i===0&&shot&&!shot.free))group(x,1.63+.08*Math.sin(ts*.002+i),z,-yaw,1,()=>{star(0,0,0,.205);tube(0,-.37,0,.015,.08,.14,gold,5)})});
supplies.forEach((v,i)=>{if(supplyAvailable(i)){let [x,z]=v.pos;group(x,1.63+.06*Math.sin(ts*.003),z,-yaw,1,()=>{tube(0,0,0,.19,.19,.17,'#8df4dd',6);tube(0,-.21,0,.015,.09,.12,'#baf8e6',5)})}});stream();if(gl){bind(buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(geometry),gl.DYNAMIC_DRAW);gl.drawArrays(gl.TRIANGLES,0,geometry.length/9)}else paint(w,h);
requestAnimationFrame(render)}
let cached=null;
function software(v,w,h,out,depth){let {eye:E,right:R,up:U,front:F,fx,fy}=cam;let A=new Float64Array(15),P=new Float64Array(15);
for(let i=0;i<v.length;i+=27){for(let k=0;k<3;k++){let j=i+9*k,l=k*3,x=v[j]-E[0],y=v[j+1]-E[1],z=v[j+2]-E[2];A[l]=x*R[0]+z*R[2];A[l+1]=x*U[0]+y*U[1]+z*U[2];A[l+2]=x*F[0]+y*F[1]+z*F[2]}
if(A[2]<nearClip&&A[5]<nearClip&&A[8]<nearClip)continue;
let n=0;for(let j=0;j<3;j++){let q=j*3,k=(j+2)%3*3,z=A[q+2],prev=A[k+2];if((z>=nearClip)!==(prev>=nearClip)){let t=(nearClip-prev)/(z-prev);P[n++]=A[k]+(A[q]-A[k])*t;P[n++]=A[k+1]+(A[q+1]-A[k+1])*t;P[n++]=nearClip}if(z>=nearClip){P[n++]=A[q];P[n++]=A[q+1];P[n++]=z}}
for(let j=0;j<n;j+=3){let iz=1/P[j+2];P[j]=(1+P[j]*fx*iz)*w*.5;P[j+1]=(1-P[j+1]*fy*iz)*h*.5;P[j+2]=iz}
let light=.7+.3*Math.max(0,(-.42*v[i+3]+v[i+4]+.68*v[i+5])/1.28),color=(255<<24)|((255*light*v[i+8])<<16)|((255*light*v[i+7])<<8)|(255*light*v[i+6]);
for(let j=3;j<n-3;j+=3){let x=P[0],y=P[1],z=P[2],a=P[j]-x,b=P[j+1]-y,c=P[j+3]-x,d=P[j+4]-y,det=a*d-b*c;if(Math.abs(det)<.0001)continue;let x0=Math.max(0,Math.floor(Math.min(x,x+a,x+c))),x1=Math.min(w-1,Math.ceil(Math.max(x,x+a,x+c))),y0=Math.max(0,Math.floor(Math.min(y,y+b,y+d))),y1=Math.min(h-1,Math.ceil(Math.max(y,y+b,y+d)));if(x1<x0||y1<y0)continue;let du=d/det,dv=-b/det,dz1=P[j+2]-z,dz2=P[j+5]-z;for(let iy=y0;iy<=y1;iy++){let py=iy+.5-y,px0=x0+.5-x,u=(px0*d-py*c)/det,t=(py*a-px0*b)/det,idx=iy*w+x0;for(let ix=x0;ix<=x1;ix++,idx++,u+=du,t+=dv){if(u<0||t<0||u+t>1)continue;let iz=z+u*dz1+t*dz2;if(iz>=depth[idx]){depth[idx]=iz;out[idx]=color}}}}}}
function paint(w,h){let signature=[w,h,...cam.eye,...cam.front].join('|');if(!imageBuf||imageBuf.width!==w||imageBuf.height!==h){imageBuf=ctx.createImageData(w,h);zbuf=new Float32Array(w*h);baseImage=new Uint32Array(w*h);baseDepth=new Float32Array(w*h)}if(!cached||signature!==lastCam){baseImage.fill(0xff3e3930);baseDepth.fill(0);software(back,w,h,baseImage,baseDepth);cached=true;lastCam=signature}let target=new Uint32Array(imageBuf.data.buffer);target.set(baseImage);zbuf.set(baseDepth);software(geometry,w,h,target,zbuf);ctx.putImageData(imageBuf,0,0)}
const supplies=[
 {name:'Toilet roll',room:'Bathroom',pos:[23.1,-1.65],uses:1,icon:'🧻',job:'Wrap the lounge tree, or tap Toss roll anywhere. Carry up to three and refill in the bathroom.'},
 {name:'Icing pen',room:'Kitchen',pos:[-4.3,-1.25],uses:3,icon:'🧁',job:'Draw on the cocoa, stick the gingerbread together and build a biscuit tower.'},
 {name:'Green food colouring',room:'Kitchen',pos:[2.9,-4.4],uses:1,icon:'🟢',job:'Turn the kitchen milk elf-green.'},
 {name:'Craft supplies',room:'Workshop',pos:[9.8,-1.7],uses:4,icon:'🎀',job:'Wrap the sock, crown the teddy, stick the books together and dress the bunny.'}
], required=[0,1,1,2,3,3,1,3,3],bag=[0,0,0,0],taken=[false,false,false,false];
let pickup=-1,shot=null;
let landedRolls=[];
function settleRoll(){
  const {x,z,dx,dz,distance}=shot;
  landedRolls.push([x+dx*distance,z+dz*distance]);
  shot=null;
  saveNight();
  makeRoom();
  play();
}
function bathroom(){
box(22,-.26,-.4,8,.5,12.1,wood);
for(let i=0;i<8;i++)for(let j=0;j<12;j++)box(18.48+i,-.05,-6.0+j,.973,.09,.973,(i+j)%2?'#acd2cb':'#deead7');
for(let [x,z,w,d] of [[22,-6.5,8,.20],[26,-.45,.22,12.2],[22,5.59,8,.22],[18.05,-2.37,.22,8.24],[18.05,9.58,.22,10.28]]){barrier(x,z,w,d,5.64,'#87aaa4')}
box(18.05,4.66,3.10,.23,1.98,2.75,'#87aaa4');box(22,5.72,-.45,8,.16,12.2,'#e8d6b4');
for(let k of [-1,1])barrier(22+k*2.67,.95,2.68,.22,5.64,'#86aaa0');box(22,4.66,.95,2.7,1.98,.22,'#86aaa0');
box(23.95,.69,-5.55,2.65,1.38,1.15,'#688e83');box(23.95,1.43,-5.52,2.83,.14,1.28,cream);egg(23.95,1.54,-5.50,.68,.15,.45,'#f5eee2');box(23.95,2.78,-6.34,1.82,1.55,.11,wood);box(23.95,2.78,-6.25,1.63,1.37,.06,'#abcbd0');
box(19.58,1.15,-5.49,1.30,1.76,.46,'#eee8d2');tube(19.58,.02,-4.87,.37,.49,.78,'#e8e5d4',16,1.17);egg(19.58,.81,-4.76,.73,.24,.86,cream);egg(19.58,.98,-4.76,.47,.067,.58,'#a7c5bd');blocks.push([19.58,-5.05,1.50,1.75],[23.95,-5.55,2.70,1.22]);rug(22,-2.35,4.85,2.52,'#6eaaa4');
}
function toiletRoll(x,y,z,s=1){group(x,y,z,0,s,()=>{tube(0,0,0,.30,.30,.43,'#fffae7',18);tube(0,.433,0,.115,.115,.010,'#a58360',16);tube(0,.446,0,.071,.071,.006,'#5d5346',12);box(.278,.12,.02,.035,.33,.31,'#fff6df')})}
function supplyAvailable(i) {
  return chapter === 0 && i === 0 ? bag[0] < 3 : !taken[i];
}
function supplyProps(){supplies.forEach((v,i)=>{if(!supplyAvailable(i))return;let [x,z]=v.pos;group(x,0,z,0,1,()=>{tube(0,.03,0,.77,.77,.055,'#77bfb1',28);tube(0,.09,0,.65,.65,.04,'#396f6a',28);if(i===0){toiletRoll(-.22,.13,0);toiletRoll(.23,.13,.06);toiletRoll(.015,.57,.01,.83)}else if(i===1){for(let k=-1;k<2;k++){tube(k*.24,.13,0,.10,.11,.59,['#d58c72',cream,red][k+1]);tube(k*.24,.71,0,.11,0,.22,gold)}}else if(i===2){tube(0,.13,0,.23,.23,.43,'#54b86e');tube(0,.56,0,.22,.14,.13,'#54b86e');tube(0,.69,0,.14,.14,.13,cream)}else{box(0,.35,0,.80,.41,.65,red);box(0,.56,0,.86,.10,.70,cream);box(0,.62,0,.14,.06,.70,gold)}})})}
function wrapPoint(t){let a=-.2+t*Math.PI*5.5,y=1.05+t*2.57+.10*Math.sin(a*2),r=1.46-.93*t;return[-16.45+Math.sin(a)*r,y,-5.12+Math.cos(a)*r]}
function ribbon(fn,end,segments,half=.103){let a=fn(0);for(let j=1;j<=segments;j++){let t=end*j/segments,b=fn(t),q=[a[0],a[1]+half,a[2]],r=[a[0],a[1]-half,a[2]],u=[b[0],b[1]+half,b[2]],v=[b[0],b[1]-half,b[2]],c=j%11===0?'#dfdcca':'#fffbea';tri(q,r,u,c);tri(r,v,u,c);a=b}}
function treePrank(){let [x,z]=spots[0];tube(x,.03,z,.79,.79,.04,done[0]?'#719989':gold,32);tube(x,.078,z,.67,.67,.01,'#976f55',32);if(done[0])ribbon(wrapPoint,1,120)}
function tossRoll() {
  if (state !== 'play' || watch || chapter !== 0 || bag[0] < 1) return;
  angle = Math.PI - yaw;
  const dx = Math.sin(angle), dz = Math.cos(angle);
  // Match the outstretched mitten in the half-scale elf model.
  const x = px + dz * .245 + dx * .34;
  const z = pz - dx * .245 + dz * .34;
  let distance = 0;
  while (distance < 10 && !blocked(x + dx*(distance+.125), z + dz*(distance+.125),altitude)) distance += .125;
  shot = {free:true, t:0, x, y:altitude+.785, z, dx, dz, distance};
  bag[0]--;
  state = 'stream';
  keys.clear();
  touches.clear();
  resetStick();
  saveNight();
  tone(760, .15);
  refresh();
}
if ($('tossRoll')) $('tossRoll').onclick = tossRoll;
function stream(){if(!shot)return;
if (shot.free) {
  const {t,x,y,z,dx,dz,distance} = shot;
  const tip = Math.min(distance, 21*t);
  const tail = Math.min(tip, Math.max(0,t-.72)*15);
  const point = u => {
    const d = tail + (tip-tail)*u;
    const curl = Math.min(1,d*2), phase = d*4.2-t*9;
    const side = .18*curl*Math.sin(phase)*(1-u);
    return [x+dx*d+dz*side, Math.max(.1+surfaceAt(x+dx*d,z+dz*d),y + .32*Math.sin(d*.4) + .15*curl*Math.cos(phase) - Math.max(0,t-.55)*3.6),z+dz*d-dx*side];
  };
  // Give the strip a twisting face that reads from the chase camera.
  let lastLeft, lastRight;
  for(let i=0;i<=48;i++){
    const u=i/48, p=point(u), twist=(tail+(tip-tail)*u)*2.6-t*6;
    const width=.14*Math.cos(twist), rise=.14*Math.sin(twist);
    const left=[p[0]-dz*width,p[1]-rise,p[2]+dx*width];
    const right=[p[0]+dz*width,p[1]+rise,p[2]-dx*width];
    if(i){const paper=i%8===0?'#e6d9bf':'#fff9ec';tri(lastLeft,lastRight,left,paper);tri(lastRight,right,left,paper)}
    lastLeft=left;lastRight=right;
  }
  toiletRoll(...point(1), .46);
  return;
}let t=Math.min(1,shot.t/2.0),s=shot.origin,b=wrapPoint(0),grow=Math.min(1,t/.42),wrap=Math.max(0,(t-.42)/.58);
let lead=u=>[s[0]+(b[0]-s[0])*u,s[1]+(b[1]-s[1])*u+.58*Math.sin(u*Math.PI)+.075*Math.sin(u*14-shot.t*8),s[2]+(b[2]-s[2])*u+.09*Math.sin(u*10)];
ribbon(lead,grow,28,.09);if(wrap>0)ribbon(wrapPoint,wrap,Math.max(2,Math.ceil(wrap*120)));let tip=t<.42?lead(grow):wrapPoint(wrap);toiletRoll(tip[0],tip[1],tip[2],.63)}
function findAction(){let best=Infinity;pickup=-1;near=-1;supplies.forEach((v,i)=>{let d=Math.hypot(px-v.pos[0],pz-v.pos[1]);if(region(px,pz)===region(v.pos[0],v.pos[1])&&supplyAvailable(i)&&d<2.05&&d<best){pickup=i;best=d}});spots.forEach(([x,z],i)=>{let d=Math.hypot(px-x,pz-z),r=!chapter&&i===0?5.7:1.65;if(!done[i]&&d<r&&d<best&&region(px,pz)===region(x,z)){near=i;pickup=-1;best=d}})}
function finishPrank(i){if(done[i])return;done[i]=true;let prize=reward(i);saveNight();near=-1;notice=prize;until=time+3;makeRoom();tone(790,.24);if(done.every(Boolean))completeLevel();else refresh()}
function openBag(){if(state!=='play')return;state='bag';keys.clear();touches.clear();resetStick();$('bagList').innerHTML=supplies.map((v,i)=>'<div><b>'+v.icon+' '+v.name+' × '+bag[i]+'</b><small>'+(!taken[i]?'Collect in the '+v.room.toLowerCase()+'. ':bag[i]?'In your backpack. ':'All used. ')+v.job+'</small></div>').join('');$('packPanel').hidden=false;$('closeBag').focus();refresh()}
function closeBag(){if(state!=='bag')return;$('packPanel').hidden=true;play();$('bagBtn').focus()}

const pads=[[-12,-.48],[0,-.46],[12,-.48],[0,3.15],[-12,6.85],[0,6.85],[12,6.85],[22,-.62]],placeShort=['Lounge','Kitchen','Workshop','Hallway','Dining room','Library','Bedroom','Bathroom'];
const flightDust = [];
let dustRemainder = 0;
function updateFlightDust(dt) {
  for (let i = flightDust.length - 1; i >= 0; i--) {
    const mote = flightDust[i];
    mote.age += dt;
    if (mote.age >= mote.life) flightDust.splice(i, 1);
  }
}
function sprinkle(fromX, fromZ, fromLift, dt) {
  const spacing = 1 / 22;
  dustRemainder += dt;
  while (dustRemainder >= spacing) {
    dustRemainder -= spacing;
    const fraction = Math.max(0, 1 - dustRemainder / dt);
    const side = (Math.random() - 0.5) * 0.48;
    const behind = 0.35 + Math.random() * 0.16;
    flightDust.push({
      x: fromX + (px - fromX) * fraction - Math.sin(angle) * behind + Math.cos(angle) * side,
      y: 0.36 + fromLift + (altitude - fromLift) * fraction + Math.random() * 0.15,
      z: fromZ + (pz - fromZ) * fraction - Math.cos(angle) * behind - Math.sin(angle) * side,
      drift: (Math.random() - 0.5) * 0.35, age: dustRemainder,
      life: 0.64 + Math.random() * 0.24, size: 0.045 + Math.random() * 0.06,
      phase: Math.random() * TAU, bright: Math.random() < 0.52
    });
  }
}
function drawFlightDust() {
  for (const mote of flightDust) {
    const age = mote.age / mote.life;
    const pulse = 0.85 + 0.15 * Math.sin(mote.phase + age * 10);
    const size = mote.size * (1 - age) * pulse;
    const center = [mote.x + mote.age * mote.drift, mote.y - 0.20 * age * age, mote.z];
    const color = age > 0.65 ? '#d9af78' : mote.bright ? '#fff5cb' : '#ffce65';
    const point = (x, y) => center.map((v, i) => v + size * (x * cam.right[i] + y * cam.up[i]));
    const corners = [[0,1.35],[.22,.22],[1,0],[.22,-.22],[0,-1.35],[-.22,-.22],[-1,0],[-.22,.22]];
    const vertices = corners.map(([x, y]) => point(x, y));
    for (let i = 0; i < vertices.length; i++) tri(center, vertices[(i + 1) % 8], vertices[i], color);
  }
}

let flight=null,altitude=0,hoverToggle=false;
function updateHover(dt,fromX,fromZ){
  const fromLift=altitude;
  const target=hoverToggle||keys.has(' ')?1.85:surfaceAt(px,pz);
  altitude+=Math.sign(target-altitude)*Math.min(Math.abs(target-altitude),dt*2.8);
  if(altitude>surfaceAt(px,pz)+.06)sprinkle(fromX,fromZ,fromLift,dt);
  return Math.abs(altitude-fromLift)>.001;
}
if($('hover')) $('hover').onclick=()=>{if(state==='play'){hoverToggle=!hoverToggle;refresh()}};
const chooser=$('chooser');
function closeFlight(){if(state!=='choose')return;chooser.hidden=true;play();$('fly').focus()}
function openFlight(){if(state!=='play'||watch)return;state='choose';moving=false;keys.clear();touches.clear();resetStick();chooser.hidden=false;for(let b of chooser.querySelectorAll('[data-room]'))b.disabled=Number(b.dataset.room)===region(px,pz);chooser.querySelector('button:not(:disabled)').focus();refresh()}
function takeFlight(room){if(state!=='choose'||!Number.isInteger(room)||!pads[room]||room===region(px,pz))return;let home=region(px,pz),[x,z]=pads[room],route=[[px,pz]],push=(a,b)=>{let q=route[route.length-1];if(Math.hypot(q[0]-a,q[1]-b)>.001)route.push([a,b])};if(home!==3){let [hx,hz]=pads[home];push(hx,hz);push(hx,3.15)}push(x,3.15);push(x,z);let lengths=route.slice(1).map((q,i)=>Math.hypot(q[0]-route[i][0],q[1]-route[i][1])),len=lengths.reduce((a,b)=>a+b,0);hoverToggle=false;dustRemainder=0;flight={startLift:altitude,room,route,lengths,len,t:0,duration:1.8+len/7.5};state='flight';keys.clear();touches.clear();resetStick();chooser.hidden=true;danger=0;near=-1;watch=false;tone(750,.27);refresh()}
function advanceFlight(dt){const fromX=px,fromZ=pz,fromLift=altitude;let f=flight;f.t+=dt;let u=Math.min(1,f.t/f.duration),dist=(u*u*(3-2*u))*f.len,j=0;while(j<f.lengths.length-1&&dist>f.lengths[j])dist-=f.lengths[j++];let [ax,az]=f.route[j],[bx,bz]=f.route[j+1],v=Math.min(1,dist/f.lengths[j]);px=ax+(bx-ax)*v;pz=az+(bz-az)*v;let goal=Math.atan2(bx-ax,az-bz);yaw+=Math.atan2(Math.sin(goal-yaw),Math.cos(goal-yaw))*(1-Math.exp(-4*dt));angle=Math.PI-yaw;pitch+=(-.31-pitch)*(1-Math.exp(-3*dt));altitude=Math.max((f.startLift||0)*(1-u),1.75*Math.min(1,Math.sin(u*Math.PI)*3));if(altitude>.06)sprinkle(fromX,fromZ,fromLift,dt);if(u===1){altitude=0;notice='Landed in the '+names[f.room].toLowerCase()+'.';until=time+2;flight=null;play();watch=guards.some(visible)}refresh()}
$('fly').onclick=openFlight;$('cancelFlight').onclick=closeFlight;chooser.querySelectorAll('[data-room]').forEach(b=>b.onclick=()=>takeFlight(Number(b.dataset.room)));
let chapter=0,gender='boy',complexion='light',hasAvatar=false,records={},menuFrom='intro';
const chapterNames=['Christmas House','Gingerbread Bakery','Clockwork Toy Factory','Snowman School','North Pole Post Office'];
const extraData=[
  {rooms:['Biscuit kitchen','Cake parlour'],
   jobs:['Give the giant biscuit a bow tie','Build a wonky layer cake','Give the pudding a face','Ice a moustache on the cupcake','Build a cake chimney','Give the muffin bunny ears'],
   gear:[['Icing pouch','🧁','Draw silly faces and ears.'],['Cake layers','🍰','Stack the cake and chimney.']],req:[0,1,0,0,1,0]},
  {rooms:['Assembly room','Toy showroom'],
   jobs:['Give the robot a party hat','Give the toy train square wheels','Put antlers on the rocking horse','Give the bear a moustache','Build a block chimney','Give the duck bunny ears','Make a block crown for the penguin','Give the doll a clown nose'],
   gear:[['Costume box','🎩','Try disguises on the toys.'],['Spare blocks','🧱','Rebuild the toys.']],req:[0,1,0,0,1,0,1,0]},
  {rooms:['Ice hall','Snow yard'],
   jobs:['Give the teacher a party hat','Put wheels on the prefect','Give the captain antlers','Draw a snowy moustache','Stack a chimney on the chef','Turn the goalie into a rabbit','Crown the class clown','Give the singer a red nose'],
   gear:[['Fancy dress','🎭','Disguise the snowmen.'],['Ice cubes','🧊','Build icy accessories.']],req:[0,1,0,0,1,0,1,0]},
  {rooms:['Mail room','Dispatch'],
   jobs:['Put a hat on the hatbox','Make the parcel roll away','Disguise a box as a reindeer','Give the hamper a moustache','Build a chimney on the toy box','Turn a parcel into a bunny','Crown the royal mail','Give the shoebox a nose','Grow a Christmas tree on a parcel'],
   gear:[['Magic ribbon','🎀','Dress up the parcels.'],['Packing blocks','📦','Build on the parcels.']],req:[0,1,0,0,1,0,1,0,1]}
];
const sizes=[9,...extraData.map(level=>level.jobs.length)];
const offsets=sizes.map((_,i)=>sizes.slice(0,i).reduce((sum,n)=>sum+n,0));
const allEarned=Array(offsets.at(-1)+sizes.at(-1)).fill(false);
const stations=[[-7,-2.7],[4,-1.75],[9,-3.25],[-10.4,-1],[-2,-1.8],[10.25,2.9],[-2,3.7],[2,1.1],[-10.5,3.8]];
function validLevel(c){return Number.isInteger(c)&&c>=0&&c<sizes.length}
const home={spots:[...spots],names:[...names],items:[...items],required:[...required],supplies:[...supplies],seats:[...seats],pads:[...pads],short:[...placeShort]};
let houseMap=$('map').innerHTML;
const replace=(arr,v)=>arr.splice(0,arr.length,...v);
function layout(c){landedRolls=[];chapter=c;let e=extraData[c-1],rooms=c?e.rooms:home.names;replace(names,rooms);replace(items,c?e.jobs:home.items);replace(spots,c?stations.slice(0,e.jobs.length).map(([x,z])=>[c===3?-x:x,c===4?1-z:z]):home.spots);replace(required,c?e.req:home.required);replace(supplies,c?e.gear.map(([name,icon,job],i)=>({name,icon,uses:e.req.filter(k=>k===i).length,job,pos:c===4?(i?[7,-2]:[-8,-1]):i?[7,1.25]:[-8,1.1],room:rooms[i]})):home.supplies);replace(pads,c?[[-5,2.9],[5,2.9]]:home.pads);replace(placeShort,c?rooms:home.short);replace(seats,c?[[-4,-4.3,.15]]:home.seats);
replace(done,Array(items.length).fill(false));replace(bag,Array(supplies.length).fill(0));replace(taken,bag.map(()=>false));
$('map').innerHTML=c?'<rect x="5" y="5" width="150" height="72" rx="3" fill="#476a60" stroke="#e7cc9e"/><path d="M80 5v49m0 14v9" stroke="#edcf9e"/><g fill="#fff0d2" text-anchor="middle" font-size="10"><text x="42" y="30">'+rooms[0].split(' ')[0].toUpperCase()+'</text><text x="117" y="30">'+rooms[1].split(' ').at(-1).toUpperCase()+'</text></g><g id="you"><path d="M0 -5L3 3L0 2L-3 3Z" fill="#ff7668" stroke="white"/></g>':houseMap;
let list=$('chooser').querySelector('.destinations');list.innerHTML=placeShort.map((n,i)=>'<button data-room="'+i+'">'+n+'</button>').join('');list.querySelectorAll('[data-room]').forEach(b=>b.onclick=()=>takeFlight(+b.dataset.room));}
function snapshot(){return{rolls:landedRolls.slice(),done:[...done],bag:[...bag],taken:[...taken],lives}}
function readSnapshot(o){
  if(!chapter&&Array.isArray(o?.rolls))landedRolls=o.rolls.filter(p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite));
  if((chapter===1||chapter===2)&&o?.done?.length===3&&Array.isArray(o.taken)){
    o.done=o.done.concat(Array(done.length-3).fill(false));
    o.bag=supplies.map((_,i)=>o.taken[i]?required.filter((k,j)=>k===i&&!o.done[j]).length:0);
  }
  if(!o||!Array.isArray(o.done)||o.done.length!==done.length||!Array.isArray(o.bag)||o.bag.length!==bag.length||!Array.isArray(o.taken)||o.taken.length!==taken.length)return;lives=Math.max(1,Math.min(3,+o.lives||3));replace(done,o.done.map(x=>x===true));replace(bag,o.bag.map((x,i)=>Math.min(!chapter&&i===0?3:supplies[i].uses,Math.max(0,Math.floor(+x||0)))));replace(taken,o.taken.map(x=>x===true))}
function writeProgress(){records[chapter]=snapshot();try{localStorage.setItem('alfies-game.progress.v2',JSON.stringify({chapter,records,allEarned,wearing,gender,complexion,hasAvatar}));storageOK=true}catch{storageOK=false}}
function restoreProgress(){try{let v=JSON.parse(localStorage.getItem('alfies-game.progress.v2')||'null');if(v&&Array.isArray(v.allEarned)&&[15,allEarned.length].includes(v.allEarned.length)){
  // Old saves stored three missions per bonus level.
  allEarned.fill(false);
  v.allEarned.forEach((flag,i)=>{
    const id=v.allEarned.length===15 && i>=12 ? offsets[2]+i-12 : i;
    allEarned[id]=flag===true;
  });
  records=v.records||{};let c=validLevel(v.chapter)&&(!v.chapter||homeClear())?v.chapter:0;layout(c);readSnapshot(records[c]);gender=v.gender==='girl'?'girl':'boy';complexion=v.complexion==='dark'?'dark':'light';hasAvatar=v.hasAvatar===true;wearing=available(v.wearing)?v.wearing:0;resumed=hasAvatar||done.some(Boolean)||taken.some(Boolean)||lives<3}else{loadNight();for(let i=0;i<9;i++)allEarned[i]=earned[i]||done[i];wearing=[0,1,3,6,7][wearing]||0;records[0]=snapshot()}}catch{storageOK=false}}
function homeClear(){return allEarned.slice(0,9).every(Boolean)}
function available(i){if(!Number.isInteger(i)||!outfits[i]||points()<outfits[i][1])return false;return i<7||homeClear()}
function completeLevel(){let remaining=allEarned.length-allEarned.filter(Boolean).length;modal('win',chapterNames[chapter]+' complete!',remaining?'Every prank in this level is done. Pick a new place for your next adventure.':'All '+allEarned.length+' pranks complete! Your full outfit collection is saved.','Choose next level')}
function openLevels(){if(!homeClear())return;menuFrom=state;state='levels';keys.clear();touches.clear();resetStick();$('veil').hidden=true;$('levelMenu').hidden=false;let list=$('levelCards');list.innerHTML=chapterNames.map((n,i)=>{let count=allEarned.slice(offsets[i],offsets[i]+sizes[i]).filter(Boolean).length;return '<button data-stage="'+i+'"><b>'+(i+1)+'. '+n+'</b><small>'+(count===sizes[i]?'Complete · Play again':count?'Continue':'Start this level')+' · '+count+'/'+sizes[i]+' pranks</small></button>'}).join('');list.querySelectorAll('button').forEach(b=>b.onclick=()=>enterLevel(+b.dataset.stage));list.querySelector('button').focus();refresh()}
function enterLevel(c){if(state!=='levels'||!homeClear()||!validLevel(c))return;records[chapter]=snapshot();layout(c);lives=3;readSnapshot(records[c]);if(done.every(Boolean)){landedRolls=[];done.fill(false);taken.fill(false);bag.fill(0);lives=3}restart(false);$('levelMenu').hidden=true;play();saveNight()}
function closeLevels(){$('levelMenu').hidden=true;if(menuFrom==='win')completeLevel();else{state=menuFrom;refresh()}}

function prankDisplay(i,ok){
  const colour=[red,pine,gold,'#a86ad1','#4592c4'][i%5];
  if(chapter===1){
    tube(0,.11,0,.38,.51,.46,colour);
    egg(0,.62,0,.53,.36,.53,cream);
  }else if(chapter===4){
    box(0,.54,0,1,.87,.87,colour);
    box(0,.97,0,1.08,.14,.96,cream);
    box(0,.57,.45,.14,.92,.04,gold);
  }else{
    const snow=chapter===3, coat=snow?'#ecfaff':['#b3774d',pine,gold,ink,'#de936b'][i-3];
    egg(0,.48,0,.48,.44,.42,coat);
    egg(0,1.03,0,.38,.36,.35,coat);
    tube(0,.71,0,.39,.39,.12,colour);
    if(!snow&&i===3)for(const sign of [-1,1])egg(sign*.29,1.29,0,.16,.16,.11,coat);
    if(!snow&&i===5)egg(0,.97,.32,.19,.07,.17,'#ef8039');
  }
  const head=chapter===1?.7:chapter===4?.73:1.03;
  const front=chapter===1?.5:chapter===4?.47:.35;
  for(const sign of [-1,1])egg(sign*.13,head+.06,front,.045,.06,.04,ink);
  if(!ok)return;
  const top=head+.33;
  switch(i){
    case 0:tube(0,top,0,.37,.01,.66,red);egg(0,top+.66,0,.08,.08,.08,cream);break;
    case 1:for(const sign of [-1,1])egg(sign*.32,.29,.45,.23,.23,.1,ink);break;
    case 2:for(const sign of [-1,1]){box(sign*.24,top+.18,0,.08,.6,.09,wood);box(sign*.35,top+.26,0,.23,.09,.09,wood)}break;
    case 3:for(const sign of [-1,1])egg(sign*.14,head-.07,front+.03,.18,.08,.07,ink);break;
    case 4:for(let j=0;j<4;j++)box(0,top+.09+j*.2,0,.43,.19,.4,j%2?cream:red);break;
    case 5:for(const sign of [-1,1])egg(sign*.18,top+.29,0,.13,.45,.12,'#ffadca');break;
    case 6:tube(0,top,0,.39,.4,.18,gold);for(let j=-1;j<=1;j++)box(j*.28,top+.24,0,.14,.22,.17,gold);break;
    case 7:egg(0,head-.04,front+.08,.18,.18,.18,red);break;
    case 8:group(0,top,0,0,.28,()=>tree(0,0));break;
  }
}
function buildExtra(){let cake=chapter===1,floor=cake?['#c8916d','#dbb88c']:['#7b9592','#a0b3a5'],wall=cake?'#be7974':'#527f84';if(chapter===3){floor=["#ceeaf6","#aecede"];wall="#6c9ac1"}if(chapter===4){floor=["#bd956d","#e1bf91"];wall="#853e44"}box(0,-.30,-.55,24.5,.55,12.2,wood);for(let x=0;x<12;x++)for(let z=0;z<6;z++)box(-11+x*2,-.056,-5.5+z*2,1.985,.10,1.985,floor[(x+z)%2]);for(let [x,z,w,d] of [[0,-6.55,24.32,.24],[0,5.55,24.32,.24],[-12.12,-.5,.24,12.2],[12.12,-.5,.24,12.2],[0,-2.28,.23,8.55],[0,5.03,.23,1.05]])barrier(x,z,w,d,5.64,wall);box(0,5.72,-.5,24.4,.16,12.4,cake?'#f7dfb2':'#acb9a9');box(0,4.65,3.17,.29,2.03,2.65,wall);
for(let x of [-8,-4,4,8]){group(x,0,-1.42,0,1,()=>window3(0));tube(x,5.05,0,.33,.18,.23,gold,12)}
for(let [x,z,a] of seats)chair(x,z,a,cake?'#b7645d':'#527d72');
if(chapter===3){
  for(const x of [-10,-6,-2,2,6,10]){
    group(x,.03,-5.7,0,.65,()=>tree(0,0));
    egg(x,.1,-5.55,1.1,.27,.73,'#f3ffff');
    blocks.push([x,-5.7,1.5,1.4]);
  }
  for(let j=0;j<32;j++)tube(-11.6+j*.74,4.35+(j%3)*.24,-6.17,.01,.27,1.22,'#e2faff',6);
}else if(chapter===4){
  for(const x of [-9,-5,-1.8,2,6,10]){
    box(x,1.5,-5.92,2.75,3,.9,wood);
    for(let row=0;row<3;row++)for(let col=-1;col<=1;col++){
      const slot=x+col*.86;
      box(slot,.6+row*.93,-5.43,.74,.78,.12,ink);
      box(slot,.48+row*.93,-5.32,.62,.36,.15,cream);
      box(slot+.19,.56+row*.93,-5.23,.12,.12,.02,red);
    }
    blocks.push([x,-5.92,2.75,1.1]);
  }
}else if(cake){for(let x of [-10,-8,-6]){box(x,1.33,-5.77,1.86,2.66,1.15,'#996e5c');box(x,1.25,-5.15,1.45,1.26,.10,ink);for(let j=0;j<3;j++)tube(x-.42+j*.4,2.18,-5.03,.105,.1,.15,gold);blocks.push([x,-5.77,1.86,1.15])}for(let x of [2.1,5.2,8.3]){box(x,.65,-5.87,2.8,1.3,1.05,'#d49183');box(x,1.35,-5.87,2.94,.14,1.2,cream);for(let j=0;j<3;j++)tube(x-.8+j*.73,1.43,-5.8,.25,.22,.26,['#a86e51','#edaca8',cream][j]);blocks.push([x,-5.87,2.8,1.1,1.42])}}else{for(let j=0;j<9;j++){let x=-10+j*2.44;box(x,1.14,-5.78,2.32,.29,1.27,'#536569');box(x,.53,-5.78,.28,1.04,.34,wood);group(x,1.28,-5.8,0,.55,()=>present(0,0,[red,pine,gold][j%3]))}blocks.push([0,-5.78,23,1.27,1.285]);for(let i=0;i<8;i++){let x=-10+i*3;box(x,3.95,-6.30,.86,.86,.13,gold);box(x,3.95,-6.17,.27,.27,.13,wood)}}rug(-6,-1.5,7,2.7,cake?'#ab6266':'#638182');rug(6,-1.5,7,2.7,cake?'#bb8074':'#637a89');
spots.forEach(([x,z],i)=>group(x,0,z,0,1,()=>{let ok=done[i];tube(0,.029,0,.96,.96,.07,ok?'#76b89a':gold,28);
if(chapter>=3||i>=3)prankDisplay(i,ok);else if(cake&&i===0){egg(0,.79,0,.65,.69,.22,'#c38a51');for(let k of [-1,1])egg(k*.2,1.0,.20,.06,.065,.04,ink);if(ok)for(let k of [-1,1])egg(k*.14,.5,.22,.19,.115,.07,red)}
else if(cake&&i===1){for(let j=0;j<(ok?4:1);j++){tube(.10*(j%2),.105+j*.42,0,.74-j*.10,.73-j*.10,.37,['#af7059','#ce8f85'][j%2]);tube(.10*(j%2),.475+j*.42,0,.74-j*.10,.74-j*.10,.05,cream)}}
else if(cake){egg(0,.49,0,.70,.46,.58,'#88543f');if(ok){for(let k of [-1,1])egg(.22*k,.6,.51,.095,.097,.04,cream);egg(0,.37,.55,.18,.047,.038,red)}}
else if(i===0){box(0,.58,0,.65,.89,.46,'#7aa8a7');box(0,1.22,0,.68,.43,.49,'#aac6be');for(let k of [-1,1])box(k*.16,1.23,.254,.09,.10,.03,ink);if(ok){tube(0,1.44,0,.43,.01,.69,red);egg(0,2.13,0,.075,.075,.075,gold)}}
else if(i===1){box(0,.48,0,1.38,.42,.58,pine);box(-.38,.94,0,.62,.53,.55,red);for(let k of [-1,1])for(let j of [-1,1]){if(ok)box(k*.45,.26,j*.33,.32,.32,.15,gold);else egg(k*.45,.26,j*.33,.19,.19,.085,ink)}}
else{egg(0,.69,0,.6,.27,.22,wood);egg(.43,1.05,0,.26,.30,.23,'#b38763');for(let k of [-1,1])box(k*.32,.39,0,.13,.53,.25,wood);if(ok)for(let k of [-1,1]){box(.45,1.5,k*.18,.07,.46,.09,gold);box(.54,1.61,k*.18,.19,.06,.075,gold)}}}));
supplies.forEach((v,i)=>{if(taken[i])return;group(...[v.pos[0],0,v.pos[1],0,1],()=>{tube(0,.03,0,.74,.74,.07,'#72baa7',24);if(cake&&!i){tube(0,.12,0,.08,.33,.66,cream);tube(0,.78,0,.31,.04,.23,red)}else if(cake){for(let j=0;j<3;j++)tube(0,.12+.16*j,0,.42,.42,.14,'#b78658')}else group(0,.1,0,0,.85,()=>present(0,0,i?gold:pine))})})}

let creatorFrom='intro',draft=null;
function showCreator(){creatorFrom=state;draft={gender,complexion,suit:wearing};state='creator';keys.clear();touches.clear();resetStick();$('wardrobe').hidden=true;$('creator').hidden=false;const suitChoices = $('suitPick');
suitChoices.replaceChildren();
outfits.forEach(([name, , colour], index) => {
  if (index >= 4 && !available(index)) return;
  const swatch = document.createElement('button');
  swatch.type = 'button';
  swatch.className = 'colourPick';
  swatch.dataset.choice = 'suit';
  swatch.dataset.v = String(index);
  swatch.setAttribute('aria-label', name + ' suit');
  swatch.style.setProperty('--choice-colour', colour);
  suitChoices.appendChild(swatch);
});
$('creator').querySelectorAll('[data-choice]').forEach(b=>b.onclick=()=>{let key=b.dataset.choice;draft[key]=key==='suit'?+b.dataset.v:b.dataset.v;drawAvatar()});set('confirmElf',creatorFrom==='wardrobe'?'Save appearance':resumed?'Continue game':'Enter the house');drawAvatar();$('confirmElf').focus();refresh()}
function drawAvatar(){let cv=$('avatarPreview'),g=cv.getContext('2d');if(!g)return;let keep=[gender,complexion,wearing,geometry,cam];gender=draft.gender;complexion=draft.complexion;wearing=draft.suit;geometry=[];doll(0,0,.12,true,false,0,0);let w=cv.width,h=cv.height,data=g.createImageData(w,h),pix=new Uint32Array(data.data.buffer);pix.fill(0xff405132);cam={eye:[0,.92,2.4],right:[1,0,0],up:[0,1,0],front:[0,0,-1],fx:2.55,fy:2.55*w/h};software(geometry,w,h,pix,new Float32Array(w*h));g.putImageData(data,0,0);[gender,complexion,wearing,geometry,cam]=keep;$('creator').querySelectorAll('[data-choice]').forEach(b=>b.setAttribute('aria-pressed',String(String(draft[b.dataset.choice])===b.dataset.v)))}
function acceptAvatar(){if(state!=='creator')return;gender=draft.gender;complexion=draft.complexion;wearing=draft.suit;hasAvatar=true;$('creator').hidden=true;saveNight();if(creatorFrom==='wardrobe'){state='wardrobe';wardrobeUI();$('wardrobe').hidden=false;$('closetClose').focus()}else if(done.every(Boolean)){completeLevel()}else play();refresh()}

function endGame() {
  if (!window.confirm('End this game and return to the dressing room? Your backpack and current pranks will reset. You keep your points, unlocked levels and suits.')) return;
  for (const panel of document.querySelectorAll('.veil')) panel.hidden = true;
  clearTimeout(rewardTimer);
  $('rewardToast').hidden = true;
  flight = null;
  altitude = 0;
  flightDust.length = 0;
  dustRemainder = 0;
  records = {};
  layout(0);
  restart(true);
  moving = false;
  state = 'intro';
  resumed = false;
  hasAvatar = false;
  saveNight();
  showCreator();
}
if ($('endGame')) $('endGame').onclick = endGame;
$('levelBtn').onclick=openLevels;$('cancelLevels').onclick=closeLevels;$('editElf').onclick=showCreator;$('confirmElf').onclick=acceptAvatar;$('closetBtn').onclick=openWardrobe;$('winCloset').onclick=openWardrobe;$('closetClose').onclick=closeWardrobe;restoreProgress();if(chapter){px=-5;pz=2.9}$('bagBtn').onclick=openBag;$('closeBag').onclick=closeBag;makeRoom();refresh();if(!hasAvatar)showCreator();requestAnimationFrame(render);
