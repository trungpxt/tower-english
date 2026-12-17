import type { QuizDirection, VocabWord, WordMastery } from '../types/game.ts';

export type QuestionFormat =
  | 'standard'
  | 'confusable'
  | 'masked_spell'
  | 'context_cloze'
  | 'pos_combo'
  | 'odd_pair_trap';

export type QuestionDifficulty = 'normal' | 'tricky' | 'hard';

export interface QuizChoice {
  label: 'A' | 'B' | 'C' | 'D';
  text: string;
  wordId: string;
  isCorrect: boolean;
}

export interface QuizQuestion {
  id: string;
  word: VocabWord;
  direction: 'en_to_vi' | 'vi_to_en';
  format: QuestionFormat;
  formatLabel: string;
  difficulty: QuestionDifficulty;
  goldMultiplier: number; // 1.0 (normal) -> 1.35..1.5 (tricky) -> 1.75 (hard trap)
  promptPrefix: string;
  promptHighlight: string;
  promptHint?: string;
  partOfSpeech: string;
  topicName: string;
  choices: QuizChoice[];
  correctLabel: 'A' | 'B' | 'C' | 'D';
}

const LABELS: Array<'A' | 'B' | 'C' | 'D'> = ['A', 'B', 'C', 'D'];
const COMMON_POS = ['n', 'v', 'adj', 'adv'];

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function filterVocabularyForStage(
  allWords: VocabWord[],
  topicFilter: 'unit7_mass_media' | 'ai_technology' | 'mixed'
): VocabWord[] {
  if (topicFilter === 'mixed') {
    return allWords;
  }
  const filtered = allWords.filter((w) => w.topicId === topicFilter || w.isCustom);
  return filtered.length >= 4 ? filtered : allWords;
}

function normalizePos(pos: string): string {
  const clean = pos.trim().toLowerCase().replace(/[().]/g, '');
  if (clean.startsWith('adj')) return 'adj';
  if (clean.startsWith('adv')) return 'adv';
  if (clean.startsWith('v')) return 'v';
  if (clean.startsWith('n')) return 'n';
  return clean || 'n';
}

function pickDistinctDistractors(
  chosen: VocabWord,
  usablePool: VocabWord[],
  allWords: VocabWord[],
  preferSimilar: boolean
): VocabWord[] {
  const chosenEn = chosen.english.trim().toLowerCase();
  const chosenVi = chosen.meaning.trim().toLowerCase();
  const chosenPos = normalizePos(chosen.partOfSpeech);
  const seenEn = new Set<string>([chosenEn]);
  const seenVi = new Set<string>([chosenVi]);

  const rawSource = shuffleArray([...usablePool, ...allWords]);
  const ranked = preferSimilar
    ? rawSource.sort((a, b) => {
        const score = (w: VocabWord) => {
          let s = 0;
          if (normalizePos(w.partOfSpeech) === chosenPos) s += 3;
          if (w.english.trim().toLowerCase()[0] === chosenEn[0]) s += 2;
          if (Math.abs(w.english.length - chosen.english.length) <= 2) s += 1.5;
          if (w.topicId === chosen.topicId) s += 1;
          return s;
        };
        return score(b) - score(a);
      })
    : rawSource;

  const distractors: VocabWord[] = [];
  for (const w of ranked) {
    if (distractors.length >= 3) break;
    const enKey = w.english.trim().toLowerCase();
    const viKey = w.meaning.trim().toLowerCase();
    if (seenEn.has(enKey) || seenVi.has(viKey)) continue;
    seenEn.add(enKey);
    seenVi.add(viKey);
    distractors.push(w);
  }
  return distractors;
}

function createSpellingMisspellings(word: string): string[] {
  const clean = word.trim();
  const lower = clean.toLowerCase();
  const variants = new Set<string>();
  const vowels: Record<string, string> = { a: 'e', e: 'i', i: 'e', o: 'u', u: 'o' };

  // Strategy 1: Swap two adjacent interior letters
  for (let i = 1; i < clean.length - 2 && variants.size < 6; i += 1) {
    if (clean[i] !== ' ' && clean[i + 1] !== ' ' && clean[i] !== clean[i + 1]) {
      const v = clean.slice(0, i) + clean[i + 1] + clean[i] + clean.slice(i + 2);
      if (v.toLowerCase() !== lower) variants.add(v);
    }
  }

  // Strategy 2: Mutate an interior vowel
  for (let i = 1; i < clean.length - 1 && variants.size < 8; i += 1) {
    const ch = lower[i];
    if (vowels[ch]) {
      const v = clean.slice(0, i) + vowels[ch] + clean.slice(i + 1);
      if (v.toLowerCase() !== lower) variants.add(v);
    }
  }

  // Strategy 3: Drop one interior letter
  if (clean.length >= 5) {
    const mid = Math.floor(clean.length / 2);
    if (clean[mid] !== ' ') {
      const v = clean.slice(0, mid) + clean.slice(mid + 1);
      if (v.toLowerCase() !== lower) variants.add(v);
    }
  }

  // Strategy 4: Double an interior consonant
  for (let i = 2; i < clean.length - 1 && variants.size < 10; i += 1) {
    const ch = lower[i];
    if (/[bcdfghjklmnpqrstvwxyz]/.test(ch) && lower[i - 1] !== ch) {
      const v = clean.slice(0, i) + clean[i] + clean.slice(i);
      if (v.toLowerCase() !== lower) variants.add(v);
      break;
    }
  }

  return shuffleArray(Array.from(variants)).slice(0, 3);
}

function buildMaskedHint(word: string): string {
  return word
    .split('')
    .map((ch, idx) => {
      if (ch === ' ' || ch === '-') return ch;
      if (idx === 0 || idx === word.length - 1) return ch;
      return idx % 2 === 1 ? '_' : ch;
    })
    .join(' ');
}

function buildContextSentence(word: VocabWord): string {
  const pos = normalizePos(word.partOfSpeech);
  const isAi = word.topicId === 'ai_technology';

  if (pos === 'v') {
    const templates = isAi
      ? [
          'Modern AI systems are designed to _____ complex tasks quickly.',
          'Engineers work hard to _____ smart devices in daily life.',
          'New software allows users to _____ data more accurately.',
        ]
      : [
          'Journalists must _____ news carefully before publishing online.',
          'Social platforms often _____ information to millions of viewers.',
          'Readers should learn how to _____ trustworthy sources every day.',
        ];
    return templates[Math.floor(Math.random() * templates.length)];
  }
  if (pos === 'adj') {
    const templates = isAi
      ? [
          'This robotic assistant is remarkably _____ in modern workplaces.',
          'Experts say the new algorithm feels more _____ than before.',
          'Many schools now adopt _____ tools to support student learning.',
        ]
      : [
          'Always check whether an online article is truly _____.',
          'Audiences today prefer _____ content across media channels.',
          'Critics warned that the broadcast sounded overly _____.',
        ];
    return templates[Math.floor(Math.random() * templates.length)];
  }
  if (pos === 'adv') {
    return 'Digital technology is transforming modern communication _____ around the world.';
  }
  // Noun / noun phrase default
  const templates = isAi
    ? [
        'Recent breakthroughs in _____ have reshaped the tech industry.',
        'The conference focused on the future role of _____ in society.',
        'Students discussed both benefits and risks of _____ today.',
      ]
    : [
        'Public trust depends heavily on _____ in modern journalism.',
        'The documentary examined how _____ shapes public opinion.',
        'Young readers encounter _____ every single day online.',
      ];
  return templates[Math.floor(Math.random() * templates.length)];
}

export function generateQuizQuestion(
  pool: VocabWord[],
  allWords: VocabWord[],
  directionMode: QuizDirection,
  recentWordIds: string[],
  wordMastery: Record<string, WordMastery> = {}
): QuizQuestion {
  const usablePool = pool.length >= 4 ? pool : allWords;
  const recentSet = new Set(recentWordIds.slice(-6));
  const candidates = usablePool.filter((w) => !recentSet.has(w.id));
  const selectionPool = candidates.length > 0 ? candidates : usablePool;

  // Weighted random: slightly favor unmastered or previously missed words
  const weights = selectionPool.map((w) => {
    const stat = wordMastery[w.id];
    if (!stat) return 2.2;
    const wrongBoost = Math.min(stat.wrong * 1.4, 5);
    const masteryDecay = Math.max(0.5, 2.0 - stat.correct * 0.25);
    return masteryDecay + wrongBoost;
  });

  const totalWeight = weights.reduce((acc, v) => acc + v, 0);
  let r = Math.random() * totalWeight;
  let chosen = selectionPool[0];
  for (let i = 0; i < selectionPool.length; i += 1) {
    r -= weights[i];
    if (r <= 0) {
      chosen = selectionPool[i];
      break;
    }
  }

  const direction: 'en_to_vi' | 'vi_to_en' =
    directionMode === 'mixed'
      ? Math.random() < 0.55
        ? 'vi_to_en'
        : 'en_to_vi'
      : directionMode;

  // Roll question format with rich variety + higher gold multipliers on trickier formats!
  const roll = Math.random();
  let format: QuestionFormat = 'standard';
  if (directionMode === 'mixed') {
    if (roll < 0.24) format = 'standard';
    else if (roll < 0.44) format = 'confusable';
    else if (roll < 0.62) format = 'context_cloze';
    else if (roll < 0.77) format = 'masked_spell';
    else if (roll < 0.90) format = 'pos_combo';
    else format = 'odd_pair_trap';
  } else if (directionMode === 'vi_to_en') {
    if (roll < 0.34) format = 'standard';
    else if (roll < 0.58) format = 'confusable';
    else if (roll < 0.80) format = 'context_cloze';
    else format = 'masked_spell';
  } else {
    if (roll < 0.36) format = 'standard';
    else if (roll < 0.60) format = 'confusable';
    else if (roll < 0.82) format = 'pos_combo';
    else format = 'odd_pair_trap';
  }

  // Fallback guard for short words on spelling trap
  if (format === 'masked_spell' && chosen.english.trim().length < 5) {
    format = 'confusable';
  }

  // 1. ODD-ONE-OUT TRAP (Find the ONE mismatched En = Vi pair -> Highest trickiness: x1.75 Gold!)
  if (format === 'odd_pair_trap') {
    const others = pickDistinctDistractors(chosen, usablePool, allWords, true);
    if (others.length >= 3) {
      // Pick a 4th decoy meaning so the trap pair is genuinely wrong
      const usedIds = new Set([chosen.id, ...others.map((o) => o.id)]);
      const decoyWord =
        shuffleArray([...usablePool, ...allWords]).find(
          (w) =>
            !usedIds.has(w.id) &&
            w.meaning.trim().toLowerCase() !== chosen.meaning.trim().toLowerCase()
        ) ?? others[0];

      const rawPairs = shuffleArray([
        { text: `${chosen.english} = ${decoyWord.meaning}`, wordId: chosen.id, isCorrect: true },
        ...others.map((o) => ({
          text: `${o.english} = ${o.meaning}`,
          wordId: o.id,
          isCorrect: false,
        })),
      ]);

      const choices: QuizChoice[] = rawPairs.map((p, idx) => ({
        label: LABELS[idx],
        text: p.text,
        wordId: p.wordId,
        isCorrect: p.isCorrect,
      }));
      const correctChoice = choices.find((c) => c.isCorrect) ?? choices[0];

      return {
        id: `${chosen.id}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        word: chosen,
        direction: 'en_to_vi',
        format: 'odd_pair_trap',
        formatLabel: 'Bẫy cặp nghĩa sai',
        difficulty: 'hard',
        goldMultiplier: 1.75,
        promptPrefix: 'CẢNH BÁO BẪY — Tìm 1 cặp ghép NGHĨA SAI trong 4 đáp án:',
        promptHighlight: 'Chọn cặp dịch KHÔNG ĐÚNG',
        partOfSpeech: '3 đúng · 1 sai',
        topicName: chosen.topicName,
        choices,
        correctLabel: correctChoice.label,
      };
    }
    format = 'confusable';
  }

  // 2. MASKED SPELLING TRAP (Guess exact spelling among 3 tricky lookalike typos -> x1.5 Gold!)
  if (format === 'masked_spell') {
    const misspellings = createSpellingMisspellings(chosen.english);
    if (misspellings.length >= 3) {
      const rawOptions = shuffleArray([
        { text: chosen.english, isCorrect: true },
        ...misspellings.map((m) => ({ text: m, isCorrect: false })),
      ]);
      const choices: QuizChoice[] = rawOptions.map((opt, idx) => ({
        label: LABELS[idx],
        text: opt.text,
        wordId: chosen.id,
        isCorrect: opt.isCorrect,
      }));
      const correctChoice = choices.find((c) => c.isCorrect) ?? choices[0];

      return {
        id: `${chosen.id}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        word: chosen,
        direction: 'vi_to_en',
        format: 'masked_spell',
        formatLabel: 'Bẫy chính tả',
        difficulty: 'hard',
        goldMultiplier: 1.5,
        promptPrefix: `Chọn chính tả ĐÚNG cho nghĩa "${chosen.meaning}":`,
        promptHighlight: buildMaskedHint(chosen.english),
        partOfSpeech: chosen.partOfSpeech,
        topicName: chosen.topicName,
        choices,
        correctLabel: correctChoice.label,
      };
    }
    format = 'confusable';
  }

  // 3. PART-OF-SPEECH + MEANING COMBO TRAP (Must match BOTH POS & Meaning -> x1.45 Gold!)
  if (format === 'pos_combo') {
    const distractors = pickDistinctDistractors(chosen, usablePool, allWords, true);
    const truePos = normalizePos(chosen.partOfSpeech);
    const fakePosPool = shuffleArray(COMMON_POS.filter((p) => p !== truePos));

    if (distractors.length >= 2 && fakePosPool.length >= 2) {
      const rawOptions = shuffleArray([
        { text: `(${chosen.partOfSpeech}) ${chosen.meaning}`, wordId: chosen.id, isCorrect: true },
        { text: `(${fakePosPool[0]}) ${chosen.meaning}`, wordId: chosen.id, isCorrect: false },
        { text: `(${fakePosPool[1]}) ${chosen.meaning}`, wordId: chosen.id, isCorrect: false },
        {
          text: `(${chosen.partOfSpeech}) ${distractors[0].meaning}`,
          wordId: distractors[0].id,
          isCorrect: false,
        },
      ]);
      const choices: QuizChoice[] = rawOptions.map((opt, idx) => ({
        label: LABELS[idx],
        text: opt.text,
        wordId: opt.wordId,
        isCorrect: opt.isCorrect,
      }));
      const correctChoice = choices.find((c) => c.isCorrect) ?? choices[0];

      return {
        id: `${chosen.id}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        word: chosen,
        direction: 'en_to_vi',
        format: 'pos_combo',
        formatLabel: 'Đánh đố từ loại',
        difficulty: 'tricky',
        goldMultiplier: 1.45,
        promptPrefix: 'Chọn ĐÚNG CẢ TỪ LOẠI lẫn NGHĨA của từ:',
        promptHighlight: chosen.english,
        partOfSpeech: '?',
        topicName: chosen.topicName,
        choices,
        correctLabel: correctChoice.label,
      };
    }
    format = 'confusable';
  }

  // 4. CONTEXT CLOZE SENTENCE (Fill in the blank using sentence context -> x1.4 Gold!)
  if (format === 'context_cloze') {
    const distractors = pickDistinctDistractors(chosen, usablePool, allWords, true);
    const rawOptions = shuffleArray([chosen, ...distractors]);
    const choices: QuizChoice[] = rawOptions.map((item, idx) => ({
      label: LABELS[idx],
      text: item.english,
      wordId: item.id,
      isCorrect: item.id === chosen.id,
    }));
    const correctChoice = choices.find((c) => c.isCorrect) ?? choices[0];

    return {
      id: `${chosen.id}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      word: chosen,
      direction: 'vi_to_en',
      format: 'context_cloze',
      formatLabel: 'Điền ngữ cảnh',
      difficulty: 'tricky',
      goldMultiplier: 1.4,
      promptPrefix: `Điền từ (${chosen.meaning}):`,
      promptHighlight: buildContextSentence(chosen),
      partOfSpeech: chosen.partOfSpeech,
      topicName: chosen.topicName,
      choices,
      correctLabel: correctChoice.label,
    };
  }

  // 5. CONFUSABLE SAME-POS / SIMILAR-SPELLING DISTRACTORS (x1.35 Gold!)
  // 6. STANDARD TRANSLATION (x1.0 Gold)
  const isConfusable = format === 'confusable';
  const distractors = pickDistinctDistractors(chosen, usablePool, allWords, isConfusable);
  const rawOptions = shuffleArray([chosen, ...distractors]);
  const choices: QuizChoice[] = rawOptions.map((item, idx) => ({
    label: LABELS[idx],
    text: direction === 'vi_to_en' ? item.english : item.meaning,
    wordId: item.id,
    isCorrect: item.id === chosen.id,
  }));

  const correctChoice = choices.find((c) => c.isCorrect) ?? choices[0];

  return {
    id: `${chosen.id}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    word: chosen,
    direction,
    format: isConfusable ? 'confusable' : 'standard',
    formatLabel: isConfusable ? 'Dễ gây nhiễu' : 'Dịch nghĩa',
    difficulty: isConfusable ? 'tricky' : 'normal',
    goldMultiplier: isConfusable ? 1.35 : 1.0,
    promptPrefix:
      direction === 'vi_to_en'
        ? isConfusable
          ? 'Cẩn thận đáp án nhiễu — Chọn từ tiếng Anh của:'
          : 'Chọn từ tiếng Anh có nghĩa là:'
        : isConfusable
          ? 'Cẩn thận đáp án nhiễu — Chọn nghĩa tiếng Việt của:'
          : 'Chọn nghĩa tiếng Việt của từ:',
    promptHighlight: direction === 'vi_to_en' ? `"${chosen.meaning}"` : chosen.english,
    partOfSpeech: chosen.partOfSpeech,
    topicName: chosen.topicName,
    choices,
    correctLabel: correctChoice.label,
  };
}
