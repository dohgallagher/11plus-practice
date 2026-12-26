import json,random
from english_words import get_english_words_set as g
from wordfreq import zipf_frequency as zf, top_n_list
random.seed(4)
gc=g(['gcide'],lower=True,alpha=True);W2L={w for w in g(['web2'],lower=False,alpha=True) if w.islower()}
BAD=set('jew ass arse bum butt damn hell sex sexy kill gun drug nazi rape dick cock tit tits piss shit crap fart porn slut whore pee poo nude naked drunk beer wine booze gay die dead death bomb war sin hate gore dumb fat ugly'.split())
top=[w for w in top_n_list('en',30000) if w.isalpha() and w.islower()]
CODE=[w for w in top if 4<=len(w)<=5 and w in gc and w in W2L and zf(w,'en')>=4.3 and w not in BAD and not w.endswith('s')][:500]
print(len(CODE),CODE[:30])
# hidden word sentences
S=[("I paid the {} at the supermarket checkout.","cashier","ash"),("The {} kitten hid under the bed.","scared","car"),("He {} the heavy shopping home.","carried","car"),
("The {} fed the cows and sheep.","farmer","arm"),("My big {} is three years older than me.","brother","her"),("Our {} marked our homework.","teacher","tea"),
("Put the milk back in the {}.","fridge","rid"),("The {} buried their treasure on the island.","pirates","ate"),("Light the {} on the birthday cake.","candle","and"),
("She {} a goal in the last minute.","scored","ore"),("My {} tells funny stories about the war.","grandad","ran"),("Mars is the red {}.","planet","net"),
("We need {} to light the bonfire.","matches","mat"),("The {} twinkled in the night sky.","stars","tar"),("We went {} in a tent by the lake.","camping","pin"),
("The cheeky {} swung from branch to branch.","monkey","key"),("The {} forecast said it would rain.","weather","eat"),("Mum peeled the {} for dinner.","potatoes","toe"),
("Our summer {} was by the seaside.","holiday","lid"),("The {} stood in the field to scare the birds.","scarecrow","car"),("We ate {} at the picnic.","sandwiches","and"),
("The {} floated up into the sky.","balloon","loo"),("A {} spun a web in the corner.","spider","pie"),("He {} his teeth before bed.","brushed","she"),
("The {} breathed fire at the knight.","dragon","ago"),("A {} arrived for me in the post.","parcel","arc"),("She {} in the puddles in her wellies.","splashed","ash"),
("The {} steered the ship into the harbour.","captain","cap"),("The cat {} the back door to be let in.","scratched","rat"),("He {} his homework straight after school.","started","tar"),
("The {} sang sweetly in the tree.","bird","")]
S=[s for s in S if s[2]]
three=[w for w in top if len(w)==3 and w in gc and zf(w,'en')>=3.5]
real=lambda w: (w in gc and w in W2L) or zf(w,'en')>=3.5
out=[]
for sent,full,h in S:
    i=full.find(h);part=full[:i]+full[i+3:]
    alts=set()
    for t in three:
        for p in range(len(part)+1):
            c=part[:p]+t+part[p:]
            if c!=full and real(c): alts.add((t,c))
    print(full,h,part,'ALT' if alts else '', sorted(alts)[:5], 'partREAL' if real(part) else '')
    out.append([sent,full,h,i])
json.dump({'CODE':CODE,'HID':out},open('/tmp/w4/b.json','w'))
