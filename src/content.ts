import type { Card, Character, Row } from './engine';
export const elements=['Fire','Water','Nature','Lightning','Ice','Wind','Earth','Physical','Metal','Light','Dark','Poison','Arcane','Spirit','Blood','Psychic','Death','Time','Void','Cosmic'] as const;
export type Element=typeof elements[number];
export type SkillMode='strike'|'pierce'|'column'|'ranged'|'bypass'|'drain'|'heal'|'draw'|'guard'|'rally'|'execute';
export interface BattleCard extends Character {skillName:string; multiplier:number; cooldown:number; requirement?:'lowCrystal'|'allies'; mode?:SkillMode; passive?:'mend'|'reinforce'|'scout'; skillElement?:string}
export type SpellMode='bolt'|'heal'|'search'|'draw'|'renew'|'guard'|'rally'|'wave'|'last'|'purge';
export interface Spell extends Card {kind:'spell'; effect:SpellMode; amount:number; affinity?:string; minEnemies?:number; emptyBoard?:boolean}
export type FieldMode='attack'|'defense'|'regen'|'crystal'|'range';
export interface Field extends Card {kind:'field'; effect:FieldMode; affinity:string; amount:number}
export const isCharacter=(c:Card):c is BattleCard=>c.kind==='character';
export const isSpell=(c:Card):c is Spell=>c.kind==='spell';
export const isField=(c:Card):c is Field=>c.kind==='field';
const oldNames=['Aurelia','Vespera','Sylvi','Kael','Nyx','Chrona','Riven','Mira','Orin','Luna','Seraph','Ember','Frost','Gale','Terra','Iris','Rune','Ash','Nova','Sable','Thorn','Echo','Flint','Opal','Dusk','Dawn','Wren','Cinder','Atlas','Lyra'];
const oldElements=['Light','Blood','Nature','Fire','Void','Time','Physical','Water','Earth','Dark','Light','Fire','Ice','Wind','Earth','Nature','Arcane','Fire','Cosmic','Dark','Poison','Spirit','Metal','Arcane','Death','Light','Wind','Fire','Earth','Psychic'];
const oldSpecial:Partial<Record<number,Partial<BattleCard>>>={
  0:{elements:['Light','Metal'],hp:850,atk:185,def:145,rows:[0],skillName:'Guardian’s Blade',mode:'guard',multiplier:1,cooldown:2,passive:'reinforce'},
  1:{elements:['Blood','Dark'],hp:900,atk:290,def:80,rows:[0,1],skillName:'Crimson Hunger',mode:'drain',multiplier:1.7,cooldown:2,requirement:'lowCrystal'},
  2:{hp:520,atk:145,def:45,rows:[1,2],skillName:'Heart of the Grove',mode:'heal',multiplier:1.8,cooldown:1,passive:'mend'},
  3:{elements:['Fire','Physical'],hp:600,atk:265,def:60,rows:[0,1],skillName:'Ashen Blade',mode:'column',multiplier:1.15,cooldown:2},
  4:{hp:700,atk:235,def:70,rows:[1,2],skillName:'Hollow Star',mode:'bypass',multiplier:1.2,cooldown:3,requirement:'allies'},
  5:{hp:630,atk:160,def:65,rows:[1,2],skillName:'Lost Seconds',mode:'draw',multiplier:1,cooldown:2,requirement:'allies'}
};
const legacy:BattleCard[]=oldNames.map((name,i)=>({id:'c'+i,name,kind:'character',hp:450+(i%5)*100,atk:140+(i%7)*35,def:30+(i%4)*35,rows:i%3===0?[0,1]:i%3===1?[0,1,2]:[1,2],elements:[oldElements[i]],skillName:'Power Strike',multiplier:1.5,cooldown:2,mode:'strike',...oldSpecial[i]}));
const themes=[
 ['Cinder','Ashen','Ember', 'Kiln of the First Flame'],['Tidal','Pearl','Rain','Drowned Meridian'],['Briar','Willow','Verdant','Whispering Grove'],['Storm','Volt','Thunder','Static Citadel'],['Rime','Glacier','Frost','Frozen Reach'],
 ['Gale','Zephyr','Cloud','Skybreak Heights'],['Granite','Dust','Obsidian','Stoneheart Basin'],['Ironfist','Steelhand','Vanguard','Arena of Resolve'],['Alloy','Chrome','Gilded','Clockwork Foundry'],['Dawn','Halo','Sunlit','Radiant Sanctum'],
 ['Umbral','Nocturne','Dusk','Veiled Court'],['Venom','Mire','Noxious','Viperfen'],['Rune','Sigil','Aether','Grand Archive'],['Wisp','Veil','Echo','Ancestral Crossing'],['Crimson','Sanguine','Scarlet','Bloodmoon Court'],
 ['Lucid','Mind','Dream','Mirror of Thought'],['Grave','Requiem','Hollow','Silent Necropolis'],['Hourglass','Epoch','Chronicle','Fractured Hour'],['Null','Abyss','Eclipse','Edge of Nothing'],['Astral','Nebula','Starlit','Celestial Expanse']
];
type Role={title:string;skill:string;mode:SkillMode;rows:Row[];hp:number;atk:number;def:number;multiplier:number;cooldown:number;passive?:BattleCard['passive'];requirement?:BattleCard['requirement']};
const roles:Role[]=[
 {title:'Vanguard',skill:'Blade Arc',mode:'strike',rows:[0,1],hp:600,atk:225,def:65,multiplier:1.5,cooldown:2},
 {title:'Bulwark',skill:'Shield Wall',mode:'guard',rows:[0],hp:850,atk:145,def:135,multiplier:1,cooldown:2,passive:'reinforce'},
 {title:'Wayfarer',skill:'Far Shot',mode:'ranged',rows:[1,2],hp:450,atk:205,def:40,multiplier:1.3,cooldown:1},
 {title:'Seer',skill:'Second Sight',mode:'draw',rows:[2],hp:460,atk:125,def:45,multiplier:1,cooldown:2},
 {title:'Mender',skill:'Restoring Touch',mode:'heal',rows:[1,2],hp:520,atk:135,def:50,multiplier:1.7,cooldown:1,passive:'mend'},
 {title:'Duelist',skill:'Armor Break',mode:'pierce',rows:[0,1],hp:510,atk:245,def:45,multiplier:1.25,cooldown:2},
 {title:'Reaper',skill:'Final Verdict',mode:'execute',rows:[0,1],hp:650,atk:240,def:60,multiplier:1.4,cooldown:3,requirement:'allies'},
 {title:'Siphoner',skill:'Life Thread',mode:'drain',rows:[1,2],hp:610,atk:180,def:55,multiplier:1.5,cooldown:2},
 {title:'Warcaller',skill:'Rallying Cry',mode:'rally',rows:[1],hp:620,atk:150,def:75,multiplier:1,cooldown:2},
 {title:'Lancer',skill:'Linebreaker',mode:'column',rows:[0],hp:650,atk:215,def:65,multiplier:1,cooldown:2},
 {title:'Sentinel',skill:'Iron Resolve',mode:'guard',rows:[0,1],hp:720,atk:190,def:95,multiplier:1,cooldown:1},
 {title:'Stalker',skill:'Shadow Needle',mode:'bypass',rows:[1,2],hp:440,atk:210,def:35,multiplier:1.1,cooldown:3,requirement:'allies'},
 {title:'Oracle',skill:'Open Archive',mode:'draw',rows:[2],hp:500,atk:145,def:55,multiplier:1,cooldown:3,passive:'scout',requirement:'allies'},
 {title:'Arbalist',skill:'Siege Bolt',mode:'ranged',rows:[2],hp:430,atk:240,def:35,multiplier:1.6,cooldown:2},
 {title:'Warden',skill:'Sanctuary',mode:'heal',rows:[0,1],hp:750,atk:140,def:90,multiplier:1.4,cooldown:2},
 {title:'Nomad',skill:'Quick Thrust',mode:'strike',rows:[0,1,2],hp:470,atk:205,def:45,multiplier:1.15,cooldown:0},
 {title:'Keeper',skill:'Unbroken Line',mode:'guard',rows:[1,2],hp:650,atk:155,def:70,multiplier:1,cooldown:2},
 {title:'Champion',skill:'Last Hope',mode:'strike',rows:[0],hp:940,atk:330,def:100,multiplier:1.7,cooldown:2,requirement:'lowCrystal'},
 {title:'Disciple',skill:'Focused Strike',mode:'pierce',rows:[0,1],hp:500,atk:190,def:50,multiplier:1.1,cooldown:1},
 {title:'Conjurer',skill:'Cascading Pulse',mode:'column',rows:[1,2],hp:510,atk:195,def:40,multiplier:0.9,cooldown:1},
 {title:'Herald',skill:'War Anthem',mode:'rally',rows:[1,2],hp:600,atk:155,def:55,multiplier:1,cooldown:1},
 {title:'Phantom',skill:'Beyond the Veil',mode:'bypass',rows:[2],hp:540,atk:235,def:30,multiplier:1.3,cooldown:3,requirement:'lowCrystal'},
 {title:'Guardian',skill:'Renewing Ward',mode:'heal',rows:[0,1],hp:810,atk:150,def:105,multiplier:1.5,cooldown:2,passive:'mend'},
 {title:'Harvester',skill:'Essence Claim',mode:'drain',rows:[0,1],hp:730,atk:230,def:65,multiplier:1.4,cooldown:2,requirement:'allies'},
 {title:'Adept',skill:'Spark of Power',mode:'strike',rows:[1,2],hp:480,atk:195,def:45,multiplier:1.4,cooldown:1}
];
export const characters:BattleCard[]=[...legacy];
for(let e=0;e<elements.length;e++){
 const element=elements[e], theme=themes[e], existing=legacy.filter(c=>c.elements[0]===element).length;
 for(let i=0;i<25-existing;i++){const r=roles[i], offset=((e*13+i*7)%5-2)*10;
 const {title,skill,...rest}=r;
 characters.push({...rest,id:'ch-'+e+'-'+i,name:theme[i%3]+' '+title,kind:'character',elements:i%7===6?[element,elements[(e+1+(i%18))%20]]:[element],skillName:theme[i%3]+' '+skill,skillElement:element,hp:r.hp+offset*2,atk:r.atk+offset,def:Math.max(0,r.def-offset/2),requirement:r.requirement??(e>=16&&i%4===0?'allies':undefined)});
 }
}
export const spells:Spell[]=[
 {id:'heal',name:'Crystal Mend',kind:'spell',effect:'heal',amount:300},{id:'bolt',name:'Arcane Bolt',kind:'spell',effect:'bolt',amount:250},{id:'call',name:'Call to Arms',kind:'spell',effect:'search',amount:1},{id:'last',name:'Last Stand',kind:'spell',effect:'last',amount:2,emptyBoard:true},{id:'meteor',name:'Meteor Shower',kind:'spell',effect:'wave',amount:150,minEnemies:5},{id:'insight',name:'Insight',kind:'spell',effect:'draw',amount:2},{id:'renew',name:'Renewal',kind:'spell',effect:'renew',amount:150},{id:'guard',name:'Fortify',kind:'spell',effect:'guard',amount:20},{id:'rally',name:'Rally',kind:'spell',effect:'rally',amount:20},{id:'purge',name:'Purging Light',kind:'spell',effect:'purge',amount:180}
];
const spellTemplates:{title:string;effect:SpellMode;amount:number;minEnemies?:number;emptyBoard?:boolean}[]=[
 {title:'Lance',effect:'bolt',amount:280},{title:'Recall',effect:'search',amount:2},{title:'Surge',effect:'rally',amount:50},{title:'Aegis',effect:'guard',amount:55},{title:'Remedy',effect:'renew',amount:210},{title:'Tempest',effect:'wave',amount:210,minEnemies:3},{title:'Refuge',effect:'heal',amount:420},{title:'Vision',effect:'draw',amount:2},{title:'Rebirth',effect:'last',amount:2,emptyBoard:true},{title:'Judgment',effect:'purge',amount:240}
];
for(let e=0;e<20;e++)for(let i=0;i<(e<10?9:10);i++){const {title,...s}=spellTemplates[i];spells.push({...s,id:'sp-'+e+'-'+i,name:themes[e][0]+' '+title,kind:'spell',affinity:elements[e]})}
const fieldTemplates:{title:string;effect:FieldMode;amount:number}[]=[{title:'Furnace',effect:'attack',amount:45},{title:'Bastion',effect:'defense',amount:45},{title:'Spring',effect:'regen',amount:90},{title:'Beacon',effect:'crystal',amount:100},{title:'Horizon',effect:'range',amount:0}];
export const fields:Field[]=elements.flatMap((affinity,e)=>fieldTemplates.map(({title,...f},i)=>({...f,id:'fd-'+e+'-'+i,kind:'field' as const,name:themes[e][3]+' — '+title,affinity})));
export const baseCatalog:Card[]=[...characters,...spells,...fields];
export function skillDescription(c:BattleCard){const mode=c.mode??'strike';const power=Math.round(c.multiplier*100)+'% ATK';return ({strike:'Deal '+power+' damage.',pierce:'Deal '+power+' damage, ignoring DEF.',column:'Deal '+power+' damage to all enemies in a selected column.',ranged:'Deal '+power+' damage to a target; can reach the crystal from outer lanes.',bypass:'Deal '+power+' damage, ignoring character screening and crystal lane blockers (central lanes only).',drain:'Deal '+power+' damage and heal self for half character damage dealt.',heal:'Heal the most wounded ally for '+power+'.',draw:'Draw one card.',guard:'All allies gain 25 DEF.',rally:'All allies gain 25 ATK.',execute:'Defeat a screened target below 20% HP; otherwise deal '+power+' damage.'})[mode]}
export function describeCard(c:Card):string{if(isCharacter(c))return skillDescription(c);if(isField(c)){const a=c.affinity;return ({attack:a+' characters gain '+c.amount+' ATK.',defense:a+' characters gain '+c.amount+' DEF.',regen:a+' characters heal '+c.amount+' HP at their owner’s turn start.',crystal:'At turn start, heal your crystal '+c.amount+' if you control '+a+'.',range:a+' characters may attack the crystal from outer lanes if the corresponding lane is clear.'})[c.effect]}if(isSpell(c)){const a=c.affinity, own=a?a+' allies':'all allies', opp=a?a+' enemies':'all enemies';const req=a?' (requires a '+a+' ally)':'';return ({bolt:'Deal '+c.amount+' damage to the weakest '+(a?a+' enemy':'enemy')+'.',purge:'Deal '+c.amount+' damage to the weakest '+(a?a+' enemy':'enemy')+'.',wave:'Deal '+c.amount+' damage to '+opp+'; requires '+(c.minEnemies??1)+' matching enemies.',search:'Draw up to '+c.amount+' '+(a?a+' ':'')+'characters from your deck.',last:'Draw up to '+c.amount+' '+(a?a+' ':'')+'characters if your board is empty.',heal:'Restore '+c.amount+' crystal HP'+req+'.',draw:'Draw up to '+c.amount+' cards'+req+'.',renew:'Heal '+own+' '+c.amount+' HP.',guard:own+' gain '+c.amount+' DEF.',rally:own+' gain '+c.amount+' ATK.'})[c.effect]}return 'Equipment (not supported yet).'}
export const defaultStarter:Card[]=[...legacy,...[spells[2],spells[2],spells[3],spells[3],spells[0],spells[1],spells[1],spells[4],spells[5],spells[5],spells[6],spells[7],spells[8],spells[9]],...fields.filter(f=>['Fire','Light','Nature','Water','Physical','Arcane'].includes(f.affinity)&&f.effect==='attack')];
