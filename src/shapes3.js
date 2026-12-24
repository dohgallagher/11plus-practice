/* ===== Week 3 shape rules (24 Dec): "like the three/two" and "fill the gap in the sequence" ===== */
const blk=(x,y)=>`fill="${K}" ${S(1.4)}`;
function tangentRect(p,u,w,h,fill){const t=[-u[1],u[0]],c=[[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]].map(([a,b])=>[p[0]+t[0]*a+u[0]*b,p[1]+t[1]*a+u[1]*b]);return poly(c,`fill="${fill}" ${S(1.4)}`)}
function marker(kind,p,u,fill){fill=fill||K;
  if(kind==='dot')return`<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="5.2" fill="${fill}" ${S(1.3)}/>`;
  if(kind==='tri'){const c=[p[0]+u[0]*3,p[1]+u[1]*3],t=[-u[1],u[0]];return poly([[c[0]+u[0]*7,c[1]+u[1]*7],[c[0]-u[0]*4+t[0]*6,c[1]-u[1]*4+t[1]*6],[c[0]-u[0]*4-t[0]*6,c[1]-u[1]*4-t[1]*6]],`fill="${fill}" ${S(1.3)}`)}
  if(kind==='bar')return tangentRect(p,u,5,15,fill);
  if(kind==='sq')return tangentRect(p,u,9,9,fill===K?W:fill);
  if(kind==='diamond'){const t=[-u[1],u[0]];return poly([[p[0]+u[0]*7,p[1]+u[1]*7],[p[0]+t[0]*5,p[1]+t[1]*5],[p[0]-u[0]*7,p[1]-u[1]*7],[p[0]-t[0]*5,p[1]-t[1]*5]],`fill="${fill}" ${S(1.3)}`)}
  return''}
const MK_NAME={dot:'circle',tri:'triangle',bar:'bar',sq:'square',diamond:'diamond'};

/* --- C1: the order of the markers going round clockwise (p62 Q4) --- */
RULES.push({id:'clockwise-order',same:['k'],week:3,from:'Like the three (p62 Q4)',title:'Going round the shape: the order of the markers',
 formats:['like3','like2','odd'],
 ctx:()=>{const k=chance(.3)?4:3,seq=shuffle(['dot','tri','bar','sq']).slice(0,k);return{k,seq}},
 explain:c=>`Start at the ${MK_NAME[c.seq[0]]} and go round clockwise (the way a clock's hands move). You always meet ${c.seq.map(m=>MK_NAME[m]).join(', then ')}${c.k===3?'':''}, then back to the start. Where they sit and how the shape is turned don't matter, only the ORDER. A mirror image reverses the order.`,
 fit:c=>C1o(c,true),miss:c=>C1o(c,false)});
function C1o(c,ok){
  const n=ri(5,8),rot=rnd(0,TAU),P=ngon(n,60,60,33,rot),slots=[];
  for(let i=0;i<n;i++){slots.push({p:P[i]});const q=P[(i+1)%n];slots.push({p:[(P[i][0]+q[0])/2,(P[i][1]+q[1])/2]})}
  slots.forEach(s=>{s.a=Math.atan2(s.p[1]-60,s.p[0]-60)});
  let pickS;for(let t=0;t<200;t++){pickS=shuffle(slots).slice(0,c.k).sort((a,b)=>a.a-b.a);let good=true;
    for(let i=0;i<c.k;i++){let d=pickS[(i+1)%c.k].a-pickS[i].a;if(i===c.k-1)d+=TAU;if(d<0.9)good=false}if(good)break}
  let seq=c.seq.slice(),why='Same order going round clockwise.';
  if(!ok){if(c.k===3||chance(.5)){seq=seq.slice().reverse();why='The order is reversed: this one goes the other way round (anticlockwise).'}
    else{const i=ri(0,2);const t=seq[i];seq[i]=seq[i+1];seq[i+1]=t;why=`The ${MK_NAME[seq[i]]} and the ${MK_NAME[seq[i+1]]} have swapped places in the order.`}}
  const s0=ri(0,c.k-1);
  let out=poly(P,`fill="#fff" ${S(2)}`);
  pickS.forEach((s,i)=>{const L=Math.hypot(s.p[0]-60,s.p[1]-60),u=[(s.p[0]-60)/L,(s.p[1]-60)/L];out+=marker(seq[(s0+i)%c.k],s.p,u)});
  return{svg:svg(out),why}}

/* --- C2: regular shapes / shapes with a right angle (p62 Q8) --- */
const IRREG={
 rectangle:()=>{const w=ri(34,46),h=ri(18,26);return[[-w,-h],[w,-h],[w,h],[-w,h]].map(p=>[p[0]/1.1,p[1]/1.1])},
 'tall triangle':()=>[[0,-42],[22,34],[-22,34]],
 'right-angled triangle':()=>[[-30,-38],[-30,34],[34,34]],
 trapezium:()=>[[-18,-26],[18,-26],[38,28],[-38,28]],
 kite:()=>[[0,-42],[24,-8],[0,40],[-24,-8]],
 parallelogram:()=>[[-20,-24],[42,-24],[20,24],[-42,24]],
 'squashed hexagon':()=>[[-40,0],[-22,-22],[22,-22],[40,0],[22,22],[-22,22]],
 'odd pentagon':()=>[[0,-40],[36,-8],[24,34],[-30,30],[-38,-12]]};
const RIGHT={square:()=>ngon(4,0,0,40,Math.PI/4),rectangle:IRREG.rectangle,'right-angled triangle':IRREG['right-angled triangle'],
 'L-shape':()=>[[-30,-36],[-6,-36],[-6,10],[30,10],[30,34],[-30,34]],'right-angled trapezium':()=>[[-32,-28],[10,-28],[34,30],[-32,30]],
 'house shape':()=>[[-28,36],[-28,-8],[0,-38],[28,-8],[28,36]]};
const NORIGHT={'equilateral triangle':()=>ngon(3,0,8,42),'regular pentagon':()=>ngon(5,0,2,40),'regular hexagon':()=>ngon(6,0,0,40),kite:IRREG.kite,
 parallelogram:IRREG.parallelogram,'tall triangle':IRREG['tall triangle'],trapezium:IRREG.trapezium,'regular octagon':()=>ngon(8,0,0,40,Math.PI/8)};
function fillFig(P,rot,sc){const id=uid('h'),mode=pick(['hatch','hatch','white','grey','black']),R=P.map(([x,y])=>[60+sc*(x*Math.cos(rot)-y*Math.sin(rot)),60+sc*(x*Math.sin(rot)+y*Math.cos(rot))]);
  const f=mode==='hatch'?`url(#${id})`:mode==='grey'?G:mode==='black'?K:W;
  return svg((mode==='hatch'?`<defs>${hatchDef(id,pick([45,-45,30,60,0,90]),4.5)}</defs>`:'')+poly(R,`fill="${f}" ${S(2)}`))}
RULES.push({id:'regular-shapes',same:['v'],week:3,from:'Like the three (p63 Q8)',title:'Regular shapes (all sides equal) or right angles',
 formats:['like3','like2','odd'],
 ctx:()=>({v:pick(['regular','regular','right'])}),
 explain:c=>c.v==='regular'?'Every shape is REGULAR: all its sides are the same length (and all its corners are the same). The shading, size and how it is turned are only there to distract you. Watch out for rectangles, tall triangles and trapeziums, which look neat but have sides of different lengths.'
   :'Every shape has at least one RIGHT ANGLE (a square corner, like the corner of a page). Shading, size and turning don\'t matter.',
 fit:c=>{if(c.v==='regular'){const n=ri(3,8);return{svg:fillFig(ngon(n,0,n===3?6:0,40),rnd(0,TAU),rnd(.75,1.1)),why:`A regular ${sideName(n)}: all ${n} sides are equal.`}}
   const k=pick(Object.keys(RIGHT));return{svg:fillFig(RIGHT[k](),pick([0,Math.PI/2,Math.PI,rnd(0,TAU)]),rnd(.8,1.1)),why:`A ${k}: it has a right angle.`}},
 miss:c=>{if(c.v==='regular'){const k=pick(Object.keys(IRREG));return{svg:fillFig(IRREG[k](),rnd(0,TAU),rnd(.8,1.1)),why:`A ${k}: its sides are NOT all the same length.`}}
   const k=pick(Object.keys(NORIGHT));return{svg:fillFig(NORIGHT[k](),rnd(0,TAU),rnd(.8,1.1)),why:`A ${k}: it has no right angle.`}}});

/* --- C3: two rules at once: inside shape has one fewer side AND count the diamonds (p63 Q9) --- */
RULES.push({id:'sides-and-diamonds',same:['link'],week:3,from:'Like the three (p63 Q9)',title:'Two rules at once: sides and diamonds',
 formats:['like3','like2'],
 ctx:()=>({link:pick(['out-4','in-3','out-3'])}),
 explain:c=>`TWO things are always true. 1) The black shape inside has ONE FEWER side than the outside shape. 2) The number of diamonds is the number of sides of the ${c.link==='in-3'?'INSIDE shape take away 3':c.link==='out-4'?'OUTSIDE shape take away 4':'OUTSIDE shape take away 3'}. Check both rules for every answer: most wrong answers get one of them right.`,
 fit:c=>C3(c,true),miss:c=>C3(c,false)});
function C3(c,ok){
  const lo=c.link==='out-4'?5:4,n=ri(lo,8),m0=n-1,k0=c.link==='out-4'?n-4:c.link==='in-3'?m0-3:n-3;
  let m=m0,k=k0,why=`Outside ${n} sides, inside ${m0}, ${k0} diamond${k0===1?'':'s'}.`;
  if(!ok){if(chance(.5)){m=pick([m0+1,m0-1,n].filter(x=>x>=3&&x!==m0));why=`The diamonds are right, but the inside shape has ${m} sides: it should have ${m0} (one fewer than ${n}).`}
    else{k=pick([k0+1,k0-1].filter(x=>x>=0&&x<=n));why=`The shapes are right, but there ${k===1?'is':'are'} ${k} diamond${k===1?'':'s'}: there should be ${k0}.`}}
  const rot=rnd(0,TAU),O=ngon(n,60,60,38,rot);let out=poly(O,`fill="#fff" ${S(2)}`)+poly(ngon(m,60,60,17,rnd(0,TAU)),`fill="${K}" ${S(1.5)}`);
  shuffle(O.map((_,i)=>i)).slice(0,k).forEach(i=>{const p=O[i],L=Math.hypot(p[0]-60,p[1]-60);out+=marker('diamond',p,[(p[0]-60)/L,(p[1]-60)/L])});
  return{svg:svg(out),why}}

/* --- C5: both ends of every line match (p67 Q10) --- */
RULES.push({id:'line-ends',same:['v'],week:3,from:'Most like the two (p67 Q10)',title:'Both ends of each line match',
 formats:['like2','like3','odd'],
 ctx:()=>({v:pick(['same','same','swap'])}),
 explain:c=>c.v==='same'?'Look at each line through the middle and check BOTH of its ends. The two ends of every line always have the same shape AND the same colour. The number of lines doesn\'t matter.'
   :'Look at each line through the middle and check BOTH of its ends. The two ends always have the same shape but OPPOSITE colours (black at one end, white at the other).',
 fit:c=>C5(c.v,true),miss:c=>C5(c.v,false)});
function C5(v,ok){
  const L=ri(3,6),a0=rnd(0,Math.PI),kinds=['diamond','sq','tri','dot'];let out='',bad=ok?-1:ri(0,L-1),why=v==='same'?'Every line has matching ends.':'Every line has the same shape at each end, in opposite colours.';
  const op=c=>c===K?W:K;
  for(let j=0;j<L;j++){const a=a0+j*Math.PI/L,u=[Math.cos(a),Math.sin(a)],p=[60+u[0]*40,60+u[1]*40],q=[60-u[0]*40,60-u[1]*40];
    out+=seg(p,q,S(1.6));let k1=pick(kinds),c1=pick([K,W,W,G]);if(v==='swap'&&c1===G)c1=K;let k2=k1,c2=v==='same'?c1:op(c1);
    if(j===bad){if(chance(.5)){k2=pick(kinds.filter(k=>k!==k1));why=`One line has a ${MK_NAME[k1]} at one end and a ${MK_NAME[k2]} at the other.`}
      else{c2=v==='same'?pick([K,W,G].filter(c=>c!==c1)):c1;why=v==='same'?'One line has the same shape at each end but in different colours.':'One line has the same colour at both ends.'}}
    out+=marker(k1,p,u,c1)+marker(k2,q,[-u[0],-u[1]],c2)}
  return{svg:svg(out),why}}

/* --- C6: a chain of overlapping squares: which one is in front (p67 Q5) --- */
RULES.push({id:'square-chain',same:['v'],week:3,from:'Most like the two (p67 Q5)',title:'Chain of squares: which is in front',
 formats:['like2','like3','odd'],
 ctx:()=>({v:pick(['lower','upper'])}),
 explain:c=>`Follow the chain from the top to the bottom. Each square is always ${c.v==='lower'?'IN FRONT of the one above it (lower squares cover higher ones)':'BEHIND the one above it (higher squares cover lower ones)'}. Look closely at where two squares overlap: the one whose outline you can see all the way round is in front. How many squares there are, and which way the chain bends, don't matter.`,
 fit:c=>C6(c.v,true),miss:c=>C6(c.v,false)});
function C6(v,ok){
  for(;;){const n=ri(3,5),s=ri(19,23),P=[[ri(18,40),12]];let bad='',why='Every square is the right way round.';
    for(let i=1;i<n;i++){const dx=pick([-1,1])*ri(8,14),dy=ri(12,s-6);P.push([P[i-1][0]+dx,P[i-1][1]+dy])}
    if(P.some(p=>p[0]<4||p[0]+s>116)||P[n-1][1]+s>116)continue;
    let order=P.map((_,i)=>i);if(v==='upper')order.reverse();
    if(!ok){bad=pick(['swap','swap','round','gap']);
      if(bad==='swap'){const i=ri(0,n-2);const t=order[i];order[i]=order[i+1];order[i+1]=t;why='Two of the squares overlap the wrong way round.'}
      if(bad==='gap'){const j=ri(1,n-1);for(let k=j;k<n;k++)P[k]=[P[k][0],P[k][1]+(s-(P[j][1]-P[j-1][1]))+3];if(P[n-1][1]+s>118)continue;why='Two of the squares don\'t overlap at all.'}
      if(bad==='round')why='These have rounded corners, so they aren\'t squares.'}
    const rx=bad==='round'?7:0;
    return{svg:svg(order.map(i=>`<rect x="${P[i][0]}" y="${P[i][1]}" width="${s}" height="${s}" rx="${rx}" fill="#fff" ${S(1.8)}/>`).join('')),why}}}

/* --- S1: fill the gap in a sequence (sequence page Q8, Q10) --- */
const HEXP=[[0,0],[1,0],[.5,-.87],[-.5,-.87],[-1,0],[-.5,.87],[.5,.87],[1.5,-.87],[2,0]];
function hexCluster(k,mark,flip){let out='';const r=k>6?12:14,pts0=HEXP.slice(0,k).map(([x,y])=>[x*r*1.75,y*r*1.75]);
  const cx=pts0.reduce((s,p)=>s+p[0],0)/k,cy=pts0.reduce((s,p)=>s+p[1],0)/k;
  pts0.forEach((p,i)=>{const x=60+(flip?-1:1)*(p[0]-cx),y=60+p[1]-cy,H=ngon(6,x,y,r,Math.PI/6);
    out+=poly(H,`fill="${i===mark?K:'#fff'}" ${S(1.6)}`);if(i===k-1&&mark!==i)out+=seg([x-r*.8,y-2],[x+r*.8,y-2],S(1.6))+seg([x-r*.8,y+2],[x+r*.8,y+2],S(1.6))});
  return svg(out)}
function arrowFig(ang,dotBlack){const a=ang*D,u=[Math.cos(a),Math.sin(a)];return svg(seg([60-u[0]*34,60-u[1]*34],[60+u[0]*30,60+u[1]*30],S(3))+
  poly([[60+u[0]*40,60+u[1]*40],[60+u[0]*26-u[1]*9,60+u[1]*26+u[0]*9],[60+u[0]*26+u[1]*9,60+u[1]*26-u[0]*9]],`fill="${K}"`)+
  `<circle cx="${f1(60-u[0]*34)}" cy="${f1(60-u[1]*34)}" r="7" fill="${dotBlack?K:W}" ${S(2)}/>`)}
function cellsFig(n,b,g){let out='';const w=100/n;for(let i=0;i<n;i++){const x=10+i*w;out+=`<rect x="${f1(x)}" y="48" width="${f1(w)}" height="24" fill="${i===b?K:i===g?G:W}" ${S(1.6)}/>`}return svg(out)}
const FLAGK=['wave','point','round'];
function flagShape(kind,x,y,side,fill){const s=side,w=22,h=9;
  if(kind==='point')return poly([[x,y],[x+s*(w-6),y],[x+s*w,y+h/2],[x+s*(w-6),y+h],[x,y+h]],`fill="${fill}" ${S(1.4)}`);
  if(kind==='round')return`<path d="M${x} ${y} L${x+s*(w-5)} ${y} A5 4.5 0 0 ${s>0?1:0} ${x+s*(w-5)} ${y+h} L${x} ${y+h} Z" fill="${fill}" ${S(1.4)}/>`;
  return`<path d="M${x} ${y} Q${x+s*w*.33} ${y-5} ${x+s*w*.6} ${y} T${x+s*w} ${y} L${x+s*w} ${y+h} Q${x+s*w*.66} ${y+h-5} ${x+s*w*.4} ${y+h} T${x} ${y+h} Z" fill="${fill}" ${S(1.4)}/>`}
function flagsFig(kinds,sides,cols){let out=seg([60,8],[60,114],S(2));kinds.forEach((k,i)=>{out+=flagShape(k,60,11+i*16.5,sides[i],cols[i])});return svg(out)}
const rotUp=(a,i)=>a.map((_,j)=>a[((j+i)%a.length+a.length)%a.length]);
const SERIES={
 grow:{t:'One more hexagon is added each time, and the striped hexagon is always the NEWEST one added. Count the hexagons, then check the stripes.',
  f:(i,v)=>({k:i+1,mark:-1}),draw:s=>hexCluster(s.k,s.mark),
  wrong:s=>[{k:s.k-1,mark:-1,why:'One hexagon too few.'},{k:Math.min(9,s.k+1),mark:-1,why:'One hexagon too many.'},{k:s.k,mark:0,why:'Right number, but a hexagon is shaded black that shouldn\'t be.'},{k:s.k,mark:-1,flip:1,why:'Right number, but the group is the wrong way round.'}]},
 rotate:{t:'Two things change each time: the arrow turns by the same amount (check the angle), and the circle on its tail swaps between black and white.',
  f:(i,v)=>({a:v.a0+i*v.step,b:i%2===0}),draw:s=>arrowFig(s.a,s.b),
  wrong:(s,v)=>[{a:s.a,b:!s.b,why:'The arrow is right, but the circle is the wrong colour.'},{a:s.a+v.step,b:s.b,why:'The arrow has turned too far.'},{a:s.a-v.step,b:s.b,why:'The arrow hasn\'t turned far enough.'},{a:s.a+180,b:!s.b,why:'The arrow points the wrong way and the circle is wrong.'}]},
 shift:{t:'Track each coloured square separately: the black one moves one place to the right each time (back to the start after the end), and the grey one moves one place to the left.',
  f:(i,v)=>({b:(v.b0+i)%v.n,g:((v.g0-i)%v.n+v.n)%v.n,n:v.n}),draw:s=>cellsFig(s.n,s.b,s.g===s.b?-1:s.g),
  wrong:s=>[{n:s.n,b:(s.b+1)%s.n,g:s.g,why:'The black square has moved one place too far.'},{n:s.n,b:s.b,g:(s.g+1)%s.n,why:'The grey square is in the wrong place.'},{n:s.n,b:s.g,g:s.b,why:'The black and grey squares have swapped.'},{n:s.n,b:(s.b+s.n-1)%s.n,g:(s.g+s.n-1)%s.n,why:'Both squares are one step behind.'}]},
 flags:{t:'Look at the colours and the sides separately. Every step, the whole colour pattern moves UP one flag (the top colour goes to the bottom), and every flag swaps to the other side of the pole. The flag shapes never change.',
  f:(i,v)=>({kinds:v.kinds,sides:v.sides0.map(s=>i%2?-s:s),cols:rotUp(v.cols0,i),i}),draw:s=>flagsFig(s.kinds,s.sides,s.cols),
  wrong:(s,v)=>[{cols:rotUp(v.cols0,s.i-2),why:'The colours have moved DOWN instead of up.'},{sides:s.sides.map(x=>-x),why:'The colours are right, but the flags are on the wrong sides.'},{cols:rotUp(v.cols0,s.i+1),why:'The colours have moved up one place too far.'},{kinds:s.kinds.slice().reverse(),why:'The flag shapes have changed order.'}]}};

RULES.push({id:'fill-gap',week:3,from:'Fill the gap in the sequence (Q8, Q10)',title:'Fill the gap in the sequence',
 formats:['series'],
 explain:q=>SERIES[q.v].t+' Work out each change on its own, from the pictures either side of the gap.',
 series(force){
  const v=force&&force.v?force.v:pick(['grow','rotate','shift','flags']),R=SERIES[v];
  const p={cols0:shuffle([K,K,K,W,W,W]),a0:pick([0,45,90,180,270]),step:pick([45,90,-45,-90,135]),n:5,b0:ri(0,4),g0:ri(0,4),kinds:[0,1,2,3,4,5].map(()=>pick(FLAGK)),sides0:[1,-1,1,-1,1,-1].map(s=>chance(.5)?s:-s)};
  if(new Set(p.kinds).size<2)p.kinds=['wave','point','round','wave','round','point'];
  const gap=v==='grow'?ri(1,4):ri(1,3);
  const frames=[0,1,2,3,4].map(i=>R.draw(R.f(i,p)));
  const st=R.f(gap,p),answer={svg:frames[gap],why:'This fits every change in the sequence.'};
  const seen={};seen[answer.svg]=1;const wrongs=[];
  const add=w=>{if(wrongs.length<4&&!seen[w.svg]){seen[w.svg]=1;wrongs.push(w)}};
  const fromState=(S0,gen)=>R.wrong(S0,p).forEach(w=>{const c=Object.assign({},w);delete c.why;add({svg:R.draw(Object.assign({},S0,c)),why:gen?'This doesn\'t follow every change in the sequence.':w.why})});
  fromState(st);
  [0,1,2,3,4].filter(j=>j!==gap).forEach(j=>add({svg:frames[j],why:`That is picture ${j+1} of the sequence, not the missing one.`}));
  [gap-1,gap+1].forEach(j=>fromState(R.f(j,p),1));
  if(wrongs.length<4)return this.series(force);
  return{frames:frames.map((f,i)=>i===gap?null:f),gap,answer,wrongs:wrongs.slice(0,4),v,idea:{v}}
 }});

/* --- C8: black stars tell you how much of the bowl is black (p63 Q5) --- */
function bowl(cx,cy,r,blackN,start){let out='';for(let i=0;i<4;i++){const a1=Math.PI*(i/4),a2=Math.PI*((i+1)/4),p1=[cx+r*Math.cos(a1),cy+r*Math.sin(a1)],p2=[cx+r*Math.cos(a2),cy+r*Math.sin(a2)];
  const black=((i-start+4)%4)<blackN;out+=`<path d="M${cx} ${cy} L${f1(p1[0])} ${f1(p1[1])} A${r} ${r} 0 0 1 ${f1(p2[0])} ${f1(p2[1])} Z" fill="${black?K:W}" stroke="${black?K:INK}" stroke-width="1"/>`}
  return out+`<path d="M${cx-r} ${cy} A${r} ${r} 0 0 0 ${cx+r} ${cy} Z" fill="none" ${S(2)}/>`}
RULES.push({id:'stars-bowl',same:['link'],week:3,from:'Like the three (p63 Q5)',title:'Count the black stars to know how much is black',
 formats:['like3','like2','odd'],
 ctx:()=>({link:pick(['plus1','plus1','equal'])}),
 explain:c=>`Count the BLACK stars, then count the black quarters of the bowl. The bowl always has ${c.link==='plus1'?'ONE MORE black quarter than there are black stars (0 black stars = 1 black quarter, 1 = 2, 2 = 3)':'the SAME number of black quarters as there are black stars'}. White stars, where the black part is and how the picture is turned don't matter.`,
 fit:c=>C8(c.link,true),miss:c=>C8(c.link,false)});
function C8(link,ok){
  for(;;){const ns=ri(2,3),nb=ri(link==='equal'?1:0,link==='equal'?ns:Math.min(ns,3)),q0=link==='plus1'?nb+1:nb;if(q0>4||q0<0)continue;
    const q=ok?q0:pick([q0-1,q0+1].filter(x=>x>=0&&x<=4));
    const cols=shuffle(Array.apply(null,Array(ns)).map((_,i)=>i<nb?K:W));
    let out=bowl(60,58,42,q,ri(0,4-q));
    cols.forEach((c,i)=>{const x=60+(i-(ns-1)/2)*24+rnd(-3,3),y=38+rnd(-6,4);out+=poly(starP(5,x,y,11,4.8,rnd(-.3,.3)),`fill="${c}" ${S(1.4)}`)});
    const rot=pick([0,0,15,-15,20]);
    return{svg:svg(`<g transform="rotate(${rot} 60 60)">${out}</g>`),why:ok?`${nb} black star${nb===1?'':'s'} and ${q} black quarter${q===1?'':'s'}.`:`${nb} black star${nb===1?'':'s'}, so there should be ${q0} black quarter${q0===1?'':'s'}, but there ${q===1?'is':'are'} ${q}.`}}}

/* --- C9: dandelions + dots inside always make the same total (p63 Q7) --- */
function dandelion(x,y,a){const u=[Math.cos(a),Math.sin(a)],h=[x+u[0]*5,y+u[1]*5];let out=seg([x-u[0]*7,y-u[1]*7],h,S(1.5));
  for(let k=-3;k<=3;k++){const b=a+k*0.4;out+=seg(h,[h[0]+Math.cos(b)*5.5,h[1]+Math.sin(b)*5.5],S(1.1))}return out}
RULES.push({id:'sum-total',same:['T'],week:3,from:'Like the three (p63 Q7)',title:'Two kinds of thing add up to the same total',
 formats:['like3','like2'],
 ctx:()=>({T:ri(4,6)}),
 explain:c=>`Count the dandelions and the dots INSIDE the outline, and add them together. The total is always ${c.T} (for example ${c.T-2} + 2 or 1 + ${c.T-1}). Dots outside the shape don't count, and neither does the shape itself.`,
 fit:c=>C9(c.T,true),miss:c=>C9(c.T,false)});
function C9(T,ok){
  const tot=ok?T:pick([T-1,T+1,T+2]),f=ri(1,tot-1),d=tot-f,n=pick([4,5,6,8]),R=40,O=ngon(n,60,60,R,rnd(0,TAU));
  let out=poly(O,`fill="#fff" ${S(2)}`);const sp=scatter(f+d,26);if(!sp)return C9(T,ok);
  sp.forEach((p,i)=>{const q=[60+(p[0]-60)*.5,60+(p[1]-60)*.5];out+=i<f?dandelion(q[0],q[1],rnd(0,TAU)):`<circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="3" fill="${K}"/>`});
  const outd=ri(1,4);for(let j=0;j<outd;j++){const a=rnd(0,TAU);out+=`<circle cx="${f1(60+52*Math.cos(a))}" cy="${f1(60+52*Math.sin(a))}" r="3" fill="${K}"/>`}
  return{svg:svg(out),why:ok?`${f} dandelion${f===1?'':'s'} + ${d} dot${d===1?'':'s'} inside = ${T}.`:`${f} dandelion${f===1?'':'s'} + ${d} dot${d===1?'':'s'} inside = ${tot}, not ${T}.`}}

/* --- C10: the line crosses itself a set number of times (p63 Q10) --- */
RULES.push({id:'self-cross',same:['T'],week:3,from:'Like the three (p63 Q10)',title:'Count where the line crosses itself',
 formats:['like3','like2','odd'],
 ctx:()=>({T:ri(2,4)}),
 explain:c=>`Follow the line with your finger and count every place where it crosses ITSELF. There are always exactly ${c.T} crossings. Whether the line is dotted, curly or straight, and how big it is, doesn't matter.`,
 fit:c=>C10(c.T,true),miss:c=>C10(c.T,false)});
function crossings(P){let c=0;for(let i=0;i+1<P.length;i++)for(let j=i+2;j+1<P.length;j++)if(segX([P[i],P[i+1]],[P[j],P[j+1]]))c++;return c}
function C10(T,ok){
  const k=ok?T:pick([T-1,T+1,T+1].filter(x=>x>=1)),dash=chance(.3)?' stroke-dasharray="3 2"':'',rot=rnd(0,180);
  for(let tries=0;;tries++){
    const d=rnd(1.9,2.5),sq=rnd(.75,1.15),wob=rnd(0,.2);let P=[];
    for(let t=Math.PI;t<=Math.PI*(1+2*k)+.01;t+=0.07)P.push([t-d*Math.sin(t),-d*Math.cos(t)*sq+wob*Math.sin(t*.5)]);
    const xs=P.map(p=>p[0]),ys=P.map(p=>p[1]),w=Math.max.apply(null,xs)-Math.min.apply(null,xs),h=Math.max.apply(null,ys)-Math.min.apply(null,ys),sc=Math.min(16,90/w,70/h),
      x0=(Math.max.apply(null,xs)+Math.min.apply(null,xs))/2,y0=(Math.max.apply(null,ys)+Math.min.apply(null,ys))/2;
    P=P.map(([x,y])=>[f1(60+(x-x0)*sc),f1(60+(y-y0)*sc)]);
    if(crossings(P)!==k&&tries<80)continue;
    if(crossings(P)!==k)return C10(T,ok);
    return{svg:svg(`<g transform="rotate(${f1(rot)} 60 60)">${pline(P,`stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"${dash}`)}</g>`),why:ok?`It crosses itself ${T} times.`:`It crosses itself ${k} time${k===1?'':'s'}, not ${T}.`}}}
function segX(a,b){const o=(p,q,r)=>Math.sign((q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]));return o(a[0],a[1],b[0])*o(a[0],a[1],b[1])<0&&o(b[0],b[1],a[0])*o(b[0],b[1],a[1])<0}

/* --- C11: striped shape has one more side than the black shape (p67 Q6) --- */
RULES.push({id:'striped-black-sides',same:['d'],week:3,from:'Most like the two (p67 Q6)',title:'Striped shape vs black shape: count the sides',
 formats:['like2','like3','odd'],
 ctx:()=>({d:pick([1,1,-1])}),
 explain:c=>`Each frame holds one BLACK shape and one STRIPED shape. The striped shape always has ONE ${c.d>0?'MORE':'FEWER'} side than the black shape. The frame, the size of the shapes and the direction of the stripes don't matter.`,
 fit:c=>C11(c.d,true),miss:c=>C11(c.d,false)});
function C11(d,ok){
  const m=ri(3,7);let s=m+d,why=`Black ${m} sides, striped ${s} sides.`,blackFill=K,extra=false;
  if(!ok){const w=pick(['count','count','count','nostripe','extra']);if(w==='count'){s=pick([m,m-d,m+2*d].filter(x=>x>=3&&x<=9));why=`Black ${m} sides, striped ${s} sides: that isn't one ${d>0?'more':'fewer'}.`}
    if(w==='nostripe'){blackFill='both';why='Both shapes are black: there is no striped shape.'}if(w==='extra'){extra=true;why='There is a third shape in the frame.'}}
  if(s<3)s=m+1;
  const id=uid('h'),fr=pick(['rect','oval']),dx=-4,dy=4;
  let out=`<defs>${hatchDef(id,pick([0,90,45,-45]),4)}</defs>`;
  const frame=(x,y,f)=>fr==='rect'?`<rect x="${12+x}" y="${18+y}" width="96" height="84" rx="12" fill="${f}" ${S(2)}/>`:`<ellipse cx="${60+x}" cy="${60+y}" rx="48" ry="42" fill="${f}" ${S(2)}/>`;
  out+=frame(dx,dy,'#cfcfcf')+frame(0,0,'#fff');
  const sw=chance(.5),c1=[sw?40:80,60],c2=[sw?80:40,60];
  out+=poly(ngon(m,c1[0],c1[1],15,rnd(0,TAU)),`fill="${K}" ${S(1.4)}`)+poly(ngon(s,c2[0],c2[1],17,rnd(0,TAU)),`fill="${blackFill==='both'?K:`url(#${id})`}" ${S(1.6)}`);
  if(extra)out+=`<circle cx="60" cy="${pick([34,86])}" r="7" fill="#fff" ${S(1.4)}/>`;
  return{svg:svg(out),why}}

/* --- C12: two equal sticks standing exactly above the edges of the pot's foot (p63 Q6, answer d) --- */
RULES.push({id:'pot-sticks',week:3,from:'Like the three (p63 Q6)',title:'Sticks: same length and lined up with the base',
 formats:['like3','like2','odd'],
 explain:()=>'Two things are always true about the sticks. 1) They are the SAME LENGTH. 2) Where each stick touches the rim, it is directly above one of the two upright lines at the edge of the pot\'s foot (imagine dropping a straight line down). The way the sticks lean, whether they cross, the size of the pot and the grey shading don\'t matter.',
 fit:()=>C12(true),miss:()=>C12(false)});
function C12(ok){
  for(;;){const L=ri(16,30),R=ri(90,104),yt=ri(52,62),yb=yt+ri(22,30),inset=ri(6,12),fw=ri(18,34),fx=ri(L+inset+2,R-inset-fw-2),fy=yb+ri(9,13);
    let b1=fx,b2=fx+fw;const len=ri(26,40);let l1=len,l2=len,why='Equal sticks, each above an edge of the foot.';
    if(!ok){if(chance(.5)){l2=len+pick([-1,1])*ri(9,14);why='The two sticks are different lengths.'}
      else{const sh=pick([-1,1])*ri(7,12);if(chance(.5))b1+=sh;else b2+=sh;why='One stick doesn\'t line up with the edge of the foot below it.'}}
    const a1=rnd(-160,-20)*D,a2=rnd(-160,-20)*D,e1=[b1+l1*Math.cos(a1),yt+l1*Math.sin(a1)],e2=[b2+l2*Math.cos(a2),yt+l2*Math.sin(a2)];
    if([e1,e2].some(p=>p[0]<4||p[0]>116||p[1]<4)||b1<L+3||b2>R-3||Math.abs(b1-b2)<10)continue;
    const flip=chance(.5),X=x=>flip?120-x:x;
    const pot=[[L,yt],[R,yt],[R-inset,yb],[fx+fw,yb],[fx+fw,fy],[fx,fy],[fx,yb],[L+inset,yb]].map(([x,y])=>[X(x),y]);
    const shade=[[L,yt],[L+inset,yb],[R-inset,yb]].map(([x,y])=>[X(x),y]);
    const out=poly(pot,`fill="#fff" ${S(2.2)}`)+poly(shade,`fill="${G}" ${S(1.4)}`)+poly(pot,`fill="none" ${S(2.2)}`)+
      seg([X(b1),yt],[X(e1[0]),e1[1]],S(1.8))+seg([X(b2),yt],[X(e2[0]),e2[1]],S(1.8));
    return{svg:svg(out),why}}}
