# Crystal TCG — Foundation Alpha
Browser-first, portable JSON content, independent TypeScript engine.
## Rules
50 cards exactly; unique character card IDs; unlimited spell, equipment and field copies. Five starting cards. Random first player skips first draw. Draw one per turn; unlimited hand; failed draw loses.
Each player has 5000 HP crystal, no DEF or element, and 3 rows (front, middle, rear) of 4 columns. Destroy enemy crystal to win. Standard crystal attacks originate in central columns 2–3 and require corresponding enemy column empty. Explicit skill effects can override range or blocking independently. No natural movement.
Start: resolve effects and owner-turn cooldowns. Draw. Main: actions in any order. End: resolve effects. One summon, two spells, one equipment and one field per turn unless explicitly overridden. Summoned characters cannot act that turn; passives immediate. One skill per eligible character per turn. One equipment per character unless overridden; replacement discards old equipment. One shared field; replacement discards old field. Defeated characters and equipment go to owner's public graveyard. Separate banishment.
Damage = max(0, ATK * skill multiplier * element multiplier - DEF), rounding policy TBD. One or two character elements; skill element independent. Dual effectiveness multiplies. Immunities primarily explicit effects. Chart draft requires validation.
Fundamental: Fire Water Nature Lightning Ice Wind Earth Physical.
Advanced: Metal Light Dark Poison Arcane Spirit Blood Psychic.
Primordial: Death Time Void Cosmic. No inherent tier bonuses.
## Milestones
Engine and tests; local battle UI; deck editor; original 50-card set (30 characters, 10 spells, 6 equipment, 4 fields); artwork; AI.
