/* ===== Drawing helpers ===== */
const rnd=(a,b)=>a+Math.random()*(b-a);
const ri=(a,b)=>Math.floor(rnd(a,b+1));
const pick=a=>a[Math.floor(Math.random()*a.length)];
const chance=p=>Math.random()<p;
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const D=Math.PI/180, TAU=Math.PI*2;
let UID=0;const uid=p=>p+(++UID)+'_'+Math.floor(Math.random()*1e6);
const INK='#141414',W='#ffffff',G='#b9b9b9',K='#1b1b1b';
const f1=n=>Math.round(n*10)/10;
const pts=P=>P.map(p=>f1(p[0])+','+f1(p[1])).join(' ');
const S=(w=2.2)=>`stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"`;
const poly=(P,a='')=>`<polygon points="${pts(P)}" ${a}/>`;
const pline=(P,a='')=>`<polyline points="${pts(P)}" fill="none" ${a}/>`;
const seg=(p,q,a='')=>`<line x1="${f1(p[0])}" y1="${f1(p[1])}" x2="${f1(q[0])}" y2="${f1(q[1])}" ${a}/>`;
const svg=inner=>`<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${inner}</svg>`;
function ngon(n,cx,cy,r,rot=0){const P=[];for(let i=0;i<n;i++){const t=rot-Math.PI/2+i*TAU/n;P.push([cx+r*Math.cos(t),cy+r*Math.sin(t)])}return P}
function starP(n,cx,cy,ro,rin,rot=0){const P=[];for(let i=0;i<2*n;i++){const r=i%2?rin:ro,t=rot-Math.PI/2+i*Math.PI/n;P.push([cx+r*Math.cos(t),cy+r*Math.sin(t)])}return P}
function inPoly(x,y,P){let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const[xi,yi]=P[i],[xj,yj]=P[j];if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)c=!c}return c}
const inBox=(P,m=4)=>P.every(([x,y])=>x>=m&&x<=120-m&&y>=m&&y<=120-m);
const centroid=P=>[P.reduce((s,p)=>s+p[0],0)/P.length,P.reduce((s,p)=>s+p[1],0)/P.length];
function arrow(p,q){const a=Math.atan2(q[1]-p[1],q[0]-p[0]),h=7,w=0.45;
  const b=[q[0]-h*Math.cos(a),q[1]-h*Math.sin(a)];
  return seg(p,b,S(2))+poly([q,[q[0]-h*Math.cos(a-w),q[1]-h*Math.sin(a-w)],[q[0]-h*Math.cos(a+w),q[1]-h*Math.sin(a+w)]],`fill="${INK}"`)}
function hatchDef(id,ang,gap=5.5){return `<pattern id="${id}" patternUnits="userSpaceOnUse" width="${gap}" height="${gap}" patternTransform="rotate(${ang})"><rect width="${gap}" height="${gap}" fill="#fff"/><line x1="${gap/2}" y1="-1" x2="${gap/2}" y2="${gap+1}" stroke="${INK}" stroke-width="1.3"/></pattern>`}
function offsetPoly(P,d){ // outward offset of a simple polygon
  let A=0;for(let i=0;i<P.length;i++){const p=P[i],q=P[(i+1)%P.length];A+=p[0]*q[1]-q[0]*p[1]}
  const s=A>0?1:-1;
  return P.map((p,i)=>{const a=P[(i-1+P.length)%P.length],b=P[(i+1)%P.length];
    const nrm=(u,v)=>{const dx=v[0]-u[0],dy=v[1]-u[1],L=Math.hypot(dx,dy);return[s*dy/L,-s*dx/L]};
    const n1=nrm(a,p),n2=nrm(p,b),k=1+n1[0]*n2[0]+n1[1]*n2[1];
    return[p[0]+d*(n1[0]+n2[0])/k,p[1]+d*(n1[1]+n2[1])/k]})}
const sideName=n=>({3:'triangle',4:'4-sided shape',5:'pentagon',6:'hexagon',7:'heptagon',8:'octagon',9:'nonagon'})[n]||n+'-sided shape';

/* ===== Question-type registry =====
   Each entry is one "idea" taken from a question she got wrong.
   Similarity rules give fit(ctx,i) and miss(ctx,i), each returning {svg, why}.
   Transformation rules give analogy() returning {a,b,c,answer:{svg,why},wrongs:[{svg,why}x4]}.
   formats: like2 (most like the two), like3 (best matches the three), odd (odd one out).
   To add a new week: append entries with week:N. Old entries stay in rotation. */
const RULES=[];

/* --- A1: "number of X = number of Y" (week 1 photo: lines = star points) --- */
const A1V={
 'lines-points':{t:'Count the straight lines in each picture (dividers and long lines). The number of lines is the same as the number of points on each star.'},
 'smalls-sides':{t:'Count the small shapes, wherever they are. There are always as many small shapes as the big shape has sides.'},
 'black-white':{t:'Count the black shapes and the white shapes. There are always the same number of each (ignore the grey ones).'},
 'lines-sides':{t:'Count the straight lines crossing the picture. There are always as many lines as the shape has sides.'},
 'points-sides':{t:'Count the points on the star and the sides of the shape around it. They are always the same number.'}};
RULES.push({id:'lines-points',boost:3,same:['v'],week:1,from:'Most like the two (Q3)',title:'Count one thing = count another',
 formats:['like2','like3','odd'],
 ctx:()=>({v:pick(Object.keys(A1V))}),
 explain:c=>A1V[c.v].t+' Colours, sizes and directions don\'t matter.',
 fit:c=>A1(c.v,true),miss:c=>A1(c.v,false)});
const offBy=(p,lo,hi)=>{const all=[p-2,p-1,p+1,p+2].filter(v=>v>=lo&&v<=hi),near=all.filter(v=>Math.abs(v-p)===1);return pick(near.length&&chance(.75)?near:all)};
function smallItem(type,x,y,r,fill,rot=0){const a=`fill="${fill}" ${S(1.6)}`;
  if(type==='circle')return`<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r*.85)}" ${a}/>`;
  if(type==='tri')return poly(ngon(3,x,y,r,rot),a);if(type==='sq')return poly(ngon(4,x,y,r,rot+Math.PI/4),a);
  return poly(starP(5,x,y,r*1.1,r*.5,rot),a)}
function scatter(n,minD,avoid){const P=[];for(let t=0;t<4000&&P.length<n;t++){const p=[rnd(12,108),rnd(12,108)];
  if(P.every(q=>Math.hypot(p[0]-q[0],p[1]-q[1])>minD)&&(!avoid||avoid(p)))P.push(p)}return P.length===n?P:null}
function A1(v,ok){
  if(v==='lines-points'){for(;;){
    const k=ri(2,3),p=ri(3,6);if(p>k+3)continue;
    const L=ok?p:offBy(p,1,k+3);
    const s=k===3?32:40,hor=chance(.5),len=k*s,st=60-len/2,half=s*0.42,side=s*0.56;
    const slots=[];for(let i=0;i<=k;i++)slots.push(['bar',st+i*s]);slots.push(['long',-side],['long',side]);
    const chosen=shuffle(slots).slice(0,L),alt=chance(.6),startG=chance(.5),flip=chance(.5)?0:Math.PI/p;
    const ratio={3:.3,4:.36,5:.44,6:.5}[p],at=(a,b)=>hor?[a,60+b]:[60+b,a];
    let out='';
    for(let i=0;i<k;i++){const c=at(st+s/2+i*s,0),fill=alt?((i%2===0)===startG?G:W):pick([W,G]);out+=poly(starP(p,c[0],c[1],s*0.42,s*0.42*ratio,flip),`fill="${fill}" ${S(1.8)}`)}
    for(const[t,v]of chosen)out+=t==='bar'?seg(at(v,-half),at(v,half),S(2)):seg(at(st-2,v),at(st+len+2,v),S(2));
    return{svg:svg(out),why:ok?`${L} lines and ${p}-pointed stars.`:`This one has ${L} line${L>1?'s':''}, but each star has ${p} points.`}}}
  if(v==='smalls-sides'){for(;;){
    const n=ri(3,7),m=ok?n:offBy(n,1,8),big=ngon(n,60,60,ri(26,36),rnd(0,TAU));
    const sp=scatter(m,17);if(!sp)continue;const ty=pick(['circle','tri','sq','star']);
    const out=poly(big,`fill="#fff" ${S(2)}`)+sp.map(p=>smallItem(chance(.6)?ty:pick(['circle','tri','sq','star']),p[0],p[1],6.5,pick([W,G,K]),rnd(0,TAU))).join('');
    return{svg:svg(out),why:ok?`${m} small shapes and a ${n}-sided shape.`:`There are ${m} small shapes, but the big shape has ${n} sides.`}}}
  if(v==='black-white'){for(;;){
    const b=ri(1,4),w=ok?b:offBy(b,1,5),g=ri(0,2);const sp=scatter(b+w+g,19);if(!sp)continue;
    const fills=shuffle(Array(b).fill(K).concat(Array(w).fill(W),Array(g).fill(G)));
    const out=sp.map((p,i)=>smallItem(pick(['circle','tri','sq','star']),p[0],p[1],8,fills[i],rnd(0,TAU))).join('');
    return{svg:svg(out),why:ok?`${b} black and ${w} white.`:`There are ${b} black shape${b>1?'s':''} but ${w} white shape${w>1?'s':''}.`}}}
  if(v==='lines-sides'){
    const n=ri(3,6),L=ok?n:offBy(n,1,7),big=ngon(n,60,60,ri(24,32),rnd(0,TAU));let out=poly(big,`fill="${pick([W,G])}" ${S(2)}`);
    const angs=shuffle(Array.apply(null,Array(12)).map((_,i)=>i*15*D)).slice(0,L);
    for(const a of angs){const c=[60+rnd(-14,14),60+rnd(-14,14)],u=[Math.cos(a),Math.sin(a)];
      let lo=-1e9,hi=1e9;for(const k of[0,1]){if(Math.abs(u[k])<1e-6)continue;const t1=(8-c[k])/u[k],t2=(112-c[k])/u[k];lo=Math.max(lo,Math.min(t1,t2));hi=Math.min(hi,Math.max(t1,t2))}
      out+=seg([c[0]+u[0]*lo,c[1]+u[1]*lo],[c[0]+u[0]*hi,c[1]+u[1]*hi],S(1.8))}
    return{svg:svg(out),why:ok?`${L} lines and a ${n}-sided shape.`:`There are ${L} lines, but the shape has ${n} sides.`}}
  // points-sides
  const n=ri(3,8),p=ok?n:offBy(n,3,9),rot=rnd(0,TAU);
  const out=poly(ngon(n,60,60,ri(42,48),rot),`fill="${pick([W,G])}" ${S(2)}`)+poly(starP(p,60+rnd(-5,5),60+rnd(-5,5),24,24*(p<5?.38:.5),rnd(0,TAU)),`fill="${pick([W,K])}" ${S(1.8)}`);
  return{svg:svg(out),why:ok?`A ${p}-pointed star in a ${n}-sided shape.`:`The star has ${p} points, but the shape around it has ${n} sides.`}
}

/* --- A2: inside shape's sides compared with outside shape's sides --- */
const relTxt=d=>({'-1':'one fewer side','1':'one more side','-2':'two fewer sides','2':'two more sides','0':'the same number of sides'})[d];
RULES.push({id:'one-fewer-side',boost:3,same:['d'],week:1,from:'Most like the two (Q4)',title:'Inside shape vs outside shape: count the sides',
 formats:['like2','like3','odd'],
 ctx:()=>({d:pick([-1,-1,1,-2,2,0])}),
 explain:c=>`Count the sides of the outside shape and the inside shape. The inside shape always has ${relTxt(c.d).toUpperCase()} than the outside shape. Arrows and shading are just there to distract you.`,
 fit:c=>A2(c.d,true),miss:c=>A2(c.d,false)});
function A2(d,ok){
  for(;;){
    const n=ri(3,8),e=ok?d:pick([-d,-d,...[-2,-1,0,1,2].filter(x=>x!==d)].filter(x=>x!==d)),m=n+e;
    if(m<3||m>9||(d===0&&e===0&&!ok))continue;
    const O=ngon(n,60,62,40,rnd(0,TAU)),phi=rnd(0,TAU),dd=rnd(6,13),ic=[60+dd*Math.cos(phi),62+dd*Math.sin(phi)];
    const I=ngon(m,ic[0],ic[1],18,rnd(0,TAU)),of=pick([W,G]),inf=pick(of===G?[W,K]:[W,G,K,K]);
    const pa=phi+Math.PI+rnd(-.5,.5),p1=[60+52*Math.cos(pa),62+52*Math.sin(pa)],p2=[60+22*Math.cos(pa),62+22*Math.sin(pa)];
    const out=poly(O,`fill="${of}" ${S()}`)+poly(I,`fill="${inf}" ${S()}`)+(chance(.5)?arrow(p1,p2):arrow(p2,p1));
    const why=ok?`Outside ${n} sides, inside ${m} sides: ${relTxt(d)}.`:`Outside ${n} sides, inside ${m}: that's ${relTxt(e)}, not ${relTxt(d)}.`;
    return{svg:svg(out),why}}
}

/* --- B1: which overlap is shaded --- */
const B1S={
  triangle:(x,y,r,t)=>ngon(3,x,y,r*1.1,t),square:(x,y,r,t)=>ngon(4,x,y,r,t),pentagon:(x,y,r,t)=>ngon(5,x,y,r,t),
  hexagon:(x,y,r,t)=>ngon(6,x,y,r,t),'4-point star':(x,y,r,t)=>starP(4,x,y,r*1.15,r*.45,t),'5-point star':(x,y,r,t)=>starP(5,x,y,r*1.1,r*.5,t),
  rectangle:(x,y,r,t)=>[[-1.3,-.65],[1.3,-.65],[1.3,.65],[-1.3,.65]].map(([a,b])=>[x+r*(a*Math.cos(t)-b*Math.sin(t)),y+r*(a*Math.sin(t)+b*Math.cos(t))])};
const B1V={pair:'where the TWO MATCHING shapes overlap (and nowhere else)',odd:'where the DIFFERENT shape overlaps one of the matching shapes',all:'where ALL THREE shapes overlap'};
RULES.push({id:'overlap-matching',same:['v'],week:1,from:'Odd one out (Q10)',title:'Which overlap is shaded',
 formats:['odd','like3'],
 ctx:()=>({v:pick(['pair','pair','odd','all'])}),
 explain:c=>`Each picture has two shapes that are the same (they can be different sizes or turned) and one different shape. The black part is always ${B1V[c.v]}. Check which outlines surround the black part.`,
 fit:c=>B1(c.v,true),miss:c=>B1(c.v,false)});
function B1(v,ok){
  const want=ok?v:pick(Object.keys(B1V).filter(k=>k!==v));
  for(let tries=0;tries<1500;tries++){
    const[tp,to]=shuffle(Object.keys(B1S)).slice(0,2);
    const mk=t=>B1S[t](rnd(32,88),rnd(32,88),rnd(22,30),rnd(0,TAU));
    const A=mk(tp),B=mk(tp),C=mk(to);if(![A,B,C].every(P=>inBox(P)))continue;
    let ab=0,ac=0,bc=0,abc=0;
    for(let x=1;x<120;x+=2)for(let y=1;y<120;y+=2){const a=inPoly(x,y,A),b=inPoly(x,y,B),c=inPoly(x,y,C);
      if(a&&b&&!c)ab++;if(a&&c&&!b)ac++;if(b&&c&&!a)bc++;if(a&&b&&c)abc++}
    if(ab<10||ac+bc<10)continue;
    const id=uid('m'),id2=uid('c');let body;
    if(want==='pair'){if(ab<22)continue;body=`<defs><mask id="${id}"><rect width="120" height="120" fill="#000"/>${poly(B,'fill="#fff"')}${poly(C,'fill="#000"')}</mask></defs>`+poly(A,`fill="${K}" mask="url(#${id})"`)}
    else if(want==='odd'){const[X,Y,Z]=ac>=bc?[A,C,B]:[B,C,A];if(Math.max(ac,bc)<22)continue;
      body=`<defs><mask id="${id}"><rect width="120" height="120" fill="#000"/>${poly(Y,'fill="#fff"')}${poly(Z,'fill="#000"')}</mask></defs>`+poly(X,`fill="${K}" mask="url(#${id})"`)}
    else{if(abc<14)continue;body=`<defs><clipPath id="${id}">${poly(B)}</clipPath><clipPath id="${id2}">${poly(C)}</clipPath></defs><g clip-path="url(#${id2})">${poly(A,`fill="${K}" clip-path="url(#${id})"`)}</g>`}
    const out=body+[A,B,C].map(P=>poly(P,`fill="none" ${S(2)}`)).join('');
    const where={pair:`where the two ${tp}s overlap`,odd:`where the ${to} overlaps a ${tp}`,all:'where all three shapes overlap'};
    return{svg:svg(out),why:ok?`The black part is ${where[v]}.`:`The black part is ${where[want]}, not ${where[v]}.`}
  }
  return B1(v,ok);
}

/* --- B2: thick line and grey shape, curved or straight --- */
const GREY_STRAIGHT=[
  ()=>`<rect x="-6" y="-9" width="12" height="18" fill="${G}" ${S(1.6)}/>`,
  ()=>poly(ngon(6,0,0,9),`fill="${G}" ${S(1.6)}`),
  ()=>poly(ngon(3,0,0,11),`fill="${G}" ${S(1.6)}`),
  ()=>poly([[-11,6],[11,6],[6,-6],[-6,-6]],`fill="${G}" ${S(1.6)}`),
  ()=>poly([[-12,6],[4,6],[12,-6],[-4,-6]],`fill="${G}" ${S(1.6)}`)];
const GREY_CURVED=[
  ()=>`<path d="M-10 3 A10 10 0 0 1 10 3 Z" fill="${G}" ${S(1.6)}/>`,
  ()=>`<path d="M0 0 L9 -4 A10 10 0 1 1 9 4 Z" fill="${G}" ${S(1.6)}/>`,
  ()=>`<ellipse rx="11" ry="6.5" fill="${G}" ${S(1.6)}/>`,
  ()=>`<path d="M-6 -9 L-6 9 L0 9 A9 9 0 0 0 0 -9 Z" fill="${G}" ${S(1.6)}/>`,
  ()=>`<path d="M-7 7 L-7 -9 A16 16 0 0 1 9 7 Z" fill="${G}" ${S(1.6)}/>`];
RULES.push({id:'curve-match',same:['v'],week:1,from:'Odd one out (Q9)',title:'Thick line and grey shape: curved or straight',
 formats:['odd','like3'],
 ctx:()=>({v:pick(['same','same','opposite'])}),
 explain:c=>c.v==='same'?'Look at the thick black line and the small grey shape together. If the line is curved, the grey shape has a curved edge. If the line is made of straight pieces, the grey shape has only straight sides.'
   :'Look at the thick black line and the small grey shape together. They are always OPPOSITES: a curved line goes with a straight-sided grey shape, and a straight line goes with a grey shape that has a curved edge.',
 fit:c=>B2(c.v,true),miss:c=>B2(c.v,false)});
function B2(v,ok){
  for(;;){
    const curvedLine=chance(.5),same=(v==='same')===ok,curvedShape=same?curvedLine:!curvedLine;
    const n=ri(4,6),O=ngon(n,56,60,34,rnd(0,TAU)).map(([x,y])=>[x+rnd(-5,5),y+rnd(-5,5)]);
    const i=ri(0,n-1),p=O[i],q=O[(i+1)%n],M=[(p[0]+q[0])/2,(p[1]+q[1])/2];
    let t=[q[0]-p[0],q[1]-p[1]];const L=Math.hypot(t[0],t[1]);if(L<30)continue;t=[t[0]/L,t[1]/L];
    const cen=centroid(O);let nv=[t[1],-t[0]];if((M[0]-cen[0])*nv[0]+(M[1]-cen[1])*nv[1]<0)nv=[-nv[0],-nv[1]];
    const at=(a,b)=>[M[0]+t[0]*a+nv[0]*b,M[1]+t[1]*a+nv[1]*b],P2=v=>f1(v[0])+' '+f1(v[1]);
    let thick,tp;
    if(curvedLine){
      thick=pick([()=>`M${P2(at(-13,-11))} Q${P2(at(0,40))} ${P2(at(14,-6))}`,()=>`M${P2(at(-12,-12))} Q${P2(at(-8,30))} ${P2(at(18,12))}`,
        ()=>`M${P2(at(-15,-8))} C${P2(at(-15,22))} ${P2(at(15,22))} ${P2(at(15,-8))}`])();
      tp=[at(0,20),at(-13,-11),at(14,-6)];
    }else{
      const pl=pick([[at(-13,-11),at(-13,12),at(13,12),at(13,-11)],[at(-15,-9),at(-7,14),at(12,14),at(16,3)],[at(-12,-13),at(-12,7),at(6,16),at(16,6)]]);
      thick='M'+pl.map(P2).join(' L');tp=pl;
    }
    if(!inBox(tp,5)||!inBox(O,4))continue;
    const gp=[cen[0]-nv[0]*15+t[0]*rnd(-6,6),cen[1]-nv[1]*15+t[1]*rnd(-6,6)];
    const out=poly(O,`fill="#fff" ${S(2)}`)+`<g transform="translate(${f1(gp[0])} ${f1(gp[1])}) rotate(${ri(0,359)})">${pick(curvedShape?GREY_CURVED:GREY_STRAIGHT)()}</g>`+
      `<path d="${thick}" fill="none" stroke="${INK}" stroke-width="5" stroke-linejoin="miter"/>`;
    const desc=(curvedLine?'The thick line is curved':'The thick line is straight')+(curvedShape?' and the grey shape has a curved edge':' and the grey shape has only straight sides');
    return{svg:svg(out),why:ok?desc+'.':desc+(v==='same'?'. They should match.':'. They should be opposites.')}
  }
}

/* --- C1: the whole picture turns (45/90/135/180) or is mirrored --- */
const rotM=a=>[Math.cos(a),-Math.sin(a),Math.sin(a),Math.cos(a)];
const refM=b=>[Math.cos(2*b),Math.sin(2*b),Math.sin(2*b),-Math.cos(2*b)];
const IDM=[1,0,0,1];
const apply=(M,P)=>P.map(([x,y])=>[M[0]*x+M[1]*y+60,M[2]*x+M[3]*y+60]);
const C1SHAPES={
  star:()=>({t:'poly',P:starP(5,0,0,28,12)}),
  spiral:()=>{const P=[];for(let a=0;a<=15.5;a+=0.25){const r=2+a*1.65;P.push([r*Math.cos(a),r*Math.sin(a)])}return{t:'line',P}},
  flag:()=>({t:'poly',P:[[-16,26],[-16,-26],[22,-12],[-10,0],[-10,26]]}),
  lshape:()=>({t:'poly',P:[[-20,-24],[-6,-24],[-6,10],[20,10],[20,24],[-20,24]]}),
  kite:()=>({t:'poly',P:[[-24,-4],[2,-27],[17,6],[-6,25]]}),
  moon:()=>{const P=[];for(let a=-2.4;a<=2.4;a+=0.2)P.push([26*Math.cos(a),26*Math.sin(a)]);for(let a=2.0;a>=-2.0;a-=0.2)P.push([8+18*Math.cos(a),18*Math.sin(a)]);return{t:'poly',P}}};
function c1Fig(base){
  const sh=C1SHAPES[base.shape](),c=Math.cos(base.al),s=Math.sin(base.al),u=[c,s],v=[-s,c],R=47;
  const at=(a,b)=>[u[0]*a+v[0]*b,u[1]*a+v[1]*b],deco=[];
  deco.push({t:'line',P:[at(-R,0),at(R,0)],w:1.8});
  deco.push({t:'poly',P:[at(-R-3,-3),at(-R+3,-3),at(-R+3,3),at(-R-3,3)],fill:W,w:1.6});
  for(let k=0;k<3;k++){const x=R-2-k*4.5;deco.push({t:'line',P:[at(x-3.5,-3.5),at(x,0),at(x-3.5,3.5)],w:1.8})}
  const bx=base.barEnd*R*0.66;deco.push({t:'line',P:[at(bx,-7),at(bx,7)],w:4.5});
  return{shape:[{...sh,fill:sh.t==='poly'?W:'none',w:2.2}],deco}}
function c1Render(f,Ms,Md){
  const r=(c,M)=>{const P=apply(M,c.P);return c.t==='poly'?poly(P,`fill="${c.fill||'none'}" ${S(c.w)}`):pline(P,S(c.w))};
  return svg(f.shape.map(c=>r(c,Ms)).join('')+f.deco.map(c=>r(c,Md)).join(''))}
function c1Sig(f,Ms,Md){return f.shape.map(c=>apply(Ms,c.P)).concat(f.deco.map(c=>apply(Md,c.P))).map(P=>P.map(p=>Math.round(p[0]/2)+':'+Math.round(p[1]/2)).sort().join(' ')).sort().join('|')}
const C1T=[
  {M:rotM(Math.PI),n:'a half turn (180°)'},{M:rotM(Math.PI/2),n:'a quarter turn clockwise (90°)'},{M:rotM(-Math.PI/2),n:'a quarter turn anticlockwise (90°)'},
  {M:rotM(Math.PI/4),n:'an eighth of a turn clockwise (45°)'},{M:rotM(-Math.PI/4),n:'an eighth of a turn anticlockwise (45°)'},
  {M:rotM(3*Math.PI/4),n:'a turn of 135° clockwise'},{M:refM(Math.PI/2),n:'a mirror image (flipped left to right)',mir:1},{M:refM(0),n:'a mirror image (flipped upside down)',mir:1}];
RULES.push({id:'half-turn',week:1,from:'Shape analogy (Q3)',title:'Turn or flip the whole picture',
 formats:['analogy'],
 explain:q=>`The first picture makes ${q.T.n} to become the second. EVERYTHING changes together: the shape, the line, its end marks and the thick bar. Do exactly the same to the third picture. `+(q.T.mir?'A mirror image is not the same as a turn: check the shape itself, not just the line.':'A turn is not the same as a mirror image, and check the angle: 45°, 90° and 180° all look different.'),
 analogy(force){
  const T=force&&force.T!=null?C1T[force.T]:pick([C1T[0],C1T[0],...C1T.slice(1)]);
  const [s1,s2]=shuffle(Object.keys(C1SHAPES)).slice(0,2),al=()=>pick([30,40,50,60,120,135,150])*D;
  const X1={shape:s1,al:al(),barEnd:pick([1,-1])},X2={shape:s2,al:al(),barEnd:pick([1,-1])};
  const F1=c1Fig(X1),F2=c1Fig(X2);
  if(c1Sig(F1,T.M,T.M)===c1Sig(F1,IDM,IDM))return this.analogy(force);
  const sigs=new Set([c1Sig(F2,T.M,T.M),c1Sig(F2,IDM,IDM)]);
  const pool=shuffle([...C1T.filter(o=>o!==T).map(o=>({M:[o.M,o.M],why:`This is ${o.n}, not ${T.n}.`})),
    {M:[T.M,IDM],why:'The shape has changed, but the line and its end marks have not.'},
    {M:[IDM,T.M],why:'The line has changed, but the shape has not.'}]);
  const wrongs=[];
  for(const o of pool){if(wrongs.length===4)break;const sg=c1Sig(F2,o.M[0],o.M[1]);if(sigs.has(sg))continue;sigs.add(sg);wrongs.push({svg:c1Render(F2,o.M[0],o.M[1]),why:o.why})}
  if(wrongs.length<4)return this.analogy(force);
  return{a:c1Render(F1,IDM,IDM),b:c1Render(F1,T.M,T.M),c:c1Render(F2,IDM,IDM),answer:{svg:c1Render(F2,T.M,T.M),why:`The whole picture has made ${T.n}.`},wrongs,T,idea:{T:C1T.indexOf(T)}}
 }});

/* --- C2: turn by some angle; stripes turn too; plus one extra change (outline or size) --- */
const C2SHAPES={
  arrow:[[-30,0],[-8,-20],[-8,-9],[28,-9],[28,9],[-8,9],[-8,20]],
  pencil:[[-26,-13],[14,-13],[30,0],[14,13],[-26,13]],
  chevron:[[-26,-16],[10,-16],[28,0],[10,16],[-26,16],[-12,0]],
  flag:[[-24,-20],[24,-20],[12,-4],[24,12],[-24,12]]};
function c2Fig(st){
  const P=C2SHAPES[st.shape],O=offsetPoly(P,4.5),id=uid('h'),ns='vector-effect="non-scaling-stroke"';
  const outer=st.dashed?`fill="none" stroke="${INK}" stroke-width="1.8" stroke-dasharray="4 3" ${ns}`:`fill="none" ${S(1.8)} ${ns}`;
  return svg(`<defs>${hatchDef(id,st.th)}</defs><g transform="translate(60 60) rotate(${st.phi}) scale(${st.s})">${poly(O,outer)}${poly(P,`fill="url(#${id})" ${S(2)} ${ns}`)}</g>`)}
const turnTxt=r=>({90:'a quarter turn clockwise (90°)','-90':'a quarter turn anticlockwise (90°)',180:'a half turn (180°)',45:'an eighth of a turn clockwise (45°)','-45':'an eighth of a turn anticlockwise (45°)',135:'a 135° turn clockwise','-135':'a 135° turn anticlockwise'})[r];
const c2Key=s=>[((s.phi%360)+360)%360,(((s.phi+s.th)%180)+180)%180,s.s.toFixed(2),s.dashed].join('/');
RULES.push({id:'quarter-turn-hatch',week:1,from:'Shape analogy (Q4)',title:'Turn with the stripes, plus one more change',
 formats:['analogy'],
 explain:q=>`The shape makes ${turnTxt(q.rot)}, and the stripes inside turn WITH it. `+(q.change==='outline'?`The outer line also changes from ${q.from} to ${q.to}, and the size stays the same.`:`It also gets ${q.f>1?'BIGGER':'SMALLER'}, and the outer line stays the same.`)+' Check every change before you choose.',
 analogy(force){
  const rot=force?force.rot:pick([90,-90,90,-90,180,45,-45,135,-135]),change=force?force.change:pick(['outline','outline','size']),d0=chance(.5),[sa,sc]=shuffle(Object.keys(C2SHAPES)).slice(0,2);
  const f=change==='size'?pick([1.4,1/1.4]):1;
  const sz=()=>change==='size'?(f>1?pick([.75,.85]):pick([1.2,1.3])):pick([.9,1,1.3]);
  const ang=()=>pick([0,45,90,135,180,225,270,315]);
  const A={shape:sa,phi:ang(),s:sz(),th:pick([45,135]),dashed:d0},C={shape:sc,phi:ang(),s:sz(),th:pick([45,135,0]),dashed:d0};
  const chg=st=>change==='outline'?{...st,dashed:!d0}:{...st,s:+(st.s*f).toFixed(3)};
  const B=chg({...A,phi:A.phi+rot}),ans=chg({...C,phi:C.phi+rot});
  const keys=new Set([c2Key(ans)]),wrongs=[];
  const add=(st,why)=>{const k=c2Key(st);if(wrongs.length<4&&!keys.has(k)){keys.add(k);wrongs.push({svg:c2Fig(st),why})}};
  if(rot%180!==0)add({...ans,th:C.th-rot},'The shape turned, but the stripes didn\'t turn with it.');
  const pool=shuffle([
    [{...ans,phi:C.phi-rot},'This has turned the wrong way.'],
    [{...ans,phi:C.phi},'This shape hasn\'t turned at all.'],
    [{...ans,phi:C.phi+rot+(rot>0?45:-45)},'This has turned too far.'],
    [{...ans,phi:C.phi+rot/2},'This hasn\'t turned far enough.'],
    change==='outline'?[{...ans,dashed:d0},`The outer line hasn't changed from ${d0?'dashed':'solid'} to ${d0?'solid':'dashed'}.`]:[{...ans,s:C.s},`The size hasn't changed. It should get ${f>1?'bigger':'smaller'}.`],
    change==='outline'?[{...ans,s:C.s>1.1?.85:1.35},'The size has changed. It should stay the same size.']:[{...ans,s:+(C.s/f).toFixed(3)},`This got ${f>1?'smaller':'bigger'} instead of ${f>1?'bigger':'smaller'}.`],
    change==='size'?[{...ans,dashed:!d0},'The outer line has changed. Only the size should change.']:null].filter(Boolean));
  for(const[st,why]of pool)add(st,why);
  return{a:c2Fig(A),b:c2Fig(B),c:c2Fig(C),answer:{svg:c2Fig(ans),why:'Turned the right amount, stripes turned too, and the extra change is right.'},wrongs,
    rot,change,f,from:d0?'dashed':'solid',to:d0?'solid':'dashed',idea:{rot,change}}
 }});

/* --- D1: a black/white pair of one small shape + a small white fraction (½ ⅓ ¼ ⅙) of the big shape --- */
const SMALL={
  square:{f:4,P:[[-9,-9],[9,-9],[9,9],[-9,9]]},rectangle:{f:4,P:[[-13,-7],[13,-7],[13,7],[-13,7]]},
  parallelogram:{f:4,P:[[-13,7],[3,7],[13,-7],[-3,-7]]},trapezium:{f:4,P:[[-13,7],[13,7],[6,-7],[-6,-7]]},
  triangle:{f:3,P:ngon(3,0,2,12)},'right-angled triangle':{f:3,P:[[-9,9],[11,9],[-9,-9]]},
  pentagon:{f:5,P:ngon(5,0,0,11)},'house shape':{f:5,P:[[-9,10],[9,10],[9,-2],[0,-11],[-9,-2]]},hexagon:{f:6,P:ngon(6,0,0,10.5)},
  circle:{f:0,c:'<circle r="9.5"/>'},oval:{f:0,c:'<ellipse rx="13" ry="7"/>'},semicircle:{f:0,c:'<path d="M-11 4 A11 11 0 0 1 11 4 Z"/>'}};
function smallSvg(name,x,y,rot,fill){const s=SMALL[name],a=`fill="${fill}" ${S(1.8)}`;
  return `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${rot})">${s.P?poly(s.P,a):s.c.replace('/>',` ${a}/>`)}</g>`}
function clipN(P,n){const side=p=>p[0]*n[0]+p[1]*n[1],out=[];
  for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],sa=side(a),sb=side(b);
    if(sa>=-1e-9)out.push(a);if((sa>=-1e-9)!==(sb>=-1e-9)){const t=sa/(sa-sb);out.push([a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])])}}return out}
function wedge(P,th,k){ // the 1/k slice of a shape centred on 0,0, starting at angle th
  let Q=clipN(P,[-Math.sin(th),Math.cos(th)]);if(k>2){const t2=th+TAU/k;Q=clipN(Q,[Math.sin(t2),-Math.cos(t2)])}return Q}
const BIG={ // sym = order of rotational symmetry; any 1/k slice from the centre is exact when k divides it
  square:{P:()=>ngon(4,0,0,30,Math.PI/4),sym:4},rectangle:{P:()=>[[-34,-20],[34,-20],[34,20],[-34,20]],sym:2},
  hexagon:{P:()=>ngon(6,0,0,30,Math.PI/6),sym:6},parallelogram:{P:()=>[[-32,18],[14,18],[32,-18],[-14,-18]],sym:2},
  octagon:{P:()=>ngon(8,0,0,31,Math.PI/8),sym:8},circle:{P:()=>ngon(48,0,0,30),sym:48,circle:1},
  'equilateral triangle':{P:()=>ngon(3,0,0,36),sym:3}};
const FR={2:'half',3:'third',4:'quarter',6:'sixth'},canCut=(b,k)=>BIG[b].circle||BIG[b].sym%k===0;
function piece(bn,k){const P=BIG[bn].P(),cand=[];P.forEach((p,i)=>{const q=P[(i+1)%P.length];cand.push(Math.atan2(p[1],p[0]),Math.atan2((p[1]+q[1])/2,(p[0]+q[0])/2))});
  const W=wedge(P,BIG[bn].circle?pick([0,Math.PI/2,Math.PI/4]):pick(cand),k),c=centroid(W);return W.map(([x,y])=>[x-c[0],y-c[1]])}
const tf=(P,x,y,rot,k=1)=>P.map(([a,b])=>[x+k*(a*Math.cos(rot)-b*Math.sin(rot)),y+k*(a*Math.sin(rot)+b*Math.cos(rot))]);
RULES.push({id:'black-copy',same:['k'],week:1,from:'Best matches the three (Q8)',title:'Black-and-white pair plus a fraction of the big shape',
 formats:['like3','like2','odd'],
 ctx:()=>({k:pick([2,2,3,4,4,6])}),
 explain:c=>`Each picture needs TWO things: a small shape that appears twice, once black and once white (same shape and size), AND a small white shape that is exactly a ${FR[c.k].toUpperCase()} of the big shape (shrunk and maybe turned). Check both before you choose.`,
 fit:c=>D1(c.k,true),miss:c=>D1(c.k,false)});
function D1(k,ok){
  const names=Object.keys(SMALL),bigs=Object.keys(BIG).filter(b=>canCut(b,k)),bn=pick(bigs);
  const mode=ok?'ok':pick(['nopair','nopair','wrongfrac','wrongfrac','otherbig','neither']);
  let pb=bn,pk=k;
  const own=piece(bn,k),nv=BIG[bn].circle?0:own.length,pairT=pick(names.filter(n=>SMALL[n].f!==nv));let blackT=pairT;
  if(mode==='nopair'||mode==='neither'){const fam=names.filter(n=>n!==pairT&&SMALL[n].f===SMALL[pairT].f);blackT=fam.length&&chance(.7)?pick(fam):pick(names.filter(n=>n!==pairT))}
  if(mode==='wrongfrac'){const ks=[2,3,4,6].filter(x=>x!==k&&canCut(bn,x));if(ks.length)pk=pick(ks);else pb=pick(Object.keys(BIG).filter(b=>b!==bn&&canCut(b,k)))}
  if(mode==='otherbig'||mode==='neither'){const o=Object.keys(BIG).filter(b=>b!==bn&&canCut(b,k));pb=o.length?pick(o):bn;if(pb===bn)pk=[2,3,4,6].find(x=>x!==k&&canCut(bn,x))}
  const pc=pb===bn&&pk===k?own:piece(pb,pk),frTxt=`a ${FR[pk]} of ${pb===bn?'the big':'a'} ${pb}`;
  let why;
  if(ok)why=`A black and a white ${pairT}, and the small white shape is a ${FR[k]} of the big ${bn}.`;
  else if(mode==='nopair')why=`The small white shape is a ${FR[k]} of the big ${bn}, but the black ${blackT} doesn't match the white ${pairT}.`;
  else if(mode==='neither')why=`The black ${blackT} doesn't match the white ${pairT}, and the small white shape is ${frTxt}, not a ${FR[k]} of the big ${bn}.`;
  else why=`There is a black and white ${pairT}, but the small white shape is ${frTxt}, not a ${FR[k]} of the big ${bn}.`;
  const big=tf(BIG[bn].P(),60,58,BIG[bn].circle?0:rnd(0,TAU));
  let spots;for(let t=0;t<500;t++){spots=[0,1,2].map(()=>[rnd(16,104),rnd(16,104)]);
    if(spots.every((p,i)=>spots.every((q,j)=>i>=j||Math.hypot(p[0]-q[0],p[1]-q[1])>30)))break}
  const sc={2:.42,3:.58,4:.6,6:.8}[pk];
  const out=poly(big,`fill="#fff" ${S(2)}`)+shuffle(['w','k','h']).map((it,i)=>{const[x,y]=spots[i];
    if(it==='h')return poly(tf(pc,x,y,rnd(0,TAU),sc),`fill="#fff" ${S(1.8)}`);
    return smallSvg(it==='w'?pairT:blackT,x,y,ri(0,359),it==='w'?W:K)}).join('');
  return{svg:svg(out),why}
}

/* --- D2: layering rules (top only / bottom only / top and bottom / full order) --- */
const LAYER={
  star:{n:'black star',d:()=>poly(starP(8,0,0,14,6.5),`fill="${K}" ${S(1)}`)},
  circle:{n:'striped circle',d:id=>`<defs>${hatchDef(id,45,4.5)}</defs><circle r="11.5" fill="url(#${id})" ${S(2)}/>`},
  hexagon:{n:'long hexagon',d:()=>poly([[-9,-21],[9,-21],[13,-8],[9,21],[-9,21],[-13,8]],`fill="#fff" ${S(2)}`)},
  cup:{n:'cup shape',d:()=>`<path d="M-10 -12 Q0 -8 10 -12 L10 4 Q10 13 0 13 Q-10 13 -10 4 Z" fill="#fff" ${S(2)}/>`},
  triangle:{n:'grey triangle',d:()=>poly(ngon(3,0,2,15),`fill="${G}" ${S(2)}`)}};
const PAIRINGS=[[[0,1],[2,3]],[[0,2],[1,3]],[[0,3],[1,2]]];
const legal=(v,f,b)=>!((v==='top'||v==='topbottom')&&b===0)&&!((v==='bottom'||v==='topbottom')&&f===3)&&!(v==='full'&&f>b);
RULES.push({id:'layer-order',same:['v'],week:1,from:'Best matches the three (Q9)',title:'Which shape is on top',
 formats:['like3','odd'],
 ctx:()=>({order:shuffle(Object.keys(LAYER)).slice(0,4),v:pick(['topbottom','topbottom','top','bottom','full'])}),
 explain:c=>{const n=i=>LAYER[c.order[i]].n;const pre='Look at which shape is on top wherever two shapes overlap. ';
  return pre+({topbottom:`The ${n(0)} is ALWAYS on the top layer and the ${n(3)} is ALWAYS on the bottom layer. The other two can go either way round.`,
    top:`The ${n(0)} is ALWAYS on top of whatever it touches. Everything else can go either way round.`,
    bottom:`The ${n(3)} is ALWAYS underneath whatever it touches. Everything else can go either way round.`,
    full:`The order never changes: ${c.order.map(k=>LAYER[k].n).join(', then ')} (front to back).`})[c.v]},
 fit:(c,i)=>D2(c,i,true),miss:(c,i)=>D2(c,i,false)});
function D2(c,i,ok){
  const pr=PAIRINGS[i!=null&&i<3?i:ri(0,2)].map(([x,y])=>{const o=[[x,y],[y,x]].filter(([f,b])=>legal(c.v,f,b));return pick(o)});
  const cands=pr.map((p,k)=>[[p[0],p[1]],[p[1],p[0]]].filter(([f,b])=>legal(c.v,f,b)).length===1?k:-1).filter(k=>k>=0);
  const flip=ok?-1:pick(cands);
  const spots=shuffle(pick([[[36,38],[84,82]],[[36,82],[84,38]],[[60,32],[60,88]],[[32,60],[88,60]]]));
  const nm=i=>LAYER[c.order[i]].n;
  let out='',why='Every overlap follows the rule.';
  pr.forEach(([f,b],k)=>{
    if(k===flip){[f,b]=[b,f];why=c.v==='full'?`Here the ${nm(f)} is in front of the ${nm(b)}. In the examples it's the other way round.`
      :b===0&&c.v!=='bottom'?`Here the ${nm(0)} is underneath the ${nm(f)}. It should always be on top.`:`Here the ${nm(3)} is on top of the ${nm(b)}. It should always be underneath.`}
    const a=rnd(0,TAU),d=16,g=spots[k];
    const pb=[g[0]-Math.cos(a)*d/2,g[1]-Math.sin(a)*d/2],pf=[g[0]+Math.cos(a)*d/2,g[1]+Math.sin(a)*d/2];
    const draw=(key,p)=>`<g transform="translate(${f1(p[0])} ${f1(p[1])}) rotate(${ri(-40,40)})">${LAYER[key].d(uid('h'))}</g>`;
    out+=draw(c.order[b],pb)+draw(c.order[f],pf);
  });
  return{svg:svg(out),why}
}
