import type { BiomeType, EnemyType, GridPoint, TowerType } from '../types/game.ts';
import { CANVAS_HEIGHT, CANVAS_WIDTH, GRID_COLS, GRID_ROWS, TILE_SIZE } from '../data/stages.ts';

export interface BiomePalette {
  groundA: string;
  groundB: string;
  groundDetail: string;
  roadFill: string;
  roadEdge: string;
  roadMark: string;
  propMain: string;
  propLight: string;
  propDark: string;
  propStyle: 'tree' | 'lamp' | 'swamp' | 'tech' | 'lava';
}

export const BIOME_PALETTES: Record<BiomeType, BiomePalette> = {
  meadow: {
    groundA: '#225937',
    groundB: '#1E4E30',
    groundDetail: '#2E7246',
    roadFill: '#C5A276',
    roadEdge: '#8D6E48',
    roadMark: '#D8BC95',
    propMain: '#144225',
    propLight: '#2E8B4E',
    propDark: '#0D2B18',
    propStyle: 'tree',
  },
  plaza: {
    groundA: '#355046',
    groundB: '#2E463D',
    groundDetail: '#45675A',
    roadFill: '#B6A894',
    roadEdge: '#7D705F',
    roadMark: '#D2C6B5',
    propMain: '#475569',
    propLight: '#F5B700',
    propDark: '#1E293B',
    propStyle: 'lamp',
  },
  valley: {
    groundA: '#2E5442',
    groundB: '#264838',
    groundDetail: '#3E6F57',
    roadFill: '#B99268',
    roadEdge: '#7D5E3C',
    roadMark: '#D1AF89',
    propMain: '#1E4A36',
    propLight: '#36805B',
    propDark: '#122E21',
    propStyle: 'tree',
  },
  swamp: {
    groundA: '#253D32',
    groundB: '#1E332A',
    groundDetail: '#325444',
    roadFill: '#8F8267',
    roadEdge: '#5B513D',
    roadMark: '#A99C81',
    propMain: '#365314',
    propLight: '#84CC16',
    propDark: '#1A2E05',
    propStyle: 'swamp',
  },
  fortress: {
    groundA: '#333C4A',
    groundB: '#2B3340',
    groundDetail: '#434E61',
    roadFill: '#9B8974',
    roadEdge: '#665747',
    roadMark: '#B8A690',
    propMain: '#475569',
    propLight: '#F97316',
    propDark: '#1E293B',
    propStyle: 'lamp',
  },
  lab: {
    groundA: '#1A2D3D',
    groundB: '#152533',
    groundDetail: '#244157',
    roadFill: '#475E73',
    roadEdge: '#273847',
    roadMark: '#38BDF8',
    propMain: '#1E3A5F',
    propLight: '#38BDF8',
    propDark: '#0F1F33',
    propStyle: 'tech',
  },
  dataplain: {
    groundA: '#173038',
    groundB: '#132830',
    groundDetail: '#1F4450',
    roadFill: '#3F5D66',
    roadEdge: '#22363D',
    roadMark: '#34D399',
    propMain: '#164E63',
    propLight: '#34D399',
    propDark: '#0C2D3A',
    propStyle: 'tech',
  },
  vrcity: {
    groundA: '#222140',
    groundB: '#1B1A34',
    groundDetail: '#312F5C',
    roadFill: '#4E4B78',
    roadEdge: '#2C2A47',
    roadMark: '#C084FC',
    propMain: '#3B0764',
    propLight: '#C084FC',
    propDark: '#1E0738',
    propStyle: 'tech',
  },
  foundry: {
    groundA: '#332422',
    groundB: '#2A1D1B',
    groundDetail: '#47322E',
    roadFill: '#6B554D',
    roadEdge: '#42332D',
    roadMark: '#FB923C',
    propMain: '#7C2D12',
    propLight: '#F97316',
    propDark: '#431407',
    propStyle: 'lava',
  },
  citadel: {
    groundA: '#1D2438',
    groundB: '#171D2E',
    groundDetail: '#2B3654',
    roadFill: '#56607A',
    roadEdge: '#30374A',
    roadMark: '#F5B700',
    propMain: '#312E81',
    propLight: '#F5B700',
    propDark: '#1E1B4B',
    propStyle: 'tech',
  },
  shadow_shrine: {
    groundA: '#1D1829',
    groundB: '#161221',
    groundDetail: '#2E2542',
    roadFill: '#524461',
    roadEdge: '#2A2136',
    roadMark: '#EF4444',
    propMain: '#450A0A',
    propLight: '#EF4444',
    propDark: '#1F0505',
    propStyle: 'lamp',
  },
  frost_spire: {
    groundA: '#1B3648',
    groundB: '#152B3B',
    groundDetail: '#274E66',
    roadFill: '#8DB2C7',
    roadEdge: '#4A6E82',
    roadMark: '#E0F2FE',
    propMain: '#0369A1',
    propLight: '#7DD3FC',
    propDark: '#0C4A6E',
    propStyle: 'tech',
  },
  crimson_rift: {
    groundA: '#33151B',
    groundB: '#281015',
    groundDetail: '#4D1F28',
    roadFill: '#73444A',
    roadEdge: '#402025',
    roadMark: '#F43F5E',
    propMain: '#881337',
    propLight: '#FB7185',
    propDark: '#4C0519',
    propStyle: 'lava',
  },
  neon_grid: {
    groundA: '#111E36',
    groundB: '#0C172B',
    groundDetail: '#1C3359',
    roadFill: '#2C496E',
    roadEdge: '#152942',
    roadMark: '#22D3EE',
    propMain: '#0E7490',
    propLight: '#FACC15',
    propDark: '#083344',
    propStyle: 'tech',
  },
  ruined_throne: {
    groundA: '#112622',
    groundB: '#0C1D1A',
    groundDetail: '#1B3D36',
    roadFill: '#33524A',
    roadEdge: '#192E29',
    roadMark: '#2DD4BF',
    propMain: '#115E59',
    propLight: '#5EEAD4',
    propDark: '#042F2E',
    propStyle: 'swamp',
  },
};

function px(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, color: string): void {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

export function buildRoadTileSet(path: GridPoint[]): Set<string> {
  const set = new Set<string>();
  for (let i = 0; i < path.length - 1; i += 1) {
    const a = path[i];
    const b = path[i + 1];
    const dx = Math.sign(b.x - a.x);
    const dy = Math.sign(b.y - a.y);
    let cx = a.x;
    let cy = a.y;
    set.add(`${cx},${cy}`);
    let guard = 0;
    while ((cx !== b.x || cy !== b.y) && guard < 100) {
      cx += dx;
      cy += dy;
      set.add(`${cx},${cy}`);
      guard += 1;
    }
  }
  return set;
}

export function drawStaticMapLayer(
  ctx: CanvasRenderingContext2D,
  biome: BiomeType,
  path: GridPoint[],
  towerPads: GridPoint[]
): void {
  const pal = BIOME_PALETTES[biome];
  const roadSet = buildRoadTileSet(path);
  const padSet = new Set(towerPads.map((p) => `${p.x},${p.y}`));

  // 1. Checkerboard pixel terrain with micro pixel tufts
  for (let row = 0; row < GRID_ROWS; row += 1) {
    for (let col = 0; col < GRID_COLS; col += 1) {
      const tx = col * TILE_SIZE;
      const ty = row * TILE_SIZE;
      const isAlt = (row + col) % 2 === 0;
      px(ctx, tx, ty, TILE_SIZE, TILE_SIZE, isAlt ? pal.groundA : pal.groundB);

      // Subtle deterministic pixel texture
      const hash = ((col * 73 + row * 137) ^ (col * 19)) & 31;
      if (hash < 10) {
        px(ctx, tx + 8 + (hash % 4) * 6, ty + 10 + (hash % 3) * 8, 4, 4, pal.groundDetail);
        px(ctx, tx + 12 + (hash % 4) * 6, ty + 14 + (hash % 3) * 8, 4, 4, pal.groundDetail);
      }
      if (pal.propStyle === 'tech' && hash % 5 === 0) {
        px(ctx, tx + 4, ty + 22, 16, 2, pal.groundDetail);
        px(ctx, tx + 20, ty + 20, 4, 6, pal.groundDetail);
      }
    }
  }

  // 2. Pixel road tiles with raised borders & cobblestones/circuit dashes
  for (let row = 0; row < GRID_ROWS; row += 1) {
    for (let col = 0; col < GRID_COLS; col += 1) {
      if (!roadSet.has(`${col},${row}`)) continue;
      const tx = col * TILE_SIZE;
      const ty = row * TILE_SIZE;

      px(ctx, tx, ty, TILE_SIZE, TILE_SIZE, pal.roadEdge);
      const top = roadSet.has(`${col},${row - 1}`);
      const bottom = roadSet.has(`${col},${row + 1}`);
      const left = roadSet.has(`${col - 1},${row}`);
      const right = roadSet.has(`${col + 1},${row}`);

      const pad = 4;
      const rx = left ? tx : tx + pad;
      const ry = top ? ty : ty + pad;
      const rw = TILE_SIZE - (left ? 0 : pad) - (right ? 0 : pad);
      const rh = TILE_SIZE - (top ? 0 : pad) - (bottom ? 0 : pad);
      px(ctx, rx, ry, rw, rh, pal.roadFill);

      // Center road pixel markers
      px(ctx, tx + 20, ty + 22, 8, 4, pal.roadMark);
      if ((col + row) % 2 === 0) {
        px(ctx, tx + 10, ty + 12, 4, 4, pal.roadEdge);
        px(ctx, tx + 34, ty + 32, 4, 4, pal.roadEdge);
      }
    }
  }

  // 3. Decorative pixel props on unoccupied grass/terrain tiles
  for (let row = 0; row < GRID_ROWS; row += 1) {
    for (let col = 0; col < GRID_COLS; col += 1) {
      const key = `${col},${row}`;
      if (roadSet.has(key) || padSet.has(key)) continue;
      // Avoid overlapping portal or castle neighbors
      const start = path[0];
      const end = path[path.length - 1];
      if (Math.abs(col - start.x) <= 1 && Math.abs(row - start.y) <= 1) continue;
      if (Math.abs(col - end.x) <= 1 && Math.abs(row - end.y) <= 1) continue;

      const seed = (col * 31 + row * 59 + biome.length * 17) % 100;
      if (seed > 24) continue;

      const cx = col * TILE_SIZE + 24;
      const cy = row * TILE_SIZE + 24;
      drawBiomeProp(ctx, cx, cy, pal);
    }
  }

  // Outer pixel vignette border
  ctx.strokeStyle = '#091018';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, CANVAS_WIDTH - 4, CANVAS_HEIGHT - 4);
}

function drawBiomeProp(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  pal: BiomePalette
): void {
  if (pal.propStyle === 'tree') {
    // Ground shadow
    px(ctx, cx - 12, cy + 10, 24, 6, 'rgba(0,0,0,0.28)');
    // Trunk
    px(ctx, cx - 4, cy + 2, 8, 12, '#5C3A21');
    // Tiered pixel pine foliage
    px(ctx, cx - 14, cy - 4, 28, 10, pal.propDark);
    px(ctx, cx - 12, cy - 10, 24, 10, pal.propMain);
    px(ctx, cx - 8, cy - 16, 16, 8, pal.propLight);
    px(ctx, cx - 4, cy - 20, 8, 6, pal.propLight);
  } else if (pal.propStyle === 'swamp') {
    px(ctx, cx - 12, cy + 8, 24, 6, 'rgba(0,0,0,0.3)');
    px(ctx, cx - 3, cy, 6, 10, '#D6D3D1');
    px(ctx, cx - 11, cy - 8, 22, 10, pal.propMain);
    px(ctx, cx - 7, cy - 12, 14, 6, pal.propLight);
    px(ctx, cx - 5, cy - 6, 4, 4, '#FEF08A');
    px(ctx, cx + 3, cy - 4, 4, 4, '#FEF08A');
  } else if (pal.propStyle === 'lamp') {
    px(ctx, cx - 8, cy + 10, 16, 4, 'rgba(0,0,0,0.3)');
    px(ctx, cx - 4, cy + 6, 8, 6, pal.propDark);
    px(ctx, cx - 2, cy - 10, 4, 18, pal.propMain);
    px(ctx, cx - 6, cy - 16, 12, 8, pal.propDark);
    px(ctx, cx - 4, cy - 14, 8, 4, pal.propLight);
  } else if (pal.propStyle === 'lava') {
    px(ctx, cx - 10, cy + 8, 20, 6, 'rgba(0,0,0,0.35)');
    px(ctx, cx - 8, cy - 2, 16, 12, pal.propDark);
    px(ctx, cx - 6, cy - 10, 8, 12, pal.propMain);
    px(ctx, cx + 2, cy - 6, 6, 10, pal.propMain);
    px(ctx, cx - 4, cy - 8, 4, 6, pal.propLight);
  } else {
    // Tech server pillar / crystal node
    px(ctx, cx - 10, cy + 8, 20, 6, 'rgba(0,0,0,0.35)');
    px(ctx, cx - 9, cy - 12, 18, 22, pal.propDark);
    px(ctx, cx - 7, cy - 10, 14, 18, pal.propMain);
    px(ctx, cx - 4, cy - 6, 8, 3, pal.propLight);
    px(ctx, cx - 4, cy, 8, 3, pal.propLight);
  }
}

export function drawPortal(ctx: CanvasRenderingContext2D, tile: GridPoint, time: number): void {
  const cx = tile.x * TILE_SIZE + TILE_SIZE / 2;
  const cy = tile.y * TILE_SIZE + TILE_SIZE / 2;
  const pulse = Math.floor(Math.sin(time * 5) * 2);

  // Outer pixel rune frame
  px(ctx, cx - 20, cy - 20, 40, 40, '#1E1B4B');
  px(ctx, cx - 16 - pulse, cy - 16 - pulse, 32 + pulse * 2, 32 + pulse * 2, '#6D28D9');
  px(ctx, cx - 12, cy - 12, 24, 24, '#A855F7');
  px(ctx, cx - 6 + pulse, cy - 6, 12, 12, '#F5D0FE');

  // Orbiting pixel sparks
  for (let i = 0; i < 4; i += 1) {
    const angle = time * 3 + (i * Math.PI) / 2;
    const sx = cx + Math.cos(angle) * 18;
    const sy = cy + Math.sin(angle) * 18;
    px(ctx, sx - 2, sy - 2, 4, 4, '#E879F9');
  }

  // Label above portal
  ctx.font = '700 10px "Chakra Petch", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#070B11';
  ctx.fillRect(cx - 32, cy - 35, 64, 13);
  ctx.fillStyle = '#F5D0FE';
  ctx.fillText('CỔNG QUÁI', cx, cy - 25);
}

export function drawCastle(
  ctx: CanvasRenderingContext2D,
  tile: GridPoint,
  hp: number,
  maxHp: number,
  time: number
): void {
  const cx = tile.x * TILE_SIZE + TILE_SIZE / 2;
  const cy = tile.y * TILE_SIZE + TILE_SIZE / 2;

  // Base shadow
  px(ctx, cx - 24, cy + 16, 48, 8, 'rgba(0,0,0,0.45)');
  // Stone keep body
  px(ctx, cx - 22, cy - 16, 44, 34, '#334155');
  px(ctx, cx - 19, cy - 13, 38, 28, '#CBD5E1');
  px(ctx, cx - 19, cy + 7, 38, 8, '#94A3B8');

  // Battlements (crenellations)
  for (let i = -20; i <= 12; i += 10) {
    px(ctx, cx + i, cy - 22, 8, 8, '#E2E8F0');
    px(ctx, cx + i, cy - 22, 8, 2, '#F8FAFC');
  }

  // Arched wooden gate
  px(ctx, cx - 8, cy - 2, 16, 17, '#1E293B');
  px(ctx, cx - 6, cy, 12, 15, '#92400E');
  px(ctx, cx - 2, cy + 5, 4, 4, '#F5B700');

  // Flagpole + waving red pixel flag
  const wave = Math.sin(time * 7) > 0 ? 0 : 2;
  px(ctx, cx - 1, cy - 38, 3, 18, '#F8FAFC');
  px(ctx, cx + 2, cy - 38, 10, 6, '#EF4444');
  px(ctx, cx + 10, cy - 36 + wave, 6, 5, '#DC2626');

  // Crisp HP bar below castle
  const ratio = Math.max(0, hp / Math.max(1, maxHp));
  const barW = 48;
  px(ctx, cx - barW / 2 - 2, cy + 20, barW + 4, 10, '#090F17');
  const hpColor = ratio > 0.5 ? '#22C55E' : ratio > 0.25 ? '#F5B700' : '#EF4444';
  px(ctx, cx - barW / 2, cy + 22, Math.round(barW * ratio), 6, hpColor);

  ctx.font = '700 10px "Chakra Petch", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#070B11';
  ctx.fillRect(cx - 38, cy + 31, 76, 13);
  ctx.fillStyle = '#F8FAFC';
  ctx.fillText(`THÀNH ${hp}/${maxHp}`, cx, cy + 41);
}

export function drawTowerPad(
  ctx: CanvasRenderingContext2D,
  tile: GridPoint,
  isHovered: boolean,
  canAfford: boolean
): void {
  const cx = tile.x * TILE_SIZE + TILE_SIZE / 2;
  const cy = tile.y * TILE_SIZE + TILE_SIZE / 2;

  px(ctx, cx - 18, cy - 18, 36, 36, '#1E293B');
  px(ctx, cx - 15, cy - 15, 30, 30, isHovered ? (canAfford ? '#365314' : '#450A0A') : '#334155');
  px(ctx, cx - 11, cy - 11, 22, 22, '#243244');

  // Corner pixel rivets
  const rivet = isHovered ? (canAfford ? '#F5B700' : '#EF4444') : '#64748B';
  px(ctx, cx - 14, cy - 14, 4, 4, rivet);
  px(ctx, cx + 10, cy - 14, 4, 4, rivet);
  px(ctx, cx - 14, cy + 10, 4, 4, rivet);
  px(ctx, cx + 10, cy + 10, 4, 4, rivet);

  // Plus icon in center
  const plusColor = isHovered ? (canAfford ? '#FEF08A' : '#FCA5A5') : '#94A3B8';
  px(ctx, cx - 5, cy - 1, 10, 2, plusColor);
  px(ctx, cx - 1, cy - 5, 2, 10, plusColor);
}

export function drawTowerSprite(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  type: TowerType,
  level: number,
  angle: number,
  isSelected: boolean,
  range: number
): void {
  // Range preview circle when selected
  if (isSelected) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, range, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(245, 183, 0, 0.10)';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 4]);
    ctx.strokeStyle = 'rgba(245, 183, 0, 0.85)';
    ctx.stroke();
    ctx.restore();
  }

  // Stone base platform (upgrades get metallic/gold trim)
  const trimColor = level === 1 ? '#64748B' : level === 2 ? '#38BDF8' : '#F5B700';
  px(ctx, x - 18, y - 16, 36, 34, '#0F172A');
  px(ctx, x - 16, y - 14, 32, 30, trimColor);
  px(ctx, x - 13, y - 11, 26, 24, '#334155');

  // Rotating turret head
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y - 2));
  ctx.rotate(angle);

  if (type === 'arrow') {
    // Rapid gun turret (twin barrels at Lv2+)
    px(ctx, -9, -9, 18, 18, '#B45309');
    px(ctx, -7, -7, 14, 14, '#F5B700');
    if (level >= 2) {
      px(ctx, 4, -6, 15, 4, '#E2E8F0');
      px(ctx, 4, 2, 15, 4, '#E2E8F0');
    } else {
      px(ctx, 4, -3, 15, 6, '#E2E8F0');
    }
    px(ctx, -3, -3, 6, 6, '#FEF08A');
  } else if (type === 'frost') {
    // Frost Crystal Cannon
    px(ctx, -10, -10, 20, 20, '#0369A1');
    px(ctx, -7, -7, 14, 14, '#38BDF8');
    px(ctx, 4, -4, 14, 8, '#BAE6FD');
    px(ctx, 14, -2, 5, 4, '#F0F9FF');
    px(ctx, -4, -4, 8, 8, '#E0F2FE');
  } else if (type === 'cannon') {
    // Heavy Splash Mortar
    px(ctx, -11, -11, 22, 22, '#7C2D12');
    px(ctx, -8, -8, 16, 16, '#EA580C');
    px(ctx, 2, -6, 16, 12, '#1E293B');
    px(ctx, 14, -7, 4, 14, '#F97316');
    px(ctx, -4, -4, 8, 8, '#FDBA74');
  } else if (type === 'tesla') {
    // Tesla Electric Coil Turret (copper rings + glowing cyan-white orb)
    px(ctx, -10, -10, 20, 20, '#0E7490');
    px(ctx, -8, -8, 16, 16, '#164E63');
    // Copper coil fins
    px(ctx, -6, -11, 12, 3, '#D97706');
    px(ctx, -6, 8, 12, 3, '#D97706');
    // Arc prongs pointing forward
    px(ctx, 5, -7, 11, 3, '#38BDF8');
    px(ctx, 5, 4, 11, 3, '#38BDF8');
    px(ctx, 13, -5, 4, 10, '#E0F2FE');
    // Central high-voltage orb
    px(ctx, -5, -5, 10, 10, '#06B6D4');
    px(ctx, -3, -3, 6, 6, '#F0FDFA');
    if (level >= 3) {
      px(ctx, 16, -2, 4, 4, '#F5B700');
    }
  } else if (type === 'flame') {
    // Industrial Flamethrower Turret (pressurized crimson tank + brass cone nozzle)
    px(ctx, -11, -10, 16, 20, '#7F1D1D');
    px(ctx, -9, -8, 12, 16, '#DC2626');
    px(ctx, -6, -5, 6, 10, '#F59E0B');
    // Brass heavy nozzle
    px(ctx, 3, -5, 11, 10, '#92400E');
    px(ctx, 5, -3, 9, 6, '#D97706');
    px(ctx, 13, -6, 4, 12, '#451A03');
    // Pilot flame spark at nozzle tip
    px(ctx, 16, -3, 4, 6, '#F97316');
    px(ctx, 18, -1, 3, 2, '#FEF08A');
  } else {
    // AI Plasma Laser Spire
    px(ctx, -10, -10, 20, 20, '#581C87');
    px(ctx, -7, -7, 14, 14, '#9333EA');
    px(ctx, 4, -3, 17, 6, '#D8B4FE');
    px(ctx, 16, -5, 4, 10, '#F5D0FE');
    px(ctx, -4, -4, 8, 8, '#F5B700');
  }
  ctx.restore();

  // Level stars at bottom of tower base
  for (let i = 0; i < level; i += 1) {
    const sx = x - (level - 1) * 5 + i * 10;
    px(ctx, sx - 2, y + 12, 5, 5, '#0F172A');
    px(ctx, sx - 1, y + 13, 3, 3, '#F5B700');
  }
}

export interface EnemyVisualStatus {
  frozen?: boolean;
  poisoned?: boolean;
  burning?: boolean;
  shredded?: boolean;
  shield?: number;
  maxShield?: number;
  hasted?: boolean;
  phasing?: boolean;
  windWall?: boolean;
  intangible?: boolean;
  overdrive?: boolean;
  bossName?: string;
}

export function isBossEnemyType(type: EnemyType): boolean {
  return type === 'media_boss' || type === 'ai_overlord' || type.startsWith('boss_');
}

export function drawEnemySprite(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  type: EnemyType,
  hp: number,
  maxHp: number,
  animTime: number,
  isSlowed: boolean,
  hitFlash: number,
  status?: EnemyVisualStatus
): void {
  const isFrozen = Boolean(status?.frozen);
  const bob = isFrozen ? 0 : Math.round(Math.sin(animTime * 9) * 2);
  const flash = hitFlash > 0;
  const isBoss = isBossEnemyType(type);
  const isHeavy = isBoss || type === 'overclock_carrier';
  const s = isBoss ? 1.42 : type === 'overclock_carrier' ? 1.2 : type === 'virus_mini' ? 0.72 : 1;

  ctx.save();
  if (status?.phasing || status?.intangible) {
    ctx.globalAlpha = status?.intangible ? 0.48 : 0.58;
  }
  ctx.translate(Math.round(x), Math.round(y + bob));

  // Shadow
  px(ctx, -11 * s, 10 * s - bob, 22 * s, 5 * s, 'rgba(0,0,0,0.38)');

  if (type === 'rumor_slime') {
    const body = flash ? '#FFFFFF' : isSlowed || isFrozen ? '#7DD3FC' : '#22C55E';
    const dark = flash ? '#E2E8F0' : isSlowed || isFrozen ? '#0284C7' : '#15803D';
    px(ctx, -12, -6, 24, 16, dark);
    px(ctx, -10, -10, 20, 16, body);
    px(ctx, -6, -4, 4, 4, '#0F172A');
    px(ctx, 3, -4, 4, 4, '#0F172A');
    px(ctx, -8, -8, 4, 2, '#BBF7D0');
  } else if (type === 'tabloid_bat') {
    const wingY = isFrozen ? -2 : Math.sin(animTime * 20) > 0 ? -6 : 2;
    const body = flash ? '#FFFFFF' : isSlowed || isFrozen ? '#7DD3FC' : '#EF4444';
    px(ctx, -16, wingY, 8, 6, '#7F1D1D');
    px(ctx, 8, wingY, 8, 6, '#7F1D1D');
    px(ctx, -8, -7, 16, 14, body);
    px(ctx, -4, -3, 3, 3, '#FEF08A');
    px(ctx, 2, -3, 3, 3, '#FEF08A');
  } else if (type === 'spam_bot') {
    const body = flash ? '#FFFFFF' : isSlowed || isFrozen ? '#7DD3FC' : '#94A3B8';
    px(ctx, -2, -16, 4, 6, '#F5B700');
    px(ctx, -11, -10, 22, 20, '#334155');
    px(ctx, -9, -8, 18, 16, body);
    px(ctx, -6, -4, 12, 5, '#0F172A');
    px(ctx, -4, -3, 3, 3, '#EF4444');
    px(ctx, 1, -3, 3, 3, '#EF4444');
  } else if (type === 'bias_golem') {
    const body = flash ? '#FFFFFF' : isSlowed || isFrozen ? '#7DD3FC' : '#D97706';
    px(ctx, -15, -14, 30, 26, '#451A03');
    px(ctx, -12, -11, 24, 20, body);
    px(ctx, -8, -6, 16, 6, '#78350F');
    px(ctx, -6, -5, 4, 4, '#FEF08A');
    px(ctx, 2, -5, 4, 4, '#FEF08A');
  } else if (type === 'cyber_drone') {
    const body = flash ? '#FFFFFF' : isSlowed || isFrozen ? '#7DD3FC' : '#38BDF8';
    px(ctx, -14, -4, 28, 8, '#1E293B');
    px(ctx, -10, -10, 20, 20, '#0284C7');
    px(ctx, -7, -7, 14, 14, body);
    px(ctx, -3, -3, 6, 6, '#EF4444');
  } else if (type === 'firewall_knight') {
    const body = flash ? '#FFFFFF' : isSlowed || isFrozen ? '#7DD3FC' : '#3B82F6';
    px(ctx, -14, -14, 28, 26, '#0F172A');
    px(ctx, -11, -11, 22, 20, '#1D4ED8');
    px(ctx, -9, -9, 18, 16, body);
    px(ctx, -3, -18, 6, 5, '#38BDF8');
    px(ctx, -7, -6, 14, 4, '#0F172A');
    px(ctx, -5, -5, 10, 2, '#67E8F9');
    px(ctx, -15, -6, 7, 16, '#0891B2');
    px(ctx, -14, -4, 5, 12, '#A5F3FC');
  } else if (type === 'virus_splitter') {
    const pulse = Math.round(Math.sin(animTime * 14) * 1.5);
    const body = flash ? '#FFFFFF' : isSlowed || isFrozen ? '#7DD3FC' : '#84CC16';
    px(ctx, -14 - pulse, -10, 28 + pulse * 2, 20, '#365314');
    px(ctx, -12, -12, 24, 24, '#4D7C0F');
    px(ctx, -10, -9, 20, 18, body);
    px(ctx, -2, -16, 4, 4, '#BEF264');
    px(ctx, -2, 12, 4, 4, '#BEF264');
    px(ctx, -16, -2, 4, 4, '#BEF264');
    px(ctx, 12, -2, 4, 4, '#BEF264');
    px(ctx, -7, -3, 5, 6, '#14532D');
    px(ctx, 2, -3, 5, 6, '#14532D');
    px(ctx, -6, -2, 3, 3, '#FEF08A');
    px(ctx, 3, -2, 3, 3, '#FEF08A');
  } else if (type === 'virus_mini') {
    const body = flash ? '#FFFFFF' : isSlowed || isFrozen ? '#7DD3FC' : '#A3E635';
    px(ctx, -8, -8, 16, 16, '#365314');
    px(ctx, -6, -6, 12, 12, body);
    px(ctx, -3, -2, 2, 3, '#0F172A');
    px(ctx, 1, -2, 2, 3, '#0F172A');
  } else if (type === 'medic_drone') {
    const body = flash ? '#FFFFFF' : isSlowed || isFrozen ? '#7DD3FC' : '#F8FAFC';
    px(ctx, -14, -6, 28, 12, '#065F46');
    px(ctx, -11, -11, 22, 22, '#059669');
    px(ctx, -9, -9, 18, 18, body);
    px(ctx, -2, -6, 4, 12, '#10B981');
    px(ctx, -6, -2, 12, 4, '#10B981');
    px(ctx, -2, -16, 4, 5, '#34D399');
  } else if (type === 'glitch_phantom') {
    const jitter = isFrozen ? 0 : Math.round(Math.sin(animTime * 28) * 2);
    const body = flash ? '#FFFFFF' : isSlowed || isFrozen ? '#7DD3FC' : '#E879F9';
    px(ctx, -12 + jitter, -13, 24, 22, '#4A044E');
    px(ctx, -10, -11, 20, 18, '#A21CAF');
    px(ctx, -8 - jitter * 0.5, -9, 16, 14, body);
    px(ctx, -9, 7, 5, 5, '#C026D3');
    px(ctx, -2, 7, 4, 6, '#F0ABFC');
    px(ctx, 4, 7, 5, 5, '#C026D3');
    px(ctx, -6, -5, 4, 4, '#0F172A');
    px(ctx, 2, -5, 4, 4, '#0F172A');
    px(ctx, -5, -4, 2, 2, '#22D3EE');
    px(ctx, 3, -4, 2, 2, '#22D3EE');
  } else if (type === 'overclock_carrier') {
    const body = flash ? '#FFFFFF' : isSlowed || isFrozen ? '#7DD3FC' : '#B91C1C';
    px(ctx, -18, -12, 6, 26, '#1E293B');
    px(ctx, 12, -12, 6, 26, '#1E293B');
    px(ctx, -15, -16, 30, 30, '#450A0A');
    px(ctx, -12, -13, 24, 24, body);
    px(ctx, -12, -13, 24, 4, '#F5B700');
    px(ctx, -12, 7, 24, 4, '#F5B700');
    const glow = Math.sin(animTime * 15) > 0 ? '#FEF08A' : '#FB923C';
    px(ctx, -6, -6, 12, 10, '#0F172A');
    px(ctx, -4, -4, 8, 6, glow);
  } else if (type.startsWith('boss_')) {
    const stride = isFrozen ? 0 : Math.round(Math.sin(animTime * 11) * 3);
    const sway = isFrozen ? 0 : Math.round(Math.sin(animTime * 8) * 2.5);
    const pulse = Math.sin(animTime * 14);
    const hit = flash;

    if (type === 'boss_garen') {
      // GAREN (LoL): Crimson flowing cape, giant blue-gold Demacian pauldrons, massive greatsword
      // Flowing crimson cape
      px(ctx, -15 + sway, -12, 26, 26, '#7F1D1D');
      px(ctx, -13 + sway, -10, 22, 22, '#B91C1C');
      // Animated heavy armored boots
      px(ctx, -9, 10 + stride, 7, 10, '#1E3A8A');
      px(ctx, -9, 16 + stride, 7, 4, '#F5B700');
      px(ctx, 2, 10 - stride, 7, 10, '#1E3A8A');
      px(ctx, 2, 16 - stride, 7, 4, '#F5B700');
      // White-silver armor & blue Demacian surcoat
      px(ctx, -11, -12, 22, 24, '#0F172A');
      px(ctx, -9, -10, 18, 20, hit ? '#FFFFFF' : '#E2E8F0');
      px(ctx, -6, -10, 12, 20, hit ? '#FFFFFF' : '#1D4ED8');
      px(ctx, -4, -7, 8, 9, '#F5B700'); // Winged golden crest
      px(ctx, -2, -5, 4, 5, '#FEF08A');
      px(ctx, -10, 6, 20, 4, '#F5B700'); // Gold belt
      // ICONIC GIANT CURVED DEMACIAN PAULDRONS
      px(ctx, -23, -15, 14, 15, '#0F172A');
      px(ctx, -22, -14, 12, 13, hit ? '#FFFFFF' : '#1E40AF');
      px(ctx, -22, -14, 12, 4, '#F5B700');
      px(ctx, -22, -5, 12, 3, '#F5B700');
      px(ctx, 9, -15, 14, 15, '#0F172A');
      px(ctx, 10, -14, 12, 13, hit ? '#FFFFFF' : '#1E40AF');
      px(ctx, 10, -14, 12, 4, '#F5B700');
      px(ctx, 10, -5, 12, 3, '#F5B700');
      // Head, swept brown hair & stern jaw
      px(ctx, -8, -26, 16, 14, '#0F172A');
      px(ctx, -7, -24, 14, 11, '#FDBA74');
      px(ctx, -8, -28, 16, 6, '#451A03');
      px(ctx, -5, -29, 10, 3, '#78350F');
      px(ctx, -5, -20, 3, 2, '#0F172A');
      px(ctx, 2, -20, 3, 2, '#0F172A');
      px(ctx, -3, -15, 6, 2, '#9A3412');
      // MASSIVE DEMACIAN GREATSWORD (raised on right side)
      px(ctx, 19, -36, 9, 34, '#0F172A');
      px(ctx, 20, -35, 7, 32, '#CBD5E1');
      px(ctx, 22, -34, 3, 30, '#F8FAFC');
      px(ctx, 25, -34, 2, 28, '#38BDF8'); // Justice edge gleam
      px(ctx, 14, -4, 19, 5, '#F5B700'); // Wide gold crossguard
      px(ctx, 22, -3, 3, 3, '#38BDF8'); // Sapphire gem
      px(ctx, 21, 1, 5, 9, '#1E3A8A'); // Hilt
      px(ctx, 20, 9, 7, 4, '#F5B700'); // Pommel
    } else if (type === 'boss_jett') {
      // JETT (Valorant): Silver-white hair with top bun, white-cyan windbreaker, scarf, 5 orbiting kunai
      // Long fluttering cyan/white wind scarf trailing behind
      px(ctx, -24, -12 + sway, 16, 5, '#0284C7');
      px(ctx, -28, -9 + sway, 14, 4, '#7DD3FC');
      // Agile dark tactical pants & white boots
      px(ctx, -7, 8 + stride, 5, 11, '#1E293B');
      px(ctx, -7, 15 + stride, 5, 4, '#F8FAFC');
      px(ctx, 2, 8 - stride, 5, 11, '#1E293B');
      px(ctx, 2, 15 - stride, 5, 4, '#F8FAFC');
      // Slim torso: cropped white-and-sky-blue tactical windbreaker
      px(ctx, -10, -11, 20, 20, '#0F172A');
      px(ctx, -9, -10, 18, 17, hit ? '#FFFFFF' : '#E0F2FE');
      px(ctx, -5, -10, 10, 17, '#0F172A'); // Dark undershirt
      px(ctx, -9, -10, 5, 14, hit ? '#FFFFFF' : '#F8FAFC'); // Left jacket lapel
      px(ctx, 4, -10, 5, 14, hit ? '#FFFFFF' : '#F8FAFC'); // Right jacket lapel
      px(ctx, -8, -11, 16, 4, '#38BDF8'); // Cyan collar/scarf wrap
      // Sleeves & fingerless gloves
      px(ctx, -14, -9, 5, 14, '#0284C7');
      px(ctx, -14, 3, 4, 4, '#FED7AA');
      px(ctx, 9, -9, 5, 14, '#0284C7');
      px(ctx, 10, 3, 4, 4, '#FED7AA');
      // Head + iconic silver-white swept bangs & spiky high bun
      px(ctx, -7, -25, 14, 13, '#0F172A');
      px(ctx, -6, -23, 12, 11, '#FED7AA');
      px(ctx, -5, -19, 3, 2, '#0F172A');
      px(ctx, 2, -19, 3, 2, '#0F172A');
      px(ctx, -8, -28, 16, 7, '#F8FAFC'); // Bright white hair
      px(ctx, -9, -24, 4, 8, '#E2E8F0'); // Swept left bang
      px(ctx, 6, -24, 3, 6, '#E2E8F0');
      px(ctx, -4, -34, 8, 7, '#F8FAFC'); // High top bun!
      px(ctx, -2, -36, 5, 3, '#BAE6FD'); // Spiky hair tip
      px(ctx, -5, -29, 10, 2, '#38BDF8'); // Hair tie
      // 5 SIGNATURE FLOATING CYAN BLADE STORM KUNAI orbiting in fan arc!
      const kunaiAngles = [-2.5, -2.0, -1.57, -1.1, -0.6];
      kunaiAngles.forEach((ang, idx) => {
        const floatY = Math.round(Math.sin(animTime * 14 + idx * 1.1) * 3);
        const kx = Math.round(Math.cos(ang) * 24);
        const ky = Math.round(Math.sin(ang) * 18) - 6 + floatY;
        px(ctx, kx - 5, ky - 2, 10, 4, '#0EA5E9');
        px(ctx, kx - 3, ky - 1, 7, 2, '#E0F2FE');
      });
    } else if (type === 'boss_yasuo') {
      // YASUO (LoL): Huge fluffy dark ponytail, nose scar, single layered steel shoulder pad, katana
      // Flowing spiky ponytail behind head
      px(ctx, -22, -26 + sway, 13, 8, '#0F172A');
      px(ctx, -26, -23 + sway, 12, 7, '#1E293B');
      px(ctx, -12, -26, 3, 5, '#E2E8F0'); // White ponytail tie
      // Dark hakama & sandals striding
      px(ctx, -9, 8 + stride, 7, 11, '#1E293B');
      px(ctx, 2, 8 - stride, 7, 11, '#1E293B');
      px(ctx, -9, 17 + stride, 7, 3, '#78350F');
      px(ctx, 2, 17 - stride, 7, 3, '#78350F');
      // Blue Ionian open haori tunic + chest sash + rope belt
      px(ctx, -11, -11, 22, 20, '#0F172A');
      px(ctx, -9, -10, 18, 18, hit ? '#FFFFFF' : '#1E3A8A');
      px(ctx, -4, -10, 8, 12, '#FDBA74'); // Open chest
      px(ctx, -9, -10, 18, 5, '#38BDF8'); // Flowing pale-blue neck scarf
      px(ctx, -10, 4, 20, 4, '#92400E'); // Rope belt
      // ICONIC ASYMMETRIC LAYERED IRON LEFT SHOULDER GUARD
      px(ctx, -21, -14, 13, 13, '#0F172A');
      px(ctx, -20, -13, 11, 4, '#CBD5E1');
      px(ctx, -19, -9, 10, 4, '#94A3B8');
      px(ctx, -18, -5, 9, 3, '#64748B');
      // Right sleeve
      px(ctx, 9, -8, 6, 13, '#1E3A8A');
      px(ctx, 10, 3, 4, 4, '#FDBA74');
      // Head, wild spiky dark hair & iconic horizontal scar across nose
      px(ctx, -8, -25, 16, 13, '#0F172A');
      px(ctx, -7, -23, 14, 11, '#FDBA74');
      px(ctx, -5, -19, 3, 2, '#0F172A');
      px(ctx, 2, -19, 3, 2, '#0F172A');
      px(ctx, -4, -17, 8, 2, '#DC2626'); // Iconic nose-bridge scar!
      px(ctx, -4, -13, 8, 2, '#334155'); // Stubble
      px(ctx, -10, -30, 20, 8, '#0F172A'); // Wild spiky hair
      px(ctx, -7, -33, 5, 4, '#1E293B');
      px(ctx, 1, -32, 6, 4, '#1E293B');
      // Curved gleaming Katana + swirling wind trail
      ctx.save();
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(10, 6);
      ctx.quadraticCurveTo(22, -10, 28, -32);
      ctx.stroke();
      ctx.strokeStyle = '#E0F2FE';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(10, 5);
      ctx.quadraticCurveTo(22, -10, 28, -32);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(125, 211, 252, 0.75)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(20, -12, 12, -1.2 + animTime * 4, 0.8 + animTime * 4);
      ctx.stroke();
      ctx.restore();
      px(ctx, 7, 3, 8, 3, '#F5B700'); // Gold katana guard
    } else if (type === 'boss_omen') {
      // OMEN (Valorant): Hovering shadowy indigo cloak, arm bandages, deep hood with 3 cyan vertical slits
      // Wispy floating shadow tendrils beneath cloak (glides without feet)
      px(ctx, -13, 12 + sway, 6, 9, '#1E1B4B');
      px(ctx, -3, 14 - sway, 6, 10, '#312E81');
      px(ctx, 7, 12 + sway, 6, 9, '#1E1B4B');
      // Tattered layered indigo cloak
      px(ctx, -16, -13, 32, 28, '#090D16');
      px(ctx, -14, -11, 28, 24, hit ? '#FFFFFF' : '#312E81');
      px(ctx, -9, -11, 18, 22, '#1E1B4B'); // Inner dark void torso
      px(ctx, -6, -6, 12, 12, '#090D16');
      // Ribbed dark metallic shoulder pauldrons
      px(ctx, -20, -14, 9, 10, '#334155');
      px(ctx, -19, -12, 7, 2, '#64748B');
      px(ctx, 11, -14, 9, 10, '#334155');
      px(ctx, 12, -12, 7, 2, '#64748B');
      // Iconic bandage-wrapped arms
      px(ctx, -18, -3, 6, 12, '#475569');
      px(ctx, -18, 0, 6, 2, '#94A3B8');
      px(ctx, -18, 4, 6, 2, '#94A3B8');
      px(ctx, 12, -3, 6, 12, '#475569');
      px(ctx, 12, 0, 6, 2, '#94A3B8');
      px(ctx, 12, 4, 6, 2, '#94A3B8');
      // Deep pointed indigo hood & pitch-black void face
      px(ctx, -12, -29, 24, 18, '#090D16');
      px(ctx, -10, -27, 20, 15, '#312E81');
      px(ctx, -6, -32, 12, 5, '#312E81'); // Pointed hood peak
      px(ctx, -8, -24, 16, 12, '#020617'); // Pitch black face cavity
      // ICONIC 3 VERTICAL GLOWING CYAN EYE SLITS (middle tallest!)
      px(ctx, -6, -21, 3, 7, '#06B6D4');
      px(ctx, -5, -20, 1, 5, '#ECFEFF');
      px(ctx, -1, -22, 3, 9, '#22D3EE');
      px(ctx, 0, -21, 1, 7, '#ECFEFF');
      px(ctx, 4, -21, 3, 7, '#06B6D4');
      px(ctx, 5, -20, 1, 5, '#ECFEFF');
      // Swirling Paranoia shadow orb in right hand
      const orbR = 6 + Math.round(pulse * 1.5);
      px(ctx, 16 - orbR / 2, -6 - orbR / 2, orbR, orbR, '#4C1D95');
      px(ctx, 16 - 2, -6 - 2, 4, 4, '#22D3EE');
    } else if (type === 'boss_zed') {
      // ZED (LoL): Silver-crimson ninja helmet, glowing red visor eyes, spiked shoulders, TWIN WRIST BLADES
      // Shadow mist wisps trailing behind
      px(ctx, -20, 4 + sway, 8, 12, 'rgba(24, 24, 27, 0.7)');
      px(ctx, 12, 4 - sway, 8, 12, 'rgba(24, 24, 27, 0.7)');
      // Agile shinobi legs & crimson greaves
      px(ctx, -8, 8 + stride, 6, 11, '#18181B');
      px(ctx, -8, 13 + stride, 6, 5, '#991B1B');
      px(ctx, 2, 8 - stride, 6, 11, '#18181B');
      px(ctx, 2, 13 - stride, 6, 5, '#991B1B');
      // Armored black & blood-red ninja torso
      px(ctx, -11, -12, 22, 22, '#09090B');
      px(ctx, -9, -10, 18, 18, hit ? '#FFFFFF' : '#991B1B');
      px(ctx, -6, -9, 12, 14, '#27272A'); // Steel chest plates
      px(ctx, -3, -7, 6, 10, '#DC2626'); // Crimson center stripe
      px(ctx, -10, 5, 20, 3, '#EF4444'); // Red shinobi sash
      // Sharp spiked dark-steel & crimson shoulder armor
      px(ctx, -20, -14, 11, 9, '#09090B');
      px(ctx, -19, -13, 9, 7, '#52525B');
      px(ctx, -22, -16, 5, 4, '#DC2626'); // Shoulder spike
      px(ctx, 9, -14, 11, 9, '#09090B');
      px(ctx, 10, -13, 9, 7, '#52525B');
      px(ctx, 17, -16, 5, 4, '#DC2626'); // Shoulder spike
      // ICONIC ZED SILVER HELMET + CRIMSON CREST + GLOWING RED EYES
      px(ctx, -10, -28, 20, 16, '#09090B');
      px(ctx, -9, -27, 18, 14, '#71717A'); // Metallic silver mask
      px(ctx, -3, -32, 6, 10, '#DC2626'); // Crimson helmet ridge/fin
      px(ctx, -7, -23, 14, 7, '#18181B'); // Visor slit
      px(ctx, -6, -21, 5, 3, '#EF4444'); // Glowing red left eye
      px(ctx, -5, -21, 2, 2, '#FECACA');
      px(ctx, 1, -21, 5, 3, '#EF4444'); // Glowing red right eye
      px(ctx, 3, -21, 2, 2, '#FECACA');
      px(ctx, -5, -16, 10, 3, '#A1A1AA'); // Metallic mouthplate
      // TWIN CURVED SHADOW WRIST BLADES extending wide from BOTH hands!
      px(ctx, -31, -4, 16, 5, '#09090B');
      px(ctx, -30, -3, 14, 3, '#E4E4E7');
      px(ctx, -32, -2, 8, 2, '#EF4444'); // Shadow edge
      px(ctx, 15, -4, 16, 5, '#09090B');
      px(ctx, 16, -3, 14, 3, '#E4E4E7');
      px(ctx, 24, -2, 8, 2, '#EF4444'); // Shadow edge
    } else if (type === 'boss_sage') {
      // SAGE (Valorant): Long straight black hair, white-black Sentinel robe with jade trim, radiant jade orbs
      // Long flowing jet-black hair behind back
      px(ctx, -11, -24, 22, 24, '#090F17');
      // Tall white-and-black traditional Sentinel robe
      px(ctx, -11, 6 + stride, 9, 13, '#F8FAFC');
      px(ctx, 2, 6 - stride, 9, 13, '#F8FAFC');
      px(ctx, -12, -12, 24, 26, '#064E3B');
      px(ctx, -10, -10, 20, 24, hit ? '#FFFFFF' : '#F8FAFC');
      px(ctx, -4, -10, 8, 24, '#0F172A'); // Center black sash
      px(ctx, -10, 3, 20, 3, '#10B981'); // Radiant jade waist trim
      px(ctx, -14, -9, 5, 16, '#0F172A'); // Black sleeves
      px(ctx, 9, -9, 5, 16, '#0F172A');
      px(ctx, -14, 5, 5, 3, '#34D399'); // Jade cuff
      px(ctx, 9, 5, 5, 3, '#34D399');
      // Serene face, black hair & emerald earrings
      px(ctx, -7, -25, 14, 13, '#0F172A');
      px(ctx, -6, -23, 12, 11, '#FED7AA');
      px(ctx, -8, -28, 16, 6, '#0F172A');
      px(ctx, -4, -31, 8, 4, '#0F172A'); // Top hair crown
      px(ctx, -8, -17, 2, 4, '#34D399'); // Jade earrings
      px(ctx, 6, -17, 2, 4, '#34D399');
      px(ctx, -4, -19, 2, 2, '#0F172A');
      px(ctx, 2, -19, 2, 2, '#0F172A');
      // LARGE RADIANT ORBITING JADE HEALING ORBS
      const oY = Math.round(Math.sin(animTime * 9) * 5);
      px(ctx, -26, -12 + oY, 11, 11, '#059669');
      px(ctx, -24, -10 + oY, 7, 7, '#34D399');
      px(ctx, -22, -8 + oY, 3, 3, '#ECFDF5');
      px(ctx, 15, -14 - oY, 11, 11, '#059669');
      px(ctx, 17, -12 - oY, 7, 7, '#34D399');
      px(ctx, 19, -10 - oY, 3, 3, '#ECFDF5');
    } else if (type === 'boss_mordekaiser') {
      // MORDEKAISER (LoL): Colossal iron horned revenant, teal soul-furnace chest, giant Nightfall spiked mace
      // Massive dark-iron armored legs
      px(ctx, -12, 10 + stride, 9, 12, '#1E293B');
      px(ctx, 3, 10 - stride, 9, 12, '#1E293B');
      px(ctx, -11, 14 + stride, 7, 3, '#14B8A6');
      px(ctx, 4, 14 - stride, 7, 3, '#14B8A6');
      // Towering dark-iron breastplate with glowing teal soul ribcage
      px(ctx, -16, -15, 32, 28, '#020617');
      px(ctx, -14, -13, 28, 24, hit ? '#FFFFFF' : '#334155');
      // Glowing necrotic teal soul furnace inside ribcage
      px(ctx, -8, -8, 16, 13, '#0F766E');
      px(ctx, -6, -6, 12, 9, '#2DD4BF');
      px(ctx, -8, -4, 16, 2, '#1E293B'); // Iron ribs over soul fire
      px(ctx, -8, 0, 16, 2, '#1E293B');
      // Enormous spiked iron shoulder plates
      px(ctx, -25, -17, 12, 14, '#020617');
      px(ctx, -24, -16, 10, 12, '#475569');
      px(ctx, -27, -20, 5, 6, '#1E293B');
      px(ctx, 13, -17, 12, 14, '#020617');
      px(ctx, 14, -16, 10, 12, '#475569');
      px(ctx, 22, -20, 5, 6, '#1E293B');
      // ICONIC SAURON-STYLE CURVED HORNED IRON HELMET
      px(ctx, -11, -30, 22, 16, '#020617');
      px(ctx, -9, -28, 18, 13, '#334155');
      px(ctx, -7, -23, 14, 7, '#020617'); // Hollow dark helm face
      px(ctx, -6, -21, 4, 3, '#2DD4BF'); // Eerie glowing teal eyes
      px(ctx, 2, -21, 4, 3, '#2DD4BF');
      // Sweeping massive curved horns!
      px(ctx, -19, -34, 9, 6, '#1E293B');
      px(ctx, -22, -41, 6, 10, '#334155');
      px(ctx, -21, -43, 4, 4, '#2DD4BF');
      px(ctx, 10, -34, 9, 6, '#1E293B');
      px(ctx, 16, -41, 6, 10, '#334155');
      px(ctx, 17, -43, 4, 4, '#2DD4BF');
      // NIGHTFALL: Colossal flanged iron great-mace pulsing with teal fire!
      px(ctx, 22, -22, 6, 42, '#1E293B'); // Long iron shaft
      px(ctx, 16, -38, 18, 18, '#020617'); // Huge mace head
      px(ctx, 18, -36, 14, 14, '#334155');
      px(ctx, 20, -34, 10, 10, '#14B8A6'); // Soul core
      px(ctx, 22, -32, 6, 6, '#99F6E4');
      px(ctx, 14, -31, 4, 4, '#64748B'); // Left flange spike
      px(ctx, 32, -31, 4, 4, '#64748B'); // Right flange spike
      px(ctx, 23, -42, 4, 5, '#64748B'); // Top mace spike
    } else if (type === 'boss_reyna') {
      // REYNA (Valorant): Sleek violet-magenta combat suit, purple-tipped hair, glowing Empress eyes, Soul Orb
      // Long flowing dark hair with bright magenta/purple ends
      px(ctx, -12, -24, 24, 22, '#1E1B4B');
      px(ctx, -13, -10, 6, 12, '#A21CAF'); // Purple hair tips
      px(ctx, 7, -10, 6, 12, '#A21CAF');
      // Sleek combat boots & purple-black legs
      px(ctx, -7, 8 + stride, 5, 11, '#2E1065');
      px(ctx, 2, 8 - stride, 5, 11, '#2E1065');
      px(ctx, -7, 15 + stride, 5, 4, '#A855F7');
      px(ctx, 2, 15 - stride, 5, 4, '#A855F7');
      // Form-fitting violet-magenta Empress bodysuit
      px(ctx, -10, -11, 20, 21, '#2E1065');
      px(ctx, -8, -10, 16, 18, hit ? '#FFFFFF' : '#7E22CE');
      px(ctx, -5, -8, 10, 12, '#C026D3'); // Magenta chest diamond
      px(ctx, -3, -5, 6, 6, '#3B0764');
      px(ctx, -14, -9, 5, 14, '#581C87');
      px(ctx, 9, -9, 5, 14, '#581C87');
      // Head, gold earrings & glowing violet Empress eyes
      px(ctx, -7, -25, 14, 13, '#2E1065');
      px(ctx, -6, -23, 12, 11, '#D99B78');
      px(ctx, -8, -28, 16, 6, '#1E1B4B');
      px(ctx, -8, -17, 2, 4, '#F5B700'); // Gold hoop earrings
      px(ctx, 6, -17, 2, 4, '#F5B700');
      px(ctx, -5, -19, 4, 3, '#F0ABFC'); // Glowing magenta eyes!
      px(ctx, 1, -19, 4, 3, '#F0ABFC');
      // Pulsing glowing magenta Soul Harvest orb floating over palm
      px(ctx, 15, -16 + sway, 12, 12, '#A21CAF');
      px(ctx, 17, -14 + sway, 8, 8, '#F0ABFC');
      px(ctx, 19, -12 + sway, 4, 4, '#FFFFFF');
    } else if (type === 'boss_darius') {
      // DARIUS (LoL): Hulking spiked Noxian black-crimson armor, cape, white hair streak, giant Guillotine Axe
      // Tattered dark crimson Noxian war cape
      px(ctx, -17 + sway, -12, 30, 28, '#450A0A');
      px(ctx, -15 + sway, -10, 26, 24, '#7F1D1D');
      // Heavy iron greaves striding
      px(ctx, -10, 10 + stride, 8, 11, '#27272A');
      px(ctx, 2, 10 - stride, 8, 11, '#27272A');
      // Hulking Noxian crimson-iron breastplate
      px(ctx, -13, -13, 26, 25, '#09090B');
      px(ctx, -11, -11, 22, 21, hit ? '#FFFFFF' : '#7F1D1D');
      px(ctx, -8, -9, 16, 14, '#3F3F46'); // Dark iron chest plate
      px(ctx, -3, -7, 6, 10, '#DC2626'); // Blood-red Noxus emblem
      // Huge jagged spiked Noxian shoulders
      px(ctx, -23, -16, 12, 13, '#09090B');
      px(ctx, -22, -15, 10, 11, '#52525B');
      px(ctx, -25, -19, 5, 5, '#D4D4D8'); // Shoulder spike
      px(ctx, 11, -16, 12, 13, '#09090B');
      px(ctx, 12, -15, 10, 11, '#52525B');
      px(ctx, 20, -19, 5, 5, '#D4D4D8');
      // Stern scarred face + black swept hair with SIGNATURE WHITE STREAK
      px(ctx, -8, -26, 16, 13, '#09090B');
      px(ctx, -7, -24, 14, 11, '#FDBA74');
      px(ctx, -9, -29, 18, 6, '#18181B');
      px(ctx, 1, -29, 4, 5, '#E2E8F0'); // Darius's iconic white hair streak!
      px(ctx, -5, -20, 3, 2, '#0F172A');
      px(ctx, 2, -20, 3, 2, '#0F172A');
      // GIGANTIC NOXIAN GUILLOTINE BATTLEAXE
      px(ctx, 20, -34, 5, 50, '#52525B'); // Heavy iron haft
      px(ctx, 12, -35, 22, 18, '#09090B'); // Huge axe head outline
      px(ctx, 14, -33, 18, 14, '#71717A'); // Steel blade body
      px(ctx, 26, -34, 6, 16, '#DC2626'); // Wicked crimson-edged blade!
      px(ctx, 30, -32, 3, 12, '#FEF2F2'); // Razor gleam
      px(ctx, 12, -29, 4, 6, '#DC2626'); // Back spike
    } else if (type === 'boss_phoenix') {
      // PHOENIX (Valorant): White-gold fire jacket, blazing orange-tipped crown hair, fireball fists
      const flick = Math.round(Math.sin(animTime * 22) * 2);
      // Dark streetwear trousers & crisp white sneakers
      px(ctx, -8, 8 + stride, 6, 11, '#1E293B');
      px(ctx, -8, 16 + stride, 6, 3, '#F8FAFC');
      px(ctx, 2, 8 - stride, 6, 11, '#1E293B');
      px(ctx, 2, 16 - stride, 6, 3, '#F8FAFC');
      // Iconic white-and-gold collared bomber jacket with orange shirt
      px(ctx, -11, -12, 22, 22, '#431407');
      px(ctx, -10, -11, 20, 19, hit ? '#FFFFFF' : '#F8FAFC');
      px(ctx, -5, -11, 10, 19, '#EA580C'); // Bright orange inner shirt
      px(ctx, -10, -13, 20, 4, '#F5B700'); // Golden crown-flame collar!
      px(ctx, -15, -9, 5, 13, '#1E293B'); // Dark jacket sleeves
      px(ctx, 10, -9, 5, 13, '#1E293B');
      // Dark brown skin + BLAZING FIRE-TIPPED HIGH-TOP HAIR
      px(ctx, -7, -25, 14, 13, '#431407');
      px(ctx, -6, -23, 12, 11, '#78350F');
      px(ctx, -5, -19, 3, 2, '#FEF08A'); // Fiery eyes
      px(ctx, 2, -19, 3, 2, '#FEF08A');
      px(ctx, -8, -29, 16, 6, '#1C1917'); // Hair base
      px(ctx, -9, -34 + flick, 18, 6, '#F97316'); // Blazing fire tips!
      px(ctx, -6, -37 - flick, 12, 4, '#FEF08A');
      // Blazing fireball in right hand & flame aura on left fist
      px(ctx, -23, -3 + flick, 10, 10, '#EA580C');
      px(ctx, -21, -1 + flick, 6, 6, '#FEF08A');
      px(ctx, 14, -7 - flick, 12, 12, '#F97316');
      px(ctx, 16, -5 - flick, 8, 8, '#FEF08A');
      px(ctx, 18, -3 - flick, 4, 4, '#FFFFFF');
    } else if (type === 'boss_ekko') {
      // EKKO (LoL): Tall bright-white Mohawk, white face hourglass paint, red scarf, cyan Z-Drive & bat-blade
      // Glowing cyan Z-Drive cylindrical hourglass tank on back!
      px(ctx, -18, -14, 9, 18, '#0F172A');
      px(ctx, -16, -12, 5, 14, '#06B6D4');
      px(ctx, -15, -9, 3, 8, '#ECFEFF');
      // Agile dark Zaunite trousers & boots
      px(ctx, -8, 8 + stride, 6, 11, '#334155');
      px(ctx, 2, 8 - stride, 6, 11, '#334155');
      // Slate utility jacket + iconic crimson scarf
      px(ctx, -10, -11, 20, 20, '#0F172A');
      px(ctx, -9, -10, 18, 18, hit ? '#FFFFFF' : '#475569');
      px(ctx, -11, -12, 22, 6, '#DC2626'); // Red scarf!
      px(ctx, -14, -10 + sway, 6, 9, '#B91C1C'); // Trailing scarf tail
      px(ctx, -13, -6, 4, 12, '#78350F');
      px(ctx, 9, -6, 4, 12, '#78350F');
      // Head, white hourglass warpaint & TALL WHITE MOHAWK
      px(ctx, -7, -25, 14, 13, '#0F172A');
      px(ctx, -6, -23, 12, 11, '#78350F');
      px(ctx, -5, -19, 10, 4, '#F8FAFC'); // White hourglass face paint!
      px(ctx, -4, -19, 2, 2, '#0F172A');
      px(ctx, 2, -19, 2, 2, '#0F172A');
      // ICONIC TALL BRIGHT WHITE MOHAWK
      px(ctx, -4, -38, 8, 15, '#F8FAFC');
      px(ctx, -2, -41, 5, 5, '#E2E8F0');
      // Glowing Cyan Clock-Hand Z-Drive Bat-Sword
      px(ctx, 13, -32, 7, 38, '#0891B2');
      px(ctx, 15, -30, 3, 34, '#ECFEFF');
      px(ctx, 11, 0, 11, 4, '#F5B700'); // Clock-hand hilt
    } else if (type === 'boss_chamber') {
      // CHAMBER (Valorant): Royal-blue tailored vest, white shirt, gold tie, gold glasses, SOLID GOLD sniper rifle
      // Tailored dark trousers & dress shoes
      px(ctx, -7, 8 + stride, 5, 11, '#0F172A');
      px(ctx, 2, 8 - stride, 5, 11, '#0F172A');
      // Royal-blue tailored vest + crisp white sleeves + golden tie
      px(ctx, -10, -11, 20, 21, '#0F172A');
      px(ctx, -9, -10, 18, 19, hit ? '#FFFFFF' : '#1E3A8A');
      px(ctx, -5, -10, 10, 18, '#F8FAFC'); // White dress shirt
      px(ctx, -2, -9, 4, 15, '#F5B700'); // Gold tie!
      px(ctx, -9, -10, 4, 17, '#1E3A8A'); // Left vest lapel
      px(ctx, 5, -10, 4, 17, '#1E3A8A'); // Right vest lapel
      px(ctx, -14, -9, 5, 14, '#F8FAFC'); // Crisp white shirt sleeves
      px(ctx, 9, -9, 5, 14, '#F8FAFC');
      px(ctx, -14, 2, 5, 4, '#F5B700'); // Gold circuitry gloves
      px(ctx, 9, 2, 5, 4, '#F5B700');
      // Slick brown hair + ICONIC GOLD-RIMMED GLASSES
      px(ctx, -7, -25, 14, 13, '#0F172A');
      px(ctx, -6, -23, 12, 11, '#FDBA74');
      px(ctx, -8, -29, 16, 7, '#451A03'); // Slicked hair
      px(ctx, -6, -20, 5, 4, '#F5B700'); // Gold glasses left
      px(ctx, -5, -19, 3, 2, '#E0F2FE');
      px(ctx, 1, -20, 5, 4, '#F5B700'); // Gold glasses right
      px(ctx, 2, -19, 3, 2, '#E0F2FE');
      // GLEAMING GOLDEN TOUR DE FORCE SNIPER RIFLE aimed forward!
      px(ctx, 6, -9, 28, 6, '#92400E');
      px(ctx, 7, -8, 26, 4, '#F5B700');
      px(ctx, 14, -12, 10, 3, '#FEF08A'); // Golden scope
      px(ctx, 28, -7, 8, 2, '#FEF08A'); // Long sniper barrel
    } else if (type === 'boss_aatrox') {
      // AATROX (LoL): HUGE jagged crimson-black demon wings, crescent twin-horn crest, colossal Darkin greatsword
      const flap = isFrozen ? 0 : Math.round(Math.sin(animTime * 9) * 5);
      // GIANT JAGGED DEMON WINGS spanning wide behind him!
      px(ctx, -38, -26 + flap, 24, 8, '#450A0A');
      px(ctx, -36, -24 + flap, 20, 5, '#DC2626');
      px(ctx, -34, -18 + flap, 18, 12, '#7F1D1D');
      px(ctx, -30, -8 + flap, 12, 8, '#450A0A');
      px(ctx, 14, -26 + flap, 24, 8, '#450A0A');
      px(ctx, 16, -24 + flap, 20, 5, '#DC2626');
      px(ctx, 16, -18 + flap, 18, 12, '#7F1D1D');
      px(ctx, 18, -8 + flap, 12, 8, '#450A0A');
      // Towering obsidian-and-blood-red Darkin body
      px(ctx, -11, 10 + stride, 8, 12, '#18181B');
      px(ctx, 3, 10 - stride, 8, 12, '#18181B');
      px(ctx, -14, -14, 28, 26, '#09090B');
      px(ctx, -12, -12, 24, 22, hit ? '#FFFFFF' : '#991B1B');
      px(ctx, -7, -9, 14, 15, '#DC2626'); // Flayed crimson chest
      px(ctx, -3, -5, 6, 7, '#FACC15'); // Glowing Darkin heart
      // ICONIC CRESCENT DARKIN TWIN-HORN HELMET
      px(ctx, -10, -29, 20, 15, '#09090B');
      px(ctx, -8, -27, 16, 12, '#27272A');
      px(ctx, -17, -38, 7, 14, '#09090B'); // Swept black crescent horns
      px(ctx, -15, -36, 4, 10, '#991B1B');
      px(ctx, 10, -38, 7, 14, '#09090B');
      px(ctx, 11, -36, 4, 10, '#991B1B');
      px(ctx, -6, -22, 4, 3, '#FEF08A'); // Fierce yellow eyes
      px(ctx, 2, -22, 4, 3, '#FEF08A');
      // COLOSSAL ORGANIC DARKIN GREATSWORD with glowing eye-core hilt!
      px(ctx, 20, -40, 10, 52, '#450A0A');
      px(ctx, 22, -38, 6, 46, '#DC2626');
      px(ctx, 24, -36, 2, 40, '#FCA5A5');
      px(ctx, 16, -4, 18, 7, '#18181B'); // Jagged organic crossguard
      px(ctx, 23, -3, 4, 4, '#FACC15'); // Living Darkin sword eye!
    } else if (type === 'boss_neon') {
      // NEON (Valorant): Electric blue & yellow twin-bun hair, blue-yellow sprint bodysuit, crackling lightning hands
      // Glowing cyan lightning battery backpack
      px(ctx, -15, -11, 6, 15, '#0C4A6E');
      px(ctx, -14, -9, 4, 11, '#22D3EE');
      // Dynamic sprinter legs & white-cyan runner sneakers
      px(ctx, -8, 7 + stride * 1.4, 5, 11, '#0C4A6E');
      px(ctx, -9, 15 + stride * 1.4, 7, 4, '#F8FAFC');
      px(ctx, 3, 7 - stride * 1.4, 5, 11, '#0C4A6E');
      px(ctx, 2, 15 - stride * 1.4, 7, 4, '#F8FAFC');
      // Electric blue & neon-yellow athletic bodysuit
      px(ctx, -10, -11, 20, 20, '#082F49');
      px(ctx, -9, -10, 18, 18, hit ? '#FFFFFF' : '#0284C7');
      px(ctx, -9, -4, 18, 5, '#FACC15'); // Iconic yellow chest lightning stripe
      px(ctx, -3, -10, 6, 18, '#38BDF8');
      px(ctx, -14, -9, 5, 13, '#0284C7');
      px(ctx, 9, -9, 5, 13, '#0284C7');
      // Head, bio-electric face markings & ELECTRIC BLUE TWIN SPACE-BUNS!
      px(ctx, -7, -25, 14, 13, '#082F49');
      px(ctx, -6, -23, 12, 11, '#E5B49A');
      px(ctx, -5, -19, 3, 2, '#FEF08A'); // Lightning eyes
      px(ctx, 2, -19, 3, 2, '#FEF08A');
      px(ctx, -5, -15, 3, 2, '#22D3EE'); // Bio-electric cheek glow
      px(ctx, 2, -15, 3, 2, '#22D3EE');
      px(ctx, -9, -29, 18, 7, '#0284C7');
      px(ctx, -13, -34, 7, 7, '#06B6D4'); // Left space bun!
      px(ctx, -11, -33, 3, 3, '#FACC15'); // Yellow streak!
      px(ctx, 6, -34, 7, 7, '#06B6D4'); // Right space bun!
      px(ctx, 8, -33, 3, 3, '#FACC15'); // Yellow streak!
      // Crackling finger-lightning sparks
      const spark = Math.round(Math.sin(animTime * 28) * 3);
      px(ctx, -20, 0 + spark, 7, 3, '#22D3EE');
      px(ctx, 14, -2 - spark, 8, 3, '#FACC15');
    } else if (type === 'boss_viego') {
      // VIEGO (LoL Final Boss): Pale chest with glowing teal triangular heart-wound, floating 3-spike jade crown, Ruined Blade
      const crownFloat = Math.round(Math.sin(animTime * 9) * 3);
      // Swirling dark Black Mist tattered cloak behind him
      px(ctx, -22 + sway, -12, 44, 34, 'rgba(2, 44, 34, 0.85)');
      px(ctx, -18 + sway, -10, 36, 30, '#090F17');
      // Slim dark royal trousers & boots
      px(ctx, -8, 9 + stride, 6, 12, '#0F172A');
      px(ctx, 2, 9 - stride, 6, 12, '#0F172A');
      // Cropped black-silver Camavoran jacket OPEN at chest showing PALE TORSO & GLOWING TRIANGLE HEART-WOUND!
      px(ctx, -12, -12, 24, 22, '#020617');
      px(ctx, -11, -11, 22, 20, hit ? '#FFFFFF' : '#1E293B');
      px(ctx, -6, -11, 12, 18, '#CBD5E1'); // Pale ghostly exposed chest
      px(ctx, -4, -6, 8, 8, '#0F766E'); // Hollow Ruined Heart triangle
      px(ctx, -2, -4, 4, 5, '#5EEAD4'); // Blazing jade heart core!
      px(ctx, -16, -11, 6, 14, '#0F172A');
      px(ctx, 10, -11, 6, 14, '#0F172A');
      // Pale gaunt face, glowing jade eyes & WILD FLOWING SILVER-WHITE HAIR
      px(ctx, -9, -27, 18, 15, '#0F172A');
      px(ctx, -7, -24, 14, 12, '#E2E8F0'); // Pale face
      px(ctx, -11, -29, 22, 7, '#F8FAFC'); // Wild white hair
      px(ctx, -13, -24, 5, 11, '#CBD5E1'); // Flowing silver locks
      px(ctx, 8, -24, 5, 11, '#CBD5E1');
      px(ctx, -5, -20, 3, 3, '#14B8A6'); // Glowing jade eyes
      px(ctx, 2, -20, 3, 3, '#14B8A6');
      // ICONIC FLOATING 3-SPIKE LUMINOUS JADE RUINED CROWN!
      px(ctx, -12, -37 + crownFloat, 4, 8, '#2DD4BF');
      px(ctx, -2, -42 + crownFloat, 5, 12, '#5EEAD4');
      px(ctx, 8, -37 + crownFloat, 4, 8, '#2DD4BF');
      px(ctx, -10, -32 + crownFloat, 20, 2, '#99F6E4');
      // BLADE OF THE RUINED KING: Enormous emerald-jade spectral Zweihander with hollow ring hilt!
      px(ctx, 20, -42, 8, 56, '#0F766E');
      px(ctx, 22, -40, 4, 50, '#2DD4BF');
      px(ctx, 23, -38, 2, 46, '#CCFBF1');
      px(ctx, 14, -6, 20, 5, '#14B8A6'); // Horned spectral crossguard
      px(ctx, 21, -13, 6, 6, '#022C22'); // Iconic hollow ring hole in blade base!
      px(ctx, 22, -12, 4, 4, '#5EEAD4');
    }
  } else if (type === 'media_boss') {
    const body = flash ? '#FFFFFF' : isSlowed || isFrozen ? '#7DD3FC' : '#DC2626';
    px(ctx, -20, -22, 40, 38, '#450A0A');
    px(ctx, -16, -18, 32, 30, body);
    px(ctx, -14, -26, 6, 6, '#F5B700');
    px(ctx, -3, -28, 6, 8, '#F5B700');
    px(ctx, 8, -26, 6, 6, '#F5B700');
    px(ctx, -10, -8, 6, 6, '#FEF08A');
    px(ctx, 4, -8, 6, 6, '#FEF08A');
    px(ctx, -8, 4, 16, 4, '#0F172A');
  } else {
    // AI Overlord fallback boss
    const body = flash ? '#FFFFFF' : isSlowed || isFrozen ? '#7DD3FC' : '#9333EA';
    px(ctx, -22, -24, 44, 42, '#1E1B4B');
    px(ctx, -18, -20, 36, 34, body);
    px(ctx, -14, -12, 28, 10, '#0F172A');
    px(ctx, -10, -9, 20, 4, '#22D3EE');
    px(ctx, -6, 6, 12, 6, '#F5B700');
    px(ctx, -22, -30, 6, 10, '#F5B700');
    px(ctx, 16, -30, 6, 10, '#F5B700');
  }

  // Yasuo Wind Wall visual barrier
  if (status?.windWall) {
    ctx.strokeStyle = '#67E8F9';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, 28, -Math.PI * 0.7, Math.PI * 0.7);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(224, 242, 254, 0.75)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 24, -Math.PI * 0.6, Math.PI * 0.6);
    ctx.stroke();
  }

  // Neon Overdrive / Sprint aura
  if (status?.overdrive) {
    ctx.strokeStyle = '#FACC15';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 26 + Math.sin(animTime * 22) * 3, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Active Energy / Spectral Shield Barrier around enemy
  if (status?.shield && status.shield > 0) {
    const shieldStroke =
      type === 'boss_mordekaiser' || type === 'boss_viego'
        ? 'rgba(45, 212, 191, 0.95)'
        : type === 'boss_phoenix'
          ? 'rgba(249, 115, 22, 0.95)'
          : 'rgba(56, 189, 248, 0.92)';
    const shieldFill =
      type === 'boss_mordekaiser' || type === 'boss_viego'
        ? 'rgba(20, 184, 166, 0.22)'
        : type === 'boss_phoenix'
          ? 'rgba(249, 115, 22, 0.20)'
          : 'rgba(56, 189, 248, 0.14)';
    ctx.strokeStyle = shieldStroke;
    ctx.lineWidth = isBoss ? 3 : 2;
    ctx.beginPath();
    ctx.arc(0, -1, 17 * s, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = shieldFill;
    ctx.fill();
  }

  // Haste Aura golden speed chevrons
  if (status?.hasted) {
    const hOff = Math.round(Math.sin(animTime * 18) * 2);
    px(ctx, -14 * s, -4 + hOff, 3, 6, '#F5B700');
    px(ctx, 11 * s, -4 - hOff, 3, 6, '#F5B700');
  }

  // Visual Combat Status Overlays
  if (isFrozen) {
    px(ctx, -14 * s, -14 * s, 28 * s, 26 * s, 'rgba(125, 211, 252, 0.45)');
    ctx.strokeStyle = '#E0F2FE';
    ctx.lineWidth = 2;
    ctx.strokeRect(Math.round(-14 * s), Math.round(-14 * s), Math.round(28 * s), Math.round(26 * s));
    px(ctx, -10 * s, -10 * s, 5, 3, '#FFFFFF');
  }

  if (status?.burning) {
    const fOff = Math.round(Math.sin(animTime * 22) * 2);
    px(ctx, -8 * s, -14 * s + fOff, 4, 6, '#F97316');
    px(ctx, 4 * s, -16 * s - fOff, 4, 7, '#F97316');
    px(ctx, -1, -17 * s + fOff, 4, 5, '#FEF08A');
  }

  if (status?.poisoned) {
    const pOff = Math.round((animTime * 14) % 8);
    px(ctx, -11 * s, -2 - pOff, 4, 4, '#4ADE80');
    px(ctx, 8 * s, 2 - ((pOff + 4) % 8), 4, 4, '#86EFAC');
  }

  ctx.restore();

  // Crisp HP bar above enemy
  const barW = isBoss ? 54 : isHeavy ? 36 : type === 'virus_mini' ? 20 : 28;
  const barY = y - (isBoss ? 47 : isHeavy ? 28 : type === 'virus_mini' ? 16 : 22);
  const ratio = Math.max(0, Math.min(1, hp / Math.max(1, maxHp)));
  px(ctx, x - barW / 2 - 1, barY - 1, barW + 2, 6, '#090F17');
  px(
    ctx,
    x - barW / 2,
    barY,
    Math.round(barW * ratio),
    4,
    isBoss ? '#F5B700' : ratio > 0.45 ? '#22C55E' : '#EF4444'
  );

  // Cyan / Teal Energy Shield bar stacked cleanly right above HP bar when shield is active
  if (status?.shield && status.shield > 0 && status.maxShield && status.maxShield > 0) {
    const sRatio = Math.max(0, Math.min(1, status.shield / status.maxShield));
    const sColor =
      type === 'boss_mordekaiser' || type === 'boss_viego'
        ? '#2DD4BF'
        : type === 'boss_phoenix'
          ? '#FB923C'
          : '#38BDF8';
    px(ctx, x - barW / 2 - 1, barY - 6, barW + 2, 4, '#090F17');
    px(ctx, x - barW / 2, barY - 5, Math.round(barW * sRatio), 2, sColor);
  }

  // Small violet armor-shred marker right next to HP bar
  if (status?.shredded) {
    px(ctx, x + barW / 2 + 3, barY - 1, 5, 6, '#C084FC');
    px(ctx, x + barW / 2 + 4, barY + 1, 3, 2, '#FAF5FF');
  }

  // Crisp Boss Name Tag floating directly above the Boss's HP/Shield bar (clamped inside canvas)
  if (isBoss && status?.bossName) {
    const hasShieldBar = Boolean(status.shield && status.shield > 0 && status.maxShield && status.maxShield > 0);
    const labelY = Math.max(18, barY - (hasShieldBar ? 13 : 8));
    const displayLabel = status.bossName.toUpperCase();
    ctx.save();
    ctx.font = '700 11px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const textW = Math.ceil(ctx.measureText(displayLabel).width);
    const padX = 6;
    const boxW = textW + padX * 2;
    const boxH = 16;
    const clampedX = Math.max(
      boxW / 2 + 6,
      Math.min(ctx.canvas.width - boxW / 2 - 6, Math.round(x))
    );
    const boxX = Math.round(clampedX - boxW / 2);
    const boxY = Math.round(labelY - boxH / 2);
    ctx.fillStyle = 'rgba(24, 6, 10, 0.9)';
    ctx.fillRect(boxX - 1, boxY - 1, boxW + 2, boxH + 2);
    ctx.strokeStyle = '#EF4444';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(boxX, boxY, boxW, boxH);
    ctx.fillStyle = '#070B11';
    ctx.fillText(displayLabel, clampedX + 1, labelY + 1);
    ctx.fillStyle = '#FEF08A';
    ctx.fillText(displayLabel, clampedX, labelY);
    ctx.restore();
  }
}
