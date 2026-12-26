/* ===== Week 4 (26 Dec) word and number types =====
   Mirror-alphabet letter pairs and codes, numbers in brackets (two-step rules), most-opposite words,
   hidden three-letter words. Sequences (Fibonacci, reverse Fibonacci, two taking turns) are in verbal.js. */
const ABC='ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const li=ch=>ABC.indexOf(ch),lc=i=>ABC[((i%26)+26)%26];
const mir=ch=>lc(25-li(ch));
const ALPHA='<div class="abc">'+ABC.split('').join(' ')+'</div>';
const CODEW=["time", "good", "after", "first", "know", "make", "over", "think", "back", "want", "said", "most", "need", "right", "work", "year", "being", "going", "made", "still", "take", "many", "never", "life", "world", "down", "great", "last", "best", "love", "home", "long", "look", "same", "both", "every", "come", "part", "state", "three", "find", "help", "high", "since", "under", "game", "thing", "give", "house", "place", "again", "next", "each", "found", "must", "show", "feel", "sure", "team", "ever", "keep", "might", "money", "free", "away", "left", "city", "name", "night", "play", "until", "doing", "real", "done", "group", "care", "start", "week", "case", "today", "full", "live", "point", "read", "told", "four", "hard", "mean", "once", "tell", "music", "power", "seen", "stop", "water", "based", "call", "head", "small", "took", "white", "came", "side", "went", "later", "line", "order", "party", "open", "thank", "area", "black", "whole", "face", "five", "kind", "maybe", "story", "hope", "least", "able", "book", "early", "local", "post", "young", "talk", "court", "fact", "given", "half", "hand", "level", "mind", "often", "body", "food", "south", "true", "known", "large", "lost", "room", "wrong", "along", "else", "girl", "nice", "close", "idea", "past", "cause", "happy", "human", "move", "wait", "woman", "data", "late", "leave", "north", "watch", "light", "short", "stay", "taken", "deal", "soon", "third", "turn", "among", "check", "form", "heart", "child", "fire", "major", "media", "phone", "easy", "near", "plan", "quite", "west", "final", "front", "list", "ready", "bring", "meet", "type", "baby", "march", "song", "study", "word", "clear", "gave", "month", "self", "board", "cost", "field", "main", "road", "town", "fight", "fine", "force", "hear", "issue", "price", "rest", "space", "term", "wife", "date", "land", "shot", "site", "june", "total", "above", "club", "film", "knew", "lead", "share", "hold", "sense", "star", "test", "view", "break", "event", "hour", "sorry", "wish", "gold", "gone", "king", "learn", "added", "alone", "bank", "east", "movie", "park", "role", "sent", "tried", "worth", "bill", "cool", "sound", "value", "rate", "round", "save", "stand", "stuff", "blue", "drive", "fall", "fast", "felt", "green", "match", "model", "size", "step", "trust", "page", "range", "trade", "upon", "chief", "lower", "send", "style", "vote", "blood", "china", "lord", "stage", "title", "born", "enjoy", "poor", "code", "cover", "door", "hair", "legal", "lose", "pick", "race", "seem", "seven", "sign"];
const HID=[["I paid the {} at the supermarket checkout.", "cashier", "ash", 1], ["The {} kitten hid under the bed.", "scared", "car", 1], ["He {} the heavy shopping home.", "carried", "car", 0], ["The {} fed the cows and sheep.", "farmer", "arm", 1], ["My big {} is three years older than me.", "brother", "her", 4], ["Our {} marked our homework.", "teacher", "tea", 0], ["Put the milk back in the {}.", "fridge", "rid", 1], ["The {} buried their treasure on the island.", "pirates", "ate", 3], ["Light the {} on the birthday cake.", "candle", "and", 1], ["She {} a goal in the last minute.", "scored", "ore", 2], ["My {} tells funny stories about the war.", "grandad", "ran", 1], ["Mars is the red {}.", "planet", "net", 3], ["We need {} to light the bonfire.", "matches", "mat", 0], ["We went {} in a tent by the lake.", "camping", "pin", 3], ["The cheeky {} swung from branch to branch.", "monkey", "key", 3], ["The {} forecast said it would rain.", "weather", "eat", 1], ["Mum peeled the {} for dinner.", "potatoes", "toe", 4], ["Our summer {} was by the seaside.", "holiday", "lid", 2], ["The {} stood in the field to scare the birds.", "scarecrow", "car", 1], ["We ate {} at the picnic.", "sandwiches", "and", 1], ["The {} floated up into the sky.", "balloon", "loo", 3], ["He {} his teeth before bed.", "brushed", "she", 3], ["The {} breathed fire at the knight.", "dragon", "ago", 2], ["A {} arrived for me in the post.", "parcel", "arc", 1], ["She {} in the puddles in her wellies.", "splashed", "ash", 3], ["The {} steered the ship into the harbour.", "captain", "cap", 0], ["The cat {} the back door to be let in.", "scratched", "rat", 2], ["He {} his homework straight after school.", "started", "tar", 1], ["The farmer drove his {} across the field.", "tractor", "act", 2], ["Dad {} the car on the drive.", "washed", "ash", 1], ["The {} hopped across the lawn.", "rabbit", "bit", 3], ["We built a {} on the beach.", "sandcastle", "and", 1], ["The baby was {} in her pram.", "sleeping", "pin", 4], ["The {} melted in the sunshine.", "snowman", "now", 1], ["We hung the Christmas {} on the tree.", "decorations", "rat", 4], ["He {} his drink all over the table.", "spilled", "ill", 2], ["Grandma knitted me a warm {}.", "scarf", "car", 1]];

/* --- Letter pairs: XY is to ZW as AB is to ? --- */
const LPT={
 mirror:{n:'mirror',f:(p)=>p.split('').map(mir).join(''),t:'Each letter is swapped for its MIRROR letter from the other end of the alphabet (A↔Z, B↔Y, C↔X…), and the order stays the same.'},
 mirrorRev:{n:'mirror then swap',f:(p)=>p.split('').map(mir).reverse().join(''),t:'Each letter is swapped for its MIRROR letter (A↔Z, B↔Y, C↔X…), and then the two letters SWAP places.'},
 shift:{n:'move along',f:(p,k)=>p.split('').map(c=>lc(li(c)+k)).join(''),t:k=>`Both letters move ${Math.abs(k)} place${Math.abs(k)===1?'':'s'} ${k>0?'forward':'back'} in the alphabet.`},
 shiftMix:{n:'move both ways',f:(p,k,m)=>lc(li(p[0])+k)+lc(li(p[1])+m),t:(k,m)=>`The first letter moves ${Math.abs(k)} ${k>0?'forward':'back'} and the second letter moves ${Math.abs(m)} ${m>0?'forward':'back'}.`}};
function lpPair(){for(;;){const a=ri(0,25),b=ri(0,25);if(a!==b&&a+b!==25&&Math.abs(a-b)>1)return lc(a)+lc(b)}}
RULES.push({id:'letter-pairs',week:4,from:'Letter pairs (26 Dec)',title:'Letter pairs, especially the mirror alphabet',verbal:true,
 make(lv,force){
  const t=force?force.t:pick(lv===1?['mirror','mirror','shift']:lv===2?['mirror','mirror','mirrorRev','shiftMix']:['mirrorRev','mirrorRev','mirror','shiftMix']);
  for(;;){const k=pick([1,2,3,4,-1,-2,-3]),m=pick([1,2,3,-1,-2,-3]),x=lpPair(),q=lpPair();
    const T=p=>t==='shift'?LPT.shift.f(p,k):t==='shiftMix'?LPT.shiftMix.f(p,k,m):LPT[t].f(p);
    const y=T(x),ans=T(q);
    // avoid examples that a plain "move every letter the same amount" (with wrap-round) also explains, unless that is the rule
    if(t!=='shift'){let clash=false;for(let s=1;s<26;s++)if(LPT.shift.f(x,s)===y&&LPT.shift.f(q,s)!==ans)clash=true;if(clash)continue}
    if(t==='mirror'&&LPT.mirrorRev.f(x)===y)continue;if(t==='mirrorRev'&&LPT.mirror.f(x)===y)continue;
    if(t==='shiftMix'&&(LPT.mirror.f(x)===y||LPT.mirrorRev.f(x)===y))continue;
    const how=t==='shift'?LPT.shift.t(k):t==='shiftMix'?LPT.shiftMix.t(k,m):LPT[t].t;
    return{idea:{t},mode:'input',inputmode:'text',maxlength:2,upper:true,
      prompt:'Find the letters that complete the sentence in the best way. Use the alphabet to help you.',
      stem:`${ALPHA}<span class="w"><b>${x}</b> is to <b>${y}</b> as <b>${q}</b> is to ( ? )</span>`,answer:ans,
      solution:`<b>${ans}</b>. ${how} So ${q} becomes ${ans}.`,
      explain:'Work out what happens to EACH letter separately, then check the order. For the mirror alphabet, a letter and its mirror always add up to 27 (A=1 and Z=26, B=2 and Y=25). If moving along doesn\'t work, try the mirror letters, then check whether the pair has been swapped round.'}}
 }});

/* --- Letter codes: mirror alphabet, both directions --- */
RULES.push({id:'letter-codes',week:4,from:'Alphabet codes (26 Dec)',title:'Letter codes: find the code or the word',verbal:true,
 make(lv,force){
  const dir=force?force.dir:pick(['enc','dec']),t=force?force.t:(chance(lv===1?.6:.8)?'mirror':'shift');
  for(;;){const k=pick([1,2,3,-1,-2]),w1=fresh('letter-codes',CODEW,w=>w).toUpperCase(),w2=pick(CODEW).toUpperCase();if(w1===w2||w2.length<4)continue;
    const E=s=>s.split('').map(c=>t==='mirror'?mir(c):lc(li(c)+k)).join(''),D=s=>s.split('').map(c=>t==='mirror'?mir(c):lc(li(c)-k)).join('');
    const c1=E(w1);if(t==='mirror'){let s=false;for(let j=1;j<26;j++)if(w1.split('').every((ch,i)=>lc(li(ch)+j)===c1[i]))s=true;if(s)continue}
    const how=t==='mirror'?'each letter is swapped for its MIRROR letter (A↔Z, B↔Y, C↔X…)':`each letter moves ${Math.abs(k)} place${Math.abs(k)===1?'':'s'} ${k>0?'forward':'back'} in the alphabet`;
    const q=dir==='enc'?`If the code for <b>${w1}</b> is <b>${c1}</b>, what is the code for <b>${w2}</b>?`:`If the code for <b>${w1}</b> is <b>${c1}</b>, what does <b>${E(w2)}</b> mean?`;
    const ans=dir==='enc'?E(w2):w2;
    return{idea:{dir,t},mode:'input',inputmode:'text',maxlength:w2.length,upper:true,wide:true,
      prompt:dir==='enc'?'Use the code to work out the answer.':'Work out the word from its code.',
      stem:`${ALPHA}<span class="w">${q}</span>`,answer:ans,
      solution:`<b>${ans}</b>. Here ${how}.`+(dir==='dec'&&t==='shift'?' To decode, move the letters the OPPOSITE way.':''),
      explain:'Line the word up with its code, letter by letter, and find the pattern for each letter using the alphabet. With the mirror alphabet, a letter and its code letter add up to 27 (A=1 and Z=26), and decoding works exactly the same way as coding. With a "move along" code, decoding means moving the other way.'}}
 }});

/* --- Numbers in brackets: how have the outside numbers been combined? --- */
const BR={
 add:{f:(a,c)=>a+c,t:'add the two outside numbers',lv:1},sub:{f:(a,c)=>a-c,t:'take the right number from the left number',lv:1},
 mul:{f:(a,c)=>a*c,t:'multiply the two outside numbers',lv:1},div:{f:(a,c)=>a/c,t:'divide the left number by the right number',lv:1},
 addHalf:{f:(a,c)=>(a+c)/2,t:'add the two outside numbers, then HALVE the answer',lv:2},subHalf:{f:(a,c)=>(a-c)/2,t:'take the right number from the left, then HALVE the answer',lv:2},
 dblAdd:{f:(a,c)=>2*a+c,t:'DOUBLE the left number, then add the right number',lv:2},addDbl:{f:(a,c)=>a+2*c,t:'add the left number to DOUBLE the right number',lv:2},
 subDbl:{f:(a,c)=>2*(a-c),t:'take the right number from the left, then DOUBLE the answer',lv:2},addDouble:{f:(a,c)=>2*(a+c),t:'add the two outside numbers, then DOUBLE the answer',lv:2},
 dblSub:{f:(a,c)=>2*a-c,t:'DOUBLE the left number, then take away the right number',lv:3},addThird:{f:(a,c)=>(a+c)/3,t:'add the two outside numbers, then divide by 3',lv:3},
 mulHalf:{f:(a,c)=>a*c/2,t:'multiply the two outside numbers, then HALVE the answer',lv:3},halfAdd:{f:(a,c)=>a/2+c,t:'HALVE the left number, then add the right number',lv:3},
 sub3:{f:(a,c)=>3*(a-c),t:'take the right number from the left, then multiply by 3',lv:3},addMinus:{f:(a,c)=>a+c-10,t:'add the two outside numbers, then take away 10',lv:3}};
const brOK=v=>v%1===0&&v>0&&v<=200;
RULES.push({id:'bracket-numbers',week:4,from:'Numbers in brackets (26 Dec)',title:'Numbers in brackets: two-step rules',verbal:true,
 make(lv,force){
  const pool=Object.keys(BR).filter(k=>BR[k].lv===lv||(lv===1&&BR[k].lv===2&&chance(.5)));
  const r=force?force.r:pick(lv===1?pool:pool.concat(pool.filter(k=>BR[k].lv>1)));
  for(let tries=0;;tries++){
    const big=BR[r].lv===1&&r!=='mul'?40:30,trip=()=>{for(;;){const a=ri(r==='mul'?2:3,r==='mul'?12:big+20),c=ri(2,r==='mul'?9:big);const b=BR[r].f(a,c);if(brOK(b)&&a!==c)return[a,b,c]}};
    const E=[trip(),trip()],Q=trip();if(E[0][0]===E[1][0]&&E[0][2]===E[1][2])continue;
    const cons=Object.keys(BR).filter(k=>E.every(([a,b,c])=>BR[k].f(a,c)===b));
    if(cons.some(k=>BR[k].f(Q[0],Q[2])!==Q[1]))continue;
    const sh=([a,b,c],hide)=>`<span class="w">${a} (${hide?' ? ':b}) ${c}</span>`;
    return{idea:{r},mode:'input',inputmode:'numeric',maxlength:4,
      prompt:'The number in the brackets is made from the two numbers outside it in the same way each time. Find the missing number.',
      stem:sh(E[0])+sh(E[1])+sh(Q,true),answer:String(Q[1]),
      solution:`<b>${Q[1]}</b>. The rule is: ${BR[r].t}. Check: ${E.map(([a,b,c])=>`${a} and ${c} give ${b}`).join('; ')}. So ${Q[0]} and ${Q[2]} give ${Q[1]}.`,
      explain:'Try the simple rules first (add, take away, multiply, divide). If none works for BOTH examples, try two steps: add or take away and then halve or double, or double one number first and then add or take away the other. A rule only counts if it works for both examples.'}}
 }});

/* --- Most opposite meanings (advanced vocabulary) --- */
const OPP=[
 [['functional','efficient','meticulous'],['useless','idle','futile'],3],[['fragile','expendable','tenuous'],['robust','significant','heavy'],3],
 [['scarce','valuable','distant'],['plentiful','generous','crowded'],2],[['timid','polite','gentle'],['audacious','clever','famous'],3],
 [['candid','curious','careful'],['evasive','famous','patient'],3],[['diligent','musical','punctual'],['idle','famous','elderly'],2],
 [['transparent','glassy','fragile'],['opaque','wooden','modern'],3],[['benevolent','wealthy','wise'],['malicious','famous','tall'],3],
 [['verbose','scholarly','elegant'],['succinct','modern','famous'],3],[['ascend','glide','wander'],['plummet','march','whisper'],2],
 [['abundant','fragrant','tropical'],['sparse','bitter','frozen'],3],[['optimistic','talkative','curious'],['pessimistic','clumsy','tired'],2],
 [['conceal','arrange','measure'],['reveal','borrow','cook'],2],[['permanent','solid','famous'],['temporary','careless','tiny'],2],
 [['hostile','armed','distant'],['amiable','clever','tall'],3],[['frugal','careful','honest'],['extravagant','famous','lazy'],3],
 [['obscure','narrow','rural'],['renowned','costly','brave'],3],[['vacant','dusty','narrow'],['occupied','fragrant','famous'],2],
 [['compulsory','daily','costly'],['optional','simple','boring'],2],[['hinder','watch','copy'],['facilitate','arrive','sing'],3],
 [['arrogant','wealthy','clever'],['modest','elderly','brave'],2],[['prosperous','crowded','famous'],['impoverished','elderly','coastal'],3],
 [['reluctant','polite','sleepy'],['eager','clever','tall'],2],[['authentic','costly','heavy'],['counterfeit','shiny','small'],3],
 [['tranquil','green','ancient'],['turbulent','rocky','deep'],3],[['lenient','famous','patient'],['stern','clever','wealthy'],3],
 [['deteriorate','wander','remain'],['improve','whisper','collect'],2],[['shallow','muddy','frozen'],['profound','salty','rapid'],3],
 [['ally','neighbour','soldier'],['adversary','traveller','teacher'],3],[['vivid','large','smooth'],['drab','famous','heavy'],3],
 [['cautious','helpful','quiet'],['reckless','famous','tall'],2],[['ancient','grand','stony'],['contemporary','tiny','wooden'],3],
 [['accept','arrive','borrow'],['reject','travel','listen'],2],[['complex','colourful','modern'],['simple','famous','loud'],1],
 [['generous','famous','sporty'],['miserly','tall','quiet'],2],[['expand','paint','visit'],['contract','borrow','wander'],2],
 [['triumph','journey','festival'],['defeat','holiday','market'],2],[['inferior','ancient','narrow'],['superior','famous','heavy'],2]];
RULES.push({id:'opposites',week:4,from:'Most opposite words (26 Dec)',title:'Pick the two words most opposite in meaning',verbal:true,
 make(lv){
  let pool=OPP.filter(q=>q[2]===lv);if(pool.length<4)pool=OPP.filter(q=>Math.abs(q[2]-lv)<=1);
  const q=fresh('opposites',pool,q=>q[0][0]+q[1][0]),s1=shuffle([0,1,2]),s2=shuffle([0,1,2]);
  return{idea:{},mode:'pick',prompt:'Choose ONE word from each set of brackets so that the two words are the most OPPOSITE in meaning.',
    parts:['',s1.map(i=>q[0][i]),'',s2.map(i=>q[1][i]),''],ans:[s1.indexOf(0),s2.indexOf(0)],
    solution:`<b>${q[0][0]}</b> and <b>${q[1][0]}</b> are opposites.`,
    explain:'Take each word in the first set in turn and ask "what is its opposite?" Then look for that meaning in the second set. Watch out for words that sound negative or "big" but are not true opposites. If you don\'t know a word, rule out the pairs you DO know first.'}
 }});

/* --- Three-letter word hidden in a capitalised word (use the sentence!) --- */
RULES.push({id:'hidden-word',week:4,from:'Missing three letters (26 Dec)',title:'Three letters missing from the word in capitals',verbal:true,
 make(lv){
  const q=fresh('hidden-word',HID,q=>q[1]),[sent,full,h,i]=q,part=(full.slice(0,i)+full.slice(i+3)).toUpperCase();
  return{idea:{},mode:'input',inputmode:'text',maxlength:3,upper:true,
    prompt:'The word in CAPITALS has three letters missing in a row. Those three letters spell a word. Find the three-letter word so that the sentence makes sense.',
    stem:`<span class="w wrap">${sent.replace('{}','<b>'+part+'</b>')}</span>`,answer:h.toUpperCase(),
    solution:`<b>${h.toUpperCase()}</b>: ${full.slice(0,i).toUpperCase()} + ${h.toUpperCase()} + ${full.slice(i+3).toUpperCase()} = <b>${full.toUpperCase()}</b>.`,
    explain:'First read the whole sentence and ask "what word would make sense here?" (who do you pay at a checkout?). Then check that your word contains the capital letters in the same order, with three letters missing in a row that make a real word.'}
 }});
