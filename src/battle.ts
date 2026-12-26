import {canAct,canSummon,crystalPath,damage,summon,type Player,type Card,type Unit,validateDeck} from './engine';
import {effectiveness} from './elements';
import {defaultStarter,characters,spells,fields,isCharacter,isSpell,isField,type BattleCard,type Field,type Spell,type SkillMode} from './content';
export {characters,spells,fields,type BattleCard};
export const starterDeck:Card[]=[...defaultStarter];
export interface Side extends Player {spellsPlayed:number;fieldPlayed:boolean;maxCrystal:number}
export interface Match {players:[Side,Side];current:0|1;turn:number;field:{card:Field;owner:0|1}|null;winner:0|1|null;reason:string;log:string[]}
export function shuffle<T>(a:T[]){const b=[...a];for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b}
export function newPlayer(cards:Card[]=starterDeck,hp=5000):Side {if(!validateDeck(cards)||cards.some(c=>c.kind==='equipment'))throw Error('Invalid deck');const deck=shuffle(cards);return {crystal:hp,maxCrystal:hp,board:Array(12).fill(null),hand:deck.splice(0,5),deck,graveyard:[],summons:0,spellsPlayed:0,fieldPlayed:false}}
export function newMatch(cards:Card[]=starterDeck,hp=5000,enemyDeck:Card[]=starterDeck,first:0|1=Math.random()<0.5?0:1):Match{return {players:[newPlayer(cards,hp),newPlayer(enemyDeck,hp)],current:first,turn:1,field:null,winner:null,reason:'',log:['Battle started. '+(first===0?'You go first.':'AI goes first.')]}}
export function legalSummon(p:Side,c:BattleCard,slot:number){return canSummon(p,c,slot)&&(!c.requirement||(c.requirement==='lowCrystal'?p.crystal<=p.maxCrystal*0.3:p.board.filter(Boolean).length>=2))}
const matches=(u:Unit,affinity?:string)=>!affinity||u.card.elements.includes(affinity);
const units=(p:Side)=>p.board.filter((u):u is Unit=>u!==null);
const fieldBoost=(m:Match,u:Unit,mode:Field['effect'])=>m.field?.card.effect===mode&&matches(u,m.field.card.affinity)?m.field.card.amount:0;
export const attackStat=(m:Match,u:Unit)=>u.card.atk+(u.bonusAtk??0)+fieldBoost(m,u,'attack');
export const defenseStat=(m:Match,u:Unit)=>u.card.def+(u.bonusDef??0)+fieldBoost(m,u,'defense');
export function draw(p:Side){const c=p.deck.shift();if(!c)return false;p.hand.push(c);return true}
const healUnit=(u:Unit,n:number)=>{const old=u.hp;u.hp=Math.min(u.card.hp,u.hp+n);return u.hp-old};
const healCrystal=(p:Side,n:number)=>{const old=p.crystal;p.crystal=Math.min(p.maxCrystal,p.crystal+n);return p.crystal-old};
const weakest=(a:Unit[])=>a.reduce<Unit|undefined>((b,u)=>!b||u.hp<b.hp?u:b,undefined);
function hurt(p:Side,u:Unit,n:number){const dealt=Math.min(u.hp,Math.max(0,n));u.hp-=dealt;if(u.hp<=0){p.graveyard.push(u.card);p.board[p.board.indexOf(u)]=null}return dealt}
function finish(m:Match){if(m.players[0].crystal<=0){m.winner=1;m.reason='Crystal destroyed'}else if(m.players[1].crystal<=0){m.winner=0;m.reason='Crystal destroyed'}}
export function playSummon(m:Match,index:number,slot:number){if(m.winner!==null)return false;const p=m.players[m.current],c=p.hand[index];if(!c||!isCharacter(c)||!legalSummon(p,c,slot))return false;summon(p,c,slot,m.turn);if(c.passive==='mend')healCrystal(p,150);if(c.passive==='reinforce')p.board[slot]!.bonusDef=25;if(c.passive==='scout'&&p.deck.length)draw(p);m.log.push(c.name+' summoned.');return true}
export function canPlaySpell(p:Side,e:Side,c:Spell){const ally=units(p).filter(u=>matches(u,c.affinity)),foe=units(e).filter(u=>matches(u,c.affinity));switch(c.effect){
case 'heal':return p.crystal<p.maxCrystal&&(!c.affinity||ally.length>0);
case 'draw':return p.deck.length>0&&(!c.affinity||ally.length>0);
case 'search':return p.deck.some(x=>isCharacter(x)&&(!c.affinity||x.elements.includes(c.affinity)));
case 'last':return !units(p).length&&p.deck.some(x=>isCharacter(x)&&(!c.affinity||x.elements.includes(c.affinity)));
case 'renew':return ally.some(u=>u.hp<u.card.hp);
case 'guard':case 'rally':return ally.length>0;
case 'wave':return foe.length>=(c.minEnemies??1);
case 'bolt':case 'purge':return foe.length>0;
}}
export function playSpell(m:Match,index:number){if(m.winner!==null)return false;const p=m.players[m.current],e=m.players[1-m.current],c=p.hand[index];if(!c||!isSpell(c)||p.spellsPlayed>=2||!canPlaySpell(p,e,c))return false;
p.hand.splice(index,1);p.graveyard.push(c);p.spellsPlayed++;
const allies=units(p).filter(u=>matches(u,c.affinity)),foes=units(e).filter(u=>matches(u,c.affinity));let n=0;
switch(c.effect){
 case 'heal':n=healCrystal(p,c.amount);break;
 case 'draw':for(let i=0;i<c.amount&&draw(p);i++)n++;break;
 case 'search':case 'last':for(let i=0;i<c.amount;i++){const j=p.deck.findIndex(x=>isCharacter(x)&&(!c.affinity||x.elements.includes(c.affinity)));if(j<0)break;p.hand.push(...p.deck.splice(j,1));n++}break;
 case 'renew':for(const u of allies)n+=healUnit(u,c.amount);break;
 case 'rally':for(const u of allies){u.bonusAtk=(u.bonusAtk??0)+c.amount;n++}break;
 case 'guard':for(const u of allies){u.bonusDef=(u.bonusDef??0)+c.amount;n++}break;
 case 'wave':for(const u of foes)n+=hurt(e,u,c.amount);break;
 case 'bolt':case 'purge':n=hurt(e,weakest(foes)!,c.amount);break;
}
m.log.push(c.name+' cast ('+n+').');return true}
export function playField(m:Match,index:number){if(m.winner!==null)return false;const p=m.players[m.current],c=p.hand[index];if(!c||!isField(c)||p.fieldPlayed)return false;if(m.field)m.players[m.field.owner].graveyard.push(m.field.card);p.hand.splice(index,1);p.fieldPlayed=true;m.field={card:c,owner:m.current};m.log.push('Field: '+c.name);return true}
const firstIn=(p:Side,col:number)=>[col,col+4,col+8].find(i=>p.board[i]!==null);
export const supportModes:SkillMode[]=['heal','draw','guard','rally'];
export function modeOf(u:Unit,special:boolean):SkillMode{return special?(u.card as BattleCard).mode??'strike':'strike'}
export function skillReady(m:Match,u:Unit,special:boolean){return canAct(u,m.turn)&&(!special||(u.nextSkillTurn??0)<=m.turn)}
export function validAttack(m:Match,from:number,target:number|null,special=false){if(m.winner!==null)return false;const p=m.players[m.current],e=m.players[1-m.current],u=p.board[from];if(!u||!skillReady(m,u,special))return false;const mode=modeOf(u,special);if(supportModes.includes(mode))return target===null&&(mode==='heal'?units(p).some(v=>v.hp<v.card.hp):mode==='draw'?p.deck.length>0:true);if(target===null){if(mode==='column'||mode==='execute')return false;const extended=mode==='ranged'||(m.field?.card.effect==='range'&&matches(u,m.field.card.affinity));return crystalPath(e,from%4,extended,mode==='bypass')}
const v=e.board[target];return !!v&&(mode==='ranged'||mode==='bypass'||mode==='column'||firstIn(e,target%4)===target)}
export function attack(m:Match,from:number,target:number|null,special=false){if(!validAttack(m,from,target,special))return false;const p=m.players[m.current],e=m.players[1-m.current],u=p.board[from]!,c=u.card as BattleCard,mode=modeOf(u,special),mult=special?c.multiplier:1,atk=attackStat(m,u);let n=0;
if(mode==='heal'){const ally=units(p).filter(v=>v.hp<v.card.hp).sort((a,b)=>(a.hp/a.card.hp)-(b.hp/b.card.hp))[0];n=healUnit(ally,Math.round(atk*mult))}
else if(mode==='draw'){draw(p);n=1}
else if(mode==='guard'||mode==='rally'){for(const a of units(p)){if(mode==='guard')a.bonusDef=(a.bonusDef??0)+25;else a.bonusAtk=(a.bonusAtk??0)+25;n++}}
else if(target===null){n=damage(atk,mult,1,0);e.crystal=Math.max(0,e.crystal-n)}
else{const targets=mode==='column'?[target%4,target%4+4,target%4+8].map(i=>e.board[i]).filter((x):x is Unit=>x!==null):[e.board[target]!];for(const v of targets){const def=mode==='pierce'?0:defenseStat(m,v);n+=hurt(e,v,mode==='execute'&&v.hp<=v.card.hp*.2?v.hp:damage(atk,mult,effectiveness(special?(c.skillElement??c.elements[0]):c.elements[0],v.card.elements),def))}if(mode==='drain')healUnit(u,Math.floor(n/2))}
u.actedTurn=m.turn;if(special)u.nextSkillTurn=m.turn+2*(c.cooldown+1);m.log.push(c.name+' — '+(special?c.skillName:'Basic attack')+' ('+n+').');finish(m);return true}
export function endTurn(m:Match){if(m.winner!==null)return; m.current=(1-m.current) as 0|1;m.turn++;const p=m.players[m.current];p.summons=0;p.spellsPlayed=0;p.fieldPlayed=false;if(!draw(p)){m.winner=(1-m.current) as 0|1;m.reason='Deck exhausted';return}const f=m.field?.card;if(f?.effect==='regen')for(const u of units(p).filter(u=>matches(u,f.affinity)))healUnit(u,f.amount);if(f?.effect==='crystal'&&units(p).some(u=>matches(u,f.affinity)))healCrystal(p,f.amount)}
function scoreAttack(m:Match,i:number,t:number|null,special:boolean){const p=m.players[m.current],e=m.players[1-m.current],u=p.board[i]!,c=u.card as BattleCard,mode=modeOf(u,special),atk=attackStat(m,u),mult=special?c.multiplier:1;if(mode==='heal')return Math.min(atk*mult,Math.max(...units(p).map(v=>v.card.hp-v.hp)))*0.75;if(mode==='draw')return p.hand.length<4?170:65;if(mode==='guard'||mode==='rally')return units(p).length*45;if(t===null)return atk*mult>=e.crystal?10000:atk*mult+120;const targets=mode==='column'?[t%4,t%4+4,t%4+8].map(j=>e.board[j]).filter((v):v is Unit=>v!==null):[e.board[t]!];return targets.reduce((sum,v)=>{const d=mode==='execute'&&v.hp<=v.card.hp*.2?v.hp:damage(atk,mult,effectiveness(special?(c.skillElement??c.elements[0]):c.elements[0],v.card.elements),mode==='pierce'?0:defenseStat(m,v));return sum+Math.min(d,v.hp)+(d>=v.hp?220:0)},0)}
export function aiTurn(m:Match){if(m.current!==1||m.winner!==null)return;const p=m.players[1],e=m.players[0];for(let k=0;k<2;k++){const j=p.hand.findIndex(c=>isSpell(c)&&canPlaySpell(p,e,c));if(j<0)break;playSpell(m,j)}
let bestSummon:{index:number;slot:number;score:number}|undefined;for(let j=0;j<p.hand.length;j++){const c=p.hand[j];if(!isCharacter(c))continue;for(let s=0;s<12;s++)if(legalSummon(p,c,s)){const score=c.hp/12+c.atk/3+c.def/2+([1,2].includes(s%4)?80:0)-Math.floor(s/4)*12;if(!bestSummon||score>bestSummon.score)bestSummon={index:j,slot:s,score}}}if(bestSummon)playSummon(m,bestSummon.index,bestSummon.slot);
const f=p.hand.findIndex(c=>isField(c)&&units(p).some(u=>matches(u,c.affinity))&&(!m.field||units(p).filter(u=>matches(u,c.affinity)).length>units(p).filter(u=>matches(u,m.field!.card.affinity)).length));if(f>=0)playField(m,f);
for(let step=0;step<12&&m.winner===null;step++){let best:{from:number;target:number|null;special:boolean;score:number}|undefined;for(let i=0;i<12;i++)for(const special of [false,true])for(const target of [null,...Array.from({length:12},(_,j)=>j)]){if(!validAttack(m,i,target,special))continue;const score=scoreAttack(m,i,target,special)-(special?5:0);if(score>0&&(!best||score>best.score))best={from:i,target,special,score}}if(!best)break;attack(m,best.from,best.target,best.special)}
if(m.winner===null)endTurn(m)}
export function aiDeck(catalog:Card[]){const affinities=new Set(shuffle([...new Set(catalog.filter(isCharacter).map(c=>c.elements[0]))]).slice(0,4));const pool=catalog.filter(isCharacter).filter(c=>c.elements.some(e=>affinities.has(e)));const chars=shuffle(pool.filter(c=>!c.requirement)).slice(0,24);const advanced=shuffle(pool.filter(c=>!!c.requirement)).slice(0,6);const affinity=new Set([...chars,...advanced].flatMap(c=>c.elements));const spellPool=catalog.filter(isSpell).filter(c=>!c.affinity||affinity.has(c.affinity));const fs=catalog.filter(isField).filter(c=>affinity.has(c.affinity));const deck=[...chars,...advanced,...shuffle(spellPool).slice(0,12),...shuffle(fs).slice(0,4)];const utility=spells.filter(c=>['call','insight','last','bolt'].includes(c.id));while(deck.length<50)deck.push(utility[deck.length%utility.length]);return deck}
