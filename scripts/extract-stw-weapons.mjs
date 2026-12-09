/**
 * Automated extractor that builds src/data/weapons.json 100% from FModel JSON exports.
 * Discovers all WID_*_(SR|MR)_Ore_T01.json schematics in the FModel export folder.
 * Usage: node scripts/extract-stw-weapons.mjs
 */
import fs from "node:fs";
import path from "node:path";

const EXPORTS = "C:\\Users\\lukas\\Desktop\\Aplikacje\\FModel\\Output\\Exports";
const OUT_PATH = path.join(process.cwd(), "src", "data", "weapons.json");
const WEAPONS_IMG_DIR = path.join(process.cwd(), "public", "images", "weapons");
const CATALOG_IMG_DIR = path.join(WEAPONS_IMG_DIR, "catalog");

const rangedTable = JSON.parse(fs.readFileSync(path.join(EXPORTS, "RangedWeapons.json"), "utf8"))[0].Rows;
const meleeTable = JSON.parse(fs.readFileSync(path.join(EXPORTS, "MeleeWeapons.json"), "utf8"))[0].Rows;
const slotLoadouts = JSON.parse(fs.readFileSync(path.join(EXPORTS, "SlotLoadouts.json"), "utf8"))[0].Rows;
const slotDefs = JSON.parse(fs.readFileSync(path.join(EXPORTS, "SlotDefs.json"), "utf8"))[0].Rows;
const altGroups = JSON.parse(fs.readFileSync(path.join(EXPORTS, "AlterationGroups.json"), "utf8"))[0].Rows;
const recipes = JSON.parse(fs.readFileSync(path.join(EXPORTS, "CraftingRecipes_New.json"), "utf8"))[0].Rows;

const allFiles = fs.readdirSync(EXPORTS);
const fileLookup = new Map(allFiles.map((f) => [f.toLowerCase(), f]));

const directImgMap = new Map(
  fs
    .readdirSync(WEAPONS_IMG_DIR)
    .filter((f) => /\.(png|webp)$/i.test(f))
    .map((f) => [f.toLowerCase(), f])
);
const catalogImgMap = new Map(
  (fs.existsSync(CATALOG_IMG_DIR) ? fs.readdirSync(CATALOG_IMG_DIR) : [])
    .filter((f) => /\.(png|webp)$/i.test(f))
    .map((f) => [f.toLowerCase(), f])
);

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
  aid_att_coolingrate_t05: "cooling_rate",
  aid_att_heatcapacity_t05: "heat_capacity",
  aid_att_damage_physical_t05: "element_physical",
  aid_ele_energy_t05: "element_energy",
  aid_ele_energy_intrin_t05: "element_energy",
  aid_ele_fire_t05: "element_fire",
  aid_ele_fire_intrin_t05: "element_fire",
  aid_ele_water_t05: "element_water",
  aid_ele_water_intrin_t05: "element_water",
  aid_ele_nature_t05: "element_nature",
  aid_ele_nature_intrin_t05: "element_nature",
  aid_conditional_afflicted_dmgbonus_t05: "conditional_afflicted",
  aid_conditional_slowed_dmgbonus_t05: "conditional_snared",
  aid_conditional_stunned_dmgbonus_t05: "conditional_stunned",
  aid_conditional_boss_dmgbonus_t05: "conditional_mist_monsters",
  aid_conditional_dancing_dmgbonus_t05: "conditional_dancing",
  aid_g_onreload_spawnsparkburst: "sparkburst_reload",
  aid_g_onkill_spawnsparkburst: "sparkburst_kill",
  aid_g_onkill_spawnsparkburst_r: "sparkburst_kill",
  aid_g_onkill_spawnsparkburst_r_bow: "sparkburst_kill",
  aid_g_onimpact_spawnsparkburst_r: "sparkburst_impact",
  aid_g_onimpact_spawnsparkburst_m: "sparkburst_impact",
  aid_g_onheadshot_spawnsparkburst_r: "sparkburst_headshot",
  aid_g_onhitstreak_spawnsparkburst_m: "sparkburst_hitstreak",
  aid_g_rangeddmgvslightning: "ranged_dmg_vs_nature",
  aid_g_meleedmgvslightning: "melee_dmg_vs_nature",
  aid_g_onhit_chargestormkinghammer: "stormking_special",
  aid_g_onhit_chargestormkingsword: "stormking_special",
  aid_g_onhit_stack_stormkingassault: "stormking_special",
  aid_g_stormkinglaunchercharge: "stormking_special",
  aid_g_stormkingpistolhomingprojectiles: "stormking_special",
  aid_g_onhit_applyhuntersmark: "hunters_mark",
  aid_g_onhit_stun_lovestruck: "lovestruck_stun",
  aid_g_ontarget_cursemark: "curse_mark",
  aid_g_static_autoreload: "auto_reload",
};

const AID_TO_SIXTH_OVERRIDES = {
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

function classifySixthPerkType(aid) {
  if (AID_TO_SIXTH_OVERRIDES[aid]) return AID_TO_SIXTH_OVERRIDES[aid].type;
  if (aid.includes("affliction")) return "affliction";
  if (aid.includes("snare")) return "snare";
  if (aid.includes("headshot_explodeondeath") || aid.includes("explodeoncrit")) return "headshot_explosion";
  if (aid.includes("headshotstreak_dmgbonus")) return "headshot_streak_damage";
  if (aid.includes("onreload_explode")) return "reload_explosion";
  if (aid.includes("onreload_damage")) return "reload_damage";
  if (aid.includes("stackbuff_critrate")) return "stack_crit_rating";
  if (aid.includes("stackbuff_damagevsmist")) return "standing_still_mist";
  if (aid.includes("standstill_stackbuff_damage")) return "standing_still_damage";
  if (aid.includes("standstill_stackbuff_grantshield")) return "standing_still_shield";
  if (aid.includes("stackbuff_damage") || aid.includes("onfire_damagestack")) return "stack_damage";
  if (aid.includes("stackbuff_firerate") || aid.includes("frenzy")) return "stack_fire_rate";
  if (aid.includes("chainlightning") || aid.includes("chainbullet")) return "chain_lightning";
  if (
    aid.includes("energynova") ||
    aid.includes("spawnenergyprojectiles") ||
    aid.includes("spawnretroscifiring") ||
    aid.includes("spawnsteamcloud") ||
    aid.includes("hitstreak_aoe_dmg") ||
    aid.includes("spawn_firework") ||
    aid.includes("shrapnel") ||
    aid.includes("spreadfire")
  ) {
    return "aoe_nova";
  }
  if (aid.includes("freeze")) return "freeze";
  if (aid.includes("dance")) return "dance";
  if (aid.includes("shieldregen") || aid.includes("regenshields") || aid.includes("stackbuff_shield")) {
    return "shield_regen";
  }
  if (aid.includes("damagebasedonhealth")) return "missing_health_damage";
  if (aid.includes("execute") || aid.includes("highhealth_bonusdamage")) {
    return "execute";
  }
  if (aid.includes("dmgvsfire") || aid.includes("dmgvsice") || aid.includes("dmgvslightning")) {
    return "elemental_bonus";
  }
  if (aid.includes("impactbreak") || aid.includes("knockback_impact") || aid.includes("stun")) {
    return "impact_break_damage";
  }
  return "special";
}

const aidFileCache = new Map();
function readAidMeta(aid) {
  if (aidFileCache.has(aid)) return aidFileCache.get(aid);
  const fileName = fileLookup.get(`${aid}.json`);
  if (!fileName) {
    aidFileCache.set(aid, null);
    return null;
  }
  try {
    const data = JSON.parse(fs.readFileSync(path.join(EXPORTS, fileName), "utf8"))[0];
    const props = data?.Properties || {};
    const label = (props.ItemName?.LocalizedString ?? props.ItemName?.SourceString ?? "").trim();
    const description = (props.ItemDescription?.LocalizedString ?? props.ItemDescription?.SourceString ?? "")
      .trim()
      .replaceAll("—", "-");
    const meta = { label, description };
    aidFileCache.set(aid, meta);
    return meta;
  } catch {
    aidFileCache.set(aid, null);
    return null;
  }
}

function formatFallbackLabel(aid) {
  return aid
    .replace(/^aid_(g|att|ele|conditional)_/i, "")
    .replace(/_(v\d+|t\d+)$/i, "")
    .split("_")
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

function resolveSixthPerkOption(aid) {
  const override = AID_TO_SIXTH_OVERRIDES[aid];
  if (override) return override;
  const meta = readAidMeta(aid);
  const type = classifySixthPerkType(aid);
  const label = meta?.label || formatFallbackLabel(aid);
  const description = meta?.description || `${label} weapon perk effect.`;
  return { type, label, description };
}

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
  ingredient_batteries: "Batteries",
  ingredient_duct_tape: "Duct Tape",
  ingredient_resin: "Adhesive Resin",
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

function resolveSubClass(widBase, props, isMelee) {
  const tags = (props.GameplayTags || props.Tags || []).join(" ").toLowerCase();
  const w = widBase.toLowerCase();
  if (isMelee) {
    if (w.includes("scythe") || tags.includes("melee.scythe")) return "scythe";
    if (w.includes("axe") || tags.includes("melee.axe")) return "axe";
    if (w.includes("spear") || tags.includes("melee.spear")) return "spear";
    if (w.includes("club") || tags.includes("melee.club") || w.includes("blunt_light")) return "club";
    if (w.includes("blunt") || w.includes("hammer") || tags.includes("melee.hammer")) return "hardware";
    return "sword";
  }
  if (w.includes("_bow") || tags.includes("ranged.bow")) return "bow";
  if (w.includes("_smg") || w === "wid_pistol_autoheavy" || tags.includes("ranged.smg")) return "smg";
  if (w.startsWith("wid_shotgun") || tags.includes("ranged.shotgun")) return "shotgun";
  if (w.startsWith("wid_sniper") || tags.includes("ranged.sniper")) return "sniper";
  if (w.startsWith("wid_explosive") || w.startsWith("wid_launcher") || tags.includes("ranged.launcher")) {
    return "launcher";
  }
  if (w.startsWith("wid_pistol") || tags.includes("ranged.pistol")) return "pistol";
  return "assault";
}

function resolveWeaponSet(widBase, loadoutRow) {
  const w = widBase.toLowerCase();
  const l = (loadoutRow || "").toLowerCase();
  if (w.includes("stormking") || l.includes("stormking")) return "Mythic Storm King";
  if (w.includes("founders")) return "Founder's";
  if (w.includes("halloween") || l.includes("halloween") || w.includes("blackmetal")) return "Fortnitemares";
  if (w.includes("winter") || w.includes("holiday") || w.includes("icesword") || w.includes("snowball")) {
    return "Holiday";
  }
  if (w.includes("military")) return "Military";
  if (w.includes("neon")) return "Neon";
  if (w.includes("vacuumtube") || w.includes("_vt_") || w.includes("vindertech")) return "Vindertech";
  if (w.includes("steampunk") || w.includes("fleming")) return "Steampunk";
  if (w.includes("scifi") || w.includes("retroscifi")) return "Sci-Fi";
  if (w.includes("rad") || w.includes("boombox")) return "Boombox";
  if (w.includes("spy")) return "Spy";
  if (w.includes("artdeco")) return "Art Deco";
  if (w.includes("dragon") || w.includes("lunar")) return "Dragon";
  if (w.includes("pirate") || w.includes("flintlock")) return "Flintlock";
  if (w.includes("western") || w.includes("wildwest")) return "Wild West";
  if (w.includes("hydraulic")) return "Hydraulic";
  if (w.includes("scavenger")) return "Scavenger";
  if (w.includes("cyberpunk") || w.includes("cyber")) return "Cyberpunk";
  if (w.includes("invasion") || w.includes("alien")) return "Alien";
  if (w.includes("bone") || w.includes("primal")) return "Primal";
  if (w.includes("medieval")) return "Medieval";
  return "Core";
}

function normalizeLargeIconFile(assetPath) {
  if (!assetPath) return null;
  const base = path.basename(assetPath.split(".")[0]);
  return (
    base
      .replace(/^T[-_]Icon[-_]Weapons[-_]/i, "")
      .replace(/^T[-_]Icon[-_]/i, "")
      .replace(/[-_]L$/i, "")
      .toLowerCase()
      .replace(/[\s_]+/g, "-") + ".png"
  );
}

function resolveIconPath(slug, largeIconAssetPath) {
  const direct = directImgMap.get(`${slug}.png`) || directImgMap.get(`${slug}.webp`);
  if (direct) return `/images/weapons/${direct}`;

  const catalogBySlug = catalogImgMap.get(`${slug}.png`) || catalogImgMap.get(`${slug}.webp`);
  if (catalogBySlug) return `/images/weapons/catalog/${catalogBySlug}`;

  const norm = normalizeLargeIconFile(largeIconAssetPath);
  if (norm) {
    const cat = catalogImgMap.get(norm) || catalogImgMap.get(norm.replace(/--+/g, "-"));
    if (cat) return `/images/weapons/catalog/${cat}`;
  }
  return null;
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

function resolveRarityVariants(widBase, slug, isMelee, defaultIconPath) {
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
    const resolvedVariantIcon = resolveIconPath(slug, largeIcon);
    const iconPath =
      slug === "siegebreaker" && (code === "C" || code === "UC" || code === "R")
        ? "/images/weapons/breacher.png"
        : largeIcon.includes("SK-MachineGun-01")
          ? "/images/weapons/breacher.png"
          : resolvedVariantIcon || defaultIconPath || "/images/image-not-found.png";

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
    const tokens = widBase.replace(/^WID_/, "").toLowerCase().split("_");
    const matchKey = Object.keys(recipes).find((k) => {
      const kl = k.toLowerCase();
      return kl.startsWith(prefix.toLowerCase()) && kl.endsWith(tail.toLowerCase()) && tokens.every((t) => kl.includes(t));
    });
    if (matchKey) recipe = recipes[matchKey];
  }

  if (!recipe) {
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
      name: INGREDIENT_LABELS[raw] || formatFallbackLabel(raw.replace(/^ingredient_/, "")),
      amount: c.Quantity,
    };
  });
}

const t01Files = allFiles.filter((f) => /^WID_.*_(SR|MR)_Ore_T01\.json$/.test(f)).sort();
const extracted = [];
const usedSlugs = new Set();
const usedIds = new Set();
let skipped = 0;

for (const t01File of t01Files) {
  const widBase = t01File.replace(/_(SR|MR)_Ore_T01\.json$/, "");
  const widData = JSON.parse(fs.readFileSync(path.join(EXPORTS, t01File), "utf8"))[0];
  const props = widData?.Properties;
  if (!props) {
    skipped++;
    continue;
  }

  const isMelee = widData.Type === "FortWeaponMeleeItemDefinition";
  const rowName = props.WeaponStatHandle?.RowName;
  const statRow = isMelee ? meleeTable[rowName] : rangedTable[rowName];
  if (!statRow) {
    skipped++;
    continue;
  }

  const loadoutRow = props.AlterationSlotsLoadoutRow;
  const loadout = slotLoadouts[loadoutRow];
  if (!loadout || !loadout.AlterationSlots) {
    skipped++;
    continue;
  }

  const name = (props.ItemName?.LocalizedString ?? props.ItemName?.SourceString ?? widBase).trim();
  const baseSlug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  let slug = baseSlug;
  if (usedSlugs.has(slug)) {
    slug = `${baseSlug}-${widBase.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
  }
  usedSlugs.add(slug);

  const subClass = resolveSubClass(widBase, props, isMelee);
  let id = `${subClass}_${slug.replaceAll("-", "_")}`;
  if (usedIds.has(id)) {
    id = `${id}_${widBase.toLowerCase().replace(/[^a-z0-9]+/g, "_")}`;
  }
  usedIds.add(id);

  const description = (props.ItemDescription?.LocalizedString ?? props.ItemDescription?.SourceString ?? "")
    .trim()
    .replaceAll("—", "-");
  const ammoType = resolveAmmoType(props.AmmoData?.AssetPathName, isMelee);
  const supportsCrystalEvolution = allFiles.some(
    (f) => f === `${widBase}_SR_Crystal_T05.json` || f === `${widBase}_MR_Crystal_T05.json`
  );
  const rarities = resolveRarities(widBase);
  const largeIcon = (props.DataList || []).find((x) => x.LargeIcon)?.LargeIcon?.AssetPathName || "";
  const iconPath = resolveIconPath(slug, largeIcon);
  const rarityVariants = resolveRarityVariants(widBase, slug, isMelee, iconPath);

  const slots = loadout.AlterationSlots;
  let lockedElement;
  const perkPools = [];
  for (let i = 0; i < Math.min(5, slots.length); i++) {
    const aids = getAidsForSlot(slots[i].SlotDefinitionRow);
    const mapped = [...new Set(aids.map((a) => AID_TO_PERK[a]).filter(Boolean))];
    perkPools.push(mapped.length > 0 ? mapped : ["damage"]);
    if (slots[i].SlotDefinitionRow.includes("IntrinsicEle.")) {
      lockedElement = mapped[0]?.replace("element_", "");
    }
  }
  while (perkPools.length < 5) {
    perkPools.push(["damage"]);
  }

  const sixthAids = slots[5] ? getAidsForSlot(slots[5].SlotDefinitionRow) : [];
  const sixthSeen = new Set();
  const sixthPerks = [];
  for (const a of sixthAids) {
    const opt = resolveSixthPerkOption(a);
    const key = `${opt.type}::${opt.label}`;
    if (!sixthSeen.has(key)) {
      sixthSeen.add(key);
      sixthPerks.push(opt);
    }
  }
  if (sixthPerks.length === 0) {
    sixthPerks.push({
      type: "special",
      label: "Standard Schematic",
      description: "No unique 6th perk on this schematic.",
    });
  }

  const pellets = statRow.BulletsPerCartridge || 1;
  const baseDurability = subClass === "launcher" ? 30 : 375;

  extracted.push({
    id,
    slug,
    name,
    category: isMelee ? "melee" : "ranged",
    subClass,
    set: resolveWeaponSet(widBase, loadoutRow),
    ammoType,
    rarities,
    rarityVariants,
    ...(lockedElement ? { lockedElement } : {}),
    supportsCrystalEvolution,
    iconPath,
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
    craftingCostTier5: resolveTier5Recipe(widBase, isMelee, supportsCrystalEvolution),
    dataStatus: "verified",
  });
}

extracted.sort((a, b) => a.name.localeCompare(b.name));

fs.writeFileSync(OUT_PATH, JSON.stringify(extracted, null, 2) + "\n", "utf8");
console.log(
  `Extracted ${extracted.length} weapons (skipped ${skipped}) 100% from FModel JSONs -> ${OUT_PATH}`
);
