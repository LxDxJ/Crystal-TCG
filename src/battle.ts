import {canAct,canSummon,crystalPath,damage,summon,type Player,type Character,type Card} from './engine';
import {chooseAction,type Action} from './ai';
export interface BattleCard extends Character {skillName:string; multiplier:number; cooldown:number; requirement?:'lowCrystal'|'allies'}
const names=['Aurelia','Vespera','Sylvi','Kael','Nyx','Chrona','Riven','Mira','Orin','Luna','Seraph','Ember','Frost','Gale','Terra','Iris','Rune','Ash','Nova','Sable','Thorn','Echo','Flint','Opal','Dusk','Dawn','Wren','Cinder','Atlas','Lyra'];
export const characters:BattleCard[]=names.map((name,i)=>({id:'c'+i,name,kind:'character',hp:450+(i%5)*100,atk:140+(i%7)*35,def:30+(i%4)*35,rows:i%3===0?[0,1]:i%3===1?[0,1,2]:[1,2],elements:[['Light','Blood','Nature','Fire','Void','Time'][i%6]],skillName:'Power strike',multiplier:1.5,cooldown:2,...(i===1?{requirement:'lowCrystal' as const}:i===4||i===5?{requirement:'allies' as const}:{})}));
export const spells:Card[]=[{id:'heal',name:'Crystal Mend',kind:'spell'},{id:'bolt',name:'Arcane Bolt',kind:'spell'},{id:'call',name:'Call to Arms',kind:'spell'},{id:'last',name:'Last Stand',kind:'spell'},{id:'meteor',name:'Meteor Shower',kind:'spell'},{id:'insight',name:'Insight',kind:'spell'},{id:'renew',name:'Renewal',kind:'spell'},{id:'guard',name:'Fortify',kind:'spell'},{id:'rally',name:'Rally',kind:'spell'},{id:'purge',name:'Purging Light',kind:'spell'}];
function shuffle<T>(a:T[]){const b=[...a];for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b}
export const starterDeck=[...characters,...Array.from({length:20},(_,i)=>spells[i%spells.length])];
export function newPlayer(cards:Card[]=starterDeck):Player {const deck=shuffle(cards);return {crystal:5000,board:Array(12).fill(null),hand:deck.splice(0,5),deck,graveyard:[],summons:0}}
export function legalSummon(p:Player,c:BattleCard,slot:number){return canSummon(p,c,slot)&&(!c.requirement||(c.requirement==='lowCrystal'?p.crystal<=1500:p.board.filter(Boolean).length>=2))}
export function attack(me:Player,enemy:Player,from:number,target:number|null,turn:number,power=1){const u=me.board[from];if(!u||!canAct(u,turn))return '';if(target===null){if(!crystalPath(enemy,from%4))return '';const n=damage(u.card.atk,power,1,0);enemy.crystal=Math.max(0,enemy.crystal-n);u.actedTurn=turn;return u.card.name+' hit crystal for '+n}const v=enemy.board[target];if(!v||[target%4,target%4+4,target%4+8].find(i=>enemy.board[i])!==target)return '';const n=damage(u.card.atk,power,1,v.card.def);v.hp-=n;u.actedTurn=turn;if(v.hp<=0){enemy.graveyard.push(v.card);enemy.board[target]=null}return u.card.name+' hit '+v.card.name+' for '+n}
export function spellEffect(p:Player,e:Player,id:string):boolean {
const units=p.board.filter(u=>u!==null), foes=e.board.filter(u=>u!==null);
const search=(count:number)=>{for(let i=0;i<count;i++){const j=p.deck.findIndex(c=>c.kind==='character');if(j>=0)p.hand.push(...p.deck.splice(j,1))}};
if(id==='heal')p.crystal=Math.min(5000,p.crystal+300);
else if(id==='call'){if(!p.deck.some(c=>c.kind==='character'))return false;search(1)}
else if(id==='last'){if(units.length||!p.deck.some(c=>c.kind==='character'))return false;search(2)}
else if(id==='insight'){if(!p.deck.length)return false;draw(p);draw(p)}
else if(id==='renew'){if(!units.length)return false;units.forEach(u=>u.hp=Math.min(u.card.hp,u.hp+150))}
else if(id==='guard'){if(!units.length)return false;units.forEach(u=>u.card={...u.card,def:u.card.def+20})}
else if(id==='rally'){if(!units.length)return false;units.forEach(u=>u.card={...u.card,atk:u.card.atk+20})}
else {if(!foes.length||(id==='meteor'&&foes.length<5))return false;const targets=id==='meteor'?foes:[foes.reduce((a,b)=>a.hp<b.hp?a:b)];for(const u of targets){u.hp-=id==='meteor'?150:id==='purge'?180:250;if(u.hp<=0){e.graveyard.push(u.card);e.board[e.board.indexOf(u)]=null}}}
return true}
export function draw(p:Player){const c=p.deck.shift();if(!c)return false;p.hand.push(c);return true}
export function aiTurn(me:Player,enemy:Player,turn:number){const log:string[]=[];for(let k=0;k<2;k++){const j=me.hand.findIndex(c=>c.kind==='spell'&&spellEffect(me,enemy,c.id));if(j<0)break;const c=me.hand.splice(j,1)[0];me.graveyard.push(c);log.push('AI cast '+c.name)}for(let i=0;i<14&&enemy.crystal>0;i++){const filtered={...me,hand:me.hand.filter(c=>c.kind!=='character'||Array.from({length:12},(_,s)=>legalSummon(me,c as BattleCard,s)).some(Boolean))};let a:Action=chooseAction(filtered,enemy,turn);if(a.kind==='summon'){const c=a.card as BattleCard;if(!legalSummon(me,c,a.slot))break;summon(me,c,a.slot,turn);log.push('AI summoned '+c.name)}else if(a.kind==='attack'||a.kind==='crystal'){const line=attack(me,enemy,a.from,a.kind==='attack'?a.target:null,turn);if(!line)break;log.push(line)}else break}return log}
