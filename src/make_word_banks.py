import random, json, re, itertools
from english_words import get_english_words_set as g
from wordfreq import zipf_frequency as zf, top_n_list
import pronouncing
random.seed(11)
gc=g(['gcide'],lower=True,alpha=True); web=g(['web2'],lower=True,alpha=True)
broad=gc|web
W2L={w for w in g(['web2'],lower=False,alpha=True) if w.islower()}
INFL=lambda w:(w.endswith('s') and (w[:-1] in gc or w[:-2] in gc)) or w.endswith('ed') or w.endswith('ing') or w.endswith('ly') or w.endswith('er') and w[:-2] in gc
Z=lambda w: zf(w,'en')
BAD=set('jew ass arse bum butt damn hell sex sexy kill gun drug drugs nazi rape dick cock tit tits piss shit crap fart porn slut whore pee poo nude naked drunk beer wine booze gay die dead death bomb war wars sin'.split())
top=[w for w in top_n_list('en',60000) if w.isalpha() and w.islower()]
def ok(w): return w not in BAD and not any(b in w for b in ('sex','porn','shit','fuck','cunt','nig','rape','slut','whore','piss','dick','cock'))
isw=lambda w,t: w in gc and w in W2L and Z(w)>=t and ok(w) and not INFL(w)
def real(w): return w in broad or Z(w)>=3.0
# ---------- letter bridge ----------
A=[w for w in top if 3<=len(w)<=6 and isw(w,3.5)]
by_end={};by_start={}
for w in A:
    by_end.setdefault(w[-1],[]).append(w); by_start.setdefault(w[0],[]).append(w)
LB={1:[],2:[],3:[]};seen=set()
letters='abcdefghiklmnoprstwy'
for tries in range(200000):
    L=random.choice(letters)
    e=[w for w in by_end.get(L,[]) if len(w)>=3]; s=[w for w in by_start.get(L,[]) if len(w)>=3]
    if len(e)<2 or len(s)<2: continue
    w1,w3=random.sample(e,2); w2,w4=random.sample(s,2)
    s1,t1,s2,t2=w1[:-1],w2[1:],w3[:-1],w4[1:]
    if len(set([s1,s2,t1,t2]))<4 or len(t1)<2 or len(t2)<2 or len(s1)<2 or len(s2)<2: continue
    alt=[X for X in 'abcdefghijklmnopqrstuvwxyz' if X!=L and real(s1+X) and real(X+t1) and real(s2+X) and real(X+t2)]
    if alt: continue
    # each pair on its own should not have too many letters that work
    a1=[X for X in 'abcdefghijklmnopqrstuvwxyz' if real(s1+X) and real(X+t1)]
    a2=[X for X in 'abcdefghijklmnopqrstuvwxyz' if real(s2+X) and real(X+t2)]
    if len(a1)>3 or len(a2)>3: continue
    m=min(Z(w) for w in (w1,w2,w3,w4)); lv=1 if m>=4.5 else 2 if m>=4.0 else 3
    key=(s1,t1,s2,t2)
    if key in seen or len(LB[lv])>=140: continue
    seen.add(key); LB[lv].append([s1,t1,s2,t2,L])
    if all(len(v)>=140 for v in LB.values()): break
print('LB',{k:len(v) for k,v in LB.items()})
for k in LB: print(k,LB[k][:6])
# ---------- compounds ----------
TWO=set('no in as at be so on up to go me he we us an am it is or by do my of ox'.split())
PRE=set('con com dis pre sub per pro ism ish hal mon tion ian ary ery ory ure jew'.split())
P={w for w in top if ((len(w)>=3 and isw(w,4.0) and w not in PRE) or w in TWO)}
nos=lambda p:[re.sub(r'\d','',x) for x in p]
def sound_same(w,a,b):
    pw=pronouncing.phones_for_word(w)
    if not pw: return None
    pa=pronouncing.phones_for_word(a); pb=pronouncing.phones_for_word(b)
    if not pa or not pb: return None
    W={' '.join(nos(x.split())) for x in pw}
    for x in pa:
        for y in pb:
            if ' '.join(nos(x.split()+y.split())) in W: return True
    return False
SUF={'less','ness','ment','able','ion','ions','ing','ers','est','ies','ism','ist','ful','ally','ive','ous','age','ure','ate','ant','ent'}
C=[]
for w in top:
    if not(5<=len(w)<=10 and isw(w,3.3)): continue
    if w.endswith('s') and w[:-1] in gc: continue
    if w.endswith('ed') or w.endswith('ing') or w.endswith('ly'): continue
    for i in range(2,len(w)-2):
        a,b=w[:i],w[i:]
        if a in P and b in P and len(b)>=3 and b not in SUF and ok(a) and ok(b):
            ss=sound_same(w,a,b)
            if ss is None: continue
            C.append((w,a,b,ss,Z(w),min(Z(a),Z(b))))
print('C',len(C))
random.shuffle(C)
for c in C[:40]: print(c)
json.dump({'LB':LB,'C':C},open('/tmp/gen/raw.json','w'))
# ---------- final banks ----------
BAD2=set('yahoo veto hubby convoy guinea pope hamlet pic firearm godfather woodward bowman guinea phoebe jesus'.split())
LBo=[]
for lv,v in LB.items():
    for q in v:
        ws=[q[0]+q[4],q[4]+q[1],q[2]+q[4],q[4]+q[3]]
        if any(w in BAD2 for w in ws): continue
        LBo.append(q+[lv])
KID='''sun cat dog hat top pen ink red bed cup map bus box fox egg ice key leg arm ear eye toe jam hen pig cow owl bee ant bat net pot lid mud rug van web fan fig gum hug jog kit log mop nut pin rod sip tap tub wig yak zip rain snow wind tree leaf rock sand lake hill road door wall roof bell ring coat sock shoe boot milk cake soup rice corn bean seed nest wing tail foot hand nose face hair king fish bird frog duck lamb goat ship boat cart lamp desk book page song game ball kite drum star moon gold mint pear plum lion bear wolf deer rose lily bush moss cave farm barn park shop town pond cook sing jump swim kick hold pull push fold melt open shut soft loud cold warm blue pink grey dark tall thin slow fast''' 
KID=[w for w in KID.split()]
D1=[w for w in KID if w in gc]
D2=D1
Co=[];cnt={1:0,2:0,3:0}
for (w,a,b,ss,zw,zp) in C:
    if w in BAD2 or a in BAD2 or b in BAD2: continue
    lv=3 if not ss else (1 if zw>=4.0 and zp>=4.5 else 2)
    if cnt[lv]>=(200 if lv==3 else 120): continue
    made=0
    for t in range(400):
        x1,x2=random.sample([d for d in D1 if d!=a],2); y1,y2=random.sample([d for d in D2 if d!=b],2)
        L1=[a,x1,x2];L2=[b,y1,y2]
        if any(p+q2!=w and (real(p+q2)) for p in L1 for q2 in L2): continue
        if len(set(L1+L2))<6: continue
        Co.append([a,b,x1,x2,y1,y2,lv,0 if ss else 1]);made+=1
        if made==2: break
    if made: cnt[lv]+=1
print('LBo',len(LBo),'Co',len(Co),cnt)
json.dump({'LB':LBo,'C':Co},open(__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)),'bank.json'),'w'),separators=(',',':'))
for c in random.sample(Co,15): print(c)
