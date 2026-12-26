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


## Expansion alpha
- Default landing page is Home; battle begins only on explicit Start battle. Quick (3000 HP) and Standard (5000 HP) modes.
- 800 built-in cards: 500 characters (25 primary affinities per element), 200 spells, 100 shared Fields. Legacy IDs remain valid, and Studio overrides merge over built-in cards. Draft content uses 25 character archetypes, multiple executable skill/passive patterns, ten spell families, and five Field families across elements. Stats and names are first-pass balancing values.
- The draft 20×20 chart is active for character skill damage; basic attacks use the primary affinity, special attacks use the skill affinity when defined. Spell damage is fixed as stated by each card. No inherent immunities or tier bonuses.
- Fields are played once per turn, apply to both sides, and replaced fields enter the original owner's graveyard. Equipment is not yet playable.
- New artwork is stored in card-data/art, outside Git; legacy embedded artwork remains compatible. All three card types support names and art changes; new custom cards and stat edits are available for characters. Existing effects remain data-driven; arbitrary new effect scripting is not exposed in Studio.
- Card artwork placeholders are intentional until replaced by original uploaded art. Back up card-data across server resets.
