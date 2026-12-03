export const CONFIG={
  version:'1.0.0-fruit-blade',
  gravity:9.81,
  maxFragments:34,
  fragmentLife:5.5,
  spawn:{minDistance:3.4,maxDistance:7.2,minHeight:.8,maxHeight:2.25,interval:1.05},
  blade:{minLength:[42,30,20],minSpeed:[.34,.24,.15],sampleSpacing:7,trailLife:.24},
  waves:[5,7,10,12,15,18,20,24,28,35],
  quality:{low:{pixelRatio:1,maxActive:5,particles:7,segments:16},medium:{pixelRatio:1.35,maxActive:7,particles:13,segments:24},high:{pixelRatio:1.8,maxActive:9,particles:20,segments:32}},
  comboMultipliers:[1,1.5,2,3,5],
  specialChance:.08
};

export const defaultSettings={quality:'medium',particles:'medium',sensitivity:2,difficulty:1,audio:true,vibration:true,stationary:true};
export function loadSettings(){try{return{...defaultSettings,...JSON.parse(localStorage.getItem('fruit-blade-settings')||'{}')}}catch{return{...defaultSettings}}}
export function saveSettings(s){try{localStorage.setItem('fruit-blade-settings',JSON.stringify(s))}catch{}}
export function loadBest(){try{return Number(localStorage.getItem('fruit-blade-best'))||0}catch{return 0}}
export function saveBest(v){try{localStorage.setItem('fruit-blade-best',String(v))}catch{}}
