export type Row = 0|1|2;
export type Kind = 'character'|'spell'|'equipment'|'field';
export interface Card {id:string; name:string; kind:Kind; art?:string}
export interface Character extends Card {kind:'character'; hp:number; atk:number; def:number; rows:Row[]; elements:string[]}
export interface Unit {card:Character; hp:number; summonedTurn:number; actedTurn:number; nextSkillTurn?:number; bonusAtk?:number; bonusDef?:number}
export interface Player {crystal:number; board:(Unit|null)[]; hand:Card[]; deck:Card[]; graveyard:Card[]; summons:number}
export const damage=(atk:number,skill:number,element:number,def:number)=>Math.max(0,Math.round(atk*skill*element-def));
export function validateDeck(cards:Card[]):boolean {const ids=cards.filter(c=>c.kind==='character').map(c=>c.id);return cards.length===50&&new Set(ids).size===ids.length}
export function canAct(unit:Unit,turn:number){return unit.summonedTurn<turn&&unit.actedTurn!==turn}
export function canSummon(p:Player,c:Character,slot:number){return Number.isInteger(slot)&&slot>=0&&slot<12&&p.summons<1&&p.board[slot]===null&&c.rows.includes(Math.floor(slot/4) as Row)&&p.hand.some(x=>x.id===c.id)}
export function crystalPath(enemy:Player,column:number,extended=false,bypass=false){return Number.isInteger(column)&&column>=0&&column<4&&(extended||column===1||column===2)&&(bypass||[column,column+4,column+8].every(i=>enemy.board[i]===null))}
export function summon(p:Player,c:Character,slot:number,turn:number){if(!canSummon(p,c,slot))throw Error('Illegal summon');p.board[slot]={card:c,hp:c.hp,summonedTurn:turn,actedTurn:-1};p.hand.splice(p.hand.findIndex(x=>x.id===c.id),1);p.summons++}

