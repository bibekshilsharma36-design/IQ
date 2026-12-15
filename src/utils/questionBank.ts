import { IQ_QUESTIONS } from '../data/questions';
import { ALTERNATE_IQ_QUESTIONS } from '../data/alternateQuestions';
import { DifficultyTier, Question } from '../types/quiz';

export type QuestionSetId = 'set1' | 'set2' | 'mixed';

export interface QuestionBankOverrideMap {
  [questionId: number]: Partial<Pick<Question, 'prompt' | 'options' | 'correctIndex' | 'timeLimitSec' | 'explanation'>>;
}

const CUSTOM_QUESTIONS_STORAGE_KEY = 'pragya_mapan_custom_questions_v1';

export const QUESTION_SET_LABELS: Record<QuestionSetId, { label: string; description: string }> = {
  set1: {
    label: 'सेट १ (मूल ५० प्रश्न)',
    description: 'प्रारम्भिक मानक ५० प्रश्न र ५० वैकल्पिक प्रतिस्थापन प्रश्न।',
  },
  set2: {
    label: 'सेट २ (नयाँ ५० प्रश्न)',
    description: 'पूर्णतः नयाँ ५० प्रश्नहरूको दोस्रो संस्करण।',
  },
  mixed: {
    label: 'मिश्रित (शफल ५० प्रश्न)',
    description: 'सेट १ र सेट २ बाट प्रत्येक तहका १०-१० प्रश्न मिश्रण गरिएको सेट।',
  },
};

export function loadCustomQuestionOverrides(): QuestionBankOverrideMap {
  try {
    const raw = localStorage.getItem(CUSTOM_QUESTIONS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return typeof parsed === 'object' && parsed !== null ? parsed : {};
  } catch {
    return {};
  }
}

export function saveCustomQuestionOverrides(overrides: QuestionBankOverrideMap): void {
  try {
    localStorage.setItem(CUSTOM_QUESTIONS_STORAGE_KEY, JSON.stringify(overrides));
  } catch {
    // Ignore storage errors
  }
}

export function clearCustomQuestionOverrides(): void {
  try {
    localStorage.removeItem(CUSTOM_QUESTIONS_STORAGE_KEY);
  } catch {
    // Ignore
  }
}

function applyOverrides(list: Question[], overrides: QuestionBankOverrideMap): Question[] {
  return list.map((q) => {
    const patch = overrides[q.id];
    if (!patch) return q;
    return {
      ...q,
      ...patch,
      options: patch.options ? ([...patch.options] as [string, string, string, string]) : q.options,
    };
  });
}

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function getAllMasterQuestions(overrides: QuestionBankOverrideMap): Question[] {
  return applyOverrides([...IQ_QUESTIONS, ...ALTERNATE_IQ_QUESTIONS], overrides);
}

/**
 * Builds an active 50-question deck (10 per tier 1..5) and a matching 50-question swap reserve.
 */
export function buildQuizSessionDeck(
  setId: QuestionSetId,
  overrides: QuestionBankOverrideMap
): { activeQuestions: Question[]; reservePool: Question[] } {
  const set1 = applyOverrides(IQ_QUESTIONS, overrides);
  const set2 = applyOverrides(ALTERNATE_IQ_QUESTIONS, overrides);

  if (setId === 'set1') {
    return { activeQuestions: set1, reservePool: set2 };
  }

  if (setId === 'set2') {
    return { activeQuestions: set2, reservePool: set1 };
  }

  // Mixed: pick 10 shuffled questions per tier across both sets, keeping progression Tier 1 -> Tier 5
  const activeQuestions: Question[] = [];
  const reservePool: Question[] = [];
  const tiers: DifficultyTier[] = [1, 2, 3, 4, 5];

  for (const tier of tiers) {
    const combinedTier = shuffleArray([
      ...set1.filter((q) => q.tier === tier),
      ...set2.filter((q) => q.tier === tier),
    ]);
    activeQuestions.push(...combinedTier.slice(0, 10));
    reservePool.push(...combinedTier.slice(10));
  }

  return { activeQuestions, reservePool };
}
