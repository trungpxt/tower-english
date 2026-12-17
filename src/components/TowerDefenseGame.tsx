import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpCircle,
  Coins,
  Cpu,
  FastForward,
  Heart,
  Pause,
  Play,
  RefreshCw,
  RotateCcw,
  Shield,
  Star,
  Trash2,
  Trophy,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import {
  computeCoreModifiers,
  getCoreDraftWaves,
  getDiscountedCost,
  rollCoreChoices,
  rollSingleCore,
  type CoreDefinition,
} from '../data/cores.ts';
import {
  CANVAS_HEIGHT,
  CANVAS_WIDTH,
  ENEMY_SPECS,
  STAGES,
  TILE_SIZE,
  TOWER_DEFINITIONS,
} from '../data/stages.ts';
import {
  drawCastle,
  drawEnemySprite,
  drawPortal,
  drawStaticMapLayer,
  drawTowerPad,
  drawTowerSprite,
} from '../game/pixelSprites.ts';
import {
  filterVocabularyForStage,
  generateQuizQuestion,
  type QuizQuestion,
} from '../game/quizEngine.ts';
import { soundFx } from '../game/sound.ts';
import { saveStageResult } from '../services/api.ts';
import type {
  EnemyType,
  PlayerProfile,
  QuizDirection,
  StageConfig,
  TowerType,
  VocabWord,
} from '../types/game.ts';

interface TowerInstance {
  id: string;
  padIndex: number;
  x: number;
  y: number;
  type: TowerType;
  level: 1 | 2 | 3;
  angle: number;
  cooldown: number;
  totalSpent: number;
  spawnPop: number; // 0..1.2 scale bounce when built, upgraded, or energized by Core
}

interface EnemyInstance {
  id: string;
  type: EnemyType;
  x: number;
  y: number;
  pathIndex: number;
  hp: number;
  maxHp: number;
  shield: number;
  maxShield: number;
  hpMultiplier: number;
  speed: number;
  slowTimer: number;
  slowFactor: number;
  freezeTimer: number;
  poisonTimer: number;
  poisonDps: number;
  burnTimer: number;
  burnDps: number;
  shredTimer: number;
  shredBonus: number;
  isBoss: boolean;
  isArmored: boolean;
  armorMult: number;
  enraged: boolean;
  hasted: boolean;
  phaseFlash: number;
  healTimer: number;
  blinkTimer: number;
  hitFlash: number;
  rewardGold: number;
  score: number;
  castleDamage: number;
  animOffset: number;
}

interface ProjectileInstance {
  id: string;
  type: TowerType;
  x: number;
  y: number;
  targetId: string;
  targetX: number;
  targetY: number;
  speed: number;
  damage: number;
  splashRadius?: number;
  slowFactor?: number;
  slowDuration?: number;
  burnDps?: number;
  burnDuration?: number;
  color: string;
}

interface BeamEffect {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color: string;
  jagged?: boolean;
  life: number;
  maxLife: number;
}

interface FlameConeEffect {
  x: number;
  y: number;
  angle: number;
  range: number;
  life: number;
  maxLife: number;
}

interface ShockwaveRing {
  x: number;
  y: number;
  maxRadius: number;
  color: string;
  lineWidth: number;
  life: number;
  maxLife: number;
}

interface ScreenFlash {
  color: string;
  life: number;
  maxLife: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
  maxLife: number;
}

interface FloatingText {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
}

interface SpawnQueueItem {
  enemyType: EnemyType;
  spawnAt: number;
  hpMultiplier: number;
}

interface EngineState {
  time: number;
  gold: number;
  hp: number;
  maxHp: number;
  score: number;
  waveIndex: number; // 0-based active wave, -1 before wave 1 starts
  waveActive: boolean;
  prepTimer: number;
  killsSinceHeal: number;
  shakeTimer: number;
  screenFlash: ScreenFlash | null;
  spawnQueue: SpawnQueueItem[];
  towers: TowerInstance[];
  enemies: EnemyInstance[];
  projectiles: ProjectileInstance[];
  beams: BeamEffect[];
  flameCones: FlameConeEffect[];
  shockwaves: ShockwaveRing[];
  particles: Particle[];
  floatingTexts: FloatingText[];
  status: 'PLAYING' | 'VICTORY' | 'DEFEAT';
}

interface HudSnapshot {
  gold: number;
  hp: number;
  maxHp: number;
  score: number;
  waveNumber: number;
  totalWaves: number;
  waveActive: boolean;
  prepTimer: number;
  towerCount: number;
  status: 'PLAYING' | 'VICTORY' | 'DEFEAT';
}

interface TowerDefenseGameProps {
  stage: StageConfig;
  player: PlayerProfile;
  vocabulary: VocabWord[];
  onExit: () => void;
  onNextStage: (nextStage: StageConfig) => void;
  onPlayerUpdated: (player: PlayerProfile) => void;
}

const TOWER_ORDER: TowerType[] = ['arrow', 'frost', 'cannon', 'laser', 'tesla', 'flame'];
const STREAK_GOLD = [22, 28, 34, 40, 48] as const;

function buildInitialEngineState(stage: StageConfig): EngineState {
  return {
    time: 0,
    gold: stage.startingGold,
    hp: stage.castleHp,
    maxHp: stage.castleHp,
    score: 0,
    waveIndex: -1,
    waveActive: false,
    prepTimer: 15.0,
    killsSinceHeal: 0,
    shakeTimer: 0,
    screenFlash: null,
    spawnQueue: [],
    towers: [],
    enemies: [],
    projectiles: [],
    beams: [],
    flameCones: [],
    shockwaves: [],
    particles: [],
    floatingTexts: [],
    status: 'PLAYING',
  };
}

export const TowerDefenseGame: React.FC<TowerDefenseGameProps> = ({
  stage,
  player,
  vocabulary,
  onExit,
  onNextStage,
  onPlayerUpdated,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const staticLayerRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<EngineState>(buildInitialEngineState(stage));

  const [hud, setHud] = useState<HudSnapshot>(() => ({
    gold: stage.startingGold,
    hp: stage.castleHp,
    maxHp: stage.castleHp,
    score: 0,
    waveNumber: 1,
    totalWaves: stage.waves.length,
    waveActive: false,
    prepTimer: 15,
    towerCount: 0,
    status: 'PLAYING',
  }));

  const [selectedTowerType, setSelectedTowerType] = useState<TowerType>('arrow');
  const [selectedTowerId, setSelectedTowerId] = useState<string | null>(null);
  const [hoveredPadIndex, setHoveredPadIndex] = useState<number | null>(null);
  const [gameSpeed, setGameSpeed] = useState<1 | 2>(1);
  const [isPaused, setIsPaused] = useState(false);
  const [soundOn, setSoundOn] = useState(() => soundFx.isEnabled());
  const [quizDirection, setQuizDirection] = useState<QuizDirection>('vi_to_en');

  // Quiz & telemetry state
  const [streak, setStreak] = useState(0);
  const [maxStreak, setMaxStreak] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const [totalGoldEarned, setTotalGoldEarned] = useState(stage.startingGold);
  const wordResultsRef = useRef<Array<{ wordId: string; correct: boolean }>>([]);
  const recentWordIdsRef = useRef<string[]>([]);
  const savedResultRef = useRef(false);
  const [savingResult, setSavingResult] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const [answeredChoice, setAnsweredChoice] = useState<'A' | 'B' | 'C' | 'D' | null>(null);
  const [answerFeedback, setAnswerFeedback] = useState<{
    isCorrect: boolean;
    goldAwarded: number;
    meaningReveal: string;
  } | null>(null);

  // Roguelike Core / Augment Selection State (Exactly 3 drafts per stage + per-slot reroll)
  const [activeCores, setActiveCores] = useState<CoreDefinition[]>([]);
  const [pendingCoreChoices, setPendingCoreChoices] = useState<CoreDefinition[] | null>(null);
  const [currentDraftNumber, setCurrentDraftNumber] = useState<number>(1);
  const [slotRerolls, setSlotRerolls] = useState<[boolean, boolean, boolean]>([true, true, true]);
  const [actionBanner, setActionBanner] = useState<{
    title: string;
    subtitle: string;
    tone: 'emerald' | 'amber' | 'sky' | 'red';
    key: number;
  } | null>(null);
  const bannerTimerRef = useRef<number | null>(null);
  const seenSpecialTypesRef = useRef<Set<EnemyType>>(new Set());

  const coreDraftWaves = useMemo(
    () => getCoreDraftWaves(stage.waves.length),
    [stage.waves.length]
  );
  const coreMods = useMemo(() => computeCoreModifiers(activeCores), [activeCores]);

  // Refs for RAF loop to read latest React UI controls without restarting RAF
  const speedRef = useRef<1 | 2>(gameSpeed);
  const pausedRef = useRef(isPaused);
  const selectedTowerTypeRef = useRef<TowerType>(selectedTowerType);
  const selectedTowerIdRef = useRef<string | null>(selectedTowerId);
  const hoveredPadIndexRef = useRef<number | null>(hoveredPadIndex);
  const wordMasteryRef = useRef(player.wordMastery);
  const vocabularyRef = useRef(vocabulary);
  const quizDirectionRef = useRef<QuizDirection>(quizDirection);
  const activeCoresRef = useRef<CoreDefinition[]>(activeCores);
  const coreModsRef = useRef(coreMods);
  const pendingCoreRef = useRef<CoreDefinition[] | null>(pendingCoreChoices);
  const streakRef = useRef(streak);

  speedRef.current = gameSpeed;
  pausedRef.current = isPaused;
  selectedTowerTypeRef.current = selectedTowerType;
  selectedTowerIdRef.current = selectedTowerId;
  hoveredPadIndexRef.current = hoveredPadIndex;
  wordMasteryRef.current = player.wordMastery;
  vocabularyRef.current = vocabulary;
  quizDirectionRef.current = quizDirection;
  activeCoresRef.current = activeCores;
  coreModsRef.current = coreMods;
  pendingCoreRef.current = pendingCoreChoices;
  streakRef.current = streak;

  const stagePool = useMemo(
    () => filterVocabularyForStage(vocabulary, stage.topicFilter),
    [vocabulary, stage.topicFilter]
  );
  const stagePoolRef = useRef(stagePool);
  stagePoolRef.current = stagePool;

  const [question, setQuestion] = useState<QuizQuestion>(() =>
    generateQuizQuestion(stagePool, vocabulary, 'vi_to_en', [], player.wordMastery)
  );

  const syncHudFromEngine = useCallback(() => {
    const st = engineRef.current;
    setHud({
      gold: st.gold,
      hp: st.hp,
      maxHp: st.maxHp,
      score: st.score,
      waveNumber: Math.min(stage.waves.length, Math.max(1, st.waveIndex + 1 + (st.waveActive ? 0 : 1))),
      totalWaves: stage.waves.length,
      waveActive: st.waveActive,
      prepTimer: Math.ceil(Math.max(0, st.prepTimer)),
      towerCount: st.towers.length,
      status: st.status,
    });
  }, [stage.waves.length]);

  const spawnFloatingText = useCallback((x: number, y: number, text: string, color: string) => {
    engineRef.current.floatingTexts.push({
      x,
      y,
      text,
      color,
      life: 1.05,
      maxLife: 1.05,
    });
  }, []);

  const spawnParticles = useCallback(
    (x: number, y: number, color: string, count = 8, speed = 85, upwardBias = 0) => {
      for (let i = 0; i < count; i += 1) {
        const angle = Math.random() * Math.PI * 2;
        const mag = speed * (0.35 + Math.random() * 0.75);
        engineRef.current.particles.push({
          x,
          y,
          vx: Math.cos(angle) * mag,
          vy: Math.sin(angle) * mag - upwardBias,
          size: Math.random() > 0.45 ? 4 : 3,
          color,
          life: 0.38 + Math.random() * 0.28,
          maxLife: 0.66,
        });
      }
    },
    []
  );

  const spawnShockwave = useCallback(
    (x: number, y: number, maxRadius: number, color: string, lineWidth = 4, duration = 0.42) => {
      engineRef.current.shockwaves.push({
        x,
        y,
        maxRadius,
        color,
        lineWidth,
        life: duration,
        maxLife: duration,
      });
    },
    []
  );

  const triggerActionBanner = useCallback(
    (title: string, subtitle: string, tone: 'emerald' | 'amber' | 'sky' | 'red', durationMs = 1700) => {
      if (bannerTimerRef.current !== null) {
        window.clearTimeout(bannerTimerRef.current);
      }
      setActionBanner({ title, subtitle, tone, key: Date.now() + Math.random() });
      bannerTimerRef.current = window.setTimeout(() => {
        setActionBanner(null);
        bannerTimerRef.current = null;
      }, durationMs);
    },
    []
  );

  const startNextWave = useCallback(
    (earlyBonus = false) => {
      const st = engineRef.current;
      if (st.status !== 'PLAYING' || st.waveActive) return;
      const nextIdx = st.waveIndex + 1;
      if (nextIdx >= stage.waves.length) return;

      st.waveIndex = nextIdx;
      st.waveActive = true;
      st.prepTimer = 0;

      if (earlyBonus) {
        const bonus = 15;
        st.gold += bonus;
        setTotalGoldEarned((prev) => prev + bonus);
        const portal = stage.path[0];
        spawnFloatingText(
          portal.x * TILE_SIZE + 24,
          portal.y * TILE_SIZE - 12,
          `+${bonus}g Gọi sớm`,
          '#F5B700'
        );
      }

      const wave = stage.waves[nextIdx];
      let cursor = st.time + 0.2;
      const queue: SpawnQueueItem[] = [];
      for (const group of wave.groups) {
        if (group.delayBefore) {
          cursor += group.delayBefore;
        }
        for (let i = 0; i < group.count; i += 1) {
          queue.push({
            enemyType: group.enemyType,
            spawnAt: cursor,
            hpMultiplier: group.hpMultiplier ?? 1,
          });
          cursor += group.interval;
        }
      }
      st.spawnQueue = queue;
      soundFx.playWaveStart();
      syncHudFromEngine();
    },
    [stage.path, stage.waves, spawnFloatingText, syncHudFromEngine]
  );

  // Build static pixel map layer ONLY when switching to a different stage ID
  useEffect(() => {
    const offscreen = document.createElement('canvas');
    offscreen.width = CANVAS_WIDTH;
    offscreen.height = CANVAS_HEIGHT;
    const octx = offscreen.getContext('2d');
    if (octx) {
      octx.imageSmoothingEnabled = false;
      drawStaticMapLayer(octx, stage.biome, stage.path, stage.towerPads);
    }
    staticLayerRef.current = offscreen;

    // Reset full stage state strictly on stage change (never when player JSON finishes saving)
    engineRef.current = buildInitialEngineState(stage);
    savedResultRef.current = false;
    wordResultsRef.current = [];
    recentWordIdsRef.current = [];
    setSelectedTowerId(null);
    setStreak(0);
    setMaxStreak(0);
    setCorrectCount(0);
    setWrongCount(0);
    setTotalGoldEarned(stage.startingGold);
    setAnsweredChoice(null);
    setAnswerFeedback(null);
    setActiveCores([]);
    setPendingCoreChoices(null);
    setCurrentDraftNumber(1);
    setSlotRerolls([true, true, true]);
    setActionBanner(null);
    seenSpecialTypesRef.current = new Set();
    setIsPaused(false);
    setSaveError(null);
    setQuestion(
      generateQuizQuestion(
        stagePoolRef.current,
        vocabularyRef.current,
        quizDirectionRef.current,
        [],
        wordMasteryRef.current
      )
    );
    syncHudFromEngine();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage.id]);

  // Save stage result to Node.js JSON file once game ends
  useEffect(() => {
    if (hud.status === 'PLAYING' || savedResultRef.current) return;
    savedResultRef.current = true;

    const cleared = hud.status === 'VICTORY';
    const hpRatio = hud.hp / Math.max(1, hud.maxHp);
    const stars = cleared ? (hpRatio >= 0.8 ? 3 : hpRatio >= 0.45 ? 2 : 1) : 0;

    if (cleared) {
      soundFx.playVictory();
    } else {
      soundFx.playDefeat();
    }

    setSavingResult(true);
    setSaveError(null);
    void saveStageResult({
      stageId: stage.id,
      cleared,
      stars,
      score: hud.score + (cleared ? hud.hp * 25 : 0),
      hpLeft: hud.hp,
      correctCount,
      wrongCount,
      maxStreak,
      goldEarned: totalGoldEarned,
      wordResults: wordResultsRef.current,
    })
      .then((res) => {
        onPlayerUpdated(res.player);
      })
      .catch((err) => {
        setSaveError(err instanceof Error ? err.message : 'Không thể lưu tiến độ vào file JSON.');
      })
      .finally(() => {
        setSavingResult(false);
      });
  }, [
    hud.status,
    hud.hp,
    hud.maxHp,
    hud.score,
    stage.id,
    correctCount,
    wrongCount,
    maxStreak,
    totalGoldEarned,
    onPlayerUpdated,
  ]);

  // Main 60 FPS Canvas Engine Loop
  useEffect(() => {
    let rafId = 0;
    let lastTs = performance.now();
    let hudTick = 0;

    const pathPoints = stage.path.map((pt) => ({
      x: pt.x * TILE_SIZE + TILE_SIZE / 2,
      y: pt.y * TILE_SIZE + TILE_SIZE / 2,
    }));

    const updateSimulation = (dt: number) => {
      const st = engineRef.current;
      if (st.status !== 'PLAYING') return;

      st.time += dt;

      // Wave preparation countdown
      if (!st.waveActive) {
        if (st.waveIndex + 1 < stage.waves.length) {
          st.prepTimer -= dt;
          if (st.prepTimer <= 0) {
            startNextWave(false);
          }
        }
      }

      // Spawn queued enemies (apply Chrono Spawn Aura + Energy Shields + dramatic Boss/Special alerts)
      const mods = coreModsRef.current;
      while (st.spawnQueue.length > 0 && st.spawnQueue[0].spawnAt <= st.time) {
        const nextSpawn = st.spawnQueue.shift()!;
        const spec = ENEMY_SPECS[nextSpawn.enemyType];
        const isBoss = Boolean(spec.isBoss);
        const baseScaledHp = Math.round(spec.baseHp * nextSpawn.hpMultiplier);
        // Bosses resist half of Chrono Spawn Aura HP cut & slow
        const hpCut = isBoss ? mods.chronoSpawnHpCut * 0.5 : mods.chronoSpawnHpCut;
        const spdCut = isBoss ? mods.chronoSpawnSlow * 0.5 : mods.chronoSpawnSlow;
        const finalHp = Math.max(10, Math.round(baseScaledHp * (1 - hpCut)));
        const finalShield = spec.shieldRatio ? Math.round(finalHp * spec.shieldRatio) : 0;
        const finalSpeed = spec.speed * (1 - spdCut);
        st.enemies.push({
          id: `en_${Math.random().toString(36).slice(2, 9)}`,
          type: spec.type,
          x: pathPoints[0].x,
          y: pathPoints[0].y,
          pathIndex: 1,
          hp: finalHp,
          maxHp: finalHp,
          shield: finalShield,
          maxShield: finalShield,
          hpMultiplier: nextSpawn.hpMultiplier,
          speed: finalSpeed,
          slowTimer: 0,
          slowFactor: 1,
          freezeTimer: 0,
          poisonTimer: 0,
          poisonDps: 0,
          burnTimer: 0,
          burnDps: 0,
          shredTimer: 0,
          shredBonus: 0,
          isBoss,
          isArmored: Boolean(spec.isArmored || isBoss),
          armorMult: spec.armorMult ?? 1,
          enraged: false,
          hasted: false,
          phaseFlash: 0,
          healTimer: spec.healCooldown ? spec.healCooldown * 0.65 : 0,
          blinkTimer: spec.blinkCooldown ? spec.blinkCooldown * 0.75 : 0,
          hitFlash: 0,
          rewardGold: spec.rewardGold,
          score: spec.score,
          castleDamage: spec.castleDamage,
          animOffset: Math.random() * 6,
        });

        if (isBoss) {
          st.shakeTimer = Math.max(st.shakeTimer, 0.28);
          st.screenFlash = { color: 'rgba(239, 68, 68, 0.22)', life: 0.32, maxLife: 0.32 };
          spawnShockwave(pathPoints[0].x, pathPoints[0].y, 96, '#EF4444', 5, 0.55);
          spawnParticles(pathPoints[0].x, pathPoints[0].y, '#EF4444', 22, 145);
          soundFx.playBossAlert();
          triggerActionBanner(
            `⚠ ${spec.name} XUẤT HIỆN!`,
            `HP ${finalHp.toLocaleString('vi-VN')}${finalShield > 0 ? ` + Khiên ${finalShield.toLocaleString('vi-VN')}` : ''} · Cuồng nộ <50% HP`,
            'red',
            2300
          );
        } else if (spec.specialAlert && !seenSpecialTypesRef.current.has(spec.type)) {
          seenSpecialTypesRef.current.add(spec.type);
          spawnShockwave(pathPoints[0].x, pathPoints[0].y, 64, '#38BDF8', 3, 0.42);
          triggerActionBanner(`⚡ QUÁI MỚI: ${spec.name.toUpperCase()}`, spec.specialAlert, 'sky', 2200);
        }
      }

      // Evaluate Overclock Carrier Haste Auras before enemy movement
      const hasteCarriers = st.enemies.filter(
        (e) => ENEMY_SPECS[e.type].hasteRadius && e.freezeTimer <= 0
      );
      for (const enemy of st.enemies) {
        let boosted = false;
        for (const carrier of hasteCarriers) {
          if (carrier.id === enemy.id) continue;
          const r = ENEMY_SPECS[carrier.type].hasteRadius ?? 0;
          if (Math.hypot(enemy.x - carrier.x, enemy.y - carrier.y) <= r) {
            boosted = true;
            break;
          }
        }
        enemy.hasted = boosted;
      }

      // Move enemies along waypoints & tick DoT / Freeze / Armor Shred / Special Abilities
      for (let i = st.enemies.length - 1; i >= 0; i -= 1) {
        const enemy = st.enemies[i];
        if (!enemy) continue;
        const spec = ENEMY_SPECS[enemy.type];
        if (enemy.hitFlash > 0) enemy.hitFlash -= dt;
        if (enemy.phaseFlash > 0) enemy.phaseFlash -= dt;
        if (enemy.slowTimer > 0) {
          enemy.slowTimer -= dt;
          if (enemy.slowTimer <= 0) enemy.slowFactor = 1;
        }
        if (enemy.shredTimer > 0) {
          enemy.shredTimer -= dt;
          if (enemy.shredTimer <= 0) enemy.shredBonus = 0;
        }
        if (enemy.freezeTimer > 0) {
          enemy.freezeTimer -= dt;
        }

        // Tick Poison & Burn DoTs (bypass energy shield slowly or erode shield first)
        let dotDamage = 0;
        if (enemy.poisonTimer > 0) {
          enemy.poisonTimer -= dt;
          dotDamage += enemy.poisonDps * dt;
        }
        if (enemy.burnTimer > 0) {
          enemy.burnTimer -= dt;
          dotDamage += enemy.burnDps * dt;
        }
        if (dotDamage > 0) {
          const mult = enemy.shredTimer > 0 ? 1 + enemy.shredBonus : 1;
          const dmgNow = dotDamage * mult;
          if (enemy.shield > 0) {
            enemy.shield = Math.max(0, enemy.shield - dmgNow);
          } else {
            enemy.hp -= dmgNow;
          }
          if (enemy.hp <= 0) {
            handleEnemyDeath(st, enemy, true);
            continue;
          }
        }

        // Frozen solid enemies cannot move or cast special abilities
        if (enemy.freezeTimer > 0) {
          continue;
        }

        // Medic Drone AoE Repair Pulse
        if (spec.healCooldown && spec.healRadius && spec.healPct) {
          enemy.healTimer -= dt;
          if (enemy.healTimer <= 0) {
            enemy.healTimer = spec.healCooldown;
            spawnShockwave(enemy.x, enemy.y, spec.healRadius, '#10B981', 3, 0.45);
            spawnParticles(enemy.x, enemy.y, '#34D399', 10, 90, 20);
            for (const ally of st.enemies) {
              if (Math.hypot(ally.x - enemy.x, ally.y - enemy.y) <= spec.healRadius) {
                const healFrac = ally.isBoss ? spec.healPct * 0.42 : spec.healPct;
                const healAmt = Math.max(8, Math.round(ally.maxHp * healFrac));
                if (ally.hp < ally.maxHp) {
                  ally.hp = Math.min(ally.maxHp, ally.hp + healAmt);
                  spawnParticles(ally.x, ally.y, '#4ADE80', 4, 55, 25);
                  if (ally.isBoss || ally.id === enemy.id) {
                    spawnFloatingText(ally.x, ally.y - 24, `+${healAmt} HP`, '#34D399');
                  }
                }
              }
            }
          }
        }

        // Glitch Phantom Forward Phase-Blink
        if (spec.blinkCooldown && spec.blinkDistance) {
          enemy.blinkTimer -= dt;
          if (enemy.blinkTimer <= 0) {
            enemy.blinkTimer = spec.blinkCooldown;
            const startX = enemy.x;
            const startY = enemy.y;
            let remaining = spec.blinkDistance;
            let cursorIdx = enemy.pathIndex;
            let cx = enemy.x;
            let cy = enemy.y;
            // Advance along path but stop safely before the castle gate waypoint
            while (remaining > 0 && cursorIdx < pathPoints.length) {
              const pt = pathPoints[cursorIdx];
              const isFinalCastle = cursorIdx === pathPoints.length - 1;
              const bdx = pt.x - cx;
              const bdy = pt.y - cy;
              const bdist = Math.hypot(bdx, bdy);
              const maxAllowed = isFinalCastle ? Math.max(0, bdist - 52) : bdist;
              if (maxAllowed <= 1) break;
              if (remaining >= maxAllowed) {
                cx += (bdx / bdist) * maxAllowed;
                cy += (bdy / bdist) * maxAllowed;
                remaining -= maxAllowed;
                if (isFinalCastle) break;
                cursorIdx += 1;
              } else {
                cx += (bdx / bdist) * remaining;
                cy += (bdy / bdist) * remaining;
                remaining = 0;
              }
            }
            if (Math.hypot(cx - startX, cy - startY) > 12) {
              enemy.x = cx;
              enemy.y = cy;
              enemy.pathIndex = cursorIdx;
              enemy.phaseFlash = 0.28;
              st.beams.push({
                x1: startX,
                y1: startY,
                x2: cx,
                y2: cy,
                color: '#E879F9',
                jagged: true,
                life: 0.22,
                maxLife: 0.22,
              });
              spawnParticles(startX, startY, '#E879F9', 8, 85);
              spawnParticles(cx, cy, '#22D3EE', 8, 95);
            }
          }
        }

        const targetPt = pathPoints[enemy.pathIndex];
        if (!targetPt) {
          // Reached castle
          st.hp = Math.max(0, st.hp - enemy.castleDamage);
          soundFx.playCastleHit();
          spawnParticles(enemy.x, enemy.y, '#EF4444', 12, 110);
          spawnFloatingText(enemy.x, enemy.y - 20, `-${enemy.castleDamage} HP`, '#EF4444');
          st.enemies.splice(i, 1);
          if (st.hp <= 0) {
            st.status = 'DEFEAT';
            syncHudFromEngine();
            return;
          }
          continue;
        }

        const dx = targetPt.x - enemy.x;
        const dy = targetPt.y - enemy.y;
        const dist = Math.hypot(dx, dy);
        const hasteMult = enemy.hasted ? 1.25 : 1;
        const step = enemy.speed * enemy.slowFactor * hasteMult * dt;

        if (dist <= step) {
          enemy.x = targetPt.x;
          enemy.y = targetPt.y;
          enemy.pathIndex += 1;
        } else {
          enemy.x += (dx / dist) * step;
          enemy.y += (dy / dist) * step;
        }
      }

      // Towers target & shoot (with live Core modifiers applied)
      const streakActive = streakRef.current >= 4;
      const effectiveRateMult = mods.fireRateMult + (streakActive ? mods.streakBoostFireRate : 0);

      for (const tower of st.towers) {
        if (tower.cooldown > 0) tower.cooldown -= dt;
        const def = TOWER_DEFINITIONS[tower.type];
        const lvIdx = tower.level - 1;
        const range = Math.round(def.range[lvIdx] * mods.rangeMult);
        const dmg = def.damage[lvIdx] * mods.damageMult;
        const rate = def.fireRate[lvIdx] * effectiveRateMult;

        // Collect all enemies inside range sorted by furthest-along-path
        const inRange: Array<{ enemy: EnemyInstance; progress: number }> = [];
        for (const en of st.enemies) {
          const d = Math.hypot(en.x - tower.x, en.y - tower.y);
          if (d <= range) {
            const progress =
              en.pathIndex * 1000 -
              Math.hypot(
                (pathPoints[en.pathIndex]?.x ?? en.x) - en.x,
                (pathPoints[en.pathIndex]?.y ?? en.y) - en.y
              );
            inRange.push({ enemy: en, progress });
          }
        }

        if (inRange.length === 0) continue;
        inRange.sort((a, b) => b.progress - a.progress);
        const bestEnemy = inRange[0].enemy;

        tower.angle = Math.atan2(bestEnemy.y - tower.y, bestEnemy.x - tower.x);
        if (tower.cooldown <= 0) {
          tower.cooldown = 1 / rate;
          soundFx.playShoot(tower.type);

          const isCrit = mods.globalCritChance > 0 && Math.random() < mods.globalCritChance;
          const finalDmg = Math.round(isCrit ? dmg * mods.globalCritMult : dmg);

          if (tower.type === 'laser') {
            st.beams.push({
              x1: tower.x + Math.cos(tower.angle) * 16,
              y1: tower.y + Math.sin(tower.angle) * 16,
              x2: bestEnemy.x,
              y2: bestEnemy.y,
              color: isCrit ? '#F5B700' : '#C084FC',
              life: 0.15,
              maxLife: 0.15,
            });
            if (isCrit) {
              spawnFloatingText(bestEnemy.x, bestEnemy.y - 24, `CRIT ${finalDmg}!`, '#F5B700');
            }
            applyDamageToEnemy(st, bestEnemy, finalDmg, { sourceType: 'laser', allowChain: true });
          } else if (tower.type === 'tesla') {
            // Instant chaining lightning arc across 3–5 targets
            const maxTargets = def.chainTargets?.[lvIdx] ?? 3;
            const visited = new Set<string>([bestEnemy.id]);
            let prevX = tower.x + Math.cos(tower.angle) * 14;
            let prevY = tower.y + Math.sin(tower.angle) * 14;
            let currTarget: EnemyInstance | null = bestEnemy;
            let hopDmg = finalDmg;

            for (let hop = 0; hop < maxTargets && currTarget; hop += 1) {
              const targetNow = currTarget;
              st.beams.push({
                x1: prevX,
                y1: prevY,
                x2: targetNow.x,
                y2: targetNow.y,
                color: isCrit ? '#F5B700' : '#22D3EE',
                jagged: true,
                life: 0.16,
                maxLife: 0.16,
              });
              spawnParticles(targetNow.x, targetNow.y, '#67E8F9', 5, 80);
              const nextOriginX = targetNow.x;
              const nextOriginY = targetNow.y;
              applyDamageToEnemy(st, targetNow, Math.round(hopDmg), {
                sourceType: 'tesla',
                allowChain: hop === 0,
              });

              // Find closest unvisited enemy within 135px for next jump
              let nextBest: EnemyInstance | null = null;
              let nextDist = 135;
              for (const cand of st.enemies) {
                if (visited.has(cand.id)) continue;
                const d = Math.hypot(cand.x - nextOriginX, cand.y - nextOriginY);
                if (d < nextDist) {
                  nextDist = d;
                  nextBest = cand;
                }
              }
              if (nextBest) visited.add(nextBest.id);
              prevX = nextOriginX;
              prevY = nextOriginY;
              currTarget = nextBest;
              hopDmg *= 0.85;
            }
          } else if (tower.type === 'flame') {
            // Short-range fire cone blast + burning DoT
            const coneRange = range;
            st.flameCones.push({
              x: tower.x + Math.cos(tower.angle) * 15,
              y: tower.y + Math.sin(tower.angle) * 15,
              angle: tower.angle,
              range: coneRange,
              life: 0.2,
              maxLife: 0.2,
            });
            const coneSpread = 0.42;
            const totalBurnDps = (def.burnDps?.[lvIdx] ?? 6) + mods.burnBonusDps;
            const burnDur = def.burnDuration ?? 2.4;
            const targetsInCone = st.enemies.filter((cand) => {
              const dist = Math.hypot(cand.x - tower.x, cand.y - tower.y);
              if (dist > coneRange) return false;
              const ang = Math.atan2(cand.y - tower.y, cand.x - tower.x);
              let diff = ang - tower.angle;
              while (diff > Math.PI) diff -= Math.PI * 2;
              while (diff < -Math.PI) diff += Math.PI * 2;
              return Math.abs(diff) <= coneSpread;
            });
            for (const cand of targetsInCone) {
              applyDamageToEnemy(st, cand, finalDmg, {
                sourceType: 'flame',
                burnDps: totalBurnDps,
                burnDuration: burnDur,
                allowChain: true,
              });
            }
            spawnParticles(
              tower.x + Math.cos(tower.angle) * 32,
              tower.y + Math.sin(tower.angle) * 32,
              '#F97316',
              7,
              110
            );
          } else {
            // Projectile turrets: arrow, frost, cannon
            const effSplash =
              def.splashRadius !== undefined
                ? Math.round(def.splashRadius * mods.cannonSplashMult)
                : undefined;
            const cannonBurnDps =
              tower.type === 'cannon' && mods.burnBonusDps > 0 ? mods.burnBonusDps : undefined;

            const fireProjectile = (targetEn: EnemyInstance, projDmg: number) => {
              st.projectiles.push({
                id: `pr_${Math.random().toString(36).slice(2, 9)}`,
                type: tower.type,
                x: tower.x + Math.cos(tower.angle) * 14,
                y: tower.y + Math.sin(tower.angle) * 14,
                targetId: targetEn.id,
                targetX: targetEn.x,
                targetY: targetEn.y,
                speed: tower.type === 'cannon' ? 310 : tower.type === 'frost' ? 390 : 480,
                damage: projDmg,
                splashRadius: effSplash,
                slowFactor: def.slowFactor,
                slowDuration: def.slowDuration,
                burnDps: cannonBurnDps,
                burnDuration: cannonBurnDps ? 3.5 : undefined,
                color: isCrit ? '#F5B700' : def.accentColor,
              });
            };

            fireProjectile(bestEnemy, finalDmg);

            // Multishot Core for Rapid & Frost turrets
            if ((tower.type === 'arrow' || tower.type === 'frost') && mods.multishotBonus > 0) {
              for (let m = 1; m <= mods.multishotBonus && m < inRange.length; m += 1) {
                fireProjectile(inRange[m].enemy, Math.max(1, Math.round(finalDmg * 0.65)));
              }
            }
          }
        }
      }

      // Move projectiles & resolve hits
      for (let i = st.projectiles.length - 1; i >= 0; i -= 1) {
        const proj = st.projectiles[i];
        const target = st.enemies.find((e) => e.id === proj.targetId);
        if (target) {
          proj.targetX = target.x;
          proj.targetY = target.y;
        }
        const dx = proj.targetX - proj.x;
        const dy = proj.targetY - proj.y;
        const dist = Math.hypot(dx, dy);
        const step = proj.speed * dt;

        if (dist <= step + 8) {
          if (proj.splashRadius) {
            spawnParticles(proj.targetX, proj.targetY, '#FB923C', 14, 130);
            const splashTargets = st.enemies.filter(
              (cand) => Math.hypot(cand.x - proj.targetX, cand.y - proj.targetY) <= proj.splashRadius!
            );
            for (const candidate of splashTargets) {
              const hitDmg =
                candidate.id === proj.targetId
                  ? proj.damage
                  : Math.max(1, Math.round(proj.damage * 0.55));
              applyDamageToEnemy(st, candidate, hitDmg, {
                sourceType: proj.type,
                slowFactor: proj.slowFactor,
                slowDuration: proj.slowDuration,
                burnDps: proj.burnDps,
                burnDuration: proj.burnDuration,
                allowChain: true,
              });
            }
          } else if (target) {
            applyDamageToEnemy(st, target, proj.damage, {
              sourceType: proj.type,
              slowFactor: proj.slowFactor,
              slowDuration: proj.slowDuration,
              burnDps: proj.burnDps,
              burnDuration: proj.burnDuration,
              allowChain: true,
            });
          }
          st.projectiles.splice(i, 1);
        } else {
          proj.x += (dx / dist) * step;
          proj.y += (dy / dist) * step;
        }
      }

      // Update shockwaves, screen flash, screen shake, tower pop, beams, flame cones, particles & texts
      if (st.shakeTimer > 0) st.shakeTimer = Math.max(0, st.shakeTimer - dt);
      if (st.screenFlash) {
        st.screenFlash.life -= dt;
        if (st.screenFlash.life <= 0) st.screenFlash = null;
      }
      for (const tw of st.towers) {
        if (tw.spawnPop > 0) {
          tw.spawnPop = Math.max(0, tw.spawnPop - dt * 3.8);
        }
      }

      for (let i = st.shockwaves.length - 1; i >= 0; i -= 1) {
        st.shockwaves[i].life -= dt;
        if (st.shockwaves[i].life <= 0) st.shockwaves.splice(i, 1);
      }

      for (let i = st.beams.length - 1; i >= 0; i -= 1) {
        st.beams[i].life -= dt;
        if (st.beams[i].life <= 0) st.beams.splice(i, 1);
      }

      for (let i = st.flameCones.length - 1; i >= 0; i -= 1) {
        st.flameCones[i].life -= dt;
        if (st.flameCones[i].life <= 0) st.flameCones.splice(i, 1);
      }

      for (let i = st.particles.length - 1; i >= 0; i -= 1) {
        const p = st.particles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.life -= dt;
        if (p.life <= 0) st.particles.splice(i, 1);
      }

      for (let i = st.floatingTexts.length - 1; i >= 0; i -= 1) {
        const ft = st.floatingTexts[i];
        ft.y -= 28 * dt;
        ft.life -= dt;
        if (ft.life <= 0) st.floatingTexts.splice(i, 1);
      }

      // Check wave clear or stage victory
      if (st.waveActive && st.spawnQueue.length === 0 && st.enemies.length === 0) {
        const finishedWave = stage.waves[st.waveIndex];
        st.waveActive = false;
        if (finishedWave) {
          st.gold += finishedWave.clearBonus;
          st.score += finishedWave.clearBonus * 2;
          setTotalGoldEarned((prev) => prev + finishedWave.clearBonus);
          spawnFloatingText(
            CANVAS_WIDTH / 2,
            84,
            `Xong Đợt ${finishedWave.waveNumber}! +${finishedWave.clearBonus} Vàng`,
            '#22C55E'
          );
        }

        if (st.waveIndex >= stage.waves.length - 1) {
          st.status = 'VICTORY';
          syncHudFromEngine();
        } else {
          st.prepTimer = 10.0;
          // Trigger EXACTLY 3 Core Drafts per stage at spaced wave milestones
          if (finishedWave && activeCoresRef.current.length < 3) {
            const draftIdx = coreDraftWaves.indexOf(finishedWave.waveNumber);
            if (draftIdx !== -1) {
              const draftNum = draftIdx + 1;
              const choices = rollCoreChoices(
                activeCoresRef.current.map((c) => c.id),
                draftNum
              );
              setPendingCoreChoices(choices);
              setCurrentDraftNumber(draftNum);
              setSlotRerolls([true, true, true]);
            }
          }
          syncHudFromEngine();
        }
      }
    };

    const handleEnemyDeath = (
      st: EngineState,
      enemy: EnemyInstance,
      allowDeathExplosion: boolean
    ) => {
      const idx = st.enemies.indexOf(enemy);
      if (idx === -1) return;
      st.enemies.splice(idx, 1);

      const mods = coreModsRef.current;
      const killGold = enemy.rewardGold;
      st.gold += killGold;
      st.score += enemy.score;
      setTotalGoldEarned((prev) => prev + killGold);
      soundFx.playEnemyKill();
      spawnParticles(enemy.x, enemy.y, '#F5B700', 10, 105);
      spawnFloatingText(enemy.x, enemy.y - 12, `+${killGold}g`, '#F5B700');

      // Bastion Leech Core: heal +1 HP every N kills
      if (mods.killHealEvery > 0) {
        st.killsSinceHeal += 1;
        if (st.killsSinceHeal >= mods.killHealEvery) {
          st.killsSinceHeal = 0;
          if (st.hp < st.maxHp) {
            st.hp = Math.min(st.maxHp, st.hp + 1);
            spawnFloatingText(enemy.x, enemy.y - 28, '+1 HP Thành!', '#22C55E');
          }
        }
      }

      // Virus Splitter on-death splitting mechanic
      const deadSpec = ENEMY_SPECS[enemy.type];
      if (deadSpec.splitInto && deadSpec.splitCount) {
        const childSpec = ENEMY_SPECS[deadSpec.splitInto];
        const childHp = Math.max(
          14,
          Math.round(childSpec.baseHp * enemy.hpMultiplier * (1 - mods.chronoSpawnHpCut))
        );
        const childSpeed = childSpec.speed * (1 - mods.chronoSpawnSlow);
        spawnShockwave(enemy.x, enemy.y, 44, '#84CC16', 3, 0.34);
        spawnParticles(enemy.x, enemy.y, '#A3E635', 14, 115);
        spawnFloatingText(enemy.x, enemy.y - 24, 'PHÂN BÀO!', '#BEF264');
        for (let sIdx = 0; sIdx < deadSpec.splitCount; sIdx += 1) {
          const offsetAngle = (sIdx / deadSpec.splitCount) * Math.PI * 2 + 0.4;
          st.enemies.push({
            id: `en_${Math.random().toString(36).slice(2, 9)}`,
            type: childSpec.type,
            x: enemy.x + Math.cos(offsetAngle) * 10,
            y: enemy.y + Math.sin(offsetAngle) * 10,
            pathIndex: enemy.pathIndex,
            hp: childHp,
            maxHp: childHp,
            shield: 0,
            maxShield: 0,
            hpMultiplier: enemy.hpMultiplier,
            speed: childSpeed,
            slowTimer: 0,
            slowFactor: 1,
            freezeTimer: 0,
            poisonTimer: 0,
            poisonDps: 0,
            burnTimer: 0,
            burnDps: 0,
            shredTimer: 0,
            shredBonus: 0,
            isBoss: false,
            isArmored: false,
            armorMult: 1,
            enraged: false,
            hasted: false,
            phaseFlash: 0,
            healTimer: 0,
            blinkTimer: 0,
            hitFlash: 0.12,
            rewardGold: childSpec.rewardGold,
            score: childSpec.score,
            castleDamage: childSpec.castleDamage,
            animOffset: Math.random() * 6,
          });
        }
      }

      // Cluster Death Explosion Core
      if (allowDeathExplosion && mods.deathExplosionPct > 0) {
        const boomDmg = Math.max(8, Math.round(enemy.maxHp * mods.deathExplosionPct));
        spawnParticles(enemy.x, enemy.y, '#F97316', 18, 150);
        const nearby = st.enemies.filter(
          (other) => Math.hypot(other.x - enemy.x, other.y - enemy.y) <= 84
        );
        for (const other of nearby) {
          applyDamageToEnemy(st, other, boomDmg, {
            allowChain: false,
            allowDeathExplosion: false,
          });
        }
      }
    };

    const applyDamageToEnemy = (
      st: EngineState,
      enemy: EnemyInstance,
      damage: number,
      opts?: {
        sourceType?: TowerType;
        slowFactor?: number;
        slowDuration?: number;
        burnDps?: number;
        burnDuration?: number;
        allowChain?: boolean;
        allowDeathExplosion?: boolean;
      }
    ) => {
      if (st.enemies.indexOf(enemy) === -1) return;
      const mods = coreModsRef.current;

      // Apply passive armor (Bosses & Overclock Carriers), Armor Shred & Boss Breaker multipliers
      let effDamage = damage;
      if (enemy.shredTimer > 0) {
        effDamage *= 1 + enemy.shredBonus;
      }
      if (mods.bossDamageBonus > 0 && enemy.isArmored) {
        effDamage *= 1 + mods.bossDamageBonus;
      }

      // Energy Shield absorbs damage first (Laser & Tesla deal +35% bonus shield shred)
      let finalHit = Math.max(1, Math.round(effDamage));
      if (enemy.shield > 0) {
        const shieldDmgMult =
          opts?.sourceType === 'laser' || opts?.sourceType === 'tesla' ? 1.35 : 1;
        const shieldDmg = Math.max(1, Math.round(effDamage * shieldDmgMult));
        if (enemy.shield > shieldDmg) {
          enemy.shield -= shieldDmg;
          finalHit = shieldDmg;
        } else {
          const overflow = Math.max(0, shieldDmg - enemy.shield);
          enemy.shield = 0;
          spawnShockwave(enemy.x, enemy.y, 44, '#38BDF8', 3, 0.34);
          spawnParticles(enemy.x, enemy.y, '#7DD3FC', 14, 120);
          spawnFloatingText(enemy.x, enemy.y - 28, 'VỠ KHIÊN!', '#38BDF8');
          const hpOverflow = Math.round(overflow * enemy.armorMult);
          enemy.hp -= hpOverflow;
          finalHit = shieldDmg;
        }
      } else {
        finalHit = Math.max(1, Math.round(effDamage * enemy.armorMult));
        enemy.hp -= finalHit;
      }
      enemy.hitFlash = 0.08;

      // Boss Enrage Phase (< 50% HP): shockwave + speed surge (+ AI Overlord summons 3 virus_mini!)
      if (enemy.isBoss && !enemy.enraged && enemy.hp > 0 && enemy.hp <= enemy.maxHp * 0.5) {
        enemy.enraged = true;
        enemy.speed *= 1.28;
        st.shakeTimer = Math.max(st.shakeTimer, 0.24);
        st.screenFlash = { color: 'rgba(239, 68, 68, 0.18)', life: 0.28, maxLife: 0.28 };
        spawnShockwave(enemy.x, enemy.y, 88, '#EF4444', 5, 0.5);
        spawnParticles(enemy.x, enemy.y, '#F97316', 24, 155);
        soundFx.playBossAlert();
        spawnFloatingText(enemy.x, enemy.y - 36, 'TRÙM CUỒNG NỘ!', '#EF4444');
        triggerActionBanner(
          '🔥 TRÙM CUỒNG NỘ!',
          enemy.type === 'ai_overlord'
            ? 'Tốc độ +28% & triệu hồi bầy Mầm Virus hộ tống!'
            : 'Tốc độ tiến công tăng mạnh +28%!',
          'red',
          1900
        );
        if (enemy.type === 'ai_overlord') {
          const miniSpec = ENEMY_SPECS.virus_mini;
          const miniHp = Math.round(miniSpec.baseHp * enemy.hpMultiplier * 1.35);
          spawnShockwave(enemy.x, enemy.y, 110, '#A855F7', 4, 0.48);
          for (let k = 0; k < 3; k += 1) {
            const ang = (k / 3) * Math.PI * 2;
            st.enemies.push({
              id: `en_${Math.random().toString(36).slice(2, 9)}`,
              type: 'virus_mini',
              x: enemy.x + Math.cos(ang) * 18,
              y: enemy.y + Math.sin(ang) * 18,
              pathIndex: enemy.pathIndex,
              hp: miniHp,
              maxHp: miniHp,
              shield: 0,
              maxShield: 0,
              hpMultiplier: enemy.hpMultiplier,
              speed: miniSpec.speed,
              slowTimer: 0,
              slowFactor: 1,
              freezeTimer: 0,
              poisonTimer: 0,
              poisonDps: 0,
              burnTimer: 0,
              burnDps: 0,
              shredTimer: 0,
              shredBonus: 0,
              isBoss: false,
              isArmored: false,
              armorMult: 1,
              enraged: false,
              hasted: false,
              phaseFlash: 0,
              healTimer: 0,
              blinkTimer: 0,
              hitFlash: 0.12,
              rewardGold: miniSpec.rewardGold,
              score: miniSpec.score,
              castleDamage: miniSpec.castleDamage,
              animOffset: Math.random() * 6,
            });
          }
        }
      }

      // Apply Slow & Deep Freeze (Energy Shield grants CC immunity; Bosses have CC resistance)
      if (opts?.slowFactor && opts?.slowDuration && enemy.shield <= 0) {
        const cappedSlow = enemy.isBoss ? Math.max(0.75, opts.slowFactor) : opts.slowFactor;
        const cappedDur = enemy.isBoss ? opts.slowDuration * 0.65 : opts.slowDuration;
        enemy.slowFactor = Math.min(enemy.slowFactor, cappedSlow);
        enemy.slowTimer = Math.max(enemy.slowTimer, cappedDur);
        if (opts.sourceType === 'frost' && mods.freezeChance > 0 && Math.random() < mods.freezeChance) {
          const freezeDur = enemy.isBoss ? 0.6 : 1.3;
          enemy.freezeTimer = Math.max(enemy.freezeTimer, freezeDur);
          spawnFloatingText(enemy.x, enemy.y - 24, 'ĐÓNG BĂNG!', '#7DD3FC');
        }
      }

      // Apply Armor Shred Core
      if (mods.armorShredBonus > 0) {
        enemy.shredTimer = Math.max(enemy.shredTimer, 3.0);
        enemy.shredBonus = Math.max(enemy.shredBonus, mods.armorShredBonus);
      }

      // Apply Poison Core
      if (mods.poisonDps > 0) {
        enemy.poisonTimer = Math.max(enemy.poisonTimer, 3.5);
        enemy.poisonDps = Math.max(enemy.poisonDps, mods.poisonDps);
      }

      // Apply Burn DoT (Flame turret or Napalm Core)
      if (opts?.burnDps && opts?.burnDuration) {
        enemy.burnTimer = Math.max(enemy.burnTimer, opts.burnDuration);
        enemy.burnDps = Math.max(enemy.burnDps, opts.burnDps);
      }

      // Apply Knockback Core
      if (opts?.allowChain && mods.knockbackChance > 0 && Math.random() < mods.knockbackChance) {
        const prevPt = pathPoints[Math.max(0, enemy.pathIndex - 1)];
        const bdx = prevPt.x - enemy.x;
        const bdy = prevPt.y - enemy.y;
        const bdist = Math.hypot(bdx, bdy);
        const pushDist = enemy.isBoss ? 8 : 22;
        if (bdist > 2) {
          const move = Math.min(pushDist, bdist);
          enemy.x += (bdx / bdist) * move;
          enemy.y += (bdy / bdist) * move;
        }
      }

      // Apply Chain Lightning Core (jumps to up to 2 nearby enemies)
      if (
        opts?.allowChain &&
        mods.chainLightningChance > 0 &&
        Math.random() < mods.chainLightningChance
      ) {
        const arcDmg = Math.max(4, Math.round(finalHit * 0.55));
        const targets = st.enemies
          .filter((c) => c.id !== enemy.id && Math.hypot(c.x - enemy.x, c.y - enemy.y) <= 120)
          .slice(0, 2);
        for (const arcTarget of targets) {
          st.beams.push({
            x1: enemy.x,
            y1: enemy.y,
            x2: arcTarget.x,
            y2: arcTarget.y,
            color: '#38BDF8',
            jagged: true,
            life: 0.14,
            maxLife: 0.14,
          });
          applyDamageToEnemy(st, arcTarget, arcDmg, { allowChain: false });
        }
      }

      spawnParticles(
        enemy.x,
        enemy.y,
        opts?.slowFactor ? '#7DD3FC' : opts?.burnDps ? '#FB923C' : '#FEF08A',
        4,
        65
      );

      // Executioner Core check (half threshold on bosses)
      if (enemy.hp > 0 && mods.executeThreshold > 0) {
        const thresh = enemy.isBoss ? mods.executeThreshold * 0.45 : mods.executeThreshold;
        if (enemy.hp / enemy.maxHp <= thresh) {
          enemy.hp = 0;
          spawnFloatingText(enemy.x, enemy.y - 26, 'KẾT LIỄU!', '#EF4444');
        }
      }

      if (enemy.hp <= 0) {
        handleEnemyDeath(st, enemy, opts?.allowDeathExplosion ?? true);
      }
    };

    const renderFrame = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.imageSmoothingEnabled = false;

      const st = engineRef.current;
      ctx.save();
      if (st.shakeTimer > 0) {
        const mag = Math.min(5, st.shakeTimer * 18);
        ctx.translate(
          Math.round((Math.random() - 0.5) * mag * 2),
          Math.round((Math.random() - 0.5) * mag * 2)
        );
      }

      if (staticLayerRef.current) {
        ctx.drawImage(staticLayerRef.current, 0, 0);
      } else {
        ctx.fillStyle = '#131B24';
        ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
      }

      // Draw empty tower pads
      const mods = coreModsRef.current;
      const activeType = selectedTowerTypeRef.current;
      const activeBuildCost = getDiscountedCost(TOWER_DEFINITIONS[activeType].cost, mods.costDiscount);
      const canAfford = st.gold >= activeBuildCost;
      const occupiedPads = new Set(st.towers.map((t) => t.padIndex));

      stage.towerPads.forEach((pad, idx) => {
        if (!occupiedPads.has(idx)) {
          const isHovered = hoveredPadIndexRef.current === idx;
          drawTowerPad(ctx, pad, isHovered, canAfford);
          if (isHovered) {
            const cx = pad.x * TILE_SIZE + TILE_SIZE / 2;
            const cy = pad.y * TILE_SIZE + TILE_SIZE / 2;
            ctx.save();
            ctx.beginPath();
            ctx.arc(cx, cy, Math.round(TOWER_DEFINITIONS[activeType].range[0] * mods.rangeMult), 0, Math.PI * 2);
            ctx.fillStyle = canAfford ? 'rgba(34, 197, 94, 0.11)' : 'rgba(239, 68, 68, 0.11)';
            ctx.fill();
            ctx.strokeStyle = canAfford ? 'rgba(34, 197, 94, 0.7)' : 'rgba(239, 68, 68, 0.7)';
            ctx.lineWidth = 2;
            ctx.setLineDash([5, 4]);
            ctx.stroke();
            ctx.restore();
          }
        }
      });

      // Draw portal & castle
      drawPortal(ctx, stage.path[0], st.time);
      drawCastle(ctx, stage.path[stage.path.length - 1], st.hp, st.maxHp, st.time);

      // Draw flame cones below enemies/towers
      for (const cone of st.flameCones) {
        ctx.save();
        ctx.translate(cone.x, cone.y);
        ctx.rotate(cone.angle);
        const alpha = Math.max(0, cone.life / cone.maxLife);
        ctx.globalAlpha = alpha * 0.65;
        ctx.fillStyle = '#F97316';
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, cone.range, -0.38, 0.38);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#FEF08A';
        ctx.globalAlpha = alpha * 0.8;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, cone.range * 0.58, -0.2, 0.2);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      // Draw placed towers (with crisp scale bounce on buy / upgrade / Core boost)
      for (const tower of st.towers) {
        const def = TOWER_DEFINITIONS[tower.type];
        const popScale = tower.spawnPop > 0 ? 1 + Math.sin(tower.spawnPop * Math.PI) * 0.26 : 1;
        ctx.save();
        if (popScale !== 1) {
          ctx.translate(tower.x, tower.y);
          ctx.scale(popScale, popScale);
          ctx.translate(-tower.x, -tower.y);
        }
        drawTowerSprite(
          ctx,
          tower.x,
          tower.y,
          tower.type,
          tower.level,
          tower.angle,
          tower.id === selectedTowerIdRef.current,
          Math.round(def.range[tower.level - 1] * mods.rangeMult)
        );
        ctx.restore();

        // Crisp green pixel upward chevron when tower has enough gold to upgrade
        const nextUpgradeCost =
          tower.level < 3
            ? getDiscountedCost(def.upgradeCosts[tower.level - 1], mods.costDiscount)
            : Infinity;
        if (tower.level < 3 && st.gold >= nextUpgradeCost) {
          const bounce = Math.round(Math.sin(st.time * 6) * 1.5);
          const bx = Math.round(tower.x + 12);
          const by = Math.round(tower.y - 20 + bounce);
          ctx.fillStyle = '#052E16';
          ctx.fillRect(bx - 1, by - 1, 10, 10);
          ctx.fillStyle = '#22C55E';
          ctx.fillRect(bx, by, 8, 8);
          ctx.fillStyle = '#F0FDF4';
          ctx.fillRect(bx + 3, by + 1, 2, 2);
          ctx.fillRect(bx + 2, by + 3, 4, 2);
          ctx.fillRect(bx + 1, by + 5, 6, 2);
        }
      }

      // Draw enemies sorted by y for clean pixel depth (plus Enraged Boss & Overclock Haste auras)
      const sortedEnemies = [...st.enemies].sort((a, b) => a.y - b.y);
      for (const en of sortedEnemies) {
        const hasteRadius = ENEMY_SPECS[en.type].hasteRadius;
        if (hasteRadius && en.freezeTimer <= 0) {
          const pulse = hasteRadius - 6 + Math.sin(st.time * 6) * 4;
          ctx.save();
          ctx.strokeStyle = 'rgba(245, 183, 0, 0.42)';
          ctx.fillStyle = 'rgba(245, 183, 0, 0.06)';
          ctx.lineWidth = 2;
          ctx.setLineDash([6, 4]);
          ctx.beginPath();
          ctx.arc(en.x, en.y, pulse, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }
        if (en.isBoss && en.enraged) {
          const pulse = 28 + Math.sin(st.time * 12) * 4;
          ctx.save();
          ctx.strokeStyle = 'rgba(239, 68, 68, 0.85)';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(en.x, en.y, pulse, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
        drawEnemySprite(
          ctx,
          en.x,
          en.y,
          en.type,
          en.hp,
          en.maxHp,
          st.time + en.animOffset,
          en.slowTimer > 0,
          en.hitFlash,
          {
            frozen: en.freezeTimer > 0,
            poisoned: en.poisonTimer > 0,
            burning: en.burnTimer > 0,
            shredded: en.shredTimer > 0,
            shield: en.shield,
            maxShield: en.maxShield,
            hasted: en.hasted,
            phasing: en.phaseFlash > 0,
          }
        );
      }

      // Draw expanding shockwave rings (Buy, Upgrade, Core activation, Boss entrance/enrage)
      for (const ring of st.shockwaves) {
        const progress = 1 - Math.max(0, ring.life / ring.maxLife);
        const radius = Math.max(4, ring.maxRadius * progress);
        ctx.save();
        ctx.globalAlpha = Math.max(0, (1 - progress) * 0.92);
        ctx.strokeStyle = ring.color;
        ctx.lineWidth = Math.max(1.5, ring.lineWidth * (1 - progress * 0.5));
        ctx.beginPath();
        ctx.arc(ring.x, ring.y, radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Draw laser & jagged Tesla/Chain Lightning beams
      for (const beam of st.beams) {
        ctx.save();
        ctx.globalAlpha = beam.life / beam.maxLife;
        ctx.beginPath();
        ctx.moveTo(beam.x1, beam.y1);
        if (beam.jagged) {
          const mx1 = beam.x1 + (beam.x2 - beam.x1) * 0.33 + (Math.random() - 0.5) * 14;
          const my1 = beam.y1 + (beam.y2 - beam.y1) * 0.33 + (Math.random() - 0.5) * 14;
          const mx2 = beam.x1 + (beam.x2 - beam.x1) * 0.66 + (Math.random() - 0.5) * 14;
          const my2 = beam.y1 + (beam.y2 - beam.y1) * 0.66 + (Math.random() - 0.5) * 14;
          ctx.lineTo(mx1, my1);
          ctx.lineTo(mx2, my2);
        }
        ctx.lineTo(beam.x2, beam.y2);
        ctx.strokeStyle = beam.jagged ? '#E0F2FE' : '#F5D0FE';
        ctx.lineWidth = beam.jagged ? 4 : 5;
        ctx.stroke();
        ctx.strokeStyle = beam.color;
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();
      }

      // Draw pixel projectiles
      for (const proj of st.projectiles) {
        const size = proj.type === 'cannon' ? 8 : 6;
        ctx.fillStyle = '#090F17';
        ctx.fillRect(Math.round(proj.x - size / 2 - 1), Math.round(proj.y - size / 2 - 1), size + 2, size + 2);
        ctx.fillStyle = proj.color;
        ctx.fillRect(Math.round(proj.x - size / 2), Math.round(proj.y - size / 2), size, size);
      }

      // Draw particles
      for (const p of st.particles) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
        ctx.fillStyle = p.color;
        ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
        ctx.restore();
      }

      // Draw floating pixel texts
      ctx.font = '700 13px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      for (const ft of st.floatingTexts) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, ft.life / (ft.maxLife * 0.6)));
        ctx.fillStyle = '#070B11';
        ctx.fillText(ft.text, Math.round(ft.x) + 1, Math.round(ft.y) + 1);
        ctx.fillStyle = ft.color;
        ctx.fillText(ft.text, Math.round(ft.x), Math.round(ft.y));
        ctx.restore();
      }

      ctx.restore();

      // Draw subtle full-canvas flash overlay (Upgrade / Core / Boss spawn)
      if (st.screenFlash) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, st.screenFlash.life / st.screenFlash.maxLife);
        ctx.fillStyle = st.screenFlash.color;
        ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
        ctx.restore();
      }
    };

    const tick = (now: number) => {
      const rawDt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;

      if (!pausedRef.current && !pendingCoreRef.current) {
        updateSimulation(rawDt * speedRef.current);
      } else {
        // Still animate buy/upgrade/core VFX smoothly even while paused!
        const st = engineRef.current;
        if (st.shakeTimer > 0) st.shakeTimer = Math.max(0, st.shakeTimer - rawDt);
        if (st.screenFlash) {
          st.screenFlash.life -= rawDt;
          if (st.screenFlash.life <= 0) st.screenFlash = null;
        }
        for (const tw of st.towers) {
          if (tw.spawnPop > 0) tw.spawnPop = Math.max(0, tw.spawnPop - rawDt * 3.8);
        }
        for (let i = st.shockwaves.length - 1; i >= 0; i -= 1) {
          st.shockwaves[i].life -= rawDt;
          if (st.shockwaves[i].life <= 0) st.shockwaves.splice(i, 1);
        }
        for (let i = st.particles.length - 1; i >= 0; i -= 1) {
          const p = st.particles[i];
          p.x += p.vx * rawDt;
          p.y += p.vy * rawDt;
          p.life -= rawDt;
          if (p.life <= 0) st.particles.splice(i, 1);
        }
        for (let i = st.floatingTexts.length - 1; i >= 0; i -= 1) {
          st.floatingTexts[i].y -= 28 * rawDt;
          st.floatingTexts[i].life -= rawDt;
          if (st.floatingTexts[i].life <= 0) st.floatingTexts.splice(i, 1);
        }
      }
      renderFrame();

      hudTick += rawDt;
      if (hudTick >= 0.12) {
        hudTick = 0;
        syncHudFromEngine();
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [
    stage,
    coreDraftWaves,
    startNextWave,
    spawnFloatingText,
    spawnParticles,
    spawnShockwave,
    triggerActionBanner,
    syncHudFromEngine,
  ]);

  // Unified Mouse + Touch Canvas Pointer Helpers
  const getCanvasCoords = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const scaleX = CANVAS_WIDTH / rect.width;
    const scaleY = CANVAS_HEIGHT / rect.height;
    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY,
    };
  };

  const handleCanvasPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.pointerType === 'touch') return;
    const { x, y } = getCanvasCoords(e.clientX, e.clientY);
    let foundPad: number | null = null;
    stage.towerPads.forEach((pad, idx) => {
      const cx = pad.x * TILE_SIZE + TILE_SIZE / 2;
      const cy = pad.y * TILE_SIZE + TILE_SIZE / 2;
      if (Math.abs(x - cx) <= 22 && Math.abs(y - cy) <= 22) {
        foundPad = idx;
      }
    });
    if (foundPad !== hoveredPadIndex) {
      setHoveredPadIndex(foundPad);
    }
  };

  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    const st = engineRef.current;
    if (st.status !== 'PLAYING' || pendingCoreChoices) return;

    const { x, y } = getCanvasCoords(e.clientX, e.clientY);
    const isTouch = e.pointerType === 'touch' || e.pointerType === 'pen';
    // Forgiving touch radius on phones & iPads so tapping pads/towers feels effortless
    const towerHitRadius = isTouch ? 36 : 24;
    const padHitRadius = isTouch ? 38 : 26;

    // 1. Find closest existing tower within hit radius
    let clickedTower: TowerInstance | null = null;
    let bestTowerDist = towerHitRadius;
    for (const t of st.towers) {
      const d = Math.hypot(t.x - x, t.y - y);
      if (d <= bestTowerDist) {
        bestTowerDist = d;
        clickedTower = t;
      }
    }
    if (clickedTower) {
      setSelectedTowerId((prev) => (prev === clickedTower!.id ? null : clickedTower!.id));
      return;
    }

    // 2. Find closest empty tower pad within hit radius
    const occupiedPads = new Set(st.towers.map((t) => t.padIndex));
    let clickedPadIdx = -1;
    let bestPadDist = padHitRadius;
    stage.towerPads.forEach((pad, idx) => {
      if (occupiedPads.has(idx)) return;
      const cx = pad.x * TILE_SIZE + TILE_SIZE / 2;
      const cy = pad.y * TILE_SIZE + TILE_SIZE / 2;
      const d = Math.hypot(cx - x, cy - y);
      if (d <= bestPadDist) {
        bestPadDist = d;
        clickedPadIdx = idx;
      }
    });

    if (clickedPadIdx !== -1) {
      const def = TOWER_DEFINITIONS[selectedTowerType];
      const effectiveCost = getDiscountedCost(def.cost, coreMods.costDiscount);
      if (st.gold < effectiveCost) {
        soundFx.playWrong();
        const pad = stage.towerPads[clickedPadIdx];
        spawnFloatingText(
          pad.x * TILE_SIZE + 24,
          pad.y * TILE_SIZE + 8,
          `Thiếu ${effectiveCost - st.gold}g — Trả lời câu hỏi!`,
          '#FCA5A5'
        );
        return;
      }

      const pad = stage.towerPads[clickedPadIdx];
      const tx = pad.x * TILE_SIZE + TILE_SIZE / 2;
      const ty = pad.y * TILE_SIZE + TILE_SIZE / 2;
      const newTower: TowerInstance = {
        id: `tw_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        padIndex: clickedPadIdx,
        x: tx,
        y: ty,
        type: selectedTowerType,
        level: 1,
        angle: 0,
        cooldown: 0.1,
        totalSpent: effectiveCost,
        spawnPop: 1.0,
      };
      st.gold -= effectiveCost;
      st.towers.push(newTower);
      setSelectedTowerId(newTower.id);
      soundFx.playBuild();
      spawnShockwave(tx, ty, 58, '#22C55E', 4, 0.36);
      spawnShockwave(tx, ty, 36, def.accentColor, 3, 0.26);
      spawnParticles(tx, ty, def.color, 16, 115, 25);
      spawnParticles(tx, ty, '#FEF08A', 8, 85, 35);
      spawnFloatingText(tx, ty - 24, `Xây ${def.name} -${effectiveCost}g`, '#4ADE80');
      triggerActionBanner(`ĐÃ XÂY ${def.name.toUpperCase()}`, `-${effectiveCost}g · Sẵn sàng khai hỏa`, 'emerald', 1300);
      syncHudFromEngine();
      return;
    }

    setSelectedTowerId(null);
  };

  const selectedTower = engineRef.current.towers.find((t) => t.id === selectedTowerId) ?? null;

  const handleUpgradeTower = () => {
    if (!selectedTower) return;
    if (selectedTower.level >= 3) return;
    const def = TOWER_DEFINITIONS[selectedTower.type];
    const cost = getDiscountedCost(def.upgradeCosts[selectedTower.level - 1], coreMods.costDiscount);
    const st = engineRef.current;

    if (st.gold < cost) {
      soundFx.playWrong();
      spawnFloatingText(selectedTower.x, selectedTower.y - 24, `Thiếu ${cost - st.gold}g!`, '#FCA5A5');
      return;
    }

    st.gold -= cost;
    selectedTower.level = (selectedTower.level + 1) as 1 | 2 | 3;
    selectedTower.totalSpent += cost;
    selectedTower.spawnPop = 1.15;
    st.shakeTimer = Math.max(st.shakeTimer, 0.14);
    st.screenFlash = { color: 'rgba(245, 183, 0, 0.16)', life: 0.22, maxLife: 0.22 };
    soundFx.playUpgrade();
    spawnShockwave(selectedTower.x, selectedTower.y, 78, '#F5B700', 5, 0.45);
    spawnShockwave(selectedTower.x, selectedTower.y, 48, '#FEF08A', 3, 0.32);
    spawnParticles(selectedTower.x, selectedTower.y, '#F5B700', 20, 135, 55);
    spawnParticles(selectedTower.x, selectedTower.y, '#FFFFFF', 10, 95, 70);
    spawnFloatingText(selectedTower.x, selectedTower.y - 28, `★ NÂNG LV.${selectedTower.level}!`, '#F5B700');
    triggerActionBanner(
      `★ NÂNG CẤP LV.${selectedTower.level}: ${def.name.toUpperCase()}`,
      `Sát thương tăng lên ${Math.round(def.damage[selectedTower.level - 1] * coreMods.damageMult)}`,
      'amber',
      1500
    );
    syncHudFromEngine();
  };

  const handleSellTower = () => {
    if (!selectedTower) return;
    const st = engineRef.current;
    const refund = Math.round(selectedTower.totalSpent * 0.65);
    st.gold += refund;
    st.towers = st.towers.filter((t) => t.id !== selectedTower.id);
    setSelectedTowerId(null);
    soundFx.playSell();
    spawnShockwave(selectedTower.x, selectedTower.y, 44, '#CBD5E1', 3, 0.28);
    spawnParticles(selectedTower.x, selectedTower.y, '#CBD5E1', 12, 90);
    spawnFloatingText(selectedTower.x, selectedTower.y - 16, `+${refund}g`, '#F5B700');
    syncHudFromEngine();
  };

  const handlePickCore = (core: CoreDefinition) => {
    const st = engineRef.current;
    setActiveCores((prev) => [...prev, core]);
    setPendingCoreChoices(null);
    setSlotRerolls([true, true, true]);

    if (core.effects.castleMaxHpBonus) {
      st.maxHp += core.effects.castleMaxHpBonus;
    }
    if (core.effects.castleHeal) {
      st.hp = Math.min(st.maxHp, st.hp + core.effects.castleHeal);
    }

    const coreColor =
      core.tier === 'prismatic' ? '#38BDF8' : core.tier === 'gold' ? '#F5B700' : '#22C55E';
    const flashRgba =
      core.tier === 'prismatic'
        ? 'rgba(56, 189, 248, 0.24)'
        : core.tier === 'gold'
          ? 'rgba(245, 183, 0, 0.22)'
          : 'rgba(34, 197, 94, 0.20)';
    const bannerTone: 'sky' | 'amber' | 'emerald' =
      core.tier === 'prismatic' ? 'sky' : core.tier === 'gold' ? 'amber' : 'emerald';

    st.shakeTimer = Math.max(st.shakeTimer, 0.22);
    st.screenFlash = { color: flashRgba, life: 0.36, maxLife: 0.36 };
    spawnShockwave(CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2, 260, coreColor, 6, 0.6);
    spawnShockwave(CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2, 160, '#FFFFFF', 3, 0.42);
    spawnParticles(CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2, coreColor, 30, 190, 30);

    // Energize every placed tower with a burst ring & bounce pop!
    for (const tw of st.towers) {
      tw.spawnPop = 0.85;
      spawnShockwave(tw.x, tw.y, 48, coreColor, 3, 0.38);
      spawnParticles(tw.x, tw.y, coreColor, 10, 95, 45);
    }

    soundFx.playCorePick();
    spawnFloatingText(CANVAS_WIDTH / 2, 110, `⚡ ${core.name}!`, coreColor);
    triggerActionBanner(`⚡ KÍCH HOẠT ${core.name.toUpperCase()}`, core.shortTag, bannerTone, 2200);
    syncHudFromEngine();
  };

  // TFT / LoL style individual per-slot reroll
  const handleRerollSlot = (slotIndex: number) => {
    if (!pendingCoreChoices || !slotRerolls[slotIndex]) return;
    const excludeIds = [
      ...activeCores.map((c) => c.id),
      ...pendingCoreChoices.map((c) => c.id),
    ];
    const replacement = rollSingleCore(excludeIds, currentDraftNumber);
    setPendingCoreChoices((prev) => {
      if (!prev) return prev;
      const next = [...prev];
      next[slotIndex] = replacement;
      return next;
    });
    setSlotRerolls((prev) => {
      const next: [boolean, boolean, boolean] = [...prev];
      next[slotIndex] = false;
      return next;
    });
    soundFx.playBuild();
  };

  const handleRestart = () => {
    engineRef.current = buildInitialEngineState(stage);
    savedResultRef.current = false;
    wordResultsRef.current = [];
    setSelectedTowerId(null);
    setStreak(0);
    setMaxStreak(0);
    setCorrectCount(0);
    setWrongCount(0);
    setTotalGoldEarned(stage.startingGold);
    setAnsweredChoice(null);
    setAnswerFeedback(null);
    setActiveCores([]);
    setPendingCoreChoices(null);
    setCurrentDraftNumber(1);
    setSlotRerolls([true, true, true]);
    setActionBanner(null);
    seenSpecialTypesRef.current = new Set();
    setIsPaused(false);
    setSaveError(null);
    setQuestion(
      generateQuizQuestion(stagePool, vocabulary, quizDirection, recentWordIdsRef.current, player.wordMastery)
    );
    syncHudFromEngine();
  };

  // Answer English Vocabulary Question -> Earn Gold! (5-tier streak ladder)
  const handleSelectChoice = useCallback(
    (label: 'A' | 'B' | 'C' | 'D') => {
      if (answeredChoice || engineRef.current.status !== 'PLAYING') return;

      const choice = question.choices.find((c) => c.label === label);
      if (!choice) return;

      setAnsweredChoice(label);
      recentWordIdsRef.current = [...recentWordIdsRef.current.slice(-10), question.word.id];
      wordResultsRef.current.push({ wordId: question.word.id, correct: choice.isCorrect });

      if (choice.isCorrect) {
        const nextStreak = streak + 1;
        const mods = coreModsRef.current;
        const baseReward = STREAK_GOLD[Math.min(nextStreak, 5) - 1];
        const coreBonus =
          mods.quizGoldFlat + (nextStreak >= 4 ? mods.streakBoostQuizGold : 0);
        const goldReward = baseReward + coreBonus;
        engineRef.current.gold += goldReward;
        engineRef.current.score += 15 + nextStreak * 6;

        // Scholar Pulse Core: instantly reset all tower cooldowns on right answer
        if (mods.quizResetsCooldown) {
          for (const t of engineRef.current.towers) {
            t.cooldown = 0;
          }
        }

        setStreak(nextStreak);
        setMaxStreak((prev) => Math.max(prev, nextStreak));
        setCorrectCount((prev) => prev + 1);
        setTotalGoldEarned((prev) => prev + goldReward);
        setAnswerFeedback({
          isCorrect: true,
          goldAwarded: goldReward,
          meaningReveal: `${question.word.english} (${question.word.partOfSpeech}) = ${question.word.meaning}`,
        });
        soundFx.playCorrect(nextStreak);
        spawnFloatingText(
          CANVAS_WIDTH / 2,
          46,
          `+${goldReward} Vàng! (Chuỗi ${nextStreak})`,
          '#F5B700'
        );
        syncHudFromEngine();

        window.setTimeout(() => {
          setAnsweredChoice(null);
          setAnswerFeedback(null);
          setQuestion(
            generateQuizQuestion(
              stagePool,
              vocabulary,
              quizDirection,
              recentWordIdsRef.current,
              player.wordMastery
            )
          );
        }, 420);
      } else {
        setStreak(0);
        setWrongCount((prev) => prev + 1);
        setAnswerFeedback({
          isCorrect: false,
          goldAwarded: 0,
          meaningReveal: `Đáp án đúng: ${question.word.english} (${question.word.partOfSpeech}) = ${question.word.meaning}`,
        });
        soundFx.playWrong();

        window.setTimeout(() => {
          setAnsweredChoice(null);
          setAnswerFeedback(null);
          setQuestion(
            generateQuizQuestion(
              stagePool,
              vocabulary,
              quizDirection,
              recentWordIdsRef.current,
              player.wordMastery
            )
          );
        }, 1150);
      }
    },
    [
      answeredChoice,
      question,
      streak,
      stagePool,
      vocabulary,
      quizDirection,
      player.wordMastery,
      spawnFloatingText,
      syncHudFromEngine,
    ]
  );

  // Keyboard hotkeys: 1-6 for towers, A/B/C/D for quiz choices, Space for pause
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      const key = e.key.toUpperCase();
      if (key === '1') setSelectedTowerType('arrow');
      else if (key === '2') setSelectedTowerType('frost');
      else if (key === '3') setSelectedTowerType('cannon');
      else if (key === '4') setSelectedTowerType('laser');
      else if (key === '5') setSelectedTowerType('tesla');
      else if (key === '6') setSelectedTowerType('flame');
      else if (key === 'A' || key === 'B' || key === 'C' || key === 'D') {
        handleSelectChoice(key);
      } else if (e.code === 'Space') {
        e.preventDefault();
        setIsPaused((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleSelectChoice]);

  const toggleSound = () => {
    const next = !soundOn;
    setSoundOn(next);
    soundFx.setEnabled(next);
  };

  const nextGoldReward =
    STREAK_GOLD[Math.min(streak, 4)] +
    coreMods.quizGoldFlat +
    (streak + 1 >= 4 ? coreMods.streakBoostQuizGold : 0);
  const nextStageObj = STAGES.find((s) => s.id === stage.id + 1) ?? null;
  const earnedStars =
    hud.status === 'VICTORY'
      ? hud.hp / Math.max(1, hud.maxHp) >= 0.8
        ? 3
        : hud.hp / Math.max(1, hud.maxHp) >= 0.45
          ? 2
          : 1
      : 0;

  return (
    <div className="min-h-screen pixel-grid-bg flex flex-col px-2 py-2 sm:px-4 sm:py-3.5 pb-safe">
      <div className="mx-auto w-full max-w-[1160px] flex flex-col gap-2.5 sm:gap-3">
        {/* Top Pixel HUD Bar — responsive 2-row on phones, single-row on iPad/desktop, fixed wave width */}
        <header className="bg-[#15202E] pixel-panel px-2.5 sm:px-3.5 py-2 flex flex-wrap items-center justify-between gap-2 sm:gap-3">
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={onExit}
              className="px-2.5 sm:px-3 min-h-[36px] text-xs font-bold bg-[#253549] text-white pixel-btn flex items-center gap-1 whitespace-nowrap"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden xs:inline sm:inline">Bản đồ</span>
            </button>

            <div className="hidden md:block text-sm font-bold text-white whitespace-nowrap">
              Màn {stage.id}: {stage.name}
            </div>

            <div className="h-5 w-px bg-slate-700 hidden md:block" />

            <div className="flex items-center gap-1.5 sm:gap-2 font-mono text-xs tabular-nums whitespace-nowrap">
              <span className="text-slate-300 w-[56px] sm:w-[68px]">
                Đợt <strong className="text-white">{hud.waveNumber}/{hud.totalWaves}</strong>
              </span>
              {!hud.waveActive && hud.status === 'PLAYING' ? (
                <button
                  type="button"
                  onClick={() => startNextWave(true)}
                  className="w-[152px] sm:w-[196px] h-9 sm:h-8 px-1.5 sm:px-2 text-[11px] sm:text-xs font-sans font-bold bg-[#F97316] text-white pixel-btn whitespace-nowrap text-center"
                >
                  Gọi ngay ({hud.prepTimer}s) +15g
                </button>
              ) : (
                <span className="w-[152px] sm:w-[196px] h-9 sm:h-8 inline-flex items-center justify-center px-1.5 sm:px-2 text-[11px] sm:text-xs font-sans font-semibold text-amber-300 bg-[#0F1722] border-2 border-[#25354A] whitespace-nowrap">
                  {hud.status === 'PLAYING' ? 'Đang giao tranh...' : 'Đã kết thúc'}
                </span>
              )}
            </div>
          </div>

          {/* Center Core Resource Meters */}
          <div className="flex items-center gap-3 sm:gap-5 font-mono text-xs sm:text-sm tabular-nums">
            <div className="flex items-center gap-1 text-emerald-400 font-bold whitespace-nowrap">
              <Heart className="w-4 h-4 fill-emerald-400 text-emerald-400" />
              <span>{hud.hp}/{hud.maxHp}</span>
            </div>

            <div className="flex items-center gap-1 text-sky-300 font-bold whitespace-nowrap">
              <Trophy className="w-4 h-4" />
              <span>{hud.score}</span>
              <span className="hidden sm:inline">điểm</span>
            </div>

            <div className="hidden lg:flex items-center gap-1.5 text-slate-300 whitespace-nowrap">
              <Shield className="w-4 h-4 text-slate-400" />
              <span>{hud.towerCount} tháp</span>
            </div>
          </div>

          {/* Right Game Utility Controls (comfortable touch targets) */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setGameSpeed((s) => (s === 1 ? 2 : 1))}
              title="Tốc độ game"
              className={`min-h-[36px] px-2.5 text-xs font-mono font-bold pixel-btn flex items-center gap-1 whitespace-nowrap ${
                gameSpeed === 2 ? 'bg-[#F5B700] text-[#0F1722]' : 'bg-[#253549] text-white'
              }`}
            >
              <FastForward className="w-3.5 h-3.5" />
              {gameSpeed}x
            </button>

            <button
              type="button"
              onClick={toggleSound}
              title={soundOn ? 'Tắt âm thanh' : 'Bật âm thanh'}
              className="min-h-[36px] min-w-[36px] flex items-center justify-center bg-[#253549] text-white pixel-btn"
            >
              {soundOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4 text-slate-400" />}
            </button>

            <button
              type="button"
              onClick={() => setIsPaused((p) => !p)}
              title={isPaused ? 'Tiếp tục (Space)' : 'Tạm dừng (Space)'}
              className={`min-h-[36px] min-w-[36px] flex items-center justify-center pixel-btn ${
                isPaused ? 'bg-[#22C55E] text-[#07140C]' : 'bg-[#253549] text-white'
              }`}
            >
              {isPaused ? <Play className="w-4 h-4 fill-current" /> : <Pause className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={handleRestart}
              title="Chơi lại màn này"
              className="min-h-[36px] min-w-[36px] flex items-center justify-center bg-[#253549] text-white pixel-btn"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Center Pixel-Art Battlefield Canvas */}
        <div className="relative bg-[#090F17] pixel-panel overflow-hidden">
          <canvas
            ref={canvasRef}
            width={CANVAS_WIDTH}
            height={CANVAS_HEIGHT}
            onPointerMove={handleCanvasPointerMove}
            onPointerLeave={() => setHoveredPadIndex(null)}
            onPointerDown={handleCanvasPointerDown}
            className="w-full h-auto block cursor-crosshair select-none touch-manipulation"
          />

          {/* Animated Action VFX Banner (Buy / Upgrade / Core Activation / Boss Alert — zero layout shift) */}
          {actionBanner && hud.status === 'PLAYING' && !pendingCoreChoices && (
            <div
              key={actionBanner.key}
              className={`pointer-events-none absolute top-2.5 sm:top-3 left-1/2 z-10 px-3.5 py-1.5 sm:px-4 sm:py-2 border-[3px] shadow-[0_4px_0_#070B11] text-center max-w-[92%] animate-pixel-banner ${
                actionBanner.tone === 'amber'
                  ? 'bg-[#2B1F06]/95 border-[#F5B700] text-amber-100'
                  : actionBanner.tone === 'sky'
                    ? 'bg-[#0A253A]/95 border-[#38BDF8] text-sky-100'
                    : actionBanner.tone === 'red'
                      ? 'bg-[#3B0A0A]/95 border-[#EF4444] text-red-100'
                      : 'bg-[#062E18]/95 border-[#22C55E] text-emerald-100'
              }`}
            >
              <div className="text-xs sm:text-sm font-mono font-bold tracking-wide whitespace-nowrap truncate">
                {actionBanner.title}
              </div>
              <div className="text-[10px] sm:text-xs opacity-90 truncate">
                {actionBanner.subtitle}
              </div>
            </div>
          )}

          {/* Desktop & iPad Landscape Inline Overlays (hidden on phones so map stays 100% visible) */}
          {activeCores.length > 0 && hud.status === 'PLAYING' && !pendingCoreChoices && (
            <div className="hidden md:flex absolute bottom-3 left-3 flex-wrap items-center gap-1.5 max-w-[46%]">
              {activeCores.map((core, idx) => {
                const tierStyle =
                  core.tier === 'prismatic'
                    ? 'border-[#38BDF8] bg-[#0C253A]/95 text-sky-200'
                    : core.tier === 'gold'
                      ? 'border-[#F5B700] bg-[#2D2006]/95 text-amber-200'
                      : 'border-slate-400 bg-[#15202E]/95 text-slate-100';
                return (
                  <div
                    key={`${core.id}_${idx}`}
                    title={`${core.name} (${core.tierLabel}): ${core.description}`}
                    className={`px-2 py-1 border-2 text-[11px] font-bold flex items-center gap-1.5 shadow-[0_2px_0_#070B11] ${tierStyle}`}
                  >
                    <Cpu className="w-3 h-3 shrink-0" />
                    <span className="whitespace-nowrap">{core.name}</span>
                  </div>
                );
              })}
            </div>
          )}

          {selectedTower && hud.status === 'PLAYING' && !pendingCoreChoices && (
            <div className="hidden md:flex absolute bottom-3 right-3 bg-[#15202E]/95 pixel-panel px-3.5 py-2.5 flex-wrap items-center gap-3">
              <div>
                <div className="text-xs font-bold text-white">
                  {TOWER_DEFINITIONS[selectedTower.type].name} · Lv.{selectedTower.level}
                </div>
                <div className="text-[11px] font-mono text-slate-300 tabular-nums">
                  Sát thương:{' '}
                  {Math.round(
                    TOWER_DEFINITIONS[selectedTower.type].damage[selectedTower.level - 1] *
                      coreMods.damageMult
                  )}{' '}
                  · Tầm:{' '}
                  {Math.round(
                    TOWER_DEFINITIONS[selectedTower.type].range[selectedTower.level - 1] *
                      coreMods.rangeMult
                  )}
                </div>
              </div>

              {selectedTower.level < 3 ? (
                (() => {
                  const upgradeCost = getDiscountedCost(
                    TOWER_DEFINITIONS[selectedTower.type].upgradeCosts[selectedTower.level - 1],
                    coreMods.costDiscount
                  );
                  const canUpgrade = hud.gold >= upgradeCost;
                  return (
                    <button
                      type="button"
                      onClick={handleUpgradeTower}
                      className={`px-3 py-1.5 text-xs font-bold pixel-btn flex items-center gap-1 whitespace-nowrap ${
                        canUpgrade
                          ? 'bg-[#22C55E] text-[#052E16] shadow-[0_0_14px_rgba(34,197,94,0.65),inset_0_3px_0_rgba(255,255,255,0.3),0_4px_0_#070B11]'
                          : 'bg-[#334155] text-slate-300'
                      }`}
                    >
                      <ArrowUpCircle className="w-3.5 h-3.5" />
                      Nâng Lv.{selectedTower.level + 1} (-{upgradeCost}g)
                    </button>
                  );
                })()
              ) : (
                <span className="text-xs font-mono font-bold text-[#F5B700] px-2">CẤP TỐI ĐA</span>
              )}

              <button
                type="button"
                onClick={handleSellTower}
                className="px-2.5 py-1.5 text-xs font-bold bg-[#7F1D1D] text-red-100 pixel-btn flex items-center gap-1 whitespace-nowrap"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Bán (+{Math.round(selectedTower.totalSpent * 0.65)}g)
              </button>
            </div>
          )}
        </div>

        {/* Mobile / Portrait-Tablet Non-Obstructive Selected Tower & Active Cores Dock */}
        {hud.status === 'PLAYING' && !pendingCoreChoices && (selectedTower || activeCores.length > 0) && (
          <div className="md:hidden flex flex-col gap-2">
            {selectedTower && (
              <div className="bg-[#15202E] pixel-panel px-3 py-2.5 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-xs font-bold text-white">
                    {TOWER_DEFINITIONS[selectedTower.type].name} · Lv.{selectedTower.level}
                  </div>
                  <div className="text-[11px] font-mono text-slate-300 tabular-nums">
                    ST:{' '}
                    {Math.round(
                      TOWER_DEFINITIONS[selectedTower.type].damage[selectedTower.level - 1] *
                        coreMods.damageMult
                    )}{' '}
                    · Tầm:{' '}
                    {Math.round(
                      TOWER_DEFINITIONS[selectedTower.type].range[selectedTower.level - 1] *
                        coreMods.rangeMult
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {selectedTower.level < 3 ? (
                    (() => {
                      const upgradeCost = getDiscountedCost(
                        TOWER_DEFINITIONS[selectedTower.type].upgradeCosts[selectedTower.level - 1],
                        coreMods.costDiscount
                      );
                      const canUpgrade = hud.gold >= upgradeCost;
                      return (
                        <button
                          type="button"
                          onClick={handleUpgradeTower}
                          className={`min-h-[38px] px-3 text-xs font-bold pixel-btn flex items-center gap-1 whitespace-nowrap ${
                            canUpgrade
                              ? 'bg-[#22C55E] text-[#052E16] shadow-[0_0_12px_rgba(34,197,94,0.6),inset_0_3px_0_rgba(255,255,255,0.3),0_4px_0_#070B11]'
                              : 'bg-[#334155] text-slate-300'
                          }`}
                        >
                          <ArrowUpCircle className="w-3.5 h-3.5" />
                          Lv.{selectedTower.level + 1} (-{upgradeCost}g)
                        </button>
                      );
                    })()
                  ) : (
                    <span className="text-xs font-mono font-bold text-[#F5B700] px-2">TỐI ĐA</span>
                  )}

                  <button
                    type="button"
                    onClick={handleSellTower}
                    className="min-h-[38px] px-2.5 text-xs font-bold bg-[#7F1D1D] text-red-100 pixel-btn flex items-center gap-1 whitespace-nowrap"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    +{Math.round(selectedTower.totalSpent * 0.65)}g
                  </button>
                </div>
              </div>
            )}

            {activeCores.length > 0 && (
              <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
                {activeCores.map((core, idx) => {
                  const tierStyle =
                    core.tier === 'prismatic'
                      ? 'border-[#38BDF8] bg-[#0C253A] text-sky-200'
                      : core.tier === 'gold'
                        ? 'border-[#F5B700] bg-[#2D2006] text-amber-200'
                        : 'border-slate-400 bg-[#15202E] text-slate-100';
                  return (
                    <div
                      key={`mob_${core.id}_${idx}`}
                      className={`px-2 py-1 border-2 text-[11px] font-bold flex items-center gap-1 shrink-0 ${tierStyle}`}
                    >
                      <Cpu className="w-3 h-3 shrink-0" />
                      <span className="whitespace-nowrap">{core.name}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Bottom Interactive Turret Shop + Live English Vocabulary Quiz Dock */}
        <section className="bg-[#F4EFE6] text-[#111827] pixel-panel-light p-3 sm:p-4 space-y-3">
          {/* Row 1: Player Gold Balance + 5-Tier Streak Ladder + 6 Pixel Turret Selector Buttons */}
          <div className="space-y-2.5 pb-2.5 border-b-2 border-[#D6CEC2]">
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              {/* Prominent Gold Counter + 5-Tier Streak Ladder */}
              <div className="flex items-center gap-2.5 sm:gap-3.5 flex-wrap">
                <div className="bg-[#15202E] text-white border-2 border-[#0B111A] shadow-[0_3px_0_rgba(15,23,34,0.25)] px-3 py-1.5 flex items-center gap-2 min-w-[120px] sm:min-w-[138px]">
                  <Coins className="w-4 h-4 sm:w-5 sm:h-5 text-[#F5B700] shrink-0" />
                  <div>
                    <div className="text-[9px] sm:text-[10px] font-bold text-slate-400 uppercase leading-none">
                      Vàng hiện có
                    </div>
                    <div className="font-mono text-base sm:text-lg font-bold text-[#F5B700] tabular-nums leading-tight">
                      {hud.gold}g
                    </div>
                  </div>
                </div>

                <div>
                  <div className="text-[10px] sm:text-[11px] font-bold text-slate-600 uppercase tracking-wide">
                    Chuỗi đúng 5 bậc kiếm vàng
                  </div>
                  <div className="flex items-center gap-1 mt-1">
                    {[1, 2, 3, 4, 5].map((step) => (
                      <span
                        key={step}
                        className={`w-6 sm:w-7 h-6 flex items-center justify-center font-mono text-[11px] sm:text-xs font-bold border-2 ${
                          streak >= step
                            ? step === 5
                              ? 'bg-[#F5B700] border-[#451A03] text-[#451A03]'
                              : 'bg-[#22C55E] border-[#052E16] text-[#052E16]'
                            : 'bg-white border-slate-300 text-slate-400'
                        }`}
                      >
                        {step === 5 ? '5+' : step}
                      </span>
                    ))}
                    <span className="text-xs font-bold text-emerald-700 ml-1 whitespace-nowrap tabular-nums">
                      +{nextGoldReward}g
                    </span>
                  </div>
                </div>
              </div>

              <div className="text-[11px] sm:text-xs font-mono text-slate-600 whitespace-nowrap">
                Lõi: <strong className="text-slate-900">{activeCores.length}/3</strong>
                <span className="hidden lg:inline">
                  <span className="mx-1.5 text-slate-400">·</span>
                  Phím 1–6 chọn tháp
                </span>
              </div>
            </div>

            {/* 6 Turret Selector Buttons — 2 cols on phones, 3 on iPad, 6 on desktop */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-1.5 sm:gap-2">
              {TOWER_ORDER.map((tType) => {
                const def = TOWER_DEFINITIONS[tType];
                const effectiveCost = getDiscountedCost(def.cost, coreMods.costDiscount);
                const isSelected = selectedTowerType === tType;
                const affordable = hud.gold >= effectiveCost;

                let btnClass = '';
                if (affordable && isSelected) {
                  btnClass =
                    'bg-[#16A34A] text-white border-[#052E16] shadow-[0_0_10px_rgba(34,197,94,0.5),0_3px_0_#052E16]';
                } else if (affordable) {
                  btnClass =
                    'bg-[#DCFCE7] hover:bg-[#BBF7D0] text-[#052E16] border-[#16A34A] shadow-[0_3px_0_#15803D]';
                } else if (isSelected) {
                  btnClass =
                    'bg-[#334155] text-slate-200 border-[#0F1722] shadow-[0_3px_0_#0F1722]';
                } else {
                  btnClass =
                    'bg-slate-100 text-slate-500 border-slate-300 hover:border-slate-400';
                }

                return (
                  <button
                    key={tType}
                    type="button"
                    onClick={() => setSelectedTowerType(tType)}
                    className={`min-h-[52px] px-2 sm:px-2.5 py-1.5 text-left border-2 transition-colors flex flex-col justify-center ${btnClass}`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-[11px] font-bold truncate">
                        <span className="hidden lg:inline">[{def.hotkey}] </span>
                        {def.name}
                      </span>
                      <span
                        className={`font-mono text-[11px] font-bold tabular-nums shrink-0 ${
                          affordable
                            ? isSelected
                              ? 'text-[#FEF08A]'
                              : 'text-[#15803D]'
                            : isSelected
                              ? 'text-red-300'
                              : 'text-red-500'
                        }`}
                      >
                        {effectiveCost}g
                      </span>
                    </div>
                    <div
                      className={`text-[10px] truncate mt-0.5 ${
                        affordable
                          ? isSelected
                            ? 'text-emerald-50'
                            : 'text-emerald-900/80'
                          : isSelected
                            ? 'text-slate-300'
                            : 'text-slate-400'
                      }`}
                    >
                      {def.shortDesc}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Row 2: Live English Vocabulary Question */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-[11px] sm:text-xs font-semibold text-blue-700">
                <span>{question.topicName}</span>
                <span className="mx-1 text-slate-400">·</span>
                <span className="font-mono text-slate-600">({question.partOfSpeech})</span>
                <span className="hidden sm:inline mx-1.5 text-slate-400">·</span>
                <span className="hidden sm:inline text-slate-600">Chạm ô trống trên bản đồ để đặt trụ</span>
              </div>

              {/* Quiz Direction Segmented Toggle */}
              <div className="flex items-center gap-1 bg-[#E5DDD0] p-0.5 border border-slate-300 text-[11px] sm:text-xs">
                {[
                  { id: 'vi_to_en', label: 'Việt → Anh' },
                  { id: 'en_to_vi', label: 'Anh → Việt' },
                  { id: 'mixed', label: 'Hỗn hợp' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      const mode = opt.id as QuizDirection;
                      setQuizDirection(mode);
                      setAnsweredChoice(null);
                      setAnswerFeedback(null);
                      setQuestion(
                        generateQuizQuestion(
                          stagePool,
                          vocabulary,
                          mode,
                          recentWordIdsRef.current,
                          player.wordMastery
                        )
                      );
                    }}
                    className={`px-2 sm:px-2.5 py-1 font-bold whitespace-nowrap transition-colors ${
                      quizDirection === opt.id
                        ? 'bg-[#15202E] text-white'
                        : 'text-slate-700 hover:text-slate-950'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Fixed-height Question & Feedback block (2 lines on mobile, 1 line on sm+) so buttons NEVER jump */}
            <div className="space-y-1">
              <div className="h-[46px] sm:h-7 flex items-center">
                <h3 className="text-[15px] sm:text-lg font-bold text-[#0F1722] leading-snug line-clamp-2 sm:truncate">
                  {question.promptPrefix}{' '}
                  <span className="text-blue-700">{question.promptHighlight}</span>
                </h3>
              </div>

              <div
                aria-live="polite"
                className={`h-6 text-xs sm:text-sm font-bold flex items-center gap-1.5 truncate transition-opacity duration-100 ${
                  answerFeedback
                    ? answerFeedback.isCorrect
                      ? 'text-emerald-700 opacity-100'
                      : 'text-red-700 opacity-100'
                    : 'opacity-0 select-none'
                }`}
              >
                <Zap className="w-4 h-4 shrink-0" />
                <span className="truncate">
                  {answerFeedback
                    ? answerFeedback.isCorrect
                      ? `Chính xác! +${answerFeedback.goldAwarded}g · ${answerFeedback.meaningReveal}`
                      : answerFeedback.meaningReveal
                    : 'Giữ chỗ cố định'}
                </span>
              </div>
            </div>

            {/* 2x2 Multiple Choice Pixel Buttons — fixed h-14 (56px touch target) prevents vertical shift */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-2.5">
              {question.choices.map((choice) => {
                let stateClass =
                  'bg-white hover:bg-[#FFFBEB] text-[#0F1722] border-[#2B3A4F]';

                if (answeredChoice) {
                  if (choice.isCorrect) {
                    stateClass = 'bg-[#DCFCE7] text-[#14532D] border-[#16A34A]';
                  } else if (choice.label === answeredChoice) {
                    stateClass = 'bg-[#FEE2E2] text-[#7F1D1D] border-[#DC2626]';
                  } else {
                    stateClass = 'bg-slate-100 text-slate-400 border-slate-300';
                  }
                }

                return (
                  <button
                    key={choice.label}
                    type="button"
                    disabled={Boolean(answeredChoice) || hud.status !== 'PLAYING'}
                    onClick={() => handleSelectChoice(choice.label)}
                    className={`w-full h-14 px-3 sm:px-3.5 text-left border-2 shadow-[0_3px_0_rgba(15,23,34,0.18)] active:translate-y-[2px] transition-colors flex items-center gap-3 overflow-hidden ${stateClass}`}
                  >
                    <span className="w-7 h-7 bg-[#15202E] text-[#F5B700] font-mono text-xs font-bold flex items-center justify-center shrink-0">
                      {choice.label}
                    </span>
                    <span className="font-semibold text-sm sm:text-base leading-tight line-clamp-2">
                      {choice.text}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      </div>

      {/* Full-Viewport Scrollable Modals — perfect on phones, iPads & desktops */}

      {/* Core / Augment Selection Modal (3 Drafts per Stage + Individual Per-Slot Reroll) */}
      {pendingCoreChoices && hud.status === 'PLAYING' && (
        <div className="fixed inset-0 z-50 bg-[#070B11]/88 overflow-y-auto">
          <div className="min-h-full flex items-center justify-center p-3 sm:p-5">
            <div className="bg-[#15202E] pixel-panel p-4 sm:p-6 max-w-3xl w-full space-y-4 my-auto">
              <div>
                <p className="text-xs font-mono font-bold text-[#38BDF8] tracking-wider">
                  CHỌN LÕI CÔNG NGHỆ ({currentDraftNumber}/3) · HOÀN THÀNH ĐỢT{' '}
                  {engineRef.current.waveIndex + 1}
                </p>
                <h2 className="text-base sm:text-xl font-bold text-white mt-0.5">
                  Chọn 1 trong 3 Lõi hiệu ứng đặc biệt · Mỗi ô có 1 lượt đổi riêng
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {pendingCoreChoices.map((core, idx) => {
                  const canRerollThisSlot = slotRerolls[idx];
                  const cardStyle =
                    core.tier === 'prismatic'
                      ? 'border-[#38BDF8] bg-[#0E2438] shadow-[0_0_14px_rgba(56,189,248,0.28)]'
                      : core.tier === 'gold'
                        ? 'border-[#F5B700] bg-[#261D0A] shadow-[0_0_12px_rgba(245,183,0,0.22)]'
                        : 'border-slate-400 bg-[#1B2838]';
                  const tierTextColor =
                    core.tier === 'prismatic'
                      ? 'text-[#38BDF8]'
                      : core.tier === 'gold'
                        ? 'text-[#F5B700]'
                        : 'text-slate-300';
                  const btnColor =
                    core.tier === 'prismatic'
                      ? 'bg-[#38BDF8] text-[#082032]'
                      : core.tier === 'gold'
                        ? 'bg-[#F5B700] text-[#0F1722]'
                        : 'bg-[#22C55E] text-[#052E16]';

                  return (
                    <div
                      key={`${idx}_${core.id}`}
                      className={`border-[3px] p-3.5 sm:p-4 flex flex-col justify-between gap-3 transition-colors ${cardStyle}`}
                    >
                      <div className="space-y-1.5 sm:space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className={`text-xs font-mono font-bold ${tierTextColor}`}>
                            {core.tierLabel}
                          </span>
                          <Cpu className={`w-4 h-4 ${tierTextColor}`} />
                        </div>
                        <h3 className="text-base font-bold text-white leading-snug">
                          {core.name}
                        </h3>
                        <p className="text-xs font-mono font-bold text-emerald-300">
                          {core.shortTag}
                        </p>
                        <p className="text-xs text-slate-200 leading-relaxed">
                          {core.description}
                        </p>
                      </div>

                      <div className="grid grid-cols-2 md:grid-cols-1 gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => handlePickCore(core)}
                          className={`w-full min-h-[40px] py-2 px-3 text-xs font-bold pixel-btn whitespace-nowrap ${btnColor}`}
                        >
                          Chọn Lõi Này
                        </button>

                        <button
                          type="button"
                          disabled={!canRerollThisSlot}
                          onClick={() => handleRerollSlot(idx)}
                          className={`w-full min-h-[38px] py-1.5 px-2.5 text-[11px] font-bold border-2 flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors ${
                            canRerollThisSlot
                              ? 'bg-[#253549] hover:bg-[#314660] text-slate-100 border-[#090F17] cursor-pointer'
                              : 'bg-[#121A26] text-slate-500 border-[#1E293B] cursor-not-allowed'
                          }`}
                        >
                          <RefreshCw className="w-3 h-3" />
                          {canRerollThisSlot ? 'Đổi lõi này (1)' : 'Đã dùng đổi'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Pause Modal */}
      {isPaused && hud.status === 'PLAYING' && !pendingCoreChoices && (
        <div className="fixed inset-0 z-50 bg-[#070B11]/80 overflow-y-auto">
          <div className="min-h-full flex items-center justify-center p-4">
            <div className="bg-[#162231] pixel-panel p-6 text-center max-w-sm w-full space-y-4">
              <h2 className="text-2xl font-bold text-white">Đang Tạm Dừng</h2>
              <p className="text-sm text-slate-300">
                Màn {stage.id}: {stage.name} · Đợt {hud.waveNumber}/{hud.totalWaves}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setIsPaused(false)}
                  className="min-h-[42px] px-5 py-2.5 bg-[#22C55E] text-[#07140C] font-bold text-sm pixel-btn whitespace-nowrap"
                >
                  Tiếp tục chơi
                </button>
                <button
                  type="button"
                  onClick={onExit}
                  className="min-h-[42px] px-4 py-2.5 bg-[#253549] text-white font-bold text-sm pixel-btn whitespace-nowrap"
                >
                  Về bản đồ
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Victory / Defeat End Modal */}
      {hud.status !== 'PLAYING' && (
        <div className="fixed inset-0 z-50 bg-[#070B11]/85 overflow-y-auto">
          <div className="min-h-full flex items-center justify-center p-4">
            <div className="bg-[#162231] pixel-panel p-5 sm:p-7 max-w-md w-full text-center space-y-4">
              <p
                className={`text-xs font-mono font-bold tracking-wider ${
                  hud.status === 'VICTORY' ? 'text-[#22C55E]' : 'text-red-400'
                }`}
              >
                {hud.status === 'VICTORY' ? 'BẢO VỆ THÀNH TRÌ THÀNH CÔNG' : 'THÀNH TRÌ ĐÃ THẤT THỦ'}
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold text-white">
                {hud.status === 'VICTORY' ? `Vượt Màn ${stage.id}!` : `Thất Bại Màn ${stage.id}`}
              </h2>

              {/* Stars Display */}
              <div className="flex items-center justify-center gap-2 py-1">
                {[1, 2, 3].map((n) => (
                  <Star
                    key={n}
                    className={`w-9 h-9 ${
                      n <= earnedStars
                        ? 'text-[#F5B700] fill-[#F5B700]'
                        : 'text-slate-700'
                    }`}
                  />
                ))}
              </div>

              <div className="grid grid-cols-3 gap-2 bg-[#0F1722] border-2 border-[#25354A] p-3 font-mono text-xs tabular-nums">
                <div>
                  <div className="text-slate-400 font-sans">Điểm số</div>
                  <div className="text-base font-bold text-white mt-0.5">
                    {hud.score + (hud.status === 'VICTORY' ? hud.hp * 25 : 0)}
                  </div>
                </div>
                <div>
                  <div className="text-slate-400 font-sans">Từ đúng</div>
                  <div className="text-base font-bold text-[#22C55E] mt-0.5">
                    {correctCount}/{correctCount + wrongCount}
                  </div>
                </div>
                <div>
                  <div className="text-slate-400 font-sans">Chuỗi tối đa</div>
                  <div className="text-base font-bold text-[#F5B700] mt-0.5">{maxStreak}</div>
                </div>
              </div>

              <p className="text-xs text-slate-400">
                {savingResult
                  ? 'Đang lưu tiến độ vào file data/players.json...'
                  : saveError
                    ? saveError
                    : 'Đã lưu kết quả & thống kê từ vựng vào file JSON trên máy chủ.'}
              </p>

              <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
                {hud.status === 'VICTORY' && nextStageObj && (
                  <button
                    type="button"
                    onClick={() => onNextStage(nextStageObj)}
                    className="min-h-[42px] px-5 py-2.5 bg-[#22C55E] text-[#07140C] font-bold text-sm pixel-btn whitespace-nowrap"
                  >
                    Sang Màn {nextStageObj.id}
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleRestart}
                  className="min-h-[42px] px-4 py-2.5 bg-[#F5B700] text-[#0F1722] font-bold text-sm pixel-btn whitespace-nowrap"
                >
                  Chơi lại
                </button>
                <button
                  type="button"
                  onClick={onExit}
                  className="min-h-[42px] px-4 py-2.5 bg-[#253549] text-white font-bold text-sm pixel-btn whitespace-nowrap"
                >
                  Về bản đồ
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
