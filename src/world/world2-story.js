// World 2 story bible and localised room/quest content. No UI markup is stored here.
export const WORLD2_STORY = {
  title: { en:'The Enchanted Forest', ms:'Hutan Ajaib', zh:'魔法森林' },
  premise: {
    en:'A quiet forest has fallen under the Shadow Thorn King. Four Spirit Leaves are missing from the Heart Tree. Luna, Mimi and Coco must restore the forest before its light disappears.',
    ms:'Hutan yang dahulunya tenang kini dikuasai Raja Duri Bayang. Empat Daun Roh hilang daripada Pokok Hati. Luna, Mimi dan Coco mesti memulihkan hutan sebelum cahayanya lenyap.',
    zh:'原本宁静的森林被暗影荆棘王笼罩。心之古树失去了四片灵叶。Luna、Mimi 和 Coco 必须找回灵叶，恢复森林的光芒。'
  },
  guide: {
    name:{en:'Elder Willow',ms:'Tetua Willow',zh:'柳树长老'},
    intro:{
      en:'Welcome, little heroes. The forest remembers your kindness. Follow the lantern trail, help our forest friends and bring the four Spirit Leaves home.',
      ms:'Selamat datang, wira kecil. Hutan masih mengingati kebaikan kamu. Ikuti jejak tanglung, bantu penghuni hutan dan bawa pulang empat Daun Roh.',
      zh:'欢迎回来，小英雄。森林记得你们的善良。沿着灯笼小径前进，帮助森林朋友，把四片灵叶带回家。'
    },
    complete:{
      en:'The Heart Tree shines again. The forest is safe because you worked together and never gave up.',
      ms:'Pokok Hati kembali bercahaya. Hutan kini selamat kerana kamu bekerjasama dan tidak berputus asa.',
      zh:'心之古树再次发光了。因为你们互相帮助、永不放弃，森林终于恢复了和平。'
    }
  },
  chapters:[
    {id:'entrance',title:{en:'A Path of Lanterns',ms:'Laluan Tanglung',zh:'灯笼小径'},goal:{en:'Meet the Forest Ranger and learn how to follow the glowing trail.',ms:'Temui Renjer Hutan dan belajar mengikuti laluan bercahaya.',zh:'与森林巡守员见面，学习沿着发光的小径前进。'},dialogue:{en:'The lanterns dim whenever the Shadow Thorn grows stronger. Find the village before nightfall.',ms:'Tanglung semakin malap apabila Duri Bayang semakin kuat. Cari kampung sebelum malam.',zh:'暗影荆棘越强，灯笼就越暗。天黑前找到村庄吧。'}},
    {id:'fairy',title:{en:'The Fairy Village',ms:'Kampung Pari-pari',zh:'精灵村'},goal:{en:'Help the village fairy repair the Moon Bell and open the northern trail.',ms:'Bantu pari-pari kampung membaiki Loceng Bulan untuk membuka laluan utara.',zh:'帮助村里的小精灵修好月亮钟，开启北方道路。'},dialogue:{en:'The Moon Bell needs three silver notes. Answer the village quiz to tune it.',ms:'Loceng Bulan memerlukan tiga not perak. Jawab kuiz kampung untuk menalanya.',zh:'月亮钟需要三道银色音符。答对村庄问答，让钟声重新响起。'}},
    {id:'leaf1',title:{en:'Mushroom Grove',ms:'Rumpun Cendawan',zh:'蘑菇树林'},goal:{en:'Find the first Spirit Leaf and clear the spore nests.',ms:'Cari Daun Roh pertama dan bersihkan sarang spora.',zh:'找到第一片灵叶，清除孢子巢穴。'},dialogue:{en:'The little mushroom sprites are frightened. Clear the thorn nests, then the leaf will appear.',ms:'Semangat cendawan kecil ketakutan. Bersihkan sarang duri dan daun itu akan muncul.',zh:'小蘑菇精灵受到惊吓。清除荆棘巢穴后，灵叶就会出现。'}},
    {id:'leaf2',title:{en:'Whispering Lake',ms:'Tasik Berbisik',zh:'低语湖'},goal:{en:'Solve the water-rune sequence and recover the second Spirit Leaf.',ms:'Selesaikan urutan rune air dan dapatkan Daun Roh kedua.',zh:'解开水之符文顺序，取回第二片灵叶。'},dialogue:{en:'Listen to the ripples. Repeat the three symbols in the right order to calm the lake.',ms:'Dengar riak air. Ulang tiga simbol mengikut turutan yang betul untuk menenangkan tasik.',zh:'仔细听水波声。按正确顺序重复三个符号，让湖水恢复平静。'}},
    {id:'leaf3',title:{en:'Crystal Tree Hollow',ms:'Lurah Pokok Kristal',zh:'水晶树谷'},goal:{en:'Defeat the thorn beetles guarding the third Spirit Leaf.',ms:'Kalahkan kumbang duri yang menjaga Daun Roh ketiga.',zh:'击败守护第三片灵叶的荆棘甲虫。'},dialogue:{en:'The crystal roots are tangled. Free the hollow from the thorn beetles to awaken the leaf.',ms:'Akar kristal berselirat. Bebaskan lurah daripada kumbang duri untuk membangunkan daun.',zh:'水晶树根被荆棘缠住了。击退荆棘甲虫，唤醒灵叶。'}},
    {id:'ruins',title:{en:'Ancient Tree Ruins',ms:'Runtuhan Pokok Purba',zh:'古树遗迹'},goal:{en:'Restore the rune pillars and open the Moon Gate.',ms:'Pulihkan tiang rune dan buka Pintu Bulan.',zh:'修复符文石柱，打开月亮之门。'},dialogue:{en:'The old runes describe the forest seasons. Match each symbol to its season to open the gate.',ms:'Rune lama menggambarkan musim hutan. Padankan setiap simbol dengan musimnya untuk membuka pintu.',zh:'古老符文记载着森林四季。把符号与季节配对，开启大门。'}},
    {id:'leaf4',title:{en:'Moonlit Canopy',ms:'Kanopi Cahaya Bulan',zh:'月光树冠'},goal:{en:'Cross the canopy bridges and collect the final Spirit Leaf.',ms:'Seberangi jambatan kanopi dan kutip Daun Roh terakhir.',zh:'走过树冠吊桥，收集最后一片灵叶。'},dialogue:{en:'The last leaf floats above the wind shrine. Follow the fireflies and cross carefully.',ms:'Daun terakhir terapung di atas kuil angin. Ikuti kelip-kelip dan lintas dengan berhati-hati.',zh:'最后一片灵叶飘在风之神龛上方。跟随萤火虫，小心通过。'}},
    {id:'shadow-king',title:{en:'The Heart Tree',ms:'Pokok Hati',zh:'心之古树'},goal:{en:'Face the Shadow Thorn King and restore the Heart Tree.',ms:'Hadapi Raja Duri Bayang dan pulihkan Pokok Hati.',zh:'挑战暗影荆棘王，恢复心之古树。'},dialogue:{en:'The four leaves are glowing. The Heart Tree is ready. Stand together and end the shadow.',ms:'Empat daun sudah bercahaya. Pokok Hati sudah bersedia. Bersatu dan hapuskan bayang.',zh:'四片灵叶已经发光。心之古树准备好了。并肩作战，驱散黑暗吧。'}}
  ],
  rooms:[
    {id:'ranger-hut',place:'entrance',name:{en:'Ranger Hut',ms:'Pondok Renjer',zh:'巡守员小屋'},feature:{en:'Story guidance and world map',ms:'Panduan cerita dan peta dunia',zh:'剧情指引与世界地图'}},
    {id:'training-area',place:'entrance',name:{en:'Training Clearing',ms:'Tanah Lapang Latihan',zh:'训练空地'},feature:{en:'Eight glowing training targets',ms:'Lapan sasaran latihan bercahaya',zh:'八个发光训练靶'}},
    {id:'storage-cave',place:'entrance',name:{en:'Supply Cave',ms:'Gua Bekalan',zh:'补给洞穴'},feature:{en:'Unlock the supply chests with two memory sequences',ms:'Buka peti bekalan dengan dua urutan ingatan',zh:'通过两轮记忆开启补给箱'}},
    {id:'village-hall',place:'village',name:{en:'Village Hall',ms:'Dewan Kampung',zh:'村庄大厅'},feature:{en:'Moon Bell quiz',ms:'Kuiz Loceng Bulan',zh:'月亮钟问答'}},
    {id:'item-shop',place:'village',name:{en:'Forest Market',ms:'Pasar Hutan',zh:'森林市集'},feature:{en:'Merchant orders plus potion and equipment shop',ms:'Pesanan peniaga dan kedai ubat serta peralatan',zh:'商人订单、药水与装备商店'}},
    {id:'heal-house',place:'village',name:{en:'Willow Rest House',ms:'Rumah Rehat Willow',zh:'柳树休息屋'},feature:{en:'Match healing herbs, rest and save',ms:'Padankan herba, berehat dan simpan',zh:'草药配对、休息与存档'}},
    {id:'mushroom-lab',place:'mushroom',name:{en:'Spore Laboratory',ms:'Makmal Spora',zh:'孢子实验室'},feature:{en:'Three rounds of thorn-vine puzzles',ms:'Teka-teki spora tiga bahagian',zh:'三阶段孢子谜题'}},
    {id:'spore-cave',place:'mushroom',name:{en:'Spore Cave',ms:'Gua Spora',zh:'孢子洞穴'},feature:{en:'Mushroom Sprite battle',ms:'Pertempuran Semangat Cendawan',zh:'蘑菇精灵战斗'}},
    {id:'hidden-grotto',place:'mushroom',name:{en:'Hidden Grotto',ms:'Gua Tersembunyi',zh:'隐藏洞窟'},feature:{en:'First Spirit Leaf shrine',ms:'Kuil Daun Roh pertama',zh:'第一片灵叶神龛'}},
    {id:'lakeside-pavilion',place:'lake',name:{en:'Lakeside Pavilion',ms:'Astaka Tasik',zh:'湖畔亭'},feature:{en:'Water-rune memory puzzle (three and four runes)',ms:'Teka-teki ingatan rune air',zh:'水之符文记忆谜题'}},
    {id:'waterfall-cave',place:'lake',name:{en:'Whisper Cave',ms:'Gua Bisikan',zh:'低语洞穴'},feature:{en:'Optional treasure chest',ms:'Peti harta pilihan',zh:'可选宝箱'}},
    {id:'spirit-spring',place:'lake',name:{en:'Spirit Spring',ms:'Mata Air Roh',zh:'灵泉'},feature:{en:'Purify the spring stones and heal',ms:'Bersihkan batu mata air dan pulih',zh:'净化灵泉石并治疗'}},
    {id:'crystal-chamber',place:'crystal',name:{en:'Crystal Chamber',ms:'Bilik Kristal',zh:'水晶密室'},feature:{en:'Third leaf guardian battle',ms:'Pertempuran penjaga daun ketiga',zh:'第三片灵叶守卫战'}},
    {id:'crystal-mine',place:'crystal',name:{en:'Crystal Mine',ms:'Lombong Kristal',zh:'水晶矿坑'},feature:{en:'Optional mining side quest',ms:'Misi sampingan perlombongan',zh:'可选采矿支线'}},
    {id:'energy-core',place:'crystal',name:{en:'Energy Core',ms:'Teras Tenaga',zh:'能量核心'},feature:{en:'Four crystal rotation puzzles',ms:'Empat teka-teki putaran kristal',zh:'四轮水晶旋转谜题'}},
    {id:'rune-hall',place:'ruins',name:{en:'Rune Hall',ms:'Dewan Rune',zh:'符文大厅'},feature:{en:'Ancient language matching puzzle',ms:'Teka-teki padanan bahasa purba',zh:'古代文字配对谜题'}},
    {id:'mechanism-room',place:'ruins',name:{en:'Mechanism Room',ms:'Bilik Mekanisme',zh:'机关房'},feature:{en:'Three-switch sequence puzzle',ms:'Teka-teki urutan tiga suis',zh:'三开关顺序谜题'}},
    {id:'ancient-library',place:'ruins',name:{en:'Ancient Library',ms:'Perpustakaan Purba',zh:'古代图书馆'},feature:{en:'Lore and optional knowledge quest',ms:'Kisah dan misi ilmu pilihan',zh:'背景故事与知识支线'}},
    {id:'canopy-dock',place:'canopy',name:{en:'Canopy Dock',ms:'Jeti Kanopi',zh:'树冠码头'},feature:{en:'Six glowing practice platforms',ms:'Enam pelantar latihan bercahaya',zh:'六个发光练习平台'}},
    {id:'sky-walk',place:'canopy',name:{en:'Sky Walk',ms:'Laluan Langit',zh:'天空步道'},feature:{en:'Five glowing firefly jumps',ms:'Cabaran lompatan dan imbangan',zh:'跳跃与平衡挑战'}},
    {id:'wind-shrine',place:'canopy',name:{en:'Wind Shrine',ms:'Kuil Angin',zh:'风之神龛'},feature:{en:'Three wind-rune memory sequences',ms:'Tiga urutan ingatan rune angin',zh:'三轮风之符文记忆'}},
    {id:'heart-chamber',place:'heart',name:{en:'Heart Chamber',ms:'Ruang Hati',zh:'心之密室'},feature:{en:'Final boss arena',ms:'Arena bos terakhir',zh:'最终首领竞技场'}},
    {id:'shadow-nest',place:'heart',name:{en:'Shadow Nest',ms:'Sarang Bayang',zh:'暗影巢穴'},feature:{en:'Three waves of forest enemies',ms:'Tiga gelombang musuh hutan',zh:'三波森林敌人'}},
    {id:'spirit-sanctuary',place:'heart',name:{en:'Spirit Sanctuary',ms:'Tempat Suci Roh',zh:'精灵圣所'},feature:{en:'Restore the four Spirit Leaves after the boss',ms:'Pulihkan empat Daun Roh selepas bos',zh:'击败首领后恢复四片灵叶'}}
  ],
  sideQuests:[
    {id:'side-mushroom',room:'spore-cave',reward:[25,20]},
    {id:'side-lake',room:'waterfall-cave',reward:[30,25]},
    {id:'side-wolf',room:'crystal-mine',reward:[35,30]},
    {id:'side-grotto',room:'hidden-grotto',reward:[30,25]},
    {id:'side-sprite',room:'ancient-library',reward:[40,35]},
    {id:'side-ruins',room:'mechanism-room',reward:[45,40]}
  ]
};
export const world2Text = (entry, lang='en') => entry?.[lang] ?? entry?.en ?? '';
export const world2Room = id => WORLD2_STORY.rooms.find(r=>r.id===id) || null;
export const world2Chapter = id => WORLD2_STORY.chapters.find(c=>c.id===id) || null;

// The eight story milestones have one primary playable room each. Side-room
// missions retain their original IDs, entrances and reward rules.
export const W2_MISSION_ROOMS = Object.freeze({
 entrance:'ranger-hut', fairy:'village-hall', leaf1:'mushroom-lab', leaf2:'lakeside-pavilion',
 leaf3:'crystal-chamber', ruins:'rune-hall', leaf4:'sky-walk', 'shadow-king':'heart-chamber'
});
export const world2MissionRoom = id => world2Room(W2_MISSION_ROOMS[id]);
