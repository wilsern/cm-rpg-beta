// Story scenes are read-only. They never grant progress or modify an active run.
import {CHAPTERS,CAMP_STORIES} from './chapters.js';
export const ENDINGS=[
 ['The lantern shines again. The guardian lights a path to Mushroom Moon.','Lentera bersinar semula. Penjaga menerangi laluan ke Bulan Cendawan.','灯笼重新发光，守卫照亮通往蘑菇之月的道路。'],
 ['The dream bell rings. Spore Crown reveals a river whose song has vanished.','Loceng mimpi berbunyi. Mahkota Spora mendedahkan sungai yang hilang lagunya.','梦境之钟响起，孢子王冠指向失去歌声的河流。'],
 ['Tide Shell restores the song. Its echo reveals a mist-covered crystal cavern.','Cangkerang Pasang memulihkan lagu. Gemanya mendedahkan gua kristal berkabus.','潮汐甲灵恢复歌声，回声揭示了迷雾笼罩的水晶洞窟。'],
 ['The crystals glow. The Colossus sees a cold forest beyond the ember trail.','Kristal bersinar. Gergasi melihat hutan sejuk di sebalik laluan bara.','晶石重现光芒，巨像看见余烬之径后的寒冷森林。'],
 ['The campfires burn again. Ember Horn sends warmth toward the frozen mountain.','Api unggun menyala semula. Tanduk Bara menghantar haba ke gunung beku.','篝火重新燃烧，烈焰之角向冰封山道送去温暖。'],
 ['The birds fly free. Frost Fang uncovers a stone map leading to submerged ruins.','Burung terbang bebas. Taring Ais menemukan peta batu ke runtuhan tenggelam.','鸟儿自由飞翔，冰霜之牙发现指向沉没遗迹的石地图。'],
 ['Rune Sentinel remembers its promise. The ancient map reveals a path to the stars.','Pengawal Rune ingat janjinya. Peta purba mendedahkan laluan ke bintang.','符文哨兵想起守护约定，古地图揭示通往星空的道路。'],
 ['The stars shine in the sky again. From high above, Starwing sees one dark path under the trees.','Bintang bersinar semula di langit. Dari atas, Penjaga Sayap Bintang nampak satu laluan gelap di bawah pokok.','星星又在天空中闪耀。星翼守望者从高处看见，树林下面还有一条黑暗的小路。'],
 ['Midnight Weaver is not lonely any more. The garden is open, and she weaves a silver path to the Heart of Dawn, where the last guardian is waiting.','Penenun Tengah Malam tidak sunyi lagi. Taman dibuka semula, dan dia menenun laluan perak ke Hati Fajar, tempat penjaga terakhir menunggu.','午夜织影者不再孤单了。花园重新开放，她织出一条银色的小路，通往黎明之心，最后一位守卫正在那里等待。'],
 ['The sun is rising! The Eclipse King is free, and all ten guardians dance together. Thank you, heroes. You brought back the light!','Matahari terbit! Raja Gerhana bebas, dan kesepuluh penjaga menari bersama. Terima kasih, wira. Kamu membawa cahaya kembali!','太阳升起来了！蚀月之王自由了，十位守卫一起跳舞。谢谢你们，小勇士。是你们把光明带回来的！']
];
export const BOSS_LINES=[
 ['My lantern! I cannot find the way home.','Lentera saya! Saya tidak dapat mencari jalan pulang.','我的灯笼！我找不到回家的路。'],
 ['The dream bell has fallen silent. Can you wake me?','Loceng mimpi telah senyap. Bolehkah kamu bangunkan saya?','梦境之钟沉寂了。你能唤醒我吗？'],
 ['I have forgotten the river song. Help me hear it again!','Saya lupa lagu sungai. Bantu saya mendengarnya semula!','我忘记了河流的歌声。帮我再次听见它！'],
 ['The mist has trapped my light. Restore the prisms!','Kabus memerangkap cahaya saya. Pulihkan prisma!','迷雾困住了我的光。恢复棱镜吧！'],
 ['The fire is too wild to control. Cool my seals!','Api terlalu liar. Sejukkan meterai saya!','火焰失去了控制。冷却我的印记！'],
 ['The ice is closing in. Bring me the warmth charms!','Ais semakin tebal. Bawa azimat haba kepada saya!','冰霜正在蔓延。带来暖符吧！'],
 ['My memory is fading. Fill the rune stones with light!','Ingatan saya semakin pudar. Isi batu rune dengan cahaya!','我的记忆正在消失。让符文石充满光芒！'],
 ['My stars are falling and I cannot carry them all! Please put them in the moon bowl.','Bintang saya berjatuhan dan saya tidak dapat membawa semuanya! Tolong letakkan di dalam mangkuk bulan.','我的星星一直掉下来，我拿不完！请帮我把它们放进月亮碗里。'],
 ['I made friends out of thread, but none of them can talk. Can you find the real me?','Saya buat kawan daripada benang, tetapi mereka tidak boleh bercakap. Bolehkah kamu cari saya yang sebenar?','我用线做了好多朋友，可是它们都不会说话。你能找到真正的我吗？'],
 ['A shadow covers my crown, and I cannot wake the sun. I am so tired of the dark. Please help me, all of you together!','Bayang menutup mahkota saya, dan saya tidak dapat membangunkan matahari. Saya penat dengan kegelapan. Tolong saya, semua bersama-sama!','影子盖住了我的王冠，我叫不醒太阳。我不想再待在黑暗里了。请大家一起帮帮我！']
];
export function storyScenes(index,completed=false){
 const c=CHAPTERS[index];if(!c||index<1)return [];
 return [{kind:'opening',text:c.story},...CAMP_STORIES[index].map((text,camp)=>({kind:'camp',camp,text})),{kind:'boss',text:BOSS_LINES[index]},...(completed?[{kind:'ending',text:ENDINGS[index]}]:[])];
}
// A new chapter opens with its story and one clear picture of the mission.
export const MISSION=['Visit the three camps on the map and restore five lights in each one. Then the guardian will wake up. Follow the glowing lights!','Pergi ke tiga kem di peta dan pulihkan lima cahaya di setiap kem. Kemudian penjaga akan bangun. Ikut cahaya yang berkilau!','去地图上的三个营地，每个营地恢复五道光。然后守卫就会醒来。跟着发光的小点走吧！'];
export function openingScenes(index){return index>=1&&CHAPTERS[index]?[{kind:'opening',text:CHAPTERS[index].story},{kind:'mission',text:MISSION}]:[];}
