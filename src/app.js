/* ===== Question builder ===== */
const PROMPTS={
  like2:'Which shape on the right is most like the two shapes on the left?',
  like3:'Which shape on the right goes best with the three shapes on the left?',
  odd:'Which shape is the odd one out?',
  analogy:'The first shape changes into the second. Which shape does the third one change into in the same way?'};
function buildQuestion(rule,format){
  if(format==='analogy'){const q=rule.analogy();const opts=shuffle([Object.assign({},q.answer,{ok:true})].concat(q.wrongs));
    return{rule,format,a:q.a,b:q.b,c:q.c,opts,explain:rule.explain(q)}}
  const ctx=rule.ctx?rule.ctx():{};
  if(format==='odd'){const opts=shuffle([0,1,2,3].map(i=>rule.fit(ctx,i)).concat([Object.assign({},rule.miss(ctx,9),{ok:true})]));
    return{rule,format,opts,explain:rule.explain(ctx)}}
  const n=format==='like3'?3:2,ex=[];
  for(let i=0;i<n;i++)ex.push(rule.fit(ctx,i).svg);
  const opts=shuffle([Object.assign({},rule.fit(ctx,9),{ok:true})].concat([0,1,2,3].map(()=>rule.miss(ctx,9))));
  return{rule,format,ex,opts,explain:rule.explain(ctx)}
}
//GEN-END

/* ===== Progress (this device only) ===== */
const KEY='nvr-progress-v1';
let prog={};try{prog=JSON.parse(localStorage.getItem(KEY))||{}}catch(e){prog={}}
const saveProg=()=>{try{localStorage.setItem(KEY,JSON.stringify(prog))}catch(e){}};
const stat=id=>prog[id]||(prog[id]={a:0,c:0});
const latestWeek=Math.max.apply(null,RULES.map(r=>r.week));
const $=id=>document.getElementById(id);
let cur=null,done=false,last=null,sess={n:0,c:0,streak:0};
function chooseRule(){
  const sel=$('pick').value;
  const one=RULES.filter(r=>r.id===sel)[0];if(one)return one;
  let pool=RULES.filter(r=>sel==='all'||(sel==='shapes'?!r.verbal:r.verbal));
  if(pool.length>1)pool=pool.filter(r=>r.id!==last);
  const w=pool.map(r=>{const s=stat(r.id),acc=(s.c+1)/(s.a+2);return(1+3*(1-acc))*(r.week===latestWeek?1.4:1)});
  let x=Math.random()*w.reduce((p,q)=>p+q,0);
  for(let i=0;i<pool.length;i++){x-=w[i];if(x<=0)return pool[i]}
  return pool[pool.length-1];
}
const chooseFormat=r=>r.verbal?'verbal':r.analogy?'analogy':(chance(.7)?r.formats[0]:pick(r.formats));
function levelFor(r){const v=$('lvl').value;if(v!=='auto')return +v;return stat(r.id).lv||1}
function adjustLevel(r,ok){if($('lvl').value!=='auto')return;const s=stat(r.id);s.lv=s.lv||1;
  if(ok){s.run=(s.run||0)+1;if(s.run>=3&&s.lv<3){s.lv++;s.run=0}}else{s.run=0;if(s.lv>1)s.lv--}}

/* ===== UI ===== */
const L='abcde';
const fig=s=>`<div class="fig">${s}</div>`;
let sel=[-1,-1];
function render(){
  const q=cur;
  if(q.format==='verbal'){
    const v=q.v;let body;
    if(v.mode==='input')body=`<div class="vq">${v.stem}<div><input id="ans" class="ans" type="text" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" maxlength="${v.maxlength}" ${v.inputmode==='numeric'?'inputmode="numeric" pattern="[0-9]*"':''} aria-label="Your answer"><button class="btn" id="chk" type="button">Check</button></div></div>`;
    else{const g=(ws,gi)=>`<span class="grp">(${ws.map((w,i)=>`<button class="wb" type="button" data-g="${gi}" data-i="${i}">${w}</button>`).join('')})</span>`;
      body=`<div class="vq">${v.parts[0]} ${g(v.parts[1],0)} ${v.parts[2]} ${g(v.parts[3],1)} ${v.parts[4]}<div><button class="btn" id="chk" type="button" disabled>Check</button></div></div>`}
    $('qa').innerHTML=`<div class="prompt">${v.prompt}</div>${body}<div id="fb"></div>`;
    sel=[-1,-1];
    return;
  }
  let stage='';
  if(q.format==='analogy')stage=`<div class="stage">${fig(q.a)}<span class="sym">→</span>${fig(q.b)}<span class="sym">:</span>${fig(q.c)}<span class="sym">→</span><div class="fig"><span class="qm">?</span></div></div>`;
  else if(q.ex)stage=`<div class="stage">${q.ex.map(fig).join('')}</div>`;
  $('qa').innerHTML=`<div class="prompt">${PROMPTS[q.format]}</div>${stage}
   <div class="opts" id="opts">${q.opts.map((o,i)=>`<button class="opt" type="button" data-i="${i}" aria-label="Option ${L[i]}">${fig(o.svg)}<b>${L[i]}</b></button>`).join('')}</div>
   <div id="fb"></div>`;
}
function next(){
  const r=chooseRule();last=r.id;
  if(r.verbal){const lv=levelFor(r);cur={rule:r,format:'verbal',lv,v:r.make(lv)}}
  else cur=buildQuestion(r,chooseFormat(r));
  done=false;render();
  const a=$('ans');if(a)try{a.focus()}catch(e){}
}
function score(ok){
  const s=stat(cur.rule.id);s.a++;if(ok)s.c++;
  if(cur.rule.verbal)adjustLevel(cur.rule,ok);
  saveProg();
  sess.n++;if(ok){sess.c++;sess.streak++}else sess.streak=0;
  $('sc').textContent=`Score ${sess.c} / ${sess.n}`;$('st').textContent=`Streak ${sess.streak}`;
}
function feedback(ok,head,body){
  const lvTag=cur.format==='verbal'?`<span class="tag">${LEVEL_NAME[cur.lv]} question</span>`:'';
  $('fb').innerHTML=`<div class="fb ${ok?'good':'poor'}"><h2>${head}</h2>${body}<span class="tag">${cur.rule.title}</span>${lvTag}<br>
    <button class="btn" id="nx" type="button">Next puzzle</button></div>`;
  $('nx').focus();drawProg();
}
function answer(i){
  if(done)return;done=true;
  const q=cur,ok=!!q.opts[i].ok;let ci=0;q.opts.forEach((o,k)=>{if(o.ok)ci=k});
  score(ok);
  const btns=$('opts').getElementsByClassName('opt');btns[ci].className+=' right';if(!ok)btns[i].className+=' wrong';
  let why='';
  if(!ok)why=`<p><strong>Why not ${L[i]}?</strong> ${q.format==='odd'?'It fits the same rule as the others.':q.opts[i].why}</p>`;
  const odd=q.format==='odd'?`<p><strong>Why ${L[ci]}?</strong> ${q.opts[ci].why}</p>`:'';
  feedback(ok,ok?'Yes, well done!':`Not quite. The answer is ${L[ci]}.`,`${why}${odd}<p><strong>The rule:</strong> ${q.explain}</p>`);
}
function checkVerbal(){
  if(done)return;const v=cur.v;let ok;
  if(v.mode==='input'){const el=$('ans'),val=(el.value||'').replace(/\s+/g,'').toLowerCase();if(!val)return;
    ok=val===v.answer.toLowerCase();el.className+=ok?' right':' wrong';el.disabled=true}
  else{if(sel[0]<0||sel[1]<0)return;ok=sel[0]===v.ans[0]&&sel[1]===v.ans[1];
    const bs=$('qa').getElementsByClassName('wb');
    for(let k=0;k<bs.length;k++){const b=bs[k],g=+b.getAttribute('data-g'),i=+b.getAttribute('data-i');
      b.className='wb'+(v.ans[g]===i?' right':sel[g]===i?' wrong':'');b.disabled=true}}
  done=true;$('chk').disabled=true;score(ok);
  feedback(ok,ok?'Yes, well done!':'Not quite.',`<p><strong>Answer:</strong> ${v.solution}</p><p><strong>Tip:</strong> ${v.explain}</p>`);
}
function drawProg(){
  const weeks=[];RULES.forEach(r=>{if(weeks.indexOf(r.week)<0)weeks.push(r.week)});weeks.sort((a,b)=>b-a);
  $('pg').innerHTML=weeks.map(w=>`<div class="wk">Week ${w}${w===2?' · word and number puzzles':w===1?' · shape puzzles':''}</div>`+RULES.filter(r=>r.week===w).map(r=>{const s=stat(r.id),p=s.a?Math.round(100*s.c/s.a):0;
    return `<div class="pr"><span class="nm">${r.title} <span class="hint">· ${r.from}${r.verbal&&s.lv?` · ${LEVEL_NAME[s.lv]}`:''}</span></span><span class="ct">${s.a?s.c+' / '+s.a:'new'}</span><span class="track"><i style="width:${p}%"></i></span></div>`}).join('')).join('');
}
const og=(lbl,rs)=>`<optgroup label="${lbl}">`+rs.map(r=>`<option value="${r.id}">${r.title}</option>`).join('')+'</optgroup>';
$('pick').innerHTML=`<option value="all">Everything (focus on weakest)</option><option value="shapes">All shape puzzles</option><option value="words">All word and number puzzles</option>`+
  og('Shape puzzles',RULES.filter(r=>!r.verbal))+og('Word and number puzzles',RULES.filter(r=>r.verbal));
try{const v=localStorage.getItem(KEY+'-pick');if(v&&$('pick').querySelector(`option[value="${v}"]`))$('pick').value=v;const l=localStorage.getItem(KEY+'-lvl');if(l)$('lvl').value=l}catch(e){}
$('pick').addEventListener('change',e=>{try{localStorage.setItem(KEY+'-pick',e.target.value)}catch(_){}last=null;next()});
$('lvl').addEventListener('change',e=>{try{localStorage.setItem(KEY+'-lvl',e.target.value)}catch(_){}if(cur&&cur.format==='verbal'&&!done)next()});
$('qa').addEventListener('click',e=>{
  let t=e.target;while(t&&t!==$('qa')&&!(t.className&&/\b(opt|wb|btn)\b/.test(t.className)))t=t.parentNode;
  if(!t||t===$('qa'))return;
  if(/\bopt\b/.test(t.className))answer(+t.getAttribute('data-i'));
  else if(/\bwb\b/.test(t.className)){if(done)return;const g=+t.getAttribute('data-g'),i=+t.getAttribute('data-i');sel[g]=i;
    const bs=$('qa').getElementsByClassName('wb');for(let k=0;k<bs.length;k++){const b=bs[k];if(+b.getAttribute('data-g')===g)b.className='wb'+(+b.getAttribute('data-i')===i?' on':'')}
    $('chk').disabled=!(sel[0]>=0&&sel[1]>=0)}
  else if(t.id==='chk')checkVerbal();
  else if(t.id==='nx')next();
});
document.addEventListener('keydown',e=>{
  const tag=e.target.tagName,k=(e.key||'').toLowerCase();
  if(tag==='SELECT')return;
  if(tag==='INPUT'){if(k==='enter'){checkVerbal();e.preventDefault()}return}
  if(cur&&cur.format!=='verbal'&&!done&&k.length===1&&(L.indexOf(k)>=0||'12345'.indexOf(k)>=0)){answer(L.indexOf(k)>=0?L.indexOf(k):+k-1);e.preventDefault()}
  else if(done&&k==='enter'&&e.target.id!=='nx'){next();e.preventDefault()}});
let armed=false;
$('reset').addEventListener('click',()=>{const b=$('reset');if(!armed){armed=true;b.textContent='Tap again to wipe all progress';setTimeout(()=>{armed=false;b.textContent='Reset progress'},4000);return}
  prog={};saveProg();armed=false;b.textContent='Reset progress';drawProg()});
drawProg();next();
