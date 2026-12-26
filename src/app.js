/* ===== Question builder ===== */
const PROMPTS={
  like2:'Which shape on the right is most like the two shapes on the left?',
  like3:'Which shape on the right goes best with the three shapes on the left?',
  odd:'Which shape is the odd one out?',
  series:'Which picture fills the gap in the sequence?',
  analogy:'The first shape changes into the second. Which shape does the third one change into in the same way?'};
function buildQuestion(rule,format,force){
  if(format==='series'){const q=rule.series(force);const opts=shuffle([Object.assign({},q.answer,{ok:true})].concat(q.wrongs));
    return{rule,format,frames:q.frames,opts,explain:rule.explain(q),idea:q.idea}}
  if(format==='analogy'){const q=rule.analogy(force);const opts=shuffle([Object.assign({},q.answer,{ok:true})].concat(q.wrongs));
    return{rule,format,a:q.a,b:q.b,c:q.c,opts,explain:rule.explain(q),idea:q.idea}}
  const ctx=rule.ctx?rule.ctx():{},idea={};
  (rule.same||[]).forEach(k=>{if(force&&force[k]!==undefined)ctx[k]=force[k];idea[k]=ctx[k]});
  if(format==='odd'){const opts=shuffle([0,1,2,3].map(i=>rule.fit(ctx,i)).concat([Object.assign({},rule.miss(ctx,9),{ok:true})]));
    return{rule,format,opts,explain:rule.explain(ctx),idea}}
  const n=format==='like3'?3:2,ex=[];
  for(let i=0;i<n;i++)ex.push(rule.fit(ctx,i).svg);
  const opts=shuffle([Object.assign({},rule.fit(ctx,9),{ok:true})].concat([0,1,2,3].map(()=>rule.miss(ctx,9))));
  return{rule,format,ex,opts,explain:rule.explain(ctx),idea}
}
//GEN-END

/* ===== Progress (this device only) ===== */
const KEY='nvr-progress-v1',MKEY='nvr-meta-v1',ROUND=10,DAILY=10,PER_STICKER=20;
let prog={};try{prog=JSON.parse(localStorage.getItem(KEY))||{}}catch(e){prog={}}
let meta={};try{meta=JSON.parse(localStorage.getItem(MKEY))||{}}catch(e){meta={}}
meta.stars=meta.stars||0;meta.rec=meta.rec||{};REC=meta.rec;meta.best=meta.best||0;meta.days=meta.days||{};meta.name=meta.name||'';
const saveProg=()=>{try{localStorage.setItem(KEY,JSON.stringify(prog));localStorage.setItem(MKEY,JSON.stringify(meta))}catch(e){}};
const stat=id=>prog[id]||(prog[id]={a:0,c:0});
const latestWeek=Math.max.apply(null,RULES.map(r=>r.week));
const $=id=>document.getElementById(id);
const two=n=>(n<10?'0':'')+n;
const dayKey=d=>d.getFullYear()+'-'+two(d.getMonth()+1)+'-'+two(d.getDate());
const today=()=>dayKey(new Date());
function dayStreak(){let d=new Date(),n=0;if((meta.days[dayKey(d)]||0)<DAILY)d.setDate(d.getDate()-1);
  while((meta.days[dayKey(d)]||0)>=DAILY){n++;d.setDate(d.getDate()-1)}return n}
const STICKERS=['🐱 Kitten','🐶 Puppy','🐼 Panda','🐨 Koala','🐯 Tiger','🐸 Frog','🐧 Penguin','🐬 Dolphin','🐙 Octopus','🐢 Turtle','🐰 Bunny','🐝 Bee','🐞 Ladybird','🐴 Pony','🐵 Monkey','🐳 Whale','🌈 Rainbow','🌻 Sunflower','🌸 Blossom','🍓 Strawberry','🍦 Ice cream','🍩 Doughnut','🍰 Cake','🎈 Balloon','🎨 Paint palette','🎀 Bow','⭐ Gold star','🌙 Moon','🏆 Trophy','👑 Crown'];
const stickersEarned=()=>Math.min(STICKERS.length,Math.floor(meta.stars/PER_STICKER));
let cur=null,done=false,last=null,sess={n:0,c:0,streak:0},round={i:0,res:[],stars:0,miss:{},sticker:false},retry=[];
function inPool(r){const sel=$('pick').value;return sel==='all'||sel===r.id||(sel==='shapes'&&!r.verbal)||(sel==='words'&&r.verbal)}
function chooseRule(){
  for(let k=0;k<retry.length;k++){if(retry[k].due<=sess.n){const it=retry[k],r=RULES.filter(x=>x.id===it.id)[0];retry.splice(k,1);if(r&&inPool(r))return{r,again:it}}}
  const sel=$('pick').value;
  const one=RULES.filter(r=>r.id===sel)[0];if(one)return{r:one};
  let pool=RULES.filter(inPool);
  if(pool.length>1)pool=pool.filter(r=>r.id!==last);
  const w=pool.map(r=>{const s=stat(r.id),acc=(s.c+1)/(s.a+2);return(1+3*(1-acc))*(r.week===latestWeek||r.boost===latestWeek?1.4:1)});
  let x=Math.random()*w.reduce((p,q)=>p+q,0);
  for(let i=0;i<pool.length;i++){x-=w[i];if(x<=0)return{r:pool[i]}}
  return{r:pool[pool.length-1]};
}
const chooseFormat=r=>r.verbal?'verbal':r.series?'series':r.analogy?'analogy':(chance(.7)?r.formats[0]:pick(r.formats));
const vKey=v=>v.stem?v.stem:JSON.stringify([v.parts[0],v.parts[2]].concat(v.parts[1].slice().sort(),v.parts[3].slice().sort()));
function levelFor(r){const v=$('lvl').value;if(v!=='auto')return +v;return stat(r.id).lv||1}
function adjustLevel(r,ok){if($('lvl').value!=='auto')return;const s=stat(r.id);s.lv=s.lv||1;
  if(ok){s.run=(s.run||0)+1;if(s.run>=3&&s.lv<3){s.lv++;s.run=0}}else{s.run=0;if(s.lv>1)s.lv--}}
/* Medal for a type, from the last 10 answers */
function medal(r){const s=stat(r.id),h=s.h||'',n=h.length,c=h.split('').filter(x=>x==='1').length;
  if(n<3)return{k:'new',t:'Just started'};
  if(n>=8&&c>=8&&(!r.verbal||(s.lv||1)>=3))return{k:'gold',t:'Gold: mastered'};
  if(c>=6)return{k:'silver',t:'Silver: strong'};
  if(c>=4)return{k:'bronze',t:'Bronze: getting there'};
  return{k:'learn',t:'Still learning'}}

/* ===== UI ===== */
const L='abcde';
const fig=s=>`<div class="fig">${s}</div>`;
const who=()=>meta.name?', '+esc(meta.name):'';
const PRAISE=['Brilliant','Spot on','Super thinking','Yes, well done','Nailed it','Fantastic','You cracked it','Great work','Excellent'];
const NEARLY=['Not quite','Nearly','Good try'];
let sel=[-1,-1];
function header(){
  $('stars').textContent='★ '+meta.stars;
  const ds=dayStreak();$('days').textContent=ds?'🔥 '+ds+(ds===1?' day':' days'):'🔥 0 days';
  const t=meta.days[today()]||0;$('today').textContent=t>=DAILY?'Today ✓ '+t:'Today '+t+' / '+DAILY;
  $('today').className='chip'+(t>=DAILY?' met':'');
  let d='';for(let i=0;i<ROUND;i++){const r=round.res[i];d+=`<i class="${r===1?'y':r===0?'n':i===round.i?'cur':''}"></i>`}
  $('dots').innerHTML=d;$('rn').textContent=round.i<ROUND?`Puzzle ${round.i+1} of ${ROUND}`:'Round finished!';
}
function render(again){
  const q=cur,tagAgain=again?`<div class="again">↻ Same idea as one you missed a moment ago</div>`:'';
  if(q.format==='verbal'){
    const v=q.v;let body;
    if(v.mode==='input')body=`<div class="vq">${v.stem}<div><input id="ans" class="ans${v.upper?' up':''}${v.wide?' wide':''}" type="text" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" maxlength="${v.maxlength}" ${v.inputmode==='numeric'?'inputmode="numeric" pattern="[0-9]*"':''} aria-label="Your answer"><button class="btn" id="chk" type="button">Check</button></div></div>`;
    else{const g=(ws,gi)=>`<span class="grp">(${ws.map((w,i)=>`<button class="wb" type="button" data-g="${gi}" data-i="${i}">${w}</button>`).join('')})</span>`;
      body=`<div class="vq">${v.parts[0]} ${g(v.parts[1],0)} ${v.parts[2]} ${g(v.parts[3],1)} ${v.parts[4]}<div><button class="btn" id="chk" type="button" disabled>Check</button></div></div>`}
    $('qa').innerHTML=`${tagAgain}<div class="prompt">${v.prompt}</div>${body}<div id="fb"></div>`;
    sel=[-1,-1];
    return;
  }
  let stage='';
  if(q.format==='analogy')stage=`<div class="stage">${fig(q.a)}<span class="sym">→</span>${fig(q.b)}<span class="sym">:</span>${fig(q.c)}<span class="sym">→</span><div class="fig"><span class="qm">?</span></div></div>`;
  else if(q.format==='series')stage=`<div class="stage series">${q.frames.map(f=>f?fig(f):'<div class="fig gap"><span class="qm">?</span></div>').join('')}</div>`;
  else if(q.ex)stage=`<div class="stage">${q.ex.map(fig).join('')}</div>`;
  $('qa').innerHTML=`${tagAgain}<div class="prompt">${PROMPTS[q.format]}</div>${stage}
   <div class="opts" id="opts">${q.opts.map((o,i)=>`<button class="opt" type="button" data-i="${i}" aria-label="Option ${L[i]}">${fig(o.svg)}<b>${L[i]}</b></button>`).join('')}</div>
   <div id="fb"></div>`;
}
function next(){
  if(round.i>=ROUND){summary();return}
  const c=chooseRule(),r=c.r;last=r.id;
  const ag=c.again;
  if(r.verbal){const lv=ag?Math.min(ag.lv,levelFor(r)+1):levelFor(r);let v=r.make(lv,ag&&ag.idea);for(let t=0;ag&&t<20&&vKey(v)===ag.key;t++)v=r.make(lv,ag.idea);cur={rule:r,format:'verbal',lv,v,idea:v.idea}}
  else{let f=chooseFormat(r);if(ag&&r.formats&&r.formats.length>1)for(let t=0;t<6&&f===ag.format;t++)f=pick(r.formats);
    cur=buildQuestion(r,f,ag&&ag.idea)}
  done=false;render(c.again);header();
  try{window.scrollTo(0,0)}catch(e){}
  const a=$('ans');if(a)try{a.focus()}catch(e){}
}
function score(ok){
  const s=stat(cur.rule.id);s.a++;if(ok)s.c++;s.h=((s.h||'')+(ok?'1':'0')).slice(-10);
  if(cur.rule.verbal)adjustLevel(cur.rule,ok);
  sess.n++;if(ok){sess.c++;sess.streak++}else{sess.streak=0;round.miss[cur.rule.id]=1;if(!retry.some(x=>x.id===cur.rule.id))retry.push({id:cur.rule.id,due:sess.n+3,idea:cur.idea,lv:cur.lv,format:cur.format,key:cur.v?vKey(cur.v):''})}
  const before=stickersEarned();let gain=0,bonus=false;
  if(ok){gain=1;if(sess.streak%5===0){gain+=2;bonus=true}}
  meta.stars+=gain;round.stars+=gain;if(sess.streak>meta.best)meta.best=sess.streak;
  const t=today();meta.days[t]=(meta.days[t]||0)+1;
  round.res.push(ok?1:0);round.i++;
  const newSticker=stickersEarned()>before;if(newSticker)round.sticker=true;
  saveProg();header();
  return{gain,bonus,newSticker,goal:meta.days[t]===DAILY};
}
function feedback(ok,head,body,sc){
  const lvTag=cur.format==='verbal'?`<span class="tag">${LEVEL_NAME[cur.lv]} question</span>`:'';
  let extra='';
  if(sc.gain)extra+=`<div class="gain pop">+${sc.gain} ★${sc.bonus?` · ${sess.streak} in a row bonus!`:''}</div>`;
  if(sc.newSticker)extra+=`<div class="gain pop">New sticker: ${STICKERS[stickersEarned()-1]}!</div>`;
  if(sc.goal)extra+=`<div class="gain pop">Daily goal done! 🔥</div>`;
  if(!ok)extra+=`<p class="soft">This is exactly the kind we're practising. A new one using the same idea will come back in a few puzzles.</p>`;
  const last=round.i>=ROUND;
  $('fb').innerHTML=`<div class="fb ${ok?'good':'poor'}"><h2>${head}</h2>${extra}${body}<span class="tag">${cur.rule.title}</span>${lvTag}<br>
    <button class="btn" id="nx" type="button">${last?'See my round ★':'Next puzzle'}</button></div>`;
  if(sc.newSticker||sc.goal)confetti(24);
  $('nx').focus();drawProg();
}
function answer(i){
  if(done)return;done=true;
  const q=cur,ok=!!q.opts[i].ok;let ci=0;q.opts.forEach((o,k)=>{if(o.ok)ci=k});
  const sc=score(ok);
  const btns=$('opts').getElementsByClassName('opt');btns[ci].className+=' right';if(!ok)btns[i].className+=' wrong';
  let why='';
  if(!ok)why=`<p><strong>Why not ${L[i]}?</strong> ${q.format==='odd'?'It fits the same rule as the others.':q.opts[i].why}</p>`;
  const odd=q.format==='odd'?`<p><strong>Why ${L[ci]}?</strong> ${q.opts[ci].why}</p>`:'';
  feedback(ok,ok?pick(PRAISE)+who()+'!':`${pick(NEARLY)}. The answer is ${L[ci]}.`,`${why}${odd}<p><strong>The rule:</strong> ${q.explain}</p>`,sc);
}
function checkVerbal(){
  if(done)return;const v=cur.v;let ok;
  if(v.mode==='input'){const el=$('ans'),val=(el.value||'').replace(/\s+/g,'').toLowerCase();if(!val)return;
    ok=val===v.answer.toLowerCase();el.className+=ok?' right':' wrong';el.disabled=true}
  else{if(sel[0]<0||sel[1]<0)return;ok=sel[0]===v.ans[0]&&sel[1]===v.ans[1];
    const bs=$('qa').getElementsByClassName('wb');
    for(let k=0;k<bs.length;k++){const b=bs[k],g=+b.getAttribute('data-g'),i=+b.getAttribute('data-i');
      b.className='wb'+(v.ans[g]===i?' right':sel[g]===i?' wrong':'');b.disabled=true}}
  done=true;$('chk').disabled=true;const sc=score(ok);
  feedback(ok,ok?pick(PRAISE)+who()+'!':`${pick(NEARLY)}.`,`<p><strong>Answer:</strong> ${v.solution}</p><p><strong>Tip:</strong> ${v.explain}</p>`,sc);
}
function summary(){
  const c=round.res.filter(x=>x===1).length,st=c>=9?3:c>=7?2:c>=5?1:0;
  const msg=st===3?'Superstar round!':st===2?'Great round!':st===1?'Good round!':'Well done for sticking at it!';
  const miss=RULES.filter(r=>round.miss[r.id]);
  let big='';for(let i=0;i<3;i++)big+=`<span class="${i<st?'on':''}">★</span>`;
  const t=meta.days[today()]||0;
  $('qa').innerHTML=`<div class="sum"><div class="bigstars pop">${big}</div><h2>${msg}</h2>
   <p class="lead">You got <b>${c} out of ${ROUND}</b> and earned <b>${round.stars} ★</b>.</p>
   ${round.sticker?`<p class="lead pop">You unlocked a new sticker: <b>${STICKERS[stickersEarned()-1]}</b>! See it in your sticker book below.</p>`:''}
   <p>${t>=DAILY?'Daily goal done for today. 🔥':`${DAILY-t} more puzzle${DAILY-t===1?'':'s'} to reach today's goal.`} Your best run ever is ${meta.best} in a row.</p>
   ${miss.length?`<p><strong>Worth another look:</strong></p><ul>${miss.map(r=>`<li>${r.title}</li>`).join('')}</ul>`:'<p>No mistakes at all this round!</p>'}
   <div><button class="btn" id="again" type="button">Start a new round</button></div></div>`;
  $('rn').textContent='Round finished!';
  if(st>=2)confetti(st===3?40:24);
  drawProg();try{window.scrollTo(0,0)}catch(e){}
}
function newRound(){round={i:0,res:[],stars:0,miss:{},sticker:false};next()}
function confetti(n){
  const box=$('cf'),cols=['#ffd23f','#1f4fe0','#e8459b','#138a3e','#ff8a1f','#8e44ff'];let h='';
  for(let i=0;i<n;i++)h+=`<i style="left:${Math.round(Math.random()*100)}%;background:${pick(cols)};-webkit-animation-delay:${(Math.random()*.6).toFixed(2)}s;animation-delay:${(Math.random()*.6).toFixed(2)}s;width:${ri(6,12)}px;height:${ri(10,16)}px"></i>`;
  box.innerHTML=h;setTimeout(()=>{box.innerHTML=''},3200);
}
function drawProg(){
  const weeks=[];RULES.forEach(r=>{if(weeks.indexOf(r.week)<0)weeks.push(r.week)});weeks.sort((a,b)=>b-a);
  $('pg').innerHTML=weeks.map(w=>`<div class="wk">Week ${w}${RULES.filter(r=>r.week===w).every(r=>r.verbal)?' · word and number puzzles':' · shape puzzles'}</div>`+RULES.filter(r=>r.week===w).map(r=>{const s=stat(r.id),p=s.a?Math.round(100*s.c/s.a):0,m=medal(r);
    return `<div class="pr"><span class="nm"><span class="md ${m.k}" title="${m.t}"></span>${r.title} <span class="hint">· ${m.t}${r.verbal&&s.lv?` · ${LEVEL_NAME[s.lv]}`:''}</span></span><span class="ct">${s.a?s.c+' / '+s.a:'new'}</span><span class="track"><i style="width:${p}%"></i></span></div>`}).join('')).join('');
  const got=stickersEarned();
  $('book').innerHTML=STICKERS.map((s,i)=>{const sp=s.indexOf(' ');return i<got?`<div class="stk"><span class="em">${s.slice(0,sp)}</span>${s.slice(sp+1)}</div>`:i===got?`<div class="stk lock"><span class="em">?</span>${PER_STICKER-meta.stars%PER_STICKER} ★ to go</div>`:''}).join('')+
    (got>=STICKERS.length?'':`<div class="stk lock dim"><span class="em">…</span>${STICKERS.length-got-1} more to find</div>`);
  $('bookn').textContent=`${got} of ${STICKERS.length} collected. You get a new sticker for every ${PER_STICKER} stars.`;
}
const og=(lbl,rs)=>`<optgroup label="${lbl}">`+rs.map(r=>`<option value="${r.id}">${r.title}</option>`).join('')+'</optgroup>';
$('pick').innerHTML=`<option value="all">Everything (focus on weakest)</option><option value="shapes">All shape puzzles</option><option value="words">All word and number puzzles</option>`+
  og('Shape puzzles',RULES.filter(r=>!r.verbal))+og('Word and number puzzles',RULES.filter(r=>r.verbal));
try{const v=localStorage.getItem(KEY+'-pick');if(v&&$('pick').querySelector(`option[value="${v}"]`))$('pick').value=v;const l=localStorage.getItem(KEY+'-lvl');if(l)$('lvl').value=l}catch(e){}
$('nm').value=meta.name;
$('nm').addEventListener('input',e=>{meta.name=e.target.value.replace(/^\s+|\s+$/g,'').slice(0,20);saveProg()});
$('pick').addEventListener('change',e=>{try{localStorage.setItem(KEY+'-pick',e.target.value)}catch(_){}last=null;retry=[];if(round.i<ROUND)next()});
$('lvl').addEventListener('change',e=>{try{localStorage.setItem(KEY+'-lvl',e.target.value)}catch(_){}if(cur&&cur.format==='verbal'&&!done&&round.i<ROUND)next()});
$('gear').addEventListener('click',()=>{const s=$('settings'),open=s.className.indexOf('open')<0;s.className=open?'settings open':'settings';$('gear').setAttribute('aria-expanded',open?'true':'false')});
$('qa').addEventListener('click',e=>{
  let t=e.target;while(t&&t!==$('qa')&&!(t.className&&/\b(opt|wb|btn)\b/.test(t.className)))t=t.parentNode;
  if(!t||t===$('qa'))return;
  if(/\bopt\b/.test(t.className))answer(+t.getAttribute('data-i'));
  else if(/\bwb\b/.test(t.className)){if(done)return;const g=+t.getAttribute('data-g'),i=+t.getAttribute('data-i');sel[g]=i;
    const bs=$('qa').getElementsByClassName('wb');for(let k=0;k<bs.length;k++){const b=bs[k];if(+b.getAttribute('data-g')===g)b.className='wb'+(+b.getAttribute('data-i')===i?' on':'')}
    $('chk').disabled=!(sel[0]>=0&&sel[1]>=0)}
  else if(t.id==='chk')checkVerbal();
  else if(t.id==='nx')next();
  else if(t.id==='again')newRound();
});
document.addEventListener('keydown',e=>{
  const tag=e.target.tagName,k=(e.key||'').toLowerCase();
  if(tag==='SELECT'||e.target.id==='nm')return;
  if(tag==='INPUT'){if(k==='enter'){checkVerbal();e.preventDefault()}return}
  if(cur&&cur.format!=='verbal'&&!done&&k.length===1&&(L.indexOf(k)>=0||'12345'.indexOf(k)>=0)){answer(L.indexOf(k)>=0?L.indexOf(k):+k-1);e.preventDefault()}
  else if(k==='enter'&&$('again')&&e.target.id!=='again'){newRound();e.preventDefault()}
  else if(done&&k==='enter'&&e.target.id!=='nx'&&$('nx')){next();e.preventDefault()}});
let armed=false;
$('reset').addEventListener('click',()=>{const b=$('reset');if(!armed){armed=true;b.textContent='Tap again to wipe all progress, stars and stickers';setTimeout(()=>{armed=false;b.textContent='Reset progress'},4000);return}
  prog={};const nm=meta.name;meta={stars:0,best:0,days:{},name:nm};saveProg();armed=false;b.textContent='Reset progress';drawProg();header()});
drawProg();next();
