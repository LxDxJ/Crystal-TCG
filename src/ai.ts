import {canAct,canSummon,crystalPath,damage,type Player,type Character} from './engine';
export type Action={kind:'summon';card:Character;slot:number}|{kind:'attack';from:number;target:number}|{kind:'crystal';from:number}|{kind:'end'};
export function chooseAction(me:Player,enemy:Player,turn:number):Action {
let best:Action={kind:'end'},score=0;
const consider=(action:Action,value:number)=>{if(value>score){best=action;score=value}};
for(const card of me.hand){if(card.kind!=='character')continue;const c=card as Character;for(let slot=0;slot<12;slot++){if(canSummon(me,c,slot)){const col=slot%4;consider({kind:'summon',card:c,slot},100+(col===1||col===2?40:0)+c.hp/20+c.atk/10-Math.floor(slot/4)*10)}}}
me.board.forEach((u,from)=>{if(!u||!canAct(u,turn))return;const col=from%4;if(crystalPath(enemy,col))consider({kind:'crystal',from},u.card.atk>=enemy.crystal?10000:200+u.card.atk);for(let c=0;c<4;c++){const target=[c,c+4,c+8].find(i=>enemy.board[i]);if(target===undefined)continue;const v=enemy.board[target]!;const dealt=damage(u.card.atk,1,1,v.card.def);if(dealt>0)consider({kind:'attack',from,target},dealt+(dealt>=v.hp?300:0));}});
return best;
}
