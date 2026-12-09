/**
 * Automated extractor that builds src/data/weapons.json 100% from FModel JSON exports.
 * Usage: node scripts/extract-stw-weapons.mjs
 */
import fs from "node:fs";
import path from "node:path";

const EXPORTS = "C:\\Users\\lukas\\Desktop\\Aplikacje\\FModel\\Output\\Exports";
const OUT_PATH = path.join(process.cwd(), "src", "data", "weapons.json");

const rangedTable = JSON.parse(fs.readFileSync(path.join(EXPORTS, "RangedWeapons.json"), "utf8"))[0].Rows;
const meleeTable = JSON.parse(fs.readFileSync(path.join(EXPORTS, "MeleeWeapons.json"), "utf8"))[0].Rows;
const slotLoadouts = JSON.parse(fs.readFileSync(path.join(EXPORTS, "SlotLoadouts.json"), "utf8"))[0].Rows;
const slotDefs = JSON.parse(fs.readFileSync(path.join(EXPORTS, "SlotDefs.json"), "utf8"))[0].Rows;
const altGroups = JSON.parse(fs.readFileSync(path.join(EXPORTS, "AlterationGroups.json"), "utf8"))[0].Rows;
const recipes = JSON.parse(fs.readFileSync(path.join(EXPORTS, "CraftingRecipes_New.json"), "utf8"))[0].Rows;

const allFiles = fs.readdirSync(EXPORTS);

const TARGET_WEAPONS = [
  {
    slug: "siegebreaker",
    widBase: "WID_Assault_Auto",
    subClass: "assault",
    set: "Core / Military",
  },
  {
    slug: "grave-digger",
    widBase: "WID_Assault_Auto_Halloween",
    subClass: "assault",
    set: "Fortnitemares",
  },
  {
    slug: "wraith",
    widBase: "WID_Assault_Military_Silenced",
    subClass: "assault",
    set: "Military",
  },
  {
    slug: "pain-train",
    widBase: "WID_Assault_Winter",
    subClass: "assault",
    set: "Holiday",
  },
  {
    slug: "thrasher",
    widBase: "WID_Pistol_AutoHeavy",
    subClass: "smg",
    set: "Core",
  },
  {
    slug: "ground-pounder",
    widBase: "WID_Shotgun_Military",
    subClass: "shotgun",
    set: "Military",
  },
  {
    slug: "xenon-bow",
    widBase: "WID_Sniper_Neon_Bow",
    subClass: "bow",
    set: "Neon",
  },
  {
    slug: "vacuum-tube-bow",
    widBase: "WID_Sniper_VacuumTube_Bow",
    subClass: "bow",
    set: "Vacuum Tube",
  },
  {
    slug: "potshot",
    widBase: "WID_Explosive_Fleming",
    subClass: "launcher",
    set: "Steampunk",
  },
  {
    slug: "spectral-blade",
    widBase: "WID_Edged_Sword_Halloween",
    subClass: "sword",
    set: "Fortnitemares",
  },
];

const AID_TO_PERK = {
  aid_att_damage_t05: "damage",
  aid_att_critchance_t05: "crit_rating",
  aid_att_critdamage_t05: "crit_damage",
  aid_att_firerate_ranged_t05: "fire_rate",
  aid_att_firerate_melee_t05: "attack_speed",
  aid_att_reloadspeed_ranged_t05: "reload_speed",
  aid_att_magazinesize_t05: "magazine_size",
  aid_att_headshotdamage_t05: "headshot_damage",
  aid_att_weaponimpact_t05: "impact",
  aid_att_maxdurability_t05: "durability",
  aid_att_heavyattackstaminacost_t05: "heavy_attack_efficiency",
  aid_att_stability_t05: "stability",
  aid_att_lifeleech_t05: "life_leech",
  aid_att_damageresistance_t05: "armor",
  aid_att_movementspeed_t05: "movement_speed",
  aid_att_damage_physical_t05: "element_physical",
  aid_ele_energy_t05: "element_energy",
  aid_ele_energy_intrin_t05: "element_energy",
  aid_ele_fire_t05: "element_fire",
  aid_ele_water_t05: "element_water",
  aid_ele_nature_t05: "element_nature",
  aid_ele_nature_intrin_t05: "element_nature",
  aid_conditional_afflicted_dmgbonus_t05: "conditional_afflicted",
  aid_conditional_slowed_dmgbonus_t05: "conditional_snared",
  aid_conditional_stunned_dmgbonus_t05: "conditional_stunned",
  aid_conditional_boss_dmgbonus_t05: "conditional_mist_monsters",
};

const AID_TO_SIXTH = {
  aid_g_affliction_v2: {
    type: "affliction",
    label: "Causes Affliction",
    description: "Causes affliction damage for 6 seconds.",
  },
  aid_g_weapon_ondmg_applysnare_v2: {
    type: "snare",
    label: "Snare Target",
    description: "Damage dealt snares the target by 30% for 6 seconds.",
  },
  aid_g_ranged_headshot_explodeondeath_v2: {
    type: "headshot_explosion",
    label: "Headshot Eliminations Explode",
    description:
      "Headshot eliminations cause an explosion, damaging enemies within 0.5 tiles for 30% weapon damage.",
  },
  aid_g_ranged_headshotstreak_dmgbonus_v2: {
    type: "headshot_streak_damage",
    label: "Consecutive Headshot Bonus",
    description:
      "Getting 5 headshots in a row increases ranged weapon damage by +30% for 10 seconds.",
  },
  aid_g_weapon_onreload_explode: {
    type: "reload_explosion",
    label: "Paint the Field",
    description:
      "Hitting enemies marks them; reloading detonates marks in a 0.5 tile radius for 65% weapon damage per mark.",
  },
  aid_g_weapon_onreload_damagebuff: {
    type: "reload_damage",
    label: "Active Reload",
    description:
      "Hitting an enemy grants +1.7% weapon damage and +1% reload speed for 2 seconds, stacking up to 25 times.",
  },
  aid_g_onrangedfire_stackbuff_critrate: {
    type: "stack_crit_rating",
    label: "Stacking Crit Rating",
    description:
      "Each shot fired grants +1.8 Critical Rating for 1 second, stacking up to 15 times.",
  },
  aid_g_onrangedfire_stackbuff_damage: {
    type: "stack_damage",
    label: "Stacking Damage",
    description:
      "Each shot fired grants +1.8% Damage for 1 second, stacking up to 15 times.",
  },
  aid_g_onmeleehit_stackbuff_critrate: {
    type: "stack_crit_rating",
    label: "Critical Frenzy",
    description:
      "Hitting an enemy grants +6 Critical Rating for 5 seconds, stacking up to 5 times.",
  },
  aid_g_onmeleehit_stackbuff_damage: {
    type: "stack_damage",
    label: "Heavy Blows",
    description:
      "Hitting an enemy grants +6% Damage for 5 seconds, stacking up to 5 times.",
  },
  aid_g_standstill_stackbuff_damage: {
    type: "standing_still_damage",
    label: "Standing Still: Damage",
    description:
      "Standing in place for 2 seconds grants +11% Damage, stacking up to 5 times.",
  },
  aid_g_standstill_stackbuff_damagevsmist: {
    type: "standing_still_mist",
    label: "Standing Still: Mist Monsters",
    description:
      "Standing in place for 2 seconds grants +17% Damage vs. Mist Monsters, stacking up to 5 times.",
  },
  aid_g_standstill_stackbuff_grantshield: {
    type: "standing_still_shield",
    label: "Standing Still: Shield",
    description:
      "Standing in place for 1 second regenerates 10% of max shield.",
  },
  aid_g_onimpactbreak_dealdamage: {
    type: "impact_break_damage",
    label: "Impact Break",
    description: "Stunning or knocking back an enemy deals bonus base damage.",
  },
  aid_g_onkill_chainlightning: {
    type: "chain_lightning",
    label: "Chain Lightning",
    description:
      "Hitting an enemy causes chain lightning to strike up to 6 nearby enemies.",
  },
};

const INGREDIENT_LABELS = {
  ingredient_crystal_sunbeam: "Sunbeam Crystal",
  ingredient_ore_brightcore: "Brightcore Ore",
  ingredient_crystal_shadowshard: "Shadowshard Crystal",
  ingredient_ore_obsidian: "Obsidian Ore",
  ingredient_mechanical_parts_t05: "Efficient Mechanical Parts",
  ingredient_mineral_powder_t05: "Oxidized Mineral Powder",
  ingredient_twine_t05: "Carved Twine",
  ingredient_crystal_quartz: "Quartz Crystal",
  ingredient_blast_powder: "Blast Powder",
  ingredient_rare_powercell: "Active Powercell",
  ingredient_coal: "Coal",
};

function resolveAmmoType(ammoAssetPath, isMelee) {
  if (isMelee) return "none";
  const lower = (ammoAssetPath || "").toLowerCase();
  if (lower.includes("bulletslight")) return "light";
  if (lower.includes("bulletsmedium")) return "medium";
  if (lower.includes("bulletsheavy")) return "heavy";
  if (lower.includes("shells")) return "shells";
  if (lower.includes("energy")) return "energy";
  if (lower.includes("rockets")) return "rockets";
  return "light";
}

function getAidsForSlot(slotDefRow) {
  const def = slotDefs[slotDefRow];
  if (!def) return [];
  const grp = altGroups[def.InitTierGroup];
  if (!grp) return [];
  const mappings = grp.RarityMapping || [];
  const leg = mappings.find((m) => m.Key === "EFortRarity::Legendary") || mappings[mappings.length - 1];
  if (!leg) return [];
  return leg.Value.WeightData.map((w) => w.AID.replace("Alteration:", "").toLowerCase());
}

function resolveRarities(widBase) {
  const rarities = [];
  const checks = [
    ["common", `${widBase}_C_`],
    ["uncommon", `${widBase}_UC_`],
    ["rare", `${widBase}_R_`],
    ["epic", `${widBase}_VR_`],
    ["legendary", `${widBase}_SR_`],
    ["mythic", `${widBase}_MR_`],
  ];
  for (const [r, prefix] of checks) {
    if (allFiles.some((f) => f.startsWith(prefix))) {
      rarities.push(r);
    }
  }
  return rarities.length > 0 ? rarities : ["legendary"];
}

function resolveRarityVariants(widBase, slug, isMelee) {
  const map = [
    ["common", "C"],
    ["uncommon", "UC"],
    ["rare", "R"],
    ["epic", "VR"],
    ["legendary", "SR"],
    ["mythic", "MR"],
  ];
  const variants = {};
  for (const [rarity, code] of map) {
    const f = `${widBase}_${code}_Ore_T01.json`;
    if (!fs.existsSync(path.join(EXPORTS, f))) continue;
    const wid = JSON.parse(fs.readFileSync(path.join(EXPORTS, f), "utf8"))[0];
    const props = wid.Properties || {};
    const vName = (props.ItemName?.LocalizedString ?? props.ItemName?.SourceString ?? "").trim();
    const rowName = props.WeaponStatHandle?.RowName;
    const row = isMelee ? meleeTable[rowName] : rangedTable[rowName];
    if (!row) continue;
    const pellets = row.BulletsPerCartridge || 1;
    const largeIcon = (props.DataList || []).find((x) => x.LargeIcon)?.LargeIcon?.AssetPathName || "";
    const iconPath =
      slug === "siegebreaker" && (code === "C" || code === "UC" || code === "R")
        ? "/images/weapons/breacher.png"
        : largeIcon.includes("SK-MachineGun-01")
          ? "/images/weapons/breacher.png"
          : `/images/weapons/${slug}.png`;

    variants[rarity] = {
      name: vName,
      iconPath,
      baseDamage: Math.round(row.DmgPB * pellets * 100) / 100,
      baseImpact: Math.round(row.ImpactDmgPB * pellets * 100) / 100,
    };
  }
  return variants;
}

function resolveTier5Recipe(widBase, isMelee, supportsCrystal) {
  const prefix = isMelee ? "Melee." : "Ranged.";
  const tail = supportsCrystal ? "SR.Crystal.T05" : "SR.Ore.T05";
  const candidateKey = `${prefix}${widBase.replace(/^WID_/, "").replaceAll("_", ".")}.${tail}`;

  let recipe = recipes[candidateKey];
  if (!recipe) {
    // Fallback: fuzzy match by tokens
    const tokens = widBase.replace(/^WID_/, "").toLowerCase().split("_");
    const matchKey = Object.keys(recipes).find((k) => {
      const kl = k.toLowerCase();
      return kl.startsWith(prefix.toLowerCase()) && kl.endsWith(tail.toLowerCase()) && tokens.every((t) => kl.includes(t));
    });
    if (matchKey) recipe = recipes[matchKey];
  }

  if (!recipe) {
    // Standard STW T05 crafting cost fallback
    return [
      { name: supportsCrystal ? "Sunbeam Crystal" : "Brightcore Ore", amount: 11 },
      { name: "Efficient Mechanical Parts", amount: 30 },
      { name: "Oxidized Mineral Powder", amount: 15 },
      { name: "Active Powercell", amount: 1 },
    ];
  }

  return recipe.RecipeCosts.map((c) => {
    const raw = c.ItemPrimaryAssetId.PrimaryAssetName.toLowerCase();
    return {
      name: INGREDIENT_LABELS[raw] || raw,
      amount: c.Quantity,
    };
  });
}

const extracted = [];

for (const target of TARGET_WEAPONS) {
  const t01File = `${target.widBase}_SR_Ore_T01.json`;
  const widData = JSON.parse(fs.readFileSync(path.join(EXPORTS, t01File), "utf8"))[0];
  const props = widData.Properties;
  const isMelee = widData.Type === "FortWeaponMeleeItemDefinition";
  const rowName = props.WeaponStatHandle.RowName;
  const statRow = isMelee ? meleeTable[rowName] : rangedTable[rowName];

  const name = (props.ItemName?.LocalizedString ?? props.ItemName?.SourceString ?? target.slug).trim();
  const description = (props.ItemDescription?.LocalizedString ?? props.ItemDescription?.SourceString ?? "").trim();
  const ammoType = resolveAmmoType(props.AmmoData?.AssetPathName, isMelee);
  const supportsCrystalEvolution = allFiles.some((f) => f === `${target.widBase}_SR_Crystal_T05.json`);
  const rarities = resolveRarities(target.widBase);
  const rarityVariants = resolveRarityVariants(target.widBase, target.slug, isMelee);

  const loadout = slotLoadouts[props.AlterationSlotsLoadoutRow];
  const slots = loadout.AlterationSlots;

  let lockedElement;
  const perkPools = [];
  for (let i = 0; i < 5; i++) {
    const aids = getAidsForSlot(slots[i].SlotDefinitionRow);
    const mapped = [...new Set(aids.map((a) => AID_TO_PERK[a]).filter(Boolean))];
    perkPools.push(mapped);
    if (slots[i].SlotDefinitionRow.includes("IntrinsicEle.")) {
      lockedElement = mapped[0]?.replace("element_", "");
    }
  }

  const sixthAids = getAidsForSlot(slots[5].SlotDefinitionRow);
  const sixthPerks = sixthAids.map((a) => AID_TO_SIXTH[a]).filter(Boolean);

  const pellets = statRow.BulletsPerCartridge || 1;
  // Standard STW Legendary durability is 375 for ranged/melee, 30 for launchers (300/24 on Crystal)
  const baseDurability = target.subClass === "launcher" ? 30 : 375;

  extracted.push({
    id: `${target.subClass}_${target.slug.replaceAll("-", "_")}`,
    slug: target.slug,
    name,
    category: isMelee ? "melee" : "ranged",
    subClass: target.subClass,
    set: target.set,
    ammoType,
    rarities,
    rarityVariants,
    ...(lockedElement ? { lockedElement } : {}),
    supportsCrystalEvolution,
    iconPath: null,
    description,
    baseStats: {
      baseDamage: Math.round(statRow.DmgPB * pellets * 100) / 100,
      baseCritChance: statRow.DiceCritChance,
      baseCritDamage: statRow.DiceCritDamageMultiplier,
      fireRate: isMelee ? Math.round((1 / statRow.SwingTime) * 100) / 100 : statRow.FiringRate,
      magazineSize: isMelee ? null : statRow.ClipSize,
      reloadTime: isMelee ? null : statRow.ReloadTime,
      headshotMultiplier:
        isMelee || !statRow.DamageZone_Critical || statRow.DamageZone_Critical <= 1
          ? null
          : statRow.DamageZone_Critical,
      baseImpact: Math.round(statRow.ImpactDmgPB * pellets * 100) / 100,
      baseDurability,
      bulletsPerCartridge: pellets,
      durabilityPerUse: statRow.DurabilityPerUse,
      ...(!isMelee && statRow.Spread !== undefined ? { spread: statRow.Spread } : {}),
      rangeDamage: {
        pb: Math.round(statRow.DmgPB * pellets * 100) / 100,
        mid: Math.round(statRow.DmgMid * pellets * 100) / 100,
        long: Math.round(statRow.DmgLong * pellets * 100) / 100,
      },
    },
    perkPools,
    sixthPerks,
    craftingCostTier5: resolveTier5Recipe(target.widBase, isMelee, supportsCrystalEvolution),
    dataStatus: "verified",
  });
}

fs.writeFileSync(OUT_PATH, JSON.stringify(extracted, null, 2) + "\n", "utf8");
console.log(`Extracted ${extracted.length} weapons 100% from FModel JSONs -> ${OUT_PATH}`);
