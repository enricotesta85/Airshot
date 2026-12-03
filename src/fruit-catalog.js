export const FRUITS=[
  {id:'strawberry',name:'Fragola',diameter:.35,points:10,shape:'berry',skin:'#bd1834',skin2:'#f04752',inside:'#ef5773',juice:0xef244d,seed:'#f5d992',scale:[.82,1.08,.82],rough:.78},
  {id:'lemon',name:'Limone',diameter:.40,points:10,shape:'citrus',skin:'#e8c719',skin2:'#fff06a',inside:'#fff17d',juice:0xffe536,seed:'#fff2b0',scale:[1.08,.72,.72],rough:.7},
  {id:'kiwi',name:'Kiwi',diameter:.45,points:15,shape:'sphere',skin:'#6b3b20',skin2:'#9a6840',inside:'#82bd39',juice:0x8dd746,seed:'#10130d',scale:[.92,1.02,.92],rough:1},
  {id:'apple',name:'Mela',diameter:.50,points:15,shape:'apple',skin:'#a91824',skin2:'#ef4c42',inside:'#f2e7c7',juice:0xf4d785,seed:'#4b2d16',scale:[.95,1,.95],rough:.62},
  {id:'orange',name:'Arancia',diameter:.55,points:15,shape:'citrus',skin:'#df650c',skin2:'#ffad31',inside:'#ff9d28',juice:0xff851b,seed:'#ffe0a0',scale:[1,1,1],rough:.88},
  {id:'pear',name:'Pera',diameter:.60,points:20,shape:'pear',skin:'#91ad31',skin2:'#d7d95a',inside:'#eee9c2',juice:0xd9e58d,seed:'#4c351d',scale:[.8,1.15,.8],rough:.74},
  {id:'peach',name:'Pesca',diameter:.60,points:20,shape:'sphere',skin:'#e98960',skin2:'#ffbe7b',inside:'#ffc286',juice:0xff9c6a,seed:'#7f331f',scale:[1,1,1],rough:.88},
  {id:'banana',name:'Banana',diameter:.65,points:20,shape:'banana',skin:'#e6c11f',skin2:'#fff05d',inside:'#f3df9c',juice:0xf8e39c,seed:'#8d7443',scale:[1,1,1],rough:.7},
  {id:'mango',name:'Mango',diameter:.70,points:25,shape:'mango',skin:'#df7d21',skin2:'#e83f29',inside:'#ffae20',juice:0xff8e18,seed:'#ead79d',scale:[.78,1.15,.72],rough:.65},
  {id:'avocado',name:'Avocado',diameter:.70,points:25,shape:'pear',skin:'#2f4d24',skin2:'#68823c',inside:'#a8d75c',juice:0x8ac84c,seed:'#7b4625',scale:[.78,1.16,.78],rough:.92},
  {id:'pomegranate',name:'Melograno',diameter:.75,points:30,shape:'pomegranate',skin:'#8e1726',skin2:'#d4474e',inside:'#9e1630',juice:0xe32955,seed:'#ff4f70',scale:[1,1,1],rough:.68},
  {id:'coconut',name:'Cocco',diameter:.80,points:35,shape:'sphere',skin:'#5b331e',skin2:'#8b5a35',inside:'#f6f1dc',juice:0xe8f7ff,seed:'#ffffff',scale:[.95,1.08,.95],rough:1},
  {id:'pineapple',name:'Ananas',diameter:1.00,points:40,shape:'pineapple',skin:'#a67b1f',skin2:'#d8ad35',inside:'#f4d54d',juice:0xffd937,seed:'#8a6b1c',scale:[.72,1.12,.72],rough:.92},
  {id:'melon',name:'Melone',diameter:1.20,points:50,shape:'melon',skin:'#c4b65a',skin2:'#e5d987',inside:'#efbc6d',juice:0xffc777,seed:'#f4e3b2',scale:[1,1,1],rough:.86},
  {id:'watermelon',name:'Anguria',diameter:1.50,points:60,shape:'watermelon',skin:'#326c2f',skin2:'#72a83e',inside:'#df314c',juice:0xf22d52,seed:'#19130f',scale:[1,1,1],rough:.78}
];
export const FRUIT_BY_ID=Object.fromEntries(FRUITS.map(f=>[f.id,f]));
