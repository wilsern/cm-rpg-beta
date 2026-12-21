// World 2: Enchanted Forest — deterministic world layout data for the playable area.
export const W2W = 2600, W2H = 1800;
export const W2_ARRIVE = { x: 260, y: 1510 };
export const W2_PLACES = [
  { id: 'entrance', name: 'Forest Entrance', x: 260, y: 1510, r: 190, stage: 0 },
  { id: 'village', name: 'Fairy Village', x: 760, y: 1330, r: 210, stage: 1 },
  { id: 'mushroom', name: 'Mushroom Grove', x: 1220, y: 1080, r: 210, stage: 2 },
  { id: 'lake', name: 'Whispering Lake', x: 1770, y: 760, r: 220, stage: 3 },
  { id: 'crystal', name: 'Crystal Tree Hollow', x: 2210, y: 1180, r: 220, stage: 4 },
  { id: 'ruins', name: 'Ancient Tree Ruins', x: 1630, y: 380, r: 210, stage: 5 },
  { id: 'canopy', name: 'Moonlit Canopy', x: 960, y: 400, r: 220, stage: 6 },
  { id: 'heart', name: 'Heart Tree', x: 420, y: 360, r: 240, stage: 7 }
];
export const W2_PATHS = [
  [[760,1330],[560,1150],[560,950]], [[260,1510],[520,1430],[760,1330]], [[760,1330],[980,1200],[1220,1080]],
  [[1220,1080],[1510,930],[1770,760]], [[1770,760],[2040,920],[2210,1180]],
  [[1770,760],[1700,550],[1630,380]], [[1630,380],[1280,350],[960,400]],
  [[960,400],[680,350],[420,360]]
];
export const W2_SPIRIT_LEAVES = [
  { id:'leaf1', place:'mushroom', x:1290, y:1010 },
  { id:'leaf2', place:'lake', x:1840, y:700 },
  { id:'leaf3', place:'crystal', x:2260, y:1110 },
  { id:'leaf4', place:'canopy', x:1000, y:330 }
];
export const W2_ROOMS = {
  entrance:['Ranger Hut','Training Area','Storage Cave'],
  village:['Village Hall','Item Shop','Heal House'],
  mushroom:['Mushroom Lab','Spore Cave','Hidden Grotto'],
  lake:['Lakeside Pavilion','Waterfall Cave','Spirit Spring'],
  crystal:['Crystal Chamber','Crystal Mine','Energy Core'],
  ruins:['Rune Hall','Mechanism Room','Ancient Library'],
  canopy:['Canopy Dock','Sky Walk','Wind Shrine'],
  heart:['Heart Chamber','Shadow Nest','Spirit Sanctuary']
};
export const W2_ENEMIES = [
  { id:'forest-slime', level:[15,17], hp:18, attack:3 },
  { id:'mushroom-sprite', level:[15,18], hp:20, attack:4 },
  { id:'thorn-beetle', level:[16,19], hp:24, attack:5 },
  { id:'forest-wolf', level:[17,20], hp:26, attack:5 },
  { id:'shadow-sprout', level:[18,22], hp:30, attack:6 }
];
export const W2_BOSS = { id:'shadow-thorn-king', level:25, hp:260, attack:12 };
export const w2PlaceAt = (x,y) => W2_PLACES.find(p => Math.hypot(x-p.x,y-p.y) < p.r) || null;

export const PET_VILLAGE={x:560,y:950,stage:2,name:{en:'Pet Village',ms:'Kampung Haiwan',zh:'宠物村'}};
export const PET_STATIONS=[
 {id:'adoption',x:430,y:870,emoji:'🐾',name:{en:'Adoption Centre',ms:'Pusat Pengambilan',zh:'领养中心'}},
 {id:'nursery',x:690,y:870,emoji:'🏡',name:{en:'Pet Nursery',ms:'Taska Haiwan',zh:'宠物之家'}},
 {id:'garden',x:430,y:1050,emoji:'🍎',name:{en:'Feeding Garden',ms:'Taman Makanan',zh:'喂食花园'}},
 {id:'playground',x:690,y:1050,emoji:'🎾',name:{en:'Playground',ms:'Taman Permainan',zh:'游乐场'}},
 {id:'race',x:810,y:950,emoji:'🏁',name:{en:'Racing Track',ms:'Litar Lumba',zh:'赛跑场'}},
 {id:'hunt-moss',x:1070,y:900,emoji:'🎁',name:{en:'Mossy Hollow',ms:'Lurah Lumut',zh:'苔藓洞'}},
 {id:'hunt-lake',x:1930,y:570,emoji:'🎁',name:{en:'Moonlit Cove',ms:'Teluk Bulan',zh:'月光湾'}},
 {id:'hunt-crystal',x:2380,y:1350,emoji:'🎁',name:{en:'Crystal Cache',ms:'Harta Kristal',zh:'水晶宝藏'}},
 {id:'hunt-star',x:250,y:190,emoji:'🎁',name:{en:'Starlight Vault',ms:'Peti Bintang',zh:'星光宝库'}},
 {id:'twin-gate',x:940,y:760,emoji:'💎',name:{en:'Twin Crystal Gate',ms:'Pintu Kristal Kembar',zh:'姐妹水晶门'}},
 {id:'twin-rescue',x:1130,y:650,emoji:'🐣',name:{en:'Twin Rescue Grove',ms:'Hutan Penyelamatan Kembar',zh:'姐妹救援树林'}},
 {id:'twin-combo',x:1320,y:650,emoji:'✨',name:{en:'Twin Magic Arena',ms:'Arena Sihir Kembar',zh:'姐妹魔法竞技场'}},
 {id:'twin-guardian',x:1480,y:540,emoji:'🌳',name:{en:'Twin Guardian Arena',ms:'Arena Penjaga Kembar',zh:'姐妹守护者竞技场'}},
 {id:'twin-legendary',x:1690,y:540,emoji:'🏆',name:{en:'Twin Legendary Vault',ms:'Peti Legenda Kembar',zh:'姐妹传奇宝库'}},
 {id:'training',x:560,y:760,emoji:'⭐',name:{en:'Training Arena',ms:'Arena Latihan',zh:'训练场'}}
];
