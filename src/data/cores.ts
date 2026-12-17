export type CoreTier = 'silver' | 'gold' | 'prismatic';

export interface CoreEffects {
  damageMult?: number;
  fireRateMult?: number;
  rangeMult?: number;
  quizGoldFlat?: number;
  quizResetsCooldown?: boolean; // Answering right instantly refreshes all tower cooldowns!
  castleHeal?: number;
  castleMaxHpBonus?: number;
  castleMaxHpPenalty?: number; // Debuff: reduces max HP slightly on pick
  killHealEvery?: number; // Heal +1 HP every N enemy kills
  costDiscount?: number; // Positive = cheaper, negative = price markup debuff
  streakBoostFireRate?: number; // Active when streak >= 4
  streakBoostQuizGold?: number; // Active when streak >= 4
  wrongGoldPenalty?: number; // Debuff: lose gold when answering wrong
  enemySpeedBonus?: number; // Debuff: enemies move faster
  enemyHpBonus?: number; // Debuff: enemies spawn with extra HP
  // Special combat mechanics
  poisonDps?: number; // Deals poison damage over 3.5s
  armorShredBonus?: number; // Enemies hit take +X% damage from all sources for 3s
  chainLightningChance?: number; // Chance on hit to arc lightning to 2 nearby enemies
  freezeChance?: number; // Frost hits have chance to freeze enemies solid for 1.3s
  executeThreshold?: number; // Instantly execute enemies below X% HP (half on bosses)
  deathExplosionPct?: number; // Killed enemies explode for X% of their max HP in AoE
  knockbackChance?: number; // Chance on hit to push enemy backward along the path
  multishotBonus?: number; // Rapid & Frost turrets fire +1 split shot at a 2nd target
  bossDamageBonus?: number; // Bonus damage against Bosses & Armored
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
  debuffTag: string;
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
  costDiscount: number; // Can be negative (price markup)
  streakBoostFireRate: number;
  streakBoostQuizGold: number;
  wrongGoldPenalty: number;
  enemySpeedBonus: number;
  enemyHpBonus: number;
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
  // --- LÕI BẠC (SILVER) — Hiệu ứng chiến thuật kèm đánh đổi nhẹ ---
  {
    id: 'core_data_poison',
    name: 'Lõi Độc Dữ Liệu',
    tier: 'silver',
    tierLabel: 'Lõi Bạc',
    shortTag: '+Nhiễm độc rút 15 ST/s (3.5s)',
    debuffTag: '−8% tốc bắn toàn trụ',
    description: 'Mọi đòn đánh gây độc dữ liệu rút 15 ST/giây trong 3.5s, nhưng giảm nhẹ 8% tốc độ bắn.',
    effects: { poisonDps: 15, fireRateMult: -0.08 },
  },
  {
    id: 'core_armor_shred',
    name: 'Lõi Phá Giáp Suy Yếu',
    tier: 'silver',
    tierLabel: 'Lõi Bạc',
    shortTag: '+Quái trúng đòn nhận +24% ST',
    debuffTag: '−8% tầm bắn toàn trụ',
    description: 'Quái bị trúng đòn bị phá giáp chịu thêm +24% sát thương trong 3s, đánh đổi −8% tầm ngắm.',
    effects: { armorShredBonus: 0.24, rangeMult: -0.08 },
  },
  {
    id: 'core_scholar_pulse',
    name: 'Lõi Xung Nhịp Tri Thức',
    tier: 'silver',
    tierLabel: 'Lõi Bạc',
    shortTag: '+8g & Hồi chiêu bắn tức thì',
    debuffTag: 'Trả lời sai mất 12 Vàng',
    description: 'Mỗi câu đúng thưởng thêm +8 Vàng và nạp đạn mọi trụ ngay, nhưng trả lời sai bị trừ 12 Vàng.',
    effects: { quizGoldFlat: 8, quizResetsCooldown: true, wrongGoldPenalty: 12 },
  },
  {
    id: 'core_master_forger',
    name: 'Lõi Thợ Rèn Tiết Kiệm',
    tier: 'silver',
    tierLabel: 'Lõi Bạc',
    shortTag: '−20% giá xây & nâng trụ',
    debuffTag: '−8% sát thương cơ bản',
    description: 'Giảm 20% vàng khi xây và nâng cấp tất cả tháp pháo, nhưng giảm 8% sát thương cơ bản.',
    effects: { costDiscount: 0.2, damageMult: -0.08 },
  },
  {
    id: 'core_radar_eye',
    name: 'Lõi Radar Phủ Sóng',
    tier: 'silver',
    tierLabel: 'Lõi Bạc',
    shortTag: '+18% Tầm bắn · +12% Tốc bắn',
    debuffTag: '+12% giá xây & nâng trụ',
    description: 'Mở rộng +18% tầm ngắm và +12% tốc bắn, nhưng chi phí xây & nâng trụ tăng thêm 12%.',
    effects: { rangeMult: 0.18, fireRateMult: 0.12, costDiscount: -0.12 },
  },

  // --- LÕI VÀNG (GOLD) — Đột phá lối chơi kèm đánh đổi chiến thuật ---
  {
    id: 'core_chain_lightning',
    name: 'Lõi Sét Dây Chuyền',
    tier: 'gold',
    tierLabel: 'Lõi Vàng',
    shortTag: '+30% phóng sét nhảy 2 quái',
    debuffTag: '−10% sát thương cơ bản',
    description: 'Mọi đòn đánh có 30% phóng sét nhảy sang 2 quái gần nhất (55% ST), đánh đổi −10% sát thương gốc.',
    effects: { chainLightningChance: 0.3, damageMult: -0.1 },
  },
  {
    id: 'core_deep_freeze',
    name: 'Lõi Đóng Băng Tuyệt Đối',
    tier: 'gold',
    tierLabel: 'Lõi Vàng',
    shortTag: '+24% đóng băng cứng 1.3s',
    debuffTag: '+12% giá xây & nâng trụ',
    description: 'Pháo Băng Giá có 24% đóng băng cứng quái 1.3s, nhưng toàn bộ giá xây & nâng trụ tăng 12%.',
    effects: { freezeChance: 0.24, costDiscount: -0.12 },
  },
  {
    id: 'core_executioner',
    name: 'Lõi Tử Thần Kết Liễu',
    tier: 'gold',
    tierLabel: 'Lõi Vàng',
    shortTag: '+Kết liễu quái dưới 17% HP',
    debuffTag: 'Quái vào sân +10% máu',
    description: 'Kết liễu ngay quái dưới 17% máu (Trùm dưới 8%), nhưng mọi quái bước ra cổng có thêm +10% máu.',
    effects: { executeThreshold: 0.17, enemyHpBonus: 0.1 },
  },
  {
    id: 'core_time_knockback',
    name: 'Lõi Sóng Đẩy Lùi',
    tier: 'gold',
    tierLabel: 'Lõi Vàng',
    shortTag: '+15% đẩy lùi quái ngược đường',
    debuffTag: 'Quái chạy nhanh hơn +8%',
    description: 'Mọi phát bắn có 15% đẩy lùi quái về phía Cổng, nhưng tốc độ di chuyển của quái tăng thêm 8%.',
    effects: { knockbackChance: 0.15, enemySpeedBonus: 0.08 },
  },
  {
    id: 'core_napalm_burn',
    name: 'Lõi Hỏa Diệm Nổ Lan',
    tier: 'gold',
    tierLabel: 'Lõi Vàng',
    shortTag: '+25% vùng nổ & đốt 14 ST/s',
    debuffTag: '−12% tốc bắn toàn trụ',
    description: 'Pháo Nổ & Phun Lửa rộng hơn +25% và đốt thêm 14 ST/s trong 3.5s, nhưng giảm 12% tốc bắn toàn đội.',
    effects: { cannonSplashMult: 0.25, burnBonusDps: 14, fireRateMult: -0.12 },
  },
  {
    id: 'core_bastion_leech',
    name: 'Lõi Sinh Lực Thành Trì',
    tier: 'gold',
    tierLabel: 'Lõi Vàng',
    shortTag: '+2 HP tối đa · Diệt 22 quái hồi 1 HP',
    debuffTag: '−5 Vàng thưởng mỗi câu đúng',
    description: 'Tăng +2 HP tối đa, hồi ngay +2 HP và diệt 22 quái hồi +1 HP, nhưng nhận ít hơn 5 Vàng/câu đúng.',
    effects: { castleMaxHpBonus: 2, castleHeal: 2, killHealEvery: 22, quizGoldFlat: -5 },
  },
  {
    id: 'core_streak_overdrive',
    name: 'Lõi Chuỗi Tri Thức Quá Tải',
    tier: 'gold',
    tierLabel: 'Lõi Vàng',
    shortTag: 'Chuỗi 4+: +30% Tốc bắn & +10g',
    debuffTag: 'Trả lời sai mất 18 Vàng',
    description: 'Giữ chuỗi 4+ tăng +30% tốc bắn & +10 Vàng mỗi câu, nhưng nếu trả lời sai lập tức mất 18 Vàng!',
    effects: { streakBoostFireRate: 0.3, streakBoostQuizGold: 10, wrongGoldPenalty: 18 },
  },

  // --- LÕI KIM CƯƠNG (PRISMATIC) — Sức mạnh cực đại kèm cái giá rất rõ ---
  {
    id: 'core_cluster_detonation',
    name: 'Lõi Bom Chùm Phản Ứng',
    tier: 'prismatic',
    tierLabel: 'Lõi Kim Cương',
    shortTag: '+Quái chết nổ lan 22% HP',
    debuffTag: 'Quái +14% máu · −1 HP Thành',
    description: 'Quái chết phát nổ gây 22% máu tối đa diện rộng, nhưng quái vào sân trâu hơn +14% và giảm 1 HP tối đa Thành.',
    effects: { deathExplosionPct: 0.22, enemyHpBonus: 0.14, castleMaxHpPenalty: 1 },
  },
  {
    id: 'core_multishot_split',
    name: 'Lõi Đa Xạ Phân Tách',
    tier: 'prismatic',
    tierLabel: 'Lõi Kim Cương',
    shortTag: '+Liên Thanh & Băng bắn 2 mục tiêu',
    debuffTag: '−14% sát thương · +12% giá trụ',
    description: 'Súng Liên Thanh & Pháo Băng bắn thêm 1 đạn phụ (65% ST), nhưng giảm 14% sát thương gốc & đắt hơn 12%.',
    effects: { multishotBonus: 1, damageMult: -0.14, costDiscount: -0.12 },
  },
  {
    id: 'core_chrono_domain',
    name: 'Lõi Lãnh Địa Thời Gian',
    tier: 'prismatic',
    tierLabel: 'Lõi Kim Cương',
    shortTag: '+Quái ra cổng −14% tốc & −11% HP',
    debuffTag: '−12% tầm bắn · −6 Vàng/câu đúng',
    description: 'Làm yếu quái ngay tại cổng (−14% tốc & −11% HP), nhưng thu hẹp −12% tầm bắn & −6 Vàng mỗi câu đúng.',
    effects: { chronoSpawnSlow: 0.14, chronoSpawnHpCut: 0.11, rangeMult: -0.12, quizGoldFlat: -6 },
  },
  {
    id: 'core_boss_breaker',
    name: 'Lõi Hủy Diệt Cự Thú',
    tier: 'prismatic',
    tierLabel: 'Lõi Kim Cương',
    shortTag: '+38% ST lên Trùm/Giáp · 20% Chí mạng',
    debuffTag: '−12% tốc bắn · Quái nhanh +10%',
    description: 'Chuyên trị Trùm & Giáp (+38% ST, 20% chí mạng 1.8x), nhưng toàn trụ bắn chậm −12% & quái chạy nhanh +10%.',
    effects: {
      bossDamageBonus: 0.38,
      globalCritChance: 0.2,
      globalCritMult: 1.8,
      fireRateMult: -0.12,
      enemySpeedBonus: 0.1,
    },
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
    wrongGoldPenalty: 0,
    enemySpeedBonus: 0,
    enemyHpBonus: 0,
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
    if (e.damageMult) result.damageMult = Math.max(0.55, result.damageMult + e.damageMult);
    if (e.fireRateMult) result.fireRateMult = Math.max(0.55, result.fireRateMult + e.fireRateMult);
    if (e.rangeMult) result.rangeMult = Math.max(0.65, result.rangeMult + e.rangeMult);
    if (e.quizGoldFlat) result.quizGoldFlat += e.quizGoldFlat;
    if (e.quizResetsCooldown) result.quizResetsCooldown = true;
    if (e.killHealEvery) {
      result.killHealEvery =
        result.killHealEvery === 0 ? e.killHealEvery : Math.min(result.killHealEvery, e.killHealEvery);
    }
    if (e.costDiscount) {
      result.costDiscount = Math.max(-0.45, Math.min(0.45, result.costDiscount + e.costDiscount));
    }
    if (e.streakBoostFireRate) result.streakBoostFireRate += e.streakBoostFireRate;
    if (e.streakBoostQuizGold) result.streakBoostQuizGold += e.streakBoostQuizGold;
    if (e.wrongGoldPenalty) result.wrongGoldPenalty += e.wrongGoldPenalty;
    if (e.enemySpeedBonus) result.enemySpeedBonus += e.enemySpeedBonus;
    if (e.enemyHpBonus) result.enemyHpBonus += e.enemyHpBonus;
    if (e.poisonDps) result.poisonDps += e.poisonDps;
    if (e.armorShredBonus) result.armorShredBonus += e.armorShredBonus;
    if (e.chainLightningChance) {
      result.chainLightningChance = Math.min(0.75, result.chainLightningChance + e.chainLightningChance);
    }
    if (e.freezeChance) result.freezeChance = Math.min(0.65, result.freezeChance + e.freezeChance);
    if (e.executeThreshold) {
      result.executeThreshold = Math.min(0.28, Math.max(result.executeThreshold, e.executeThreshold));
    }
    if (e.deathExplosionPct) result.deathExplosionPct += e.deathExplosionPct;
    if (e.knockbackChance) result.knockbackChance = Math.min(0.4, result.knockbackChance + e.knockbackChance);
    if (e.multishotBonus) result.multishotBonus += e.multishotBonus;
    if (e.bossDamageBonus) result.bossDamageBonus += e.bossDamageBonus;
    if (e.burnBonusDps) result.burnBonusDps += e.burnBonusDps;
    if (e.cannonSplashMult) result.cannonSplashMult += e.cannonSplashMult;
    if (e.chronoSpawnSlow) result.chronoSpawnSlow = Math.min(0.32, result.chronoSpawnSlow + e.chronoSpawnSlow);
    if (e.chronoSpawnHpCut) result.chronoSpawnHpCut = Math.min(0.24, result.chronoSpawnHpCut + e.chronoSpawnHpCut);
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
