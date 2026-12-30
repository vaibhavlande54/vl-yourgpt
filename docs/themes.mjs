export const THEMES=Object.freeze([
 {id:'light',name:'Classic Light',description:'Clean white and blue',swatches:['#ffffff','#f0f4f9','#2459a6']},
 {id:'dark',name:'Midnight Dark',description:'Quiet charcoal and blue',swatches:['#111418','#232932','#a9c6ff']},
 {id:'aurora',name:'Aurora',description:'Purple and mint',swatches:['#160f2a','#2d214b','#d699f0']},
 {id:'ocean',name:'Ocean Blue',description:'Soft turquoise and navy',swatches:['#f0faff','#dceff8','#175b92']},
 {id:'forest',name:'Forest Green',description:'Fresh sage and emerald',swatches:['#f5faf4','#e4f1e5','#356b46']},
 {id:'sunset',name:'Sunset',description:'Warm peach and terracotta',swatches:['#fff7f2','#f9e5dc','#9a4729']},
 {id:'graphite',name:'Graphite',description:'Minimal black and silver',swatches:['#101010','#272727','#dedede']},
 {id:'system',name:'System',description:'Follow your device setting',swatches:['#ffffff','#232932','#8ea9d8']}
]);
export function normalizeTheme(value){return THEMES.some(t=>t.id===value)?value:'light'}
export function displayTheme(value,prefersDark=false){const t=normalizeTheme(value);return t==='system'?(prefersDark?'dark':'light'):t}
