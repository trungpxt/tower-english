export type CoreTier = 'silver' | 'gold' | 'prismatic';

export interface CoreEffects {
  damageMult?: number;
  fireRateMult?: number;
  rangeMult?: number;
  quizGoldFlat?: number;
  quizResetsCooldown?: boolean; // Answering right instantly refreshes all tower cooldowns!
  castleHeal?: number;
  castleMaxHpBonus?: number;
  killHealEvery?: number; // Heal +1 HP every N enemy kills
  costDiscount?: number;
  streakBoostFireRate?: number; // Active when streak >= 4
  streakBoostQuizGold?: number; // Active when streak >= 4
  // Special combat mechanics
  poisonDps?: number; // Deals poison damage over 3.5s
  armorShredBonus?: number; // Enemies hit take +X% damage from all sources for 3s
  chainLightningChance?: number; // Chance on hit to arc lightning to 2 nearby enemies
  freezeChance?: number; // Frost hits have chance to freeze enemies solid for 1.3s
  executeThreshold?: number; // Instantly execute enemies below X% HP (half on bosses)
  deathExplosionPct?: number; // Killed enemies explode for X% of their max HP in AoE
  knockbackChance?: number; // Chance on hit to push enemy backward along the path
  multishotBonus?: number; // Rapid & Frost turrets fire +1 split shot at a 2nd target
  bossDamageBonus?: number; // Bonus damage against Bosses & Golems
  burnBonusDps?: number; // Cannon & Flame apply/boost burning DoT
  cannonSplashMult?: number;
  chronoSpawnSlow?: number; // All spawning enemies permanently slowed & spawn with reduced HP
  chronoSpawnHpCut?: number;
  globalCritChance?: number;
  globalCritMult?: number;
}

export interface CoreDefinition {
  id: string;
  name: string;
  tier: CoreTier;
  tierLabel: string;
  shortTag: string;
  description: string;
  effects: CoreEffects;
}

export interface ComputedCoreModifiers {
  damageMult: number;
  fireRateMult: number;
  rangeMult: number;
  quizGoldFlat: number;
  quizResetsCooldown: boolean;
  killHealEvery: number; // 0 = disabled, otherwise smallest threshold
  costDiscount: number;
  streakBoostFireRate: number;
  streakBoostQuizGold: number;
  poisonDps: number;
  armorShredBonus: number;
  chainLightningChance: number;
  freezeChance: number;
  executeThreshold: number;
  deathExplosionPct: number;
  knockbackChance: number;
  multishotBonus: number;
  bossDamageBonus: number;
  burnBonusDps: number;
  cannonSplashMult: number;
  chronoSpawnSlow: number;
  chronoSpawnHpCut: number;
  globalCritChance: number;
  globalCritMult: number;
}

export const CORE_POOL: CoreDefinition[] = [
  // --- LÕI BẠC (SILVER) — Hiệu ứng chiến thuật nền tảng ---
  {
    id: 'core_data_poison',
    name: 'Lõi Độc Dữ Liệu',
    tier: 'silver',
    tierLabel: 'Lõi Bạc',
    shortTag: 'Nhiễm độc rút máu 3.5s',
    description: 'Mọi đòn đánh gây độc dữ liệu rút 16 sát thương/giây trong 3.5 giây (cộng dồn làm mới).',
    effects: { poisonDps: 16 },
  },
  {
    id: 'core_armor_shred',
    name: 'Lõi Phá Giáp Suy Yếu',
    tier: 'silver',
    tierLabel: 'Lõi Bạc',
    shortTag: 'Quái trúng đòn nhận +25% ST',
    description: 'Quái bị trúng đòn sẽ bị phá giáp, chịu thêm +25% sát thương từ mọi trụ trong 3 giây.',
    effects: { armorShredBonus: 0.25 },
  },
  {
    id: 'core_scholar_pulse',
    name: 'Lõi Xung Nhịp Tri Thức',
    tier: 'silver',
    tierLabel: 'Lõi Bạc',
    shortTag: '+8g & Hồi chiêu bắn tức thì',
    description: 'Mỗi câu tiếng Anh đúng thưởng thêm +8 Vàng và lập tức nạp đạn đầy cho mọi trụ bắn ngay!',
    effects: { quizGoldFlat: 8, quizResetsCooldown: true },
  },
  {
    id: 'core_master_forger',
    name: 'Lõi Thợ Rèn Tiết Kiệm',
    tier: 'silver',
    tierLabel: 'Lõi Bạc',
    shortTag: 'Giảm 20% giá xây & nâng trụ',
    description: 'Giảm 20% vàng khi xây trụ mới và nâng cấp tất cả các loại tháp pháo.',
    effects: { costDiscount: 0.2 },
  },
  {
    id: 'core_radar_eye',
    name: 'Lõi Radar Phủ Sóng',
    tier: 'silver',
    tierLabel: 'Lõi Bạc',
    shortTag: '+18% Tầm bắn · +12% Tốc bắn',
    description: 'Mở rộng +18% tầm ngắm và tăng +12% tốc độ bắn cho toàn bộ tháp pháo.',
    effects: { rangeMult: 0.18, fireRateMult: 0.12 },
  },

  // --- LÕI VÀNG (GOLD) — Cơ chế biến đổi lối chơi ---
  {
    id: 'core_chain_lightning',
    name: 'Lõi Sét Dây Chuyền',
    tier: 'gold',
    tierLabel: 'Lõi Vàng',
    shortTag: '32% phóng sét nhảy 2 quái',
    description: 'Mọi đòn đánh có 32% phóng tia sét nhảy sang 2 quái gần nhất gây 55% sát thương.',
    effects: { chainLightningChance: 0.32 },
  },
  {
    id: 'core_deep_freeze',
    name: 'Lõi Đóng Băng Tuyệt Đối',
    tier: 'gold',
    tierLabel: 'Lõi Vàng',
    shortTag: '24% đóng băng đứng yên 1.3s',
    description: 'Đòn đánh của Pháo Băng Giá có 24% đóng băng cứng quái tại chỗ trong 1.3 giây.',
    effects: { freezeChance: 0.24 },
  },
  {
    id: 'core_executioner',
    name: 'Lõi Tử Thần Kết Liễu',
    tier: 'gold',
    tierLabel: 'Lõi Vàng',
    shortTag: 'Kết liễu quái dưới 18% HP',
    description: 'Quái còn dưới 18% máu (Trùm dưới 10% máu) bị kết liễu ngay lập tức khi dính đòn!',
    effects: { executeThreshold: 0.18 },
  },
  {
    id: 'core_time_knockback',
    name: 'Lõi Sóng Đẩy Lùi',
    tier: 'gold',
    tierLabel: 'Lõi Vàng',
    shortTag: '15% đẩy lùi quái ngược đường',
    description: 'Mọi phát bắn có 15% tạo sóng xung kích đẩy lùi quái ngược về phía Cổng Quái.',
    effects: { knockbackChance: 0.15 },
  },
  {
    id: 'core_napalm_burn',
    name: 'Lõi Hỏa Diệm Nổ Lan',
    tier: 'gold',
    tierLabel: 'Lõi Vàng',
    shortTag: 'Nổ rộng +25% & thiêu đốt',
    description: 'Pháo Nổ & Phun Lửa tăng +25% vùng nổ và đốt thêm 14 sát thương lửa/giây trong 3.5 giây.',
    effects: { cannonSplashMult: 0.25, burnBonusDps: 14 },
  },
  {
    id: 'core_bastion_leech',
    name: 'Lõi Sinh Lực Thành Trì',
    tier: 'gold',
    tierLabel: 'Lõi Vàng',
    shortTag: '+2 HP tối đa · Diệt 22 quái hồi 1 HP',
    description: 'Tăng +2 HP tối đa, hồi ngay +2 HP và cứ hạ 22 quái sẽ tự động hồi thêm +1 HP Thành Trì.',
    effects: { castleMaxHpBonus: 2, castleHeal: 2, killHealEvery: 22 },
  },
  {
    id: 'core_streak_overdrive',
    name: 'Lõi Chuỗi Tri Thức Quá Tải',
    tier: 'gold',
    tierLabel: 'Lõi Vàng',
    shortTag: 'Chuỗi 4+: +32% Tốc bắn & +10g',
    description: 'Khi đang giữ chuỗi trả lời đúng từ 4 trở lên: toàn trụ +32% tốc bắn và +10 Vàng mỗi câu!',
    effects: { streakBoostFireRate: 0.32, streakBoostQuizGold: 10 },
  },

  // --- LÕI KIM CƯƠNG (PRISMATIC) — Đột phá chiến thuật cực mạnh ---
  {
    id: 'core_cluster_detonation',
    name: 'Lõi Bom Chùm Phản Ứng',
    tier: 'prismatic',
    tierLabel: 'Lõi Kim Cương',
    shortTag: 'Quái chết phát nổ 22% HP lan',
    description: 'Mỗi khi quái bị tiêu diệt, nó phát nổ gây sát thương diện rộng bằng 22% máu tối đa của chính nó!',
    effects: { deathExplosionPct: 0.22 },
  },
  {
    id: 'core_multishot_split',
    name: 'Lõi Đa Xạ Phân Tách',
    tier: 'prismatic',
    tierLabel: 'Lõi Kim Cương',
    shortTag: 'Liên Thanh & Băng bắn 2 mục tiêu',
    description: 'Súng Liên Thanh và Pháo Băng Giá bắn thêm 1 tia đạn phụ vào mục tiêu thứ 2 (gây 65% sát thương).',
    effects: { multishotBonus: 1 },
  },
  {
    id: 'core_chrono_domain',
    name: 'Lõi Lãnh Địa Thời Gian',
    tier: 'prismatic',
    tierLabel: 'Lõi Kim Cương',
    shortTag: 'Quái ra cổng -15% tốc & -12% HP',
    description: 'Lãnh địa bóp méo thời gian: mọi quái vừa xuất hiện bị giảm vĩnh viễn 15% tốc độ và mất 12% máu.',
    effects: { chronoSpawnSlow: 0.15, chronoSpawnHpCut: 0.12 },
  },
  {
    id: 'core_boss_breaker',
    name: 'Lõi Hủy Diệt Cự Thú',
    tier: 'prismatic',
    tierLabel: 'Lõi Kim Cương',
    shortTag: '+40% ST lên Trùm/Golem · 22% Chí mạng',
    description: 'Toàn trụ gây +40% sát thương lên Trùm & Golem, đồng thời có 22% bắn chí mạng 1.85x sát thương.',
    effects: { bossDamageBonus: 0.4, globalCritChance: 0.22, globalCritMult: 1.85 },
  },
];

/**
 * Returns EXACTLY 3 wave numbers when the player drafts a Core during a stage.
 * Cleanly spaced across the early, mid, and late stage.
 */
export function getCoreDraftWaves(totalWaves: number): number[] {
  if (totalWaves <= 7) return [2, 4, 6];
  if (totalWaves <= 9) return [2, 5, 7];
  return [3, 6, 8];
}

export function computeCoreModifiers(activeCores: CoreDefinition[]): ComputedCoreModifiers {
  const result: ComputedCoreModifiers = {
    damageMult: 1,
    fireRateMult: 1,
    rangeMult: 1,
    quizGoldFlat: 0,
    quizResetsCooldown: false,
    killHealEvery: 0,
    costDiscount: 0,
    streakBoostFireRate: 0,
    streakBoostQuizGold: 0,
    poisonDps: 0,
    armorShredBonus: 0,
    chainLightningChance: 0,
    freezeChance: 0,
    executeThreshold: 0,
    deathExplosionPct: 0,
    knockbackChance: 0,
    multishotBonus: 0,
    bossDamageBonus: 0,
    burnBonusDps: 0,
    cannonSplashMult: 1,
    chronoSpawnSlow: 0,
    chronoSpawnHpCut: 0,
    globalCritChance: 0,
    globalCritMult: 1.6,
  };

  for (const core of activeCores) {
    const e = core.effects;
    if (e.damageMult) result.damageMult += e.damageMult;
    if (e.fireRateMult) result.fireRateMult += e.fireRateMult;
    if (e.rangeMult) result.rangeMult += e.rangeMult;
    if (e.quizGoldFlat) result.quizGoldFlat += e.quizGoldFlat;
    if (e.quizResetsCooldown) result.quizResetsCooldown = true;
    if (e.killHealEvery) {
      result.killHealEvery =
        result.killHealEvery === 0 ? e.killHealEvery : Math.min(result.killHealEvery, e.killHealEvery);
    }
    if (e.costDiscount) result.costDiscount = Math.min(0.45, result.costDiscount + e.costDiscount);
    if (e.streakBoostFireRate) result.streakBoostFireRate += e.streakBoostFireRate;
    if (e.streakBoostQuizGold) result.streakBoostQuizGold += e.streakBoostQuizGold;
    if (e.poisonDps) result.poisonDps += e.poisonDps;
    if (e.armorShredBonus) result.armorShredBonus += e.armorShredBonus;
    if (e.chainLightningChance) {
      result.chainLightningChance = Math.min(0.75, result.chainLightningChance + e.chainLightningChance);
    }
    if (e.freezeChance) result.freezeChance = Math.min(0.65, result.freezeChance + e.freezeChance);
    if (e.executeThreshold) {
      result.executeThreshold = Math.min(0.3, Math.max(result.executeThreshold, e.executeThreshold));
    }
    if (e.deathExplosionPct) result.deathExplosionPct += e.deathExplosionPct;
    if (e.knockbackChance) result.knockbackChance = Math.min(0.4, result.knockbackChance + e.knockbackChance);
    if (e.multishotBonus) result.multishotBonus += e.multishotBonus;
    if (e.bossDamageBonus) result.bossDamageBonus += e.bossDamageBonus;
    if (e.burnBonusDps) result.burnBonusDps += e.burnBonusDps;
    if (e.cannonSplashMult) result.cannonSplashMult += e.cannonSplashMult;
    if (e.chronoSpawnSlow) result.chronoSpawnSlow = Math.min(0.35, result.chronoSpawnSlow + e.chronoSpawnSlow);
    if (e.chronoSpawnHpCut) result.chronoSpawnHpCut = Math.min(0.25, result.chronoSpawnHpCut + e.chronoSpawnHpCut);
    if (e.globalCritChance) result.globalCritChance = Math.min(0.75, result.globalCritChance + e.globalCritChance);
    if (e.globalCritMult) result.globalCritMult = Math.max(result.globalCritMult, e.globalCritMult);
  }

  return result;
}

export function getDiscountedCost(baseCost: number, discount: number): number {
  return Math.max(10, Math.round(baseCost * (1 - discount)));
}

function weightedPickOne(candidates: CoreDefinition[], draftIndex: number): CoreDefinition {
  // Tier-first drop rates so high-tier Gold & Prismatic Cores feel genuinely rare and exciting:
  // Draft 1: 76% Silver, 21% Gold,  3% Prismatic
  // Draft 2: 58% Silver, 34% Gold,  8% Prismatic
  // Draft 3: 42% Silver, 42% Gold, 16% Prismatic
  const tierChances: Record<CoreTier, number> =
    draftIndex <= 1
      ? { silver: 0.76, gold: 0.21, prismatic: 0.03 }
      : draftIndex === 2
        ? { silver: 0.58, gold: 0.34, prismatic: 0.08 }
        : { silver: 0.42, gold: 0.42, prismatic: 0.16 };

  const byTier: Record<CoreTier, CoreDefinition[]> = {
    silver: candidates.filter((c) => c.tier === 'silver'),
    gold: candidates.filter((c) => c.tier === 'gold'),
    prismatic: candidates.filter((c) => c.tier === 'prismatic'),
  };

  const availableTiers = (['silver', 'gold', 'prismatic'] as CoreTier[]).filter(
    (t) => byTier[t].length > 0
  );
  if (availableTiers.length === 0) return candidates[0];

  const totalChance = availableTiers.reduce((sum, t) => sum + tierChances[t], 0);
  let r = Math.random() * totalChance;
  let chosenTier: CoreTier = availableTiers[0];
  for (const tier of availableTiers) {
    r -= tierChances[tier];
    if (r <= 0) {
      chosenTier = tier;
      break;
    }
  }

  const bucket = byTier[chosenTier];
  return bucket[Math.floor(Math.random() * bucket.length)];
}

export function rollCoreChoices(ownedCoreIds: string[], draftIndex: number): CoreDefinition[] {
  const ownedSet = new Set(ownedCoreIds);
  const remaining = CORE_POOL.filter((c) => !ownedSet.has(c.id));
  const pool = remaining.length >= 3 ? [...remaining] : [...CORE_POOL];

  const picked: CoreDefinition[] = [];
  while (picked.length < 3 && pool.length > 0) {
    const chosen = weightedPickOne(pool, draftIndex);
    picked.push(chosen);
    const idx = pool.findIndex((c) => c.id === chosen.id);
    if (idx !== -1) pool.splice(idx, 1);
  }
  return picked;
}

/**
 * TFT / LoL style individual single-slot reroll:
 * Replaces ONLY the requested slot while guaranteeing no duplicate with owned or other visible slots.
 */
export function rollSingleCore(excludeIds: string[], draftIndex: number): CoreDefinition {
  const excludeSet = new Set(excludeIds);
  const candidates = CORE_POOL.filter((c) => !excludeSet.has(c.id));
  if (candidates.length === 0) {
    return CORE_POOL[Math.floor(Math.random() * CORE_POOL.length)];
  }
  return weightedPickOne(candidates, draftIndex);
}
