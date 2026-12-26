import {elements} from './content';
// Initial approved 20x20 draft, balanced so each attacking and defending
// element has three strong and three resisted matchups.
const wins=[[4,8,11],[0,6,11],[1,6,14],[1,5,8],[2,5,14],[0,2,11],[0,3,8],[4,12,15],[4,7,9],[10,13,16],[9,13,15],[2,7,14],[15,18,19],[7,16,17],[9,11,16],[3,5,10],[2,14,12],[6,8,19],[12,13,17],[3,10,18]];
const counts=Array(20).fill(0) as number[];
for(const row of wins)for(const j of row)counts[j]++;
for(let j=0;j<20;j++)while(counts[j]>3){let changed=false;for(let i=0;i<20&&!changed;i++){if(!wins[i].includes(j))continue;for(let k=0;k<20;k++){if(counts[k]<3&&k!==i&&!wins[i].includes(k)){wins[i][wins[i].indexOf(j)]=k;counts[j]--;counts[k]++;changed=true;break}}}if(!changed)throw Error('Element chart imbalance')}
export const matrix=Array.from({length:20},()=>Array(20).fill(1) as number[]);
for(let i=0;i<20;i++)for(const j of wins[i])matrix[i][j]=2;
const rowRes=Array.from({length:20},()=>[] as number[]),colRes=Array.from({length:20},()=>[] as number[]);
function add(i:number,seen:boolean[]):boolean{for(let d=0;d<20;d++){const j=(i+d)%20;if(matrix[i][j]!==1||rowRes[i].includes(j)||seen[j])continue;seen[j]=true;if(colRes[j].length<3){colRes[j].push(i);rowRes[i].push(j);return true}
for(let k=0;k<colRes[j].length;k++){const old=colRes[j][k];if(add(old,seen)){colRes[j][k]=i;rowRes[old]=rowRes[old].filter(x=>x!==j);rowRes[i].push(j);return true}}}return false}
for(let i=0;i<20;i++)for(let k=0;k<3;k++)if(!add(i,Array(20).fill(false)))throw Error('No resistance assignment');
for(let i=0;i<20;i++)for(const j of rowRes[i])matrix[i][j]=0.5;
export function effectiveness(attacker:string,defenders:string[]){const a=elements.findIndex(e=>e===attacker);if(a<0)return 1;return [...new Set(defenders)].reduce((n,d)=>{const b=elements.findIndex(e=>e===d);return n*(b<0?1:matrix[a][b])},1)}
