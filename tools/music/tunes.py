TR=[]
def t(**k):TR.append(k)
# 1 Main theme, first version (menu until beta 2.30.0): two friends set off. Its melody lives on in the orchestral theme, which is made in cm-rpg-world3/music;
# assets/music/theme.opus is copied from there. This one is only kept as a source and is not in the game.
t(id='theme-first',key=62,mode='major',bpm=112,meter=4,room=2.0,form=['A','A2','B','A3'],
 tunes={'A':"1 3 5:1.5 6:.5 | 5:1.5 4:.5 2:2 | 3 5 1^:1.5 7:.5 | 6:3 5 | 5 3 1^:1.5 7:.5 | 6 4 2:2 | 4:.5 3:.5 2 5 7_ | 1:3 -",
  'A2':"1 3 5:1.5 6:.5 | 5:1.5 4:.5 2:2 | 3 5 1^:1.5 2^:.5 | 1^:3 6 | 5 3 1^:1.5 7:.5 | 6 1^ 4:2 | 5:.5 6:.5 5 4 2 | 1:3 -",
  'B':"6 1^ 1^:.5 7:.5 6 | 5:1.5 3:.5 3:2 | 4 6 1^:1.5 6:.5 | 5:3 - | 6 1^ 3^:1.5 2^:.5 | 1^:1.5 6:.5 5:2 | 4 6 2^ 1^ | 7:2 5:2"},
 harm={'A':"1|5|6|4|1|2|4,5|1",'B':"4|1|4|1|6|1|4,2|5"},
 parts={'A':dict(tune='A',lead=[('whistle',.34,-.1,1,{'send':.4})],acc=[('arp','uke',.17,.35,{'lo':57}),('bass','bass',.42,0,{'pat':'two'}),('pad','strings',.045,0)],drums=[('shake',.20,.4,'x-o-x-o-'),('boom',.34,0,'x...x...')]),
  'A2':dict(tune='A2',harm='A',lead=[('whistle',.34,-.1,1,{'send':.4}),('celesta',.13,.3,1)],acc=[('arp','uke',.17,.35,{'lo':57}),('bass','bass',.42,0,{'pat':'two'}),('pad','strings',.06,0)],drums=[('shake',.20,.4,'x-o-x-o-'),('boom',.36,0,'x...x.x.'),('brush',.20,-.2,'..x...x.')]),
  'B':dict(tune='B',lead=[('horn',.26,-.2,0,{'send':.45}),('flute',.13,.25,1)],acc=[('arp','harp',.20,.35,{'lo':57}),('bass','bass',.42,0,{'pat':'two'}),('pad','strings',.08,0)],drums=[('tamb',.16,.4,'..x...x.'),('boom',.36,0,'x...x...')]),
  'A3':dict(tune='A2',harm='A',lead=[('whistle',.32,-.1,1,{'send':.4}),('horn',.17,.2,0),('celesta',.10,.35,1,{'third':1})],acc=[('arp','uke',.18,.35,{'lo':57}),('bass','bass',.44,0,{'pat':'two'}),('pad','strings',.08,0)],drums=[('shake',.20,.4,'x-o-x-o-'),('boom',.38,0,'x...x.x.'),('brush',.24,-.2,'..x...x.'),('tamb',.13,.4,'x.x.x.x.')])})
# 2 Adventure Kingdom: a cheerful village walk.
t(id='kingdom',key=67,mode='major',bpm=104,meter=4,swing=.09,room=1.6,form=['A','B','A2','C'],
 tunes={'A':"5_ 1:.5 2:.5 3 5 | 4 3:.5 2:.5 1:2 | 2 4:.5 3:.5 2 7_ | 1:1.5 3:.5 5:2 | 6 5:.5 6:.5 1^ 6 | 5 3 1:2 | 2:.5 3:.5 4 2 7_ | 1:3 -",
  'B':"6 6:.5 5:.5 4 6 | 5 3 5:2 | 4 4:.5 3:.5 2 4 | 3:3 - | 6 6:.5 7:.5 1^ 6 | 5 1^ 3:2 | 2 6 5 7_ | 1:3 -",
  'C':"3:.5 5:.5 3:.5 5:.5 1^:2 | 6:.5 1^:.5 6:.5 1^:.5 4:2 | 2:.5 4:.5 2:.5 4:.5 7:2 | 5:3 - | 3:.5 5:.5 3:.5 5:.5 1^:2 | 6:.5 4:.5 6:.5 1^:.5 2^:2 | 1^ 7:.5 6:.5 5 2 | 1:3 -"},
 harm={'A':"1|4,1|5|1|4|1|2,5|1",'B':"4|1|2|1|4|1|2,5|1",'C':"1|4|5|1|1|4,2|1,5|1"},
 parts={'A':dict(tune='A',lead=[('clarinet',.26,-.15,0),('kalimba',.13,.3,0)],acc=[('chop','uke',.20,.35,{'on':[1,1.5,3,3.5],'lo':58}),('bass','pizz',.40,0,{'pat':'two'})],drums=[('wood',.12,.45,'x...x...'),('shake',.14,-.4,'..x...x.')]),
  'B':dict(tune='B',lead=[('whistle',.27,.05,0),('clarinet',.13,-.3,0,{'third':1})],acc=[('chop','uke',.20,.35,{'on':[1,1.5,3,3.5],'lo':58}),('bass','pizz',.42,0,{'pat':'walk'}),('pad','strings',.04,0)],drums=[('brush',.16,-.2,'..x...x.'),('shake',.14,-.4,'x-x-x-x-')]),
  'A2':dict(tune='A',lead=[('flute',.24,.1,0),('marimba',.20,-.3,0)],acc=[('arp','guitar',.17,.35,{'lo':55}),('bass','pizz',.42,0,{'pat':'two'}),('pad','strings',.05,0)],drums=[('wood',.12,.45,'x...x.x.'),('brush',.16,-.2,'..x...x.')]),
  'C':dict(tune='C',lead=[('marimba',.33,-.1,0),('whistle',.15,.25,0)],acc=[('chop','uke',.20,.35,{'on':[1,1.5,3,3.5],'lo':58}),('bass','pizz',.42,0,{'pat':'walk'})],drums=[('clap',.15,.2,'..x...x.'),('shake',.14,-.4,'x-x-x-x-'),('boom',.22,0,'x...x...')])})
# 3 Paradise Island: steel drums on the beach.
t(id='island',key=65,mode='major',bpm=106,meter=4,room=1.5,form=['A','A2','B','A2'],
 tunes={'A':"5:.5 3:.5 5 6:.5 5:.5 3 | 4:.5 2:.5 4 5:.5 4:.5 2 | 7_:.5 2:.5 4 3:.5 2:.5 7_ | 1:1.5 3:.5 5:2 | 5:.5 3:.5 5 1^:.5 7:.5 5 | 6:.5 4:.5 6 1^:.5 6:.5 4 | 5:.5 4:.5 2 7_:.5 2:.5 4 | 3:1.5 2:.5 1:2",
  'A2':"5:.5 3:.5 5 6:.5 5:.5 3 | 4:.5 6:.5 1^ 6:.5 4:.5 6 | 5:.5 7:.5 2^ 7:.5 5:.5 4 | 3:1.5 5:.5 1^:2 | 1^:.5 7:.5 5 3:.5 5:.5 1^ | 6:.5 4:.5 6 1^:.5 6:.5 4 | 5:.5 4:.5 2 7_:.5 2:.5 5 | 1:3 -",
  'B':"6:1.5 5:.5 4 6 | 1^:1.5 6:.5 5:2 | 4:1.5 3:.5 2 4 | 5:3 - | 6:1.5 7:.5 1^ 6 | 5:1.5 3:.5 1:2 | 2:.5 3:.5 4 6:.5 5:.5 2 | 5:3 -"},
 harm={'A':"1|2|5|1|1|4|5|1",'A2':"1|4|5|1|1|4|5|1",'B':"4|4,1|2|5|4|1|2|5"},
 parts={'A':dict(tune='A',lead=[('pan',.36,-.1,0,{'send':.3})],acc=[('chop','uke',.17,.4,{'on':[.5,1.5,2.5,3.5],'lo':57,'len':.25}),('bass','bass',.46,0,{'pat':'caly'})],drums=[('shake',.20,.4,'x-xox-xo'),('hand',.24,-.35,'x..o..o.')]),
  'A2':dict(tune='A2',lead=[('pan',.36,-.1,0,{'send':.3}),('pan',.13,.3,0,{'third':1})],acc=[('chop','uke',.17,.4,{'on':[.5,1.5,2.5,3.5],'lo':57,'len':.25}),('bass','bass',.46,0,{'pat':'caly'}),('arp','marimba',.09,.3,{'lo':60})],drums=[('shake',.20,.4,'x-xox-xo'),('hand',.26,-.35,'x..o..o.'),('wood',.12,.2,'x..x..x...x.x...'),('boom',.26,0,'x...x...')]),
  'B':dict(tune='B',lead=[('flute',.26,.05,0,{'send':.4}),('marimba',.18,-.3,0)],acc=[('arp','guitar',.15,.35,{'lo':57}),('bass','bass',.46,0,{'pat':'caly'}),('pad','strings',.045,0)],drums=[('shake',.20,.4,'x-xox-xo'),('hand',.20,-.35,'x..o..o.')])})
# 4 Enchanted Forest: a magic waltz between the trees.
t(id='forest',key=62,mode='major',bpm=108,meter=3,room=2.8,form=['A','A2','B','A2'],
 tunes={'A':"3 5 1^ | 7:2 5 | 6 4 1 | 5:3 | 3 5 1^ | 2^:2 7 | 6 5 2 | 3:3 | 4 6 1^ | 5:2 3 | 2 4 6 | 5:3",
  'A2':"3 5 1^ | 7:2 5 | 6 4 1^ | 5:3 | 1^ 2^ 3^ | 2^:2 7 | 6 1^ 4 | 3:3 | 4 6 1^ | 5:2 3 | 2 5 7_ | 1:3",
  'B':"6:2 1^ | 7 6 5 | b6:2 1^ | 5:3 | 4:2 6 | 5 4 3 | 2:2 4 | 5:3 | 6:2 1^ | 3^ 2^ 1^ | 7:2 2^ | 5:3"},
 harm={'A':"1|3|4|1|1|5|2|1|4|1|2|5",'A2':"1|3|4|1|1|5|4|1|4|1|5|1",'B':"6|3|4m|1|2|1|2|5|4|1|5|5"},
 parts={'A':dict(tune='A',lead=[('celesta',.34,.1,1,{'send':.5})],acc=[('arp','harp',.19,-.25,{'lo':54,'pat':[0,1,2,3,2,1]}),('bass','bass',.26,0,{'pat':'long'}),('pad','strings',.05,0)],drums=[('drop',.05,.5,'....x.')]),
  'A2':dict(tune='A2',lead=[('flute',.25,-.05,1,{'send':.5}),('celesta',.14,.3,1)],acc=[('arp','harp',.20,-.25,{'lo':54,'pat':[0,1,2,3,2,1]}),('bass','bass',.28,0,{'pat':'long'}),('pad','strings',.075,0)],drums=[('shake',.07,.4,'x.-.-.')]),
  'B':dict(tune='B',lead=[('clarinet',.21,-.15,0,{'send':.5}),('bell',.08,.3,1)],acc=[('arp','harp',.20,.25,{'lo':54,'pat':[0,2,1,3,2,4]}),('bass','bass',.28,0,{'pat':'long'}),('pad','choir',.075,0)])})
# Chapter 1, The Lost Lantern: a soft light in the ferns.
t(id='saga-1',key=57,mode='minor',bpm=88,meter=4,room=2.4,form=['A','B','A2','B2'],
 tunes={'A':"1:1.5 2:.5 3 5 | 4:1.5 3:.5 2:2 | 3 5 7 6 | 5:3 - | 6:1.5 5:.5 4 6 | 5:1.5 4:.5 3:2 | 2 4 3 2 | 1:3 -",
  'B':"3^:1.5 2^:.5 1^ 7 | 5:3 7 | 6:1.5 5:.5 4 6 | 5:3 - | 3^:1.5 2^:.5 1^ 3^ | 2^:2 7:2 | 6 5 4 2 | 1:3 -"},
 harm={'A':"1|4,7|3|5|4|3|7|1",'B':"1|3|4|5|6|7|4,7|1"},
 parts={'A':dict(tune='A',lead=[('ocarina',.33,-.05,1,{'send':.5})],acc=[('arp','harp',.20,.3,{'lo':52,'pat':[0,1,2,3,4,3,2,1]}),('bass','bass',.30,0,{'pat':'long'})],drums=[('hand',.13,-.3,'x.....o.')]),
  'B':dict(tune='B',lead=[('flute',.25,.1,0,{'send':.5}),('bell',.07,-.3,1)],acc=[('arp','harp',.20,.3,{'lo':52,'pat':[0,1,2,3,4,3,2,1]}),('bass','bass',.30,0,{'pat':'two'}),('pad','strings',.07,0)],drums=[('hand',.16,-.3,'x..o..o.'),('shake',.09,.4,'..x...x.')]),
  'A2':dict(tune='A',lead=[('kalimba',.34,.15,1),('ocarina',.12,-.25,1,{'third':1})],acc=[('arp','guitar',.16,-.3,{'lo':52}),('bass','bass',.32,0,{'pat':'two'}),('pad','strings',.06,0)],drums=[('hand',.18,-.3,'x..o..o.'),('shake',.10,.4,'x-x-x-x-')]),
  'B2':dict(tune='B',harm='B',lead=[('flute',.25,.1,0,{'send':.5}),('celesta',.13,-.25,1)],acc=[('arp','harp',.21,.3,{'lo':52}),('bass','bass',.33,0,{'pat':'two'}),('pad','strings',.09,0)],drums=[('hand',.20,-.3,'x..o..o.'),('shake',.11,.4,'x-x-x-x-'),('boom',.22,0,'x...x...')])})
# Chapter 2, Mushroom Moon: tiptoe and bounce.
t(id='saga-2',key=65,mode='mixo',bpm=100,meter=4,swing=.13,room=1.7,form=['A','A2','B','A2'],
 tunes={'A':"1:.5 3:.5 5 -:.5 5:.5 6 | 5:.5 3:.5 1 - - | 7_:.5 2:.5 4 -:.5 4:.5 5 | 4:.5 2:.5 7_ - - | 1:.5 3:.5 5 -:.5 6:.5 1^ | 6:.5 5:.5 4 - 4 | 3 2:.5 1:.5 7_ 2 | 1:2 -:2",
  'A2':"1:.5 3:.5 5 -:.5 5:.5 6 | 5:.5 3:.5 1 - 5 | 7:.5 6:.5 4 -:.5 4:.5 5 | 4:.5 2:.5 7_ - - | 1:.5 3:.5 5 1^:.5 6:.5 1^ | 6:.5 5:.5 4 6 4 | 3 5:.5 3:.5 2 7_ | 1:2 -:2",
  'B':"6:1.5 5:.5 4:2 | 6:.5 6:.5 1^ 5:2 | 7:1.5 6:.5 5:2 | 4:.5 4:.5 2 1:2 | 6:1.5 5:.5 4 6 | 1^:1.5 6:.5 5 3 | 2 #4 6 5:.5 4:.5 | 5:3 -"},
 harm={'A':"1|1|7|7|1|4|1,7|1",'B':"4|4,1|7,5|4,1|4|1|2M|5"},
 parts={'A':dict(tune='A',lead=[('pizz',.42,-.1,0),('clarinet',.15,.25,0)],acc=[('chop','marimba',.10,.4,{'on':[1,3],'lo':58}),('bass','pizz',.40,0,{'pat':'two'})],drums=[('wood',.13,.45,'x..x..x.'),('shake',.12,-.4,'..x...x.')]),
  'A2':dict(tune='A2',harm='A',lead=[('clarinet',.26,-.1,0),('celesta',.14,.3,1)],acc=[('chop','uke',.15,.4,{'on':[1,1.5,3],'lo':58}),('bass','pizz',.44,0,{'pat':'walk'})],drums=[('wood',.13,.45,'x..x..x.'),('brush',.15,-.2,'..x...x.'),('drop',.07,.5,'.......x')]),
  'B':dict(tune='B',lead=[('flute',.24,.1,0,{'send':.45}),('kalimba',.15,-.3,0)],acc=[('arp','marimba',.13,.35,{'lo':57}),('bass','pizz',.42,0,{'pat':'two'}),('pad','strings',.05,0)],drums=[('shake',.13,-.4,'x-x-x-x-')])})
# Chapter 3, River of Echoes: the tune answers itself.
t(id='saga-3',key=67,mode='major',bpm=126,meter=3,room=2.8,form=['A','A2','B','A2'],
 tunes={'A':"5_ 1 3 | 5:3 | 4 3 1 | 6_:3 | 5_ 1 3 | 6:2 5 | 3 2 1 | 2:3 | 5_ 1 3 | 5:2 1^ | 7 5 4 | 6:3 | 4 6 1^ | 5:2 3 | 2 4 7_ | 1:3",
  'A2':"3 5 1^ | 5:3 | 6 4 1 | 6:3 | 3 5 1^ | 2^:2 1^ | 7 6 4 | 5:3 | 3 5 1^ | 3^:2 1^ | 7 5 4 | 6:3 | 4 6 1^ | 5:2 3 | 2 4 7_ | 1:3",
  'B':"6:2 7 | 1^:3 | 5:2 6 | 3:3 | 4:2 5 | 6 5 4 | 2:2 4 | 5:3 | 6:2 7 | 1^:2 3^ | 2^:2 1^ | 7:3 | 6:2 1^ | 5:2 3 | 4 2 6 | 5:3"},
 harm={'A':"1|1|4|4|1|4|1|5|1|1|5|4|4|1|5|1",'A2':"1|1|4|4|1|5|5|5|1|1|5|4|4|1|5|1",'B':"6|6|1|1|4|4|2|5|6|6|2|5|4|1|2|5"},
 parts={'A':dict(tune='A',lead=[('harp',.36,-.2,0,{'echo':.45})],acc=[('arp','harp',.14,.35,{'lo':55,'pat':[0,1,2,3,2,1]}),('bass','bass',.28,0,{'pat':'long'}),('pad','strings',.04,0)]),
  'A2':dict(tune='A2',lead=[('flute',.26,-.1,0,{'echo':.38,'send':.45})],acc=[('arp','harp',.18,.35,{'lo':55,'pat':[0,1,2,3,2,1]}),('bass','bass',.30,0,{'pat':'long'}),('pad','strings',.07,0)],drums=[('shake',.09,.4,'x.-.-.'),('drop',.05,-.5,'x.....')]),
  'B':dict(tune='B',lead=[('celesta',.26,.15,1,{'echo':.4}),('clarinet',.13,-.2,0)],acc=[('arp','guitar',.15,.3,{'lo':55,'pat':[0,2,1,3,2,4]}),('bass','bass',.30,0,{'pat':'long'}),('pad','choir',.06,0)])})
# Chapter 4, Crystal Cavern: glass and starlight underground.
t(id='saga-4',key=59,mode='dorian',bpm=80,meter=4,room=3.4,air=7000,form=['A','B','A2','B2'],
 tunes={'A':"5:2 3 4 | 5:3 1^ | 7:2 6 4 | 5:4 | 3:2 4 5 | 6:3 4 | 3 2 7_ 2 | 1:4",
  'B':"1^:1.5 7:.5 5:2 | 6:1.5 5:.5 4:2 | 3:1.5 4:.5 5 7 | 6:4 | 1^:1.5 2^:.5 3^:2 | 2^:1.5 1^:.5 7:2 | 6 4 5 2 | 1:4"},
 harm={'A':"1|1|7|1|3|4|7|1",'B':"1|4|3|4|1|7|4,7|1"},
 parts={'A':dict(tune='A',lead=[('glass',.30,0,1,{'send':.6})],acc=[('arp','bell',.075,.4,{'lo':64,'pat':[0,2,4,1,3,5,2,4],'send':.6}),('bass','bass',.26,0,{'pat':'long'}),('pad','choir',.08,0)]),
  'B':dict(tune='B',lead=[('celesta',.30,.1,1,{'send':.55,'echo':.3})],acc=[('arp','harp',.16,-.35,{'lo':54}),('bass','bass',.28,0,{'pat':'two'}),('pad','strings',.06,0)],drums=[('hand',.11,-.3,'x.....o.')]),
  'A2':dict(tune='A',lead=[('flute',.24,-.05,1,{'send':.55}),('glass',.13,.3,1)],acc=[('arp','bell',.08,.4,{'lo':64,'pat':[0,2,4,1,3,5,2,4],'send':.6}),('bass','bass',.30,0,{'pat':'two'}),('pad','choir',.08,0)],drums=[('hand',.14,-.3,'x..o..o.'),('drop',.05,.5,'...x....')]),
  'B2':dict(tune='B',harm='B',lead=[('celesta',.28,.1,1,{'send':.5}),('horn',.12,-.25,0,{'send':.6})],acc=[('arp','harp',.17,-.35,{'lo':54}),('bass','bass',.31,0,{'pat':'two'}),('pad','strings',.08,0)],drums=[('hand',.16,-.3,'x..o..o.'),('shake',.09,.4,'x-x-x-x-'),('boom',.20,0,'x.......')])})
# Chapter 5, The Ember Trail: warm drums on the road.
t(id='saga-5',key=62,mode='harm',bpm=110,meter=4,room=1.8,form=['A','A2','B','A2'],
 tunes={'A':"5 5:.5 6:.5 5 4:.5 3:.5 | 4 3:.5 2:.5 1:2 | 2 3:.5 4:.5 3 2:.5 1:.5 | 7_:2 5_:2 | 1 1:.5 2:.5 3 5 | 4:1.5 6:.5 5:2 | 4:.5 3:.5 2 3:.5 2:.5 7_ | 1:3 -",
  'A2':"5 5:.5 6:.5 5 4:.5 3:.5 | 4 6:.5 4:.5 1^:2 | 7 6:.5 5:.5 6 4 | 5:3 - | 1^ 7:.5 1^:.5 5 3 | 4:1.5 6:.5 5:2 | 4:.5 3:.5 2 3:.5 2:.5 7_ | 1:3 -",
  'B':"3:1.5 4:.5 5:2 | 6:1.5 5:.5 3:2 | 4:1.5 5:.5 6 1^ | 5:3 - | 3^:1.5 2^:.5 1^:2 | 6:1.5 1^:.5 4:2 | 5 4 2 7_ | 5:3 -"},
 harm={'A':"1|4,1|4|5|1|4,5|4,5|1",'A2':"1|4|5,4|5|1|4,5|4,5|1",'B':"1|6|4|5|1|4|5|5"},
 parts={'A':dict(tune='A',lead=[('guitar',.38,-.1,0)],acc=[('chop','guitar',.11,.35,{'on':[0,1.5,2.5,3],'lo':55,'roll':.02}),('bass','bass',.42,0,{'pat':'two'})],drums=[('hand',.30,-.3,'x..xo.x.'),('shake',.15,.4,'x-x-x-x-')]),
  'A2':dict(tune='A2',lead=[('clarinet',.24,-.1,0),('guitar',.20,.25,0)],acc=[('arp','guitar',.13,.35,{'lo':55}),('bass','bass',.44,0,{'pat':'two'}),('pad','strings',.05,0)],drums=[('hand',.32,-.3,'x..xo.x.'),('tamb',.13,.4,'..x...x.'),('boom',.30,0,'x...x...')]),
  'B':dict(tune='B',lead=[('horn',.22,-.15,0,{'send':.45}),('flute',.14,.2,1)],acc=[('arp','guitar',.16,.35,{'lo':55,'pat':[0,2,1,2,3,2,1,2]}),('bass','bass',.44,0,{'pat':'walk'}),('pad','strings',.07,0)],drums=[('hand',.30,-.3,'x.oxo.x.'),('shake',.15,.4,'x-x-x-x-'),('tom',.18,.2,'......xx')])})
# Chapter 6, Frostwind Pass: sleigh bells in the snow.
t(id='saga-6',key=64,mode='minor',bpm=96,meter=4,room=2.6,air=6500,form=['A','B','A2','B2'],
 tunes={'A':"5 1^ 7 5 | 6:1.5 5:.5 3:2 | 4 6 5 3 | 2:3 - | 5 1^ 2^ 3^ | 2^:1.5 1^:.5 7:2 | 6 4 5 2 | 1:3 -",
  'B':"3^:1.5 2^:.5 3^ 5^ | 2^:3 7 | 1^:1.5 7:.5 1^ 3^ | 7:3 - | 6:1.5 7:.5 1^ 6 | 5:1.5 3:.5 5:2 | 4 6 7 2 | 1:3 -"},
 harm={'A':"1|6,3|4,3|7|1|7,3|4,7|1",'B':"3|7|6|5|4|3|4,7|1"},
 parts={'A':dict(tune='A',lead=[('celesta',.33,.1,0,{'send':.45})],acc=[('arp','harp',.16,-.3,{'lo':52}),('bass','bass',.30,0,{'pat':'two'}),('pad','strings',.05,0)],drums=[('sleigh',.17,.35,'x.x.x.x.')]),
  'B':dict(tune='B',lead=[('flute',.22,-.05,0,{'send':.5}),('bell',.07,.3,0)],acc=[('arp','harp',.17,-.3,{'lo':52}),('bass','bass',.32,0,{'pat':'two'}),('pad','strings',.08,0)],drums=[('sleigh',.17,.35,'x.x.x.x.'),('hand',.14,-.3,'x...o...')]),
  'A2':dict(tune='A',lead=[('flute',.23,-.05,0,{'send':.5}),('celesta',.15,.3,0,{'third':1})],acc=[('arp','kalimba',.12,.3,{'lo':52}),('bass','bass',.34,0,{'pat':'walk'}),('pad','strings',.07,0)],drums=[('sleigh',.18,.35,'x.xxx.xx'),('brush',.14,-.2,'..x...x.'),('boom',.24,0,'x...x...')]),
  'B2':dict(tune='B',harm='B',lead=[('horn',.17,-.2,-1,{'send':.5}),('celesta',.22,.2,0)],acc=[('arp','harp',.18,-.3,{'lo':52}),('bass','bass',.36,0,{'pat':'two'}),('pad','strings',.10,0)],drums=[('sleigh',.18,.35,'x.xxx.xx'),('brush',.15,-.2,'..x...x.'),('boom',.26,0,'x...x...')])})
# Chapter 7, The Sunken Ruins: an old song under the water.
t(id='saga-7',key=60,mode='dorian',bpm=84,meter=4,room=3.2,form=['A','B','A2','B2'],
 tunes={'A':"1 5:1.5 4:.5 5 | 7:1.5 6:.5 5:2 | 4 5:1.5 3:.5 4 | 2:3 - | 1 5:1.5 6:.5 7 | 1^:1.5 7:.5 5:2 | 4 3 2 7_ | 1:3 -",
  'B':"1^:2 7 5 | 6:3 4 | 5:2 4 2 | 3:3 - | 1^:2 2^ 3^ | 2^:1.5 1^:.5 6:2 | 7 5 4 2 | 1:3 -"},
 harm={'A':"1|3,1|4|7|1|1|4,7|1",'B':"1|4|7|3|1|4|3,7|1"},
 parts={'A':dict(tune='A',lead=[('ocarina',.32,-.05,0,{'send':.6,'echo':.28})],acc=[('arp','koto',.15,.3,{'lo':51,'pat':[0,2,3,2,4,3,2,1]}),('bass','bass',.32,0,{'pat':'long'}),('pad','choir',.06,0)],drums=[('boom',.26,0,'x.....o.'),('drop',.06,.5,'...x....')]),
  'B':dict(tune='B',lead=[('flute',.23,.1,0,{'send':.55})],acc=[('arp','harp',.20,-.3,{'lo':51}),('bass','bass',.34,0,{'pat':'two'}),('pad','strings',.07,0)],drums=[('hand',.18,-.3,'x..o..o.'),('drop',.05,.5,'.....x..')]),
  'A2':dict(tune='A',lead=[('koto',.36,-.15,0,{'send':.45}),('ocarina',.13,.25,1)],acc=[('arp','harp',.17,.3,{'lo':51,'pat':[0,2,3,2,4,3,2,1]}),('bass','bass',.35,0,{'pat':'two'}),('pad','choir',.07,0)],drums=[('hand',.22,-.3,'x..o..o.'),('shake',.10,.4,'x-x-x-x-'),('boom',.26,0,'x...x...')]),
  'B2':dict(tune='B',harm='B',lead=[('flute',.22,.1,0,{'send':.5}),('horn',.13,-.25,-1,{'send':.55})],acc=[('arp','koto',.16,-.3,{'lo':51}),('bass','bass',.36,0,{'pat':'two'}),('pad','strings',.09,0)],drums=[('hand',.23,-.3,'x..xo.o.'),('shake',.11,.4,'x-x-x-x-'),('boom',.28,0,'x...x...')])})
# Chapter 8, Moonlit Heights: a music box among the stars.
t(id='saga-8',key=63,mode='lydian',bpm=92,meter=3,room=3.4,air=6800,form=['A','A2','B','A2'],
 tunes={'A':"5:2 1^ | 7 5 3 | 6:2 #4:1 | 5:3 | 3:2 6 | 5 3 1 | 2:2 #4:1 | 2:3 | 5:2 1^ | 7 1^ 2^ | 3^:2 1^ | 6:3 | 5:2 3 | 2 3 5 | 2 1 7_ | 1:3".replace('#4','4'),
  'A2':"5 1^ 3^ | 2^:2 7 | 6 1^ 4 | 5:3 | 3 5 1^ | 7:2 5 | 6 4 2 | 5:3 | 5 1^ 3^ | 2^ 3^ 5^ | 3^:2 1^ | 6:3 | 5:2 3 | 2 3 5 | 2 1 7_ | 1:3",
  'B':"6:3 | 3^:2 2^ | 1^:2 7 | 5:3 | 6:3 | 2^:2 1^ | 7:2 4 | 5:3 | 6:3 | 3^:2 2^ | 1^ 7 6 | 5:3 | 3:2 5 | 6:2 4 | 5:2 2 | 5:3"},
 harm={'A':"1|3|2|1|6|1|2|5|1|5|6|6|1|5|5|1",'A2':"1|5|2|1|1|3|2|5|1|5|6|6|1|5|5|1",'B':"6|6|6|3|2|2|5|1|6|6|6|3|1|2|5|5"},
 parts={'A':dict(tune='A',lead=[('celesta',.32,.05,1,{'send':.55})],acc=[('arp','kalimba',.12,-.3,{'lo':56,'pat':[0,1,2,3,2,1]}),('bass','bass',.24,0,{'pat':'long'}),('pad','strings',.055,0)]),
  'A2':dict(tune='A2',lead=[('flute',.21,-.05,0,{'send':.55}),('celesta',.16,.3,1)],acc=[('arp','harp',.17,-.3,{'lo':56,'pat':[0,1,2,3,2,1]}),('bass','bass',.27,0,{'pat':'long'}),('pad','strings',.08,0)],drums=[('bell',0,0,'x')] if 0 else [('shake',.06,.4,'x.-.-.')]),
  'B':dict(tune='B',lead=[('glass',.27,.1,1,{'send':.6}),('clarinet',.12,-.2,0,{'send':.5})],acc=[('arp','harp',.17,.3,{'lo':56,'pat':[0,2,1,3,2,4]}),('bass','bass',.26,0,{'pat':'long'}),('pad','choir',.08,0)])})
# Chapter 9, Shadow Labyrinth: tiptoe through the hedges, and a lullaby for a lonely weaver.
t(id='saga-9',key=60,mode='minor',bpm=98,meter=4,swing=.1,room=2.4,form=['A','B','A2','B2'],
 tunes={'A':"1 -:.5 1:.5 3 5 | 4:.5 3:.5 2 5 - | 6 -:.5 6:.5 5 3 | 2:3 - | 1 -:.5 1:.5 3 5 | 6:.5 5:.5 4 1^ - | 7 5 4 2 | 1:3 -",
  'B':"3^:2 2^ 1^ | 7:3 5 | 6:2 1^ 6 | 5:3 - | 4:2 6 1^ | 7:2 5 3 | 4 6 5 2 | 1:3 -"},
 harm={'A':"1|7,5|4,3|7|1|4|7,5|1",'B':"1|5|6|3|4|3|4,7|1"},
 parts={'A':dict(tune='A',lead=[('pizz',.42,-.1,0),('clarinet',.15,.25,0)],acc=[('chop','kalimba',.10,.4,{'on':[1,3],'lo':58}),('bass','pizz',.38,0,{'pat':'two'})],drums=[('wood',.11,.45,'x..x..x.'),('shake',.09,-.4,'..x...x.')]),
  'B':dict(tune='B',lead=[('celesta',.30,.1,0,{'send':.5}),('flute',.12,-.2,0)],acc=[('arp','harp',.18,-.3,{'lo':52,'pat':[0,1,2,3,4,3,2,1]}),('bass','bass',.30,0,{'pat':'two'}),('pad','strings',.07,0)],drums=[('shake',.07,.4,'x-x-x-x-')]),
  'A2':dict(tune='A',lead=[('clarinet',.27,-.1,0),('celesta',.14,.3,1)],acc=[('chop','harp',.12,.4,{'on':[1,1.5,3],'lo':58}),('bass','pizz',.42,0,{'pat':'walk'}),('pad','strings',.04,0)],drums=[('wood',.12,.45,'x..x..x.'),('brush',.13,-.2,'..x...x.'),('drop',.06,.5,'.......x')]),
  'B2':dict(tune='B',harm='B',lead=[('flute',.24,.05,0,{'send':.5}),('celesta',.14,-.3,1)],acc=[('arp','harp',.19,-.3,{'lo':52,'pat':[0,1,2,3,4,3,2,1]}),('bass','bass',.34,0,{'pat':'two'}),('pad','strings',.10,0)],drums=[('hand',.14,-.3,'x..o..o.'),('shake',.09,.4,'x-x-x-x-')])})
# Chapter 10, Heart of Dawn: the first steps of the main theme come back, slow and hopeful, and grow into a sunrise.
t(id='saga-10',key=62,mode='major',bpm=92,meter=4,room=2.8,form=['A','B','A2','C'],
 tunes={'A':"1 3 5:2 | 6:1.5 5:.5 3:2 | 4 6 5 3 | 2:3 - | 1 3 5 1^ | 7:1.5 6:.5 5:2 | 6 4 3 2 | 1:3 -",
  'B':"6:1.5 7:.5 1^ 6 | 5:2 3:2 | 4 6 1^ 6 | 5:3 - | 6:1.5 7:.5 1^ 3^ | 2^:2 7:2 | 6 1^ 7 5 | 5:3 -",
  'C':"1^:1.5 2^:.5 3^:2 | 2^:1.5 1^:.5 7:2 | 6:1.5 7:.5 1^ 6 | 5:3 3 | 4 6 1^ 2^ | 3^:2 1^:2 | 2^ 1^ 7 2^ | 1^:3 -"},
 harm={'A':"1|6|4,1|5|1|3|4,5|1",'B':"6|1|4|1|6|5|4,5|1",'C':"1|5|6|1|4|1|5|1"},
 parts={'A':dict(tune='A',lead=[('flute',.26,-.05,0,{'send':.5})],acc=[('arp','harp',.20,.3,{'lo':54,'pat':[0,1,2,3,4,3,2,1]}),('bass','bass',.28,0,{'pat':'long'}),('pad','strings',.06,0)]),
  'B':dict(tune='B',lead=[('horn',.21,-.2,0,{'send':.5}),('celesta',.13,.3,1)],acc=[('arp','harp',.20,.3,{'lo':54}),('bass','bass',.34,0,{'pat':'two'}),('pad','strings',.09,0)],drums=[('hand',.14,-.3,'x..o..o.'),('shake',.08,.4,'x-x-x-x-')]),
  'A2':dict(tune='A',lead=[('whistle',.25,-.1,1,{'send':.45}),('horn',.17,.2,0),('celesta',.10,.35,1)],acc=[('arp','uke',.15,.35,{'lo':57}),('bass','bass',.40,0,{'pat':'two'}),('pad','strings',.09,0)],drums=[('boom',.30,0,'x...x...'),('brush',.16,-.2,'..x...x.'),('shake',.13,.4,'x-x-x-x-')]),
  'C':dict(tune='C',lead=[('horn',.24,-.2,-1,{'send':.5}),('flute',.20,.1,0,{'send':.5}),('bell',.07,.35,0)],acc=[('arp','harp',.21,.3,{'lo':54}),('bass','bass',.42,0,{'pat':'walk'}),('pad','strings',.13,0),('pad','choir',.06,0)],drums=[('boom',.36,0,'x...x.x.'),('brush',.20,-.2,'..x...x.'),('tamb',.13,.4,'x.x.x.x.')])})
# Guardian battle: brave and quick, never scary.
t(id='guardian',key=57,mode='minor',bpm=138,meter=4,room=1.5,form=['I','A','B','A2'],
 tunes={'I':"1:.5 1:.5 5 -:.5 5:.5 6 | 5:2 -:2 | 1:.5 1:.5 5 -:.5 6:.5 7 | 5:2 -:2",
  'A':"5:1.5 6:.5 5 3 | 4:1.5 5:.5 4 2 | 3:1.5 4:.5 5 1^ | 7:3 - | 1^:1.5 7:.5 6 1^ | 7:1.5 6:.5 5 3 | 4 6 5 2 | 1:3 -",
  'B':"3^:2 2^ 1^ | 7:2 5:2 | 6 1^ 3^:2 | 2^:3 - | 1^:1.5 7:.5 6 5 | 6:1.5 5:.5 3:2 | 4 5 6 7 | #7:2 5:2"},
 harm={'I':"1|1|1|3,5",'A':"1|4,7|3|5|6|3|4,5M|1",'B':"1|5|6|7|4|6|4|5M"},
 parts={'I':dict(tune='I',lead=[('horn',.24,-.1,0)],acc=[('arp','stacc',.12,.25,{'lo':52,'pat':[0,0,2,0,1,0,2,0]}),('bass','bass',.42,0,{'pat':'drive'})],drums=[('boom',.42,0,'x...x...'),('tom',.26,.2,'..x..xx.'),('hat',.12,.4,'x-x-x-x-')]),
  'A':dict(tune='A',lead=[('horn',.25,-.1,0,{'send':.4}),('clarinet',.13,.25,0)],acc=[('arp','stacc',.12,.25,{'lo':52,'pat':[0,1,2,1,0,1,2,1]}),('bass','bass',.42,0,{'pat':'drive'}),('pad','strings',.045,0)],drums=[('boom',.42,0,'x..xx...'),('brush',.30,-.1,'..x...x.'),('hat',.12,.4,'x-x-x-x-')]),
  'B':dict(tune='B',lead=[('flute',.24,.1,0,{'send':.45}),('horn',.14,-.25,-1)],acc=[('arp','stacc',.12,.25,{'lo':52,'pat':[0,2,1,2,3,2,1,2]}),('bass','bass',.42,0,{'pat':'drive'}),('pad','strings',.075,0)],drums=[('boom',.40,0,'x...x...'),('tom',.20,.2,'..x..xx.'),('tamb',.12,.4,'x.x.x.x.')]),
  'A2':dict(tune='A',lead=[('horn',.25,-.1,0,{'send':.4}),('whistle',.14,.2,1)],acc=[('arp','stacc',.13,.25,{'lo':52,'pat':[0,1,2,1,0,1,2,1]}),('bass','bass',.44,0,{'pat':'drive'}),('pad','strings',.07,0)],drums=[('boom',.44,0,'x..xx...'),('brush',.32,-.1,'..x...x.'),('tamb',.12,.4,'x.x.x.x.'),('hat',.12,.4,'x-x-x-x-')])})
# Thinking: soft and slow, for questions, shops and rooms.
t(id='think',key=60,mode='major',bpm=76,meter=4,room=2.6,form=['A','B'],
 tunes={'A':"3:2 5:2 | 6:3 5 | 4:2 6:2 | 5:4 | 3:2 1:2 | 2:3 4 | 3:2 2:2 | 1:4",'B':"6:2 1^:2 | 5:3 3 | 4:2 2:2 | 5:4 | 6:2 1^:2 | 7:3 5 | 4:2 2:2 | 1:4"},
 harm={'A':"1|4|4|1|6|2|1,5|1",'B':"6|1|2|5|4|5|2,5|1"},
 parts={'A':dict(tune='A',lead=[('kalimba',.26,.05,0)],acc=[('arp','harp',.13,-.25,{'lo':55,'pat':[0,2,1,3],'step':1}),('bass','bass',.20,0,{'pat':'long'}),('pad','strings',.045,0)]),
  'B':dict(tune='B',lead=[('celesta',.20,.05,1,{'send':.5})],acc=[('arp','harp',.13,-.25,{'lo':55,'pat':[0,2,1,3],'step':1}),('bass','bass',.20,0,{'pat':'long'}),('pad','strings',.055,0)])})
# World 3, Chapter 2, Whispering Dunes: late sun, a flute over the sand, and the wind that answers.
t(id='dunes',key=62,mode='dorian',bpm=84,meter=4,room=3.2,air=6400,form=['A','A2','B','A3'],
 tunes={'A':"5:1.5 4:.5 3 1 | 4:3 - | 3:1.5 4:.5 5 7 | 5:3 - | 1^:1.5 7:.5 5 4 | 5 3 4:2 | 3:.5 4:.5 3 2 7_ | 1:3 -",
  'A2':"5:1.5 4:.5 3 1 | 4:2 6:.5 5:.5 4 | 3:1.5 4:.5 5 7 | 5:3 - | 1^:1.5 2^:.5 1^ 6 | 7 5 4:2 | 3:.5 4:.5 3 2 7_ | 1:3 -",
  'B':"7:1.5 1^:.5 7 5 | 6:1.5 5:.5 4:2 | 5:1.5 7:.5 5 3 | 4:3 - | 7:1.5 1^:.5 2^ 7 | 7 5 6:2 | 5:.5 4:.5 3 4 2 | 5:3 -"},
 harm={'A':"1|4|1|5|1|3,4|1,7|1",'B':"3|4|3|4|5|3,4|1,7|5"},
 parts={'A':dict(tune='A',lead=[('flute',.24,-.1,0,{'send':.5})],acc=[('arp','harp',.15,.35,{'lo':57}),('bass','bass',.34,0,{'pat':'long'}),('pad','strings',.045,0)],drums=[('hand',.10,-.3,'x.....o.')]),
  'A2':dict(tune='A2',harm='A',lead=[('flute',.23,-.1,0,{'send':.5}),('kalimba',.13,.35,1,{'echo':.35})],acc=[('arp','harp',.15,.35,{'lo':57}),('bass','bass',.36,0,{'pat':'two'}),('pad','strings',.055,0)],drums=[('hand',.13,-.3,'x..o..o.'),('shake',.08,.4,'..x...x.')]),
  'B':dict(tune='B',lead=[('ocarina',.24,.1,0,{'send':.5}),('glass',.07,-.3,1)],acc=[('arp','guitar',.14,.35,{'lo':55,'pat':[0,2,1,3,2,1,3,2]}),('bass','bass',.36,0,{'pat':'two'}),('pad','strings',.065,0)],drums=[('shake',.09,.4,'x-o-x-o-'),('hand',.12,-.3,'x.....o.')]),
  'A3':dict(tune='A2',harm='A',lead=[('ocarina',.22,-.1,0,{'send':.5}),('flute',.10,.25,0,{'third':1}),('celesta',.07,.35,1)],acc=[('arp','harp',.16,.35,{'lo':57}),('bass','bass',.36,0,{'pat':'two'}),('pad','strings',.065,0)],drums=[('hand',.13,-.3,'x..o..o.'),('shake',.08,.4,'..x...x.')])})
# World 3, Chapter 3, Palm Oasis: a clear morning, water that runs over a harp, small bells for every drop.
t(id='oasis',key=65,mode='major',bpm=90,meter=4,room=2.8,air=6600,form=['A','A2','B','A3'],
 tunes={'A':"5:1.5 6:.5 5 3 | 2:1.5 3:.5 5:2 | 6:1.5 1^:.5 6 5 | 3:3 - | 5:1.5 6:.5 1^ 2^ | 1^:1.5 6:.5 5:2 | 3:.5 5:.5 3 2 1 | 2:3 -",
  'A2':"5:1.5 6:.5 5 3 | 2:1.5 3:.5 5:2 | 6:1.5 1^:.5 6 5 | 3:3 - | 5:1.5 6:.5 1^ 2^ | 3^:1.5 1^:.5 6:2 | 5:.5 6:.5 5 2 3 | 1:3 -",
  'B':"6:1.5 5:.5 6 1^ | 5:3 - | 4:1.5 3:.5 4 6 | 5:3 - | 6:1.5 5:.5 6 1^ | 2^:1.5 1^:.5 6:2 | 5:.5 6:.5 5 2 3 | 2:3 -"},
 harm={'A':"1|5|4|1|1|4|1,5|5",'A2':"1|5|4|1|1|6|1,5|1",'B':"4|1|2|5|6|2|1,5|5"},
 parts={'A':dict(tune='A',lead=[('harp',.30,-.1,0,{'send':.45}),('celesta',.07,.35,1)],acc=[('arp','harp',.13,.35,{'lo':57,'pat':[0,1,2,3,4,3,2,1]}),('bass','bass',.30,0,{'pat':'long'}),('pad','strings',.045,0)]),
  'A2':dict(tune='A2',harm='A2',lead=[('flute',.20,-.1,0,{'send':.5}),('celesta',.11,.35,1,{'echo':.3})],acc=[('arp','harp',.17,.3,{'lo':57,'pat':[0,1,2,3,4,3,2,1]}),('bass','bass',.34,0,{'pat':'two'}),('pad','strings',.055,0)],drums=[('shake',.07,.4,'..x...x.')]),
  'B':dict(tune='B',lead=[('kalimba',.24,.1,0,{'echo':.35}),('bell',.05,-.35,1)],acc=[('arp','harp',.16,-.3,{'lo':55,'pat':[0,2,1,3,2,4,3,2]}),('bass','bass',.34,0,{'pat':'two'}),('pad','strings',.065,0)],drums=[('shake',.08,.4,'x-o-x-o-'),('hand',.08,-.3,'x.....o.')]),
  'A3':dict(tune='A2',harm='A2',lead=[('harp',.28,-.1,0,{'send':.45}),('flute',.15,.2,0,{'send':.5}),('celesta',.09,.35,1)],acc=[('arp','harp',.15,.35,{'lo':57,'pat':[0,1,2,3,4,3,2,1]}),('bass','bass',.36,0,{'pat':'two'}),('pad','strings',.07,0)],drums=[('hand',.10,-.3,'x..o..o.'),('shake',.08,.4,'..x...x.')])})
# World 3, Chapter 4, Crystal Canyon: the blue hour; glass and celesta sparkle over a deep, quiet ground.
t(id='canyon',key=64,mode='lydian',bpm=78,meter=4,room=3.4,air=6800,form=['A','A2','B','A3'],
 tunes={'A':"5:2 4 3 | 2:3 - | 3:1.5 5:.5 7:2 | 6:3 - | 5:2 1^ 7 | 6:1.5 5:.5 3:2 | 2 3 5 2 | 1:3 -",
  'A2':"5:1.5 4:.5 3 5 | 2:2 4:.5 3:.5 2 | 3:1.5 5:.5 7:2 | 6:3 - | 5:1.5 7:.5 1^ 2^ | 3^:1.5 1^:.5 6:2 | 4 6 5 2 | 1:3 -",
  'B':"3^:1.5 2^:.5 1^:2 | 7:1.5 5:.5 6:2 | 2^:1.5 1^:.5 7:2 | 6:3 - | 3^:1.5 2^:.5 1^ 5 | 6:1.5 7:.5 1^:2 | 2^ 1^ 7 5 | 5:3 -"},
 harm={'A':"1|2|3|6|1|6|2,5|1",'B':"6|3|5|2|1|6|5|1"},
 parts={'A':dict(tune='A',lead=[('celesta',.20,-.1,0,{'send':.55,'echo':.32}),('glass',.05,.3,1)],acc=[('arp','harp',.11,.35,{'lo':52,'pat':[0,2,1,3],'step':1}),('bass','bass',.32,0,{'pat':'long'}),('pad','strings',.06,0),('pad','choir',.028,0)]),
  'A2':dict(tune='A2',harm='A',lead=[('ocarina',.20,-.1,0,{'send':.55}),('celesta',.11,.35,1,{'echo':.32})],acc=[('arp','harp',.14,.35,{'lo':55}),('bass','bass',.36,0,{'pat':'long'}),('pad','strings',.065,0)],drums=[('hand',.08,-.3,'x.......')]),
  'B':dict(tune='B',lead=[('flute',.20,.1,0,{'send':.55}),('glass',.08,-.3,0),('bell',.04,.4,1)],acc=[('arp','celesta',.07,.35,{'lo':64,'pat':[0,2,1,3,2,1,3,2]}),('bass','bass',.36,0,{'pat':'two'}),('pad','strings',.075,0),('pad','choir',.035,0)],drums=[('shake',.06,.4,'..x...x.'),('hand',.09,-.3,'x.....o.')]),
  'A3':dict(tune='A2',harm='A',lead=[('ocarina',.17,-.15,0,{'send':.55}),('celesta',.15,.3,1,{'echo':.3}),('glass',.05,-.3,0,{'third':1})],acc=[('arp','harp',.15,.35,{'lo':55}),('bass','bass',.37,0,{'pat':'two'}),('pad','strings',.075,0)],drums=[('hand',.10,-.3,'x..o..o.'),('shake',.06,.4,'..x...x.')])})
# World 3, Chapter 5, Buried Ruins: golden late light; a guitar walks through old stones, a horn answers from the hall.
t(id='ruins',key=57,mode='dorian',bpm=86,meter=4,room=3.0,air=6400,form=['A','A2','B','A3'],
 tunes={'A':"1^:1.5 7:.5 5 3 | 4:1.5 5:.5 3:2 | 1:1.5 3:.5 4 5 | 5:3 - | 6:1.5 5:.5 4 6 | 5:1.5 3:.5 1:2 | 3:.5 4:.5 3 2 7_ | 1:3 -",
  'A2':"1^:1.5 7:.5 5 3 | 4:1.5 5:.5 3:2 | 1:1.5 3:.5 5 7 | 1^:3 - | 2^:1.5 1^:.5 6 4 | 5:1.5 7:.5 5:2 | 3:.5 4:.5 5 2 3 | 1:3 -",
  'B':"3^:1.5 2^:.5 1^ 7 | 6:1.5 1^:.5 6:2 | 5:1.5 7:.5 2^ 1^ | 7:3 - | 3^:1.5 2^:.5 1^ 6 | 5:1.5 4:.5 3:2 | 4 6 5 2 | 5:3 -"},
 harm={'A':"1|4|1|5|4|1|3,7|1",'B':"3|4|5|7|3|1|4,2|5"},
 parts={'A':dict(tune='A',lead=[('guitar',.26,-.1,0,{'send':.4}),('kalimba',.07,.35,1)],acc=[('arp','harp',.12,.35,{'lo':54,'pat':[0,2,1,3,2,1,3,2]}),('bass','bass',.34,0,{'pat':'long'}),('pad','strings',.045,0)],drums=[('hand',.10,-.3,'x..o..o.')]),
  'A2':dict(tune='A2',harm='A',lead=[('ocarina',.21,-.1,0,{'send':.5}),('guitar',.12,.3,0)],acc=[('arp','harp',.14,.35,{'lo':54}),('bass','bass',.38,0,{'pat':'two'}),('pad','strings',.055,0)],drums=[('hand',.14,-.3,'x..o..o.'),('shake',.08,.4,'..x...x.')]),
  'B':dict(tune='B',lead=[('horn',.21,.1,0,{'send':.5}),('celesta',.07,-.35,1)],acc=[('arp','guitar',.13,.35,{'lo':54,'pat':[0,2,1,3,2,1,3,2]}),('bass','bass',.38,0,{'pat':'two'}),('pad','strings',.075,0),('pad','choir',.022,0)],drums=[('boom',.16,0,'x.......'),('hand',.12,-.3,'x.....o.')]),
  'A3':dict(tune='A2',harm='A',lead=[('ocarina',.18,-.15,0,{'send':.5}),('horn',.11,.2,0,{'third':1}),('kalimba',.10,.35,1,{'echo':.3})],acc=[('arp','harp',.14,.35,{'lo':54}),('bass','bass',.39,0,{'pat':'two'}),('pad','strings',.07,0)],drums=[('hand',.14,-.3,'x..o..o.'),('shake',.09,.4,'x-o-x-o-')])})
# World 3, Chapter 6, Scarab Labyrinth: a bright morning; small quick steps round every corner, and a whistle over the wall.
t(id='maze',key=67,mode='major',bpm=106,meter=4,room=2.2,air=7000,form=['A','A2','B','A3'],
 tunes={'A':"1:.5 3:.5 5 3:.5 5:.5 6 | 5:1.5 3:.5 2:2 | 4:.5 6:.5 1^ 6:.5 5:.5 4 | 5:3 - | 1:.5 3:.5 5 3:.5 5:.5 1^ | 7:1.5 6:.5 5:2 | 4:.5 3:.5 2 5 7_ | 1:3 -",
  'A2':"1:.5 3:.5 5 3:.5 5:.5 6 | 5:1.5 3:.5 2:2 | 4:.5 6:.5 1^ 6:.5 1^:.5 2^ | 1^:3 - | 3^:.5 2^:.5 1^ 6:.5 5:.5 6 | 5:1.5 6:.5 3:2 | 4:.5 5:.5 6 5 2 | 1:3 -",
  'B':"6:1.5 5:.5 6 1^ | 5:1.5 4:.5 3:2 | 4:1.5 3:.5 4 6 | 5:3 - | 6:1.5 5:.5 6 2^ | 1^:1.5 7:.5 6:2 | 2 4 6 1^ | 7:2 5:2"},
 harm={'A':"1|1,5|4|1|1|3,6|2,5|1",'A2':"1|1,5|4|1|6|1,6|4,5|1",'B':"4|1|2|5|4|6|2|5"},
 parts={'A':dict(tune='A',lead=[('kalimba',.28,-.1,0,{'echo':.3}),('celesta',.06,.35,1)],acc=[('arp','uke',.15,.35,{'lo':57}),('bass','bass',.36,0,{'pat':'two'}),('pad','strings',.035,0)],drums=[('shake',.12,.4,'x-o-x-o-')]),
  'A2':dict(tune='A2',harm='A2',lead=[('whistle',.26,-.1,1,{'send':.4}),('kalimba',.13,.3,0)],acc=[('arp','uke',.16,.35,{'lo':57}),('bass','bass',.39,0,{'pat':'two'}),('pad','strings',.045,0)],drums=[('shake',.14,.4,'x-o-x-o-'),('hand',.12,-.3,'x..o..o.')]),
  'B':dict(tune='B',lead=[('flute',.21,.1,0,{'send':.45}),('bell',.04,-.35,1)],acc=[('arp','harp',.16,.35,{'lo':57}),('bass','bass',.39,0,{'pat':'two'}),('pad','strings',.065,0)],drums=[('tamb',.10,.4,'..x...x.'),('hand',.12,-.3,'x.....o.')]),
  'A3':dict(tune='A2',harm='A2',lead=[('whistle',.24,-.1,1,{'send':.4}),('kalimba',.17,.3,0,{'third':1}),('celesta',.07,-.35,1)],acc=[('arp','uke',.17,.35,{'lo':57}),('bass','bass',.41,0,{'pat':'two'}),('pad','strings',.06,0)],drums=[('shake',.15,.4,'x-o-x-o-'),('hand',.13,-.3,'x..o..o.'),('tamb',.08,.4,'x.x.x.x.')])})
# World 3, Chapter 7, Moonlight Bazaar: a warm evening; plucked strings between the stalls, a hand drum, an ocarina that hums along.
t(id='bazaar',key=62,mode='dorian',bpm=98,meter=4,room=2.4,air=6600,swing=.08,form=['A','A2','B','A3'],
 tunes={'A':"5:.5 3:.5 1 5 6 | 7:1.5 6:.5 5:2 | 4:.5 5:.5 6 4 2 | 3:3 - | 5:.5 3:.5 1 5 1^ | 7:.5 6:.5 5 4:2 | 3:.5 4:.5 5 2 7_ | 1:3 -",
  'A2':"5:.5 3:.5 1 5 6 | 7:1.5 6:.5 5:2 | 4:.5 5:.5 6 1^ 6 | 5:3 - | 1^:.5 7:.5 6 5 3 | 4:1.5 6:.5 5:2 | 3:.5 4:.5 5 4 2 | 1:3 -",
  'B':"1^:1.5 2^:.5 3^ 1^ | 7:1.5 5:.5 7:2 | 6:1.5 7:.5 1^ 6 | 5:3 - | 1^:1.5 2^:.5 3^ 5^ | 4^:1.5 2^:.5 1^:2 | 7:.5 6:.5 5 6 7 | 5:3 -"},
 harm={'A':"1|7|4|1|1|7,4|5,7|1",'A2':"1|7|4|1|6,1|4,1|1,7|1",'B':"1|5|4|1|1|4|7|5"},
 parts={'A':dict(tune='A',lead=[('guitar',.27,-.1,0,{'send':.4}),('kalimba',.07,.35,1)],acc=[('arp','uke',.13,.35,{'lo':55,'pat':[0,2,1,2,3,2,1,2]}),('bass','bass',.35,0,{'pat':'two'}),('pad','strings',.035,0)],drums=[('hand',.14,-.3,'x..o..o.')]),
  'A2':dict(tune='A2',harm='A2',lead=[('ocarina',.21,-.1,0,{'send':.45}),('guitar',.13,.3,0)],acc=[('arp','uke',.15,.35,{'lo':55,'pat':[0,2,1,2,3,2,1,2]}),('bass','bass',.39,0,{'pat':'two'}),('pad','strings',.045,0)],drums=[('hand',.16,-.3,'x..o.xo.'),('tamb',.07,.4,'..x...x.')]),
  'B':dict(tune='B',lead=[('flute',.20,.1,0,{'send':.45}),('glass',.05,-.35,0)],acc=[('arp','harp',.16,.35,{'lo':55,'pat':[0,2,1,3,2,1,3,2]}),('bass','bass',.38,0,{'pat':'two'}),('pad','strings',.065,0)],drums=[('hand',.13,-.3,'x.....o.'),('shake',.09,.4,'x-o-x-o-')]),
  'A3':dict(tune='A2',harm='A2',lead=[('ocarina',.19,-.15,0,{'send':.45}),('guitar',.16,.25,0,{'third':1}),('bell',.035,-.35,1)],acc=[('arp','uke',.16,.35,{'lo':55,'pat':[0,2,1,2,3,2,1,2]}),('bass','bass',.41,0,{'pat':'two'}),('pad','strings',.055,0)],drums=[('hand',.17,-.3,'x..o.xo.'),('tamb',.08,.4,'x.x.x.x.'),('shake',.09,.4,'..x...x.')])})
# World 3, Chapter 8, Starlight Observatory: night on a hill; a celesta counts the stars, a soft choir holds the sky.
t(id='stars',key=60,mode='lydian',bpm=70,meter=4,room=3.8,air=6600,form=['A','A2','B','A3'],
 tunes={'A':"3:2 5 6 | 7:1.5 6:.5 5:2 | 6:2 1^ 6 | 5:3 - | 3:2 5 1^ | 2^:1.5 1^:.5 7:2 | 6 5 3 2 | 1:3 -",
  'A2':"3:1.5 2:.5 3 5 | 7:1.5 6:.5 5:2 | 6:1.5 5:.5 6 1^ | 5:3 - | 3^:1.5 2^:.5 1^ 5 | 6:1.5 1^:.5 7:2 | 6:.5 5:.5 3 2 5_ | 1:3 -",
  'B':"6:1.5 7:.5 1^ 3^ | 2^:1.5 1^:.5 7:2 | 6:1.5 5:.5 6 1^ | 5:3 - | 6:1.5 7:.5 1^ 3^ | 5^:1.5 3^:.5 2^:2 | 1^ 7 6 2 | 5:3 -"},
 harm={'A':"1|3|6|1|1|5|6,2|1",'A2':"1|3|6|1|1|6,3|6,5|1",'B':"6|5|6|1|6|5|6,2|5"},
 parts={'A':dict(tune='A',lead=[('celesta',.20,-.1,0,{'send':.55,'echo':.34}),('glass',.04,.3,1)],acc=[('arp','harp',.10,.35,{'lo':55,'pat':[0,1,2,3],'step':1}),('bass','bass',.30,0,{'pat':'long'}),('pad','strings',.05,0),('pad','choir',.030,0)]),
  'A2':dict(tune='A2',harm='A2',lead=[('flute',.18,-.1,0,{'send':.55}),('celesta',.11,.35,1,{'echo':.32})],acc=[('arp','harp',.13,.35,{'lo':55}),('bass','bass',.33,0,{'pat':'long'}),('pad','strings',.06,0),('pad','choir',.022,0)]),
  'B':dict(tune='B',lead=[('harp',.24,.1,0,{'send':.5}),('glass',.08,-.3,0),('bell',.035,.4,1)],acc=[('arp','celesta',.06,.35,{'lo':64,'pat':[0,2,1,3,2,1,3,2]}),('bass','bass',.34,0,{'pat':'two'}),('pad','strings',.07,0),('pad','choir',.035,0)],drums=[('shake',.05,.4,'..x...x.')]),
  'A3':dict(tune='A2',harm='A2',lead=[('flute',.16,-.15,0,{'send':.55}),('celesta',.15,.3,1,{'echo':.3}),('glass',.05,-.3,0,{'third':1})],acc=[('arp','harp',.14,.35,{'lo':55}),('bass','bass',.35,0,{'pat':'two'}),('pad','strings',.07,0),('pad','choir',.030,0)],drums=[('shake',.05,.4,'..x...x.')])})
# World 3, Chapter 9, Sunspire Pyramid: warm stone halls and light from above; an ocarina walks through them, a horn answers like the lion.
t(id='pyramid',key=62,mode='mixo',bpm=88,meter=4,room=3.2,air=6600,form=['A','A2','B','A3'],
 tunes={'A':"1:1.5 2:.5 3 5 | 6:1.5 5:.5 3:2 | 4:1.5 3:.5 2 4 | 5:3 - | 1:1.5 2:.5 3 5 | 7:1.5 6:.5 5:2 | 4:.5 5:.5 4 2 7_ | 1:3 -",
  'A2':"1:1.5 2:.5 3 5 | 6:1.5 5:.5 3:2 | 4:1.5 5:.5 6 1^ | 5:3 - | 1^:1.5 7:.5 6 5 | 4:1.5 6:.5 5:2 | 3:.5 4:.5 5 4 2 | 1:3 -",
  'B':"6:1.5 7:.5 1^ 6 | 5:1.5 3:.5 5:2 | 4:1.5 5:.5 6 1^ | 2^:3 - | 3^:1.5 2^:.5 1^ 6 | 5:1.5 7:.5 1^:2 | 6:.5 5:.5 6 4 2 | 5:3 -"},
 harm={'A':"1|6|2|1|1|5|4,7|1",'A2':"1|6|4|1|6,1|4,1|1,7|1",'B':"4|1|4|7|6|1|4,2|5"},
 parts={'A':dict(tune='A',lead=[('ocarina',.21,-.1,0,{'send':.5}),('harp',.10,.3,0)],acc=[('arp','harp',.12,.35,{'lo':50,'pat':[0,2,1,3,2,1,3,2]}),('bass','bass',.34,0,{'pat':'long'}),('pad','strings',.050,0)],drums=[('hand',.09,-.3,'x.....o.')]),
  'A2':dict(tune='A2',harm='A2',lead=[('flute',.19,-.1,0,{'send':.5}),('guitar',.12,.3,0)],acc=[('arp','harp',.14,.35,{'lo':50,'pat':[0,2,1,3,2,1,3,2]}),('bass','bass',.38,0,{'pat':'two'}),('pad','strings',.060,0)],drums=[('hand',.13,-.3,'x..o..o.'),('shake',.07,.4,'..x...x.')]),
  'B':dict(tune='B',lead=[('horn',.21,.1,0,{'send':.5}),('celesta',.07,-.35,1)],acc=[('arp','guitar',.13,.35,{'lo':54}),('bass','bass',.39,0,{'pat':'two'}),('pad','strings',.075,0),('pad','choir',.020,0)],drums=[('boom',.17,0,'x.......'),('hand',.12,-.3,'x..o..o.')]),
  'A3':dict(tune='A2',harm='A2',lead=[('ocarina',.18,-.15,0,{'send':.5}),('horn',.11,.2,0,{'third':1}),('celesta',.07,.35,1,{'echo':.3})],acc=[('arp','harp',.14,.35,{'lo':50}),('bass','bass',.39,0,{'pat':'two'}),('pad','strings',.075,0)],drums=[('hand',.14,-.3,'x..o..o.'),('shake',.08,.4,'x-o-x-o-'),('boom',.12,0,'x.......')])})
# World 3, Chapter 10, Temple of the Golden Sun: white stone and gold; quiet and waiting at first, and in the end the whole orchestra of the desert.
t(id='temple',key=65,mode='major',bpm=94,meter=4,room=3.0,air=6900,form=['A','A2','B','A3'],
 tunes={'A':"5:1.5 3:.5 5 6 | 1^:2 5:2 | 6:1.5 5:.5 4 2 | 3:3 - | 5:1.5 3:.5 5 1^ | 2^:2 7:2 | 1^:.5 7:.5 6 5 2 | 1:3 -",
  'A2':"5:1.5 3:.5 5 6 | 1^:2 3^:2 | 2^:1.5 1^:.5 6 4 | 5:3 - | 6:1.5 5:.5 6 1^ | 3^:2 2^:2 | 1^:.5 7:.5 6 5 2 | 1:3 -",
  'B':"3^:1.5 2^:.5 1^ 6 | 5:2 1^:2 | 4^:1.5 3^:.5 2^ 6 | 7:3 - | 3^:1.5 2^:.5 1^ 6 | 1^:1.5 6:.5 5:2 | 6 1^ 2^ 6 | 5:3 -"},
 harm={'A':"1|1|4,2|1|1|5|4,5|1",'A2':"1|1|2|1|4|1,5|4,5|1",'B':"6|1|4,2|5|6|1|4,2|5"},
 parts={'A':dict(tune='A',lead=[('harp',.27,-.1,0,{'send':.45}),('celesta',.08,.35,1)],acc=[('arp','harp',.12,.35,{'lo':53,'pat':[0,1,2,3,2,1,2,1]}),('bass','bass',.32,0,{'pat':'long'}),('pad','strings',.050,0),('pad','choir',.022,0)]),
  'A2':dict(tune='A2',harm='A2',lead=[('flute',.20,-.1,0,{'send':.5}),('celesta',.11,.35,1,{'echo':.3})],acc=[('arp','harp',.16,.35,{'lo':53}),('bass','bass',.37,0,{'pat':'two'}),('pad','strings',.065,0)],drums=[('hand',.10,-.3,'x..o..o.'),('shake',.07,.4,'..x...x.')]),
  'B':dict(tune='B',lead=[('horn',.22,.1,0,{'send':.5}),('bell',.05,-.35,1)],acc=[('arp','harp',.15,.35,{'lo':55,'pat':[0,2,1,3,2,4,3,2]}),('bass','bass',.38,0,{'pat':'two'}),('pad','strings',.080,0),('pad','choir',.028,0)],drums=[('boom',.20,0,'x...x...'),('tamb',.08,.4,'..x...x.')]),
  'A3':dict(tune='A2',harm='A2',lead=[('flute',.18,-.15,0,{'send':.5}),('horn',.14,.2,0,{'third':1}),('celesta',.10,.35,1)],acc=[('arp','harp',.16,.35,{'lo':53}),('bass','bass',.40,0,{'pat':'two'}),('pad','strings',.085,0),('pad','choir',.020,0)],drums=[('boom',.24,0,'x...x.x.'),('tamb',.10,.4,'x.x.x.x.'),('hand',.12,-.3,'x..o..o.')])})
