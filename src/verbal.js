/* ===== Verbal reasoning types (week 2) =====
   Each verbal rule gives make(level) for level 1 (easier) to 3 (harder), returning
   {mode:'input', stem, answer, inputmode, explain, solution}  or
   {mode:'pick', parts:[text, [words], text, [words], text], ans:[i,j], explain, solution}.
   BANK (letter bridges and compound words) is built offline by make_word_banks.py
   and checked against a dictionary so that only one answer works. */
const LEVEL_NAME={1:'easier',2:'medium',3:'harder'};
/* Recently seen bank items per rule (app.js points REC at saved progress), so the same item isn't drawn again soon */
let REC={};
function fresh(id,pool,key){const rec=REC[id]||(REC[id]=[]);let p=pool.filter(q=>rec.indexOf(key(q))<0);
  if(!p.length){const by=k=>rec.indexOf(key(k));p=pool.slice().sort((a,b)=>by(a)-by(b)).slice(0,Math.max(1,Math.ceil(pool.length/4)))}
  const q=pick(p);rec.push(key(q));if(rec.length>Math.min(40,Math.floor(pool.length*.6)))rec.shift();return q}
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);

/* --- Letter that ends one word and starts the next --- */
RULES.push({id:'letter-bridge',week:2,from:'Missing letter (Q3–5)',title:'One letter ends one word and starts the next',verbal:true,
 make(lv,force){
  const pool=BANK.LB.filter(q=>q[5]===lv),q=fresh('letter-bridge',pool.length?pool:BANK.LB,q=>q.slice(0,4).join()),[s1,t1,s2,t2,L]=q;
  return{idea:{},mode:'input',inputmode:'text',maxlength:1,
    prompt:'Find the letter that will finish the first word and start the second word of each pair. The same letter must work for both pairs.',
    stem:`<span class="w">${s1} ( ? ) ${t1}</span><span class="w">${s2} ( ? ) ${t2}</span>`,
    answer:L,
    solution:`<b>${L}</b>: ${s1} + ${L} = <b>${s1+L}</b>, ${L} + ${t1} = <b>${L+t1}</b>; ${s2} + ${L} = <b>${s2+L}</b>, ${L} + ${t2} = <b>${L+t2}</b>.`,
    explain:'Try letters one at a time. A letter only counts if it makes FOUR real words: both words in the first pair and both in the second. Say each new word in your head and check it is a real word, not just a sound.'}
 }});

/* --- Number sequences (focus: two sequences taking turns) --- */
function seqStep(kind,v,i){return kind[0]==='+'?v+kind[1]:kind[0]==='-'?v-kind[1]:kind[0]==='x'?v*kind[1]:kind[0]==='h'?v/2:kind[0]==='g'?v+kind[1]+i*kind[2]:v}
const stepTxt=k=>k[0]==='+'?`add ${k[1]}`:k[0]==='-'?`take away ${k[1]}`:k[0]==='x'?`multiply by ${k[1]}`:k[0]==='h'?'halve each time':k[0]==='c'?'stays the same':k[0]==='g'&&k[1]<0?`take away ${-k[1]}, then ${-k[1]-k[2]}, then ${-k[1]-2*k[2]}…`:`add ${k[1]}, then ${k[1]+k[2]}, then ${k[1]+2*k[2]}…`;
function interleaved(lv,pat){
  for(let tries=0;;tries++){
    const kinds=lv===1?pick([[['+',ri(1,5)],['+',ri(2,6)]],[['+',ri(2,5)],['c']],[['+',ri(2,6)],['-',ri(1,3)]]])
      :lv===2?shuffle([pick([['+',ri(2,7)],['h']]),pick([['-',ri(1,4)],['x',2],['+',ri(8,12)],['c'],['g',-ri(2,4),-ri(1,3)]])])
      :shuffle([pick([['x',2],['x',3],['g',1,1],['h']]),pick([['-',ri(2,6)],['+',ri(3,9)],['g',2,2],['x',2],['g',-ri(2,4),-ri(2,3)]])]);
    if(kinds[0][0]==='x'&&kinds[1][0]==='x')continue;
    const sig=kinds.map(k=>k[0]).sort().join('');if(pat&&pat.sig!==sig&&tries<400)continue;
    const st=[ri(1,lv===3?6:12),ri(1,lv===3?20:15)];
    kinds.forEach((k,j)=>{if(k[0]==='-')st[j]+=ri(20,35);if(k[0]==='c')st[j]=ri(10,50);if(k[0]==='h')st[j]=pick([1,3,5])*32;if(k[0]==='g'&&k[1]<0)st[j]=ri(30,50)});
    const n=ri(6,8),terms=[],sub=[[st[0]],[st[1]]];
    while(sub[0].length+sub[1].length<n+1){for(let j=0;j<2;j++){const s=sub[j];s.push(seqStep(kinds[j],s[s.length-1],s.length-1))}}
    for(let i=0;i<n+1;i++)terms.push(sub[i%2][Math.floor(i/2)]);
    if(terms.some(t=>t<0||t>400||t%1!==0)||new Set(terms).size<4)continue;
    // From medium up, sometimes the gap is in the middle rather than at the end
    const simple=kinds.every(k=>k[0]!=='g');
    let gap=pat&&pat.mid!=null?(pat.mid&&simple?ri(3,n-1):n):lv>=2&&simple&&chance(.35)?ri(3,n-1):n;
    if(gap<n&&Math.floor((n-gap%2)/2)+1<4)gap=n; // keep three known terms in the gap's own sequence
    if(pat&&pat.mid&&gap===n&&simple&&tries<400)continue;
    const ans=terms[gap];
    const show=terms.slice(0,gap===n?n:n+1).map((t,i)=>i===gap?'( ? )':t);
    if(gap===n)show.push('( ? )');
    const odd=terms.filter((_,i)=>i%2===0&&i!==gap&&i<=n),even=terms.filter((_,i)=>i%2===1&&i!==gap&&i<=n),inFirst=gap%2===0;
    const known=terms.filter((_,i)=>i!==gap&&(gap!==n||i<n));
    return{idea:{kind:'int',sig,mid:gap!==n},shown:show,ans,known,mid:gap!==n,solution:`Two sequences take turns. 1st, 3rd, 5th… terms: ${odd.join(', ')} (${stepTxt(kinds[0])}). 2nd, 4th, 6th… terms: ${even.join(', ')} (${stepTxt(kinds[1])}). The missing number belongs to the ${inFirst?'first':'second'} sequence, so it is <b>${ans}</b>.`}
  }
}
function otherSeq(lv,t){
  for(;;){const r=otherSeq1(lv,t);if(r.shown.every(v=>typeof v!=='number'||v>=0)&&r.ans>=0)return r}
}
function otherSeq1(lv,force){
  const t=force||pick(lv===1?['alt','grow','plain','double']:lv===2?['alt','grow','square','tri','halve','altop']:['fib','mulinc','grow2','square','altop','cube']);
  let s=[],sol='';
  if(t==='plain'){const d=ri(3,9),a=ri(1,20),down=chance(.4);s=Array.apply(null,Array(6)).map((_,i)=>down?a+60-d*i:a+d*i);sol=`${down?'Take away':'Add'} ${d} each time.`}
  if(t==='alt'){const a=ri(3,9),b=ri(1,a-1),x=ri(10,30);s=[x];for(let i=1;i<7;i++)s.push(s[i-1]+(i%2?-a:b));sol=`The steps take turns: take away ${a}, then add ${b}.`;if(chance(.5)){s=[x];for(let i=1;i<7;i++)s.push(s[i-1]+(i%2?a:-b));sol=`The steps take turns: add ${a}, then take away ${b}.`}}
  if(t==='grow'){const a=ri(1,10),d=pick([1,2]),down=chance(.35);s=[down?a+60:a];for(let i=1;i<6;i++)s.push(s[i-1]+(down?-1:1)*d*i);sol=`The gaps ${down?'shrink the number by':'grow'}: ${[1,2,3,4,5].map(i=>d*i).join(', ')}… so next ${down?'take away':'add'} ${d*6}.`}
  if(t==='grow2'){const a=ri(1,5);s=[a];for(let i=1;i<6;i++)s.push(s[i-1]+i*i);sol='The gaps are square numbers: 1, 4, 9, 16, 25… so next add 36.'}
  if(t==='square'){const off=pick([0,1,-1,2,3]),st=ri(1,3);s=[0,1,2,3,4,5,6].map(n=>(n+st)*(n+st)+off);sol=`These are the square numbers${off?` ${off>0?'plus':'minus'} ${Math.abs(off)}`:''}: ${st}×${st}, ${st+1}×${st+1}, ${st+2}×${st+2}…`}
  if(t==='tri'){const st=ri(0,3),off=pick([0,0,1,2,5]),T=[1,3,6,10,15,21,28,36,45,55].map(v=>v+off);s=T.slice(st,st+7);sol=`The gaps grow by one each time: +${st+2}, +${st+3}, +${st+4}… (triangle numbers${off?` plus ${off}`:''}).`}
  if(t==='revfib'){const a=ri(1,5),b=ri(a+1,a+6),f=[a,b];for(let i=2;i<8;i++)f.push(f[i-1]+f[i-2]);s=f.reverse().slice(0,7);sol='Each number is the one TWO before it MINUS the one just before it (a Fibonacci sequence running backwards): '+s[0]+' − '+s[1]+' = '+s[2]+', and so on.'}
  if(t==='fib'){const a=ri(1,6),b=ri(2,10);s=[a,b];for(let i=2;i<7;i++)s.push(s[i-1]+s[i-2]);sol='Each number is the two before it added together.'}
  if(t==='mulinc'){const a=ri(1,4);s=[a];for(let i=1;i<6;i++)s.push(s[i-1]*i);sol='Multiply by 1, then 2, then 3, then 4… each time.'}
  if(t==='double'){const a=ri(1,5);s=[a];for(let i=1;i<6;i++)s.push(s[i-1]*2);sol='Double the number each time.'}
  if(t==='halve'){const m=pick([1,3,5,7,9,11,13]);s=[m*pick([32,64])];for(let i=1;i<6;i++)s.push(s[i-1]/2);sol='Halve the number each time.'}
  if(t==='altop'){const a=ri(1,4),m=pick([2,3]),d=ri(1,5);s=[a];for(let i=1;i<7;i++)s.push(i%2?s[i-1]*m:s[i-1]+d);sol=`The steps take turns: multiply by ${m}, then add ${d}.`;if(s[6]>500){s=[a];for(let i=1;i<6;i++)s.push(i%2?s[i-1]*2:s[i-1]+d);sol=`The steps take turns: multiply by 2, then add ${d}.`}}
  if(t==='cube'){const st=ri(1,2),off=pick([0,0,1,-1,2]);s=[1,2,3,4,5,6,7].slice(st-1,st+5).map(n=>n*n*n+off);sol=`These are the cube numbers${off?` ${off>0?'plus':'minus'} ${Math.abs(off)}`:''}: 1×1×1, 2×2×2, 3×3×3…`}
  const ans=s[s.length-1];return{idea:{kind:'other',t},shown:s.slice(0,-1).concat(['( ? )']),ans,solution:sol+` The answer is <b>${ans}</b>.`}
}
RULES.push({id:'number-sequence',week:2,from:'Number sequences (Q19–24)',title:'Number sequences, especially two taking turns',verbal:true,
 make(lv,force){
  const roll=Math.random(),q=force?(force.kind==='int'?interleaved(lv,force):otherSeq(lv,force.t)):roll<.5?interleaved(lv):roll<.75?otherSeq(lv,lv===1?'fib':pick(['fib','revfib'])):otherSeq(lv);
  return{idea:q.idea,mode:'input',inputmode:'numeric',maxlength:5,
    prompt:q.mid?'Find the missing number in the sequence.':'Find the number that continues the sequence in the best way.',
    stem:`<span class="w seq">${q.shown.join(', ')}</span>`,answer:String(q.ans),solution:q.solution,
    explain:'Write the gaps between the numbers underneath. If the gaps look like the numbers themselves, try adding (or taking away) the two numbers before: that is a Fibonacci-type sequence. If the gaps make no pattern, look at every OTHER number: often there are two separate sequences taking turns (1st, 3rd, 5th… and 2nd, 4th, 6th…). Then work out which of the two the next number belongs to.'}
 }});

/* --- Word analogies with two brackets ---
   [A, [right, wrong, wrong], B, [right, wrong, wrong], level, explanation or null for opposite-synonym pairs] */
const WA=[
 ['happy',['cheerful','laugh','party'],'sad',['gloomy','cry','funeral'],1],
 ['big',['huge','elephant','heavy'],'small',['tiny','ant','quiet'],1],
 ['fast',['quick','race','wheel'],'slow',['sluggish','snail','late'],1],
 ['brave',['bold','soldier','battle'],'afraid',['scared','mouse','ghost'],1],
 ['wise',['sensible','owl','book'],'foolish',['silly','clown','balloon'],1],
 ['ancient',['old','ruins','castle'],'modern',['new','phone','city'],1],
 ['hungry',['starving','lunch','stomach'],'full',['stuffed','sofa','belt'],1],
 ['rich',['wealthy','castle','bank'],'poor',['needy','puddle','beg'],2],
 ['begin',['commence','ribbon','bell'],'end',['conclude','curtain','credits'],2],
 ['help',['assist','nurse','kind'],'hinder',['obstruct','wall','slow'],2],
 ['generous',['charitable','wealthy','present'],'selfish',['greedy','poor','toy'],2],
 ['victory',['triumph','trophy','flag'],'defeat',['loss','sulk','whistle'],2],
 ['ascend',['rise','ladder','kite'],'descend',['sink','basement','pebble'],2],
 ['calm',['tranquil','pond','yoga'],'angry',['furious','red','slam'],2],
 ['honest',['truthful','judge','receipt'],'deceitful',['lying','fox','mask'],2],
 ['strong',['mighty','muscle','lift'],'weak',['feeble','kitten','drop'],2],
 ['tired',['weary','pillow','night'],'energetic',['lively','puppy','trampoline'],2],
 ['abundant',['plentiful','harvest','wealthy'],'scarce',['rare','famine','empty'],3],
 ['expand',['enlarge','balloon','puff'],'contract',['shrink','deal','sign'],3],
 ['polite',['courteous','please','queen'],'rude',['insolent','shout','bully'],3],
 ['important',['vital','mayor','crown'],'trivial',['petty','crumb','dust'],3],
 ['cautious',['wary','helmet','tortoise'],'reckless',['rash','motorbike','jump'],3],
 ['humble',['modest','bow','servant'],'arrogant',['conceited','mirror','trumpet'],3],
 ['vague',['unclear','shrug','cloud'],'precise',['exact','needle','compass'],3],
 ['eager',['keen','queue','race'],'reluctant',['unwilling','umbrella','sigh'],3],
 ['loud',['noisy','drum','ears'],'quiet',['silent','library','mouse'],1],
 ['clean',['spotless','soap','bath'],'dirty',['filthy','mud','pig'],1],
 ['kind',['caring','nurse','gift'],'cruel',['unkind','witch','cage'],1],
 ['dark',['gloomy','night','bat'],'bright',['shining','sun','torch'],1],
 ['tidy',['neat','bedroom','drawer'],'messy',['untidy','paint','toddler'],1],
 ['easy',['simple','sum','game'],'hard',['difficult','rock','test'],1],
 ['funny',['amusing','joke','clown'],'serious',['solemn','teacher','frown'],2],
 ['ordinary',['normal','bus','grey'],'unusual',['strange','alien','purple'],2],
 ['shy',['timid','mouse','blush'],'confident',['assured','stage','speech'],2],
 ['danger',['peril','shark','sign'],'safety',['security','helmet','belt'],2],
 ['gather',['collect','basket','shells'],'scatter',['spread','seeds','wind'],2],
 ['permit',['allow','driver','gate'],'forbid',['ban','sign','frown'],2],
 ['attack',['assault','sword','army'],'defend',['protect','castle','goalkeeper'],2],
 ['shut',['closed','door','lock'],'open',['ajar','window','key'],2],
 ['damp',['moist','towel','rain'],'arid',['dry','desert','camel'],3],
 ['praise',['compliment','medal','clap'],'criticise',['condemn','judge','pen'],3],
 ['brief',['concise','case','pants'],'lengthy',['prolonged','queue','giraffe'],3],
 ['frequent',['regular','train','visit'],'rare',['uncommon','steak','gem'],3],
 ['fragile',['delicate','glass','egg'],'sturdy',['robust','table','oak'],3],
 ['ally',['friend','army','team'],'enemy',['foe','war','battle'],3],
 ['transparent',['clear','window','glass'],'opaque',['murky','wall','curtain'],3],
 ['innocent',['blameless','baby','lamb'],'guilty',['culpable','prison','thief'],3],
 ['hasty',['hurried','rush','sprint'],'leisurely',['unhurried','stroll','hammock'],3],
 ['cow',['calf','milk','field'],'hen',['chick','egg','barn'],1,'A young cow is a calf; a young hen is a chick.'],
 ['bear',['cub','honey','forest'],'frog',['tadpole','pond','lily'],2,'A young bear is a cub; a young frog is a tadpole.'],
 ['fox',['den','tail','hen'],'dog',['kennel','bone','lead'],1,'A fox lives in a den; a dog lives in a kennel.'],
 ['spider',['web','fly','legs'],'eagle',['eyrie','feather','sky'],3,'A spider lives in a web; an eagle lives in an eyrie.'],
 ['sheep',['flock','wool','field'],'cow',['herd','milk','barn'],1,'A group of sheep is a flock; a group of cows is a herd.'],
 ['ship',['fleet','sail','sea'],'star',['constellation','sky','shine'],3,'A group of ships is a fleet; a group of stars is a constellation.'],
 ['dog',['bark','tail','bone'],'lion',['roar','mane','cage'],1,'A dog barks; a lion roars.'],
 ['duck',['quack','pond','bread'],'owl',['hoot','tree','night'],1,'A duck quacks; an owl hoots.'],
 ['snake',['hiss','skin','fang'],'horse',['neigh','hoof','saddle'],2,'A snake hisses; a horse neighs.'],
 ['painter',['brush','ladder','wall'],'writer',['pen','book','desk'],2,'A painter works with a brush; a writer works with a pen.'],
 ['baker',['bread','oven','apron'],'author',['book','pen','library'],2,'A baker makes bread; an author makes a book.'],
 ['leaf',['tree','green','autumn'],'feather',['bird','pillow','light'],2,'A leaf is part of a tree; a feather is part of a bird.'],
 ['north',['south','compass','cold'],'left',['right','hand','turn'],1,'South is the opposite of north; right is the opposite of left.'],
 ['bull',['cow','horn','field'],'cockerel',['hen','egg','dawn'],2,'A bull is male and a cow is female; a cockerel is male and a hen is female.'],
 ['nephew',['niece','uncle','cousin'],'son',['daughter','father','baby'],2,'A nephew is a boy and a niece is a girl; a son is a boy and a daughter is a girl.'],
 ['warm',['hot','sun','jumper'],'cool',['freezing','ice','fan'],3,'Hot is a stronger way of saying warm; freezing is a stronger way of saying cool.'],
 ['dog',['puppy','bark','sofa'],'horse',['foal','field','apple'],1,'A young dog is a puppy; a young horse is a foal.'],
 ['cat',['kitten','purr','basket'],'sheep',['lamb','farm','cloud'],1,'A young cat is a kitten; a young sheep is a lamb.'],
 ['swan',['cygnet','lake','white'],'deer',['fawn','antler','park'],3,'A young swan is a cygnet; a young deer is a fawn.'],
 ['goose',['gosling','honk','pond'],'kangaroo',['joey','pouch','hop'],3,'A young goose is a gosling; a young kangaroo is a joey.'],
 ['bee',['hive','honey','buzz'],'badger',['sett','stripe','night'],3,'A bee lives in a hive; a badger lives in a sett.'],
 ['pig',['sty','mud','pink'],'horse',['stable','gallop','rider'],1,'A pig lives in a sty; a horse lives in a stable.'],
 ['bird',['nest','song','feather'],'rabbit',['burrow','carrot','field'],2,'A bird lives in a nest; a rabbit lives in a burrow.'],
 ['wolf',['pack','howl','grey'],'fish',['shoal','fin','pond'],2,'A group of wolves is a pack; a group of fish is a shoal.'],
 ['lion',['pride','mane','zoo'],'bee',['swarm','sting','flower'],3,'A group of lions is a pride; a group of bees is a swarm.'],
 ['stallion',['mare','gallop','field'],'ram',['ewe','horn','wool'],3,'A stallion is a male horse and a mare is a female horse; a ram is a male sheep and a ewe is a female sheep.'],
 ['king',['queen','crown','castle'],'prince',['princess','frog','horse'],1,'The female of a king is a queen; the female of a prince is a princess.'],
 ['chef',['kitchen','soup','hat'],'judge',['court','guilty','hammer'],2,'A chef works in a kitchen; a judge works in a court.'],
 ['pilot',['cockpit','wings','sky'],'surgeon',['theatre','scalpel','mask'],3,'A pilot works in a cockpit; a surgeon works in an operating theatre.'],
 ['hot',['cold','warm','pepper'],'wet',['dry','puddle','towel'],1,'Cold is the opposite of hot; dry is the opposite of wet.'],
 ['early',['late','alarm','bird'],'full',['empty','plate','moon'],1,'Late is the opposite of early; empty is the opposite of full.'],
 ['finger',['hand','glove','point'],'petal',['flower','pink','scent'],1,'A finger is part of a hand; a petal is part of a flower.'],
 ['page',['book','read','number'],'brick',['wall','red','heavy'],2,'A page is part of a book; a brick is part of a wall.']];
function waKind(q){const e=q[5];if(!e)return'synonyms of opposites';
  return /young/.test(e)?'young animals':/lives in/.test(e)?'animal homes':/group of/.test(e)?'groups':/male|girl/.test(e)?'male and female':/works in/.test(e)?'workplaces':/works with|makes/.test(e)?'what people use or make':/opposite/.test(e)?'opposites':/part of/.test(e)?'part of a whole':/stronger/.test(e)?'stronger words':'animal sounds'}
RULES.push({id:'word-analogy',week:2,from:'Word analogies (Q45–49)',title:'Word is to word, as word is to word',verbal:true,
 make(lv,force){
  let pool=force?WA.filter(q=>waKind(q)===force.cat&&q[4]<=Math.max(lv,2)):WA.filter(q=>q[4]===lv);if(force&&pool.length<2)pool=WA.filter(q=>waKind(q)===force.cat);
  const q=fresh('word-analogy',pool.length?pool:WA,q=>q[0]+q[2]),[A,o1,B,o2,,ex]=q;
  const s1=shuffle([0,1,2]),s2=shuffle([0,1,2]);
  return{idea:{cat:waKind(q)},ideaName:waKind(q),mode:'pick',prompt:'Choose one word from each set of brackets to complete the sentence in the most sensible way.',
    parts:[`<b>${A[0].toUpperCase()+A.slice(1)}</b> is to`,s1.map(i=>o1[i]),`as <b>${B}</b> is to`,s2.map(i=>o2[i]),''],
    ans:[s1.indexOf(0),s2.indexOf(0)],
    solution:ex?`<b>${o1[0]}</b> and <b>${o2[0]}</b>. ${ex}`:`<b>${o1[0]}</b> and <b>${o2[0]}</b>. ${o1[0][0].toUpperCase()+o1[0].slice(1)} means the same as ${A}, and ${o2[0]} means the same as ${B}. (${A[0].toUpperCase()+A.slice(1)} and ${B} are opposites.)`,
    explain:'First work out how the two words in bold are linked. Then find the word that has EXACTLY the same link in each half. A word that is only connected to the bold word (like "race" for "fast") is a trap: you need the word that means the same, or that matches the link precisely. Both words must be right.'}
 }});

/* --- Compound words (watch for joins where the sound changes) --- */
RULES.push({id:'compound-word',week:2,from:'Make a new word (Q55–59)',title:'Join two words to make a new word',verbal:true,
 make(lv,force){
  const pool=force?BANK.C.filter(c=>!!c[7]===force.snd&&(force.snd||c[6]===lv)):BANK.C.filter(c=>c[6]===lv),q=fresh('compound-word',pool.length?pool:BANK.C,c=>c[0]+c[1]),[a,b,x1,x2,y1,y2,,snd]=q;
  const l1=shuffle([a,x1,x2]),l2=shuffle([b,y1,y2]);
  return{idea:{snd:!!snd},mode:'pick',prompt:'Choose a word from the first set, followed by a word from the second set, that join together to make a new word.',
    parts:['',l1,'',l2,''],ans:[l1.indexOf(a),l2.indexOf(b)],
    solution:`${a} + ${b} = <b>${a+b}</b>.`+(snd?` Notice that "${a+b}" doesn't SOUND like "${a}" and "${b}" said one after the other, which is why it is easy to miss.`:''),
    explain:'Try joining each word in the first set to each word in the second set, and look at the SPELLING of the new word, not just the sound. Many answers sound different once joined (now + here = nowhere, car + pet = carpet, is + land = island).'}
 }});
