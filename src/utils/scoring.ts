import {
  AssessmentResult,
  CognitiveDomain,
  DifficultyTier,
  DomainBreakdown,
  IqClassification,
  Question,
  QuestionAttempt,
  TierBreakdown,
} from '../types/quiz';

const DEVANAGARI_DIGITS = ['०', '१', '२', '३', '४', '५', '६', '७', '८', '९'];

export function toNepaliNumber(value: number | string): string {
  return String(value).replace(/\d/g, (digit) => DEVANAGARI_DIGITS[Number(digit)] ?? digit);
}

export function formatNepaliDecimal(value: number, decimals = 1): string {
  const fixed = value.toFixed(decimals);
  return toNepaliNumber(fixed);
}

export function formatDurationNepali(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = Math.round(totalSeconds % 60);
  if (mins === 0) {
    return `${toNepaliNumber(secs)} सेकेन्ड`;
  }
  return `${toNepaliNumber(mins)} मि. ${toNepaliNumber(secs)} से.`;
}

export const OPTION_LETTERS: readonly string[] = ['क', 'ख', 'ग', 'घ'];

export const TIER_CONFIG: Record<
  DifficultyTier,
  {
    label: string;
    subtitle: string;
    timeLimitSec: number;
    weightYears: number;
    normAgeRange: string;
  }
> = {
  1: {
    label: 'तह १ · आधारभूत तर्क',
    subtitle: 'सरल ढाँचा र प्रारम्भिक गणना',
    timeLimitSec: 30,
    weightYears: 0.6,
    normAgeRange: '६–१० वर्ष',
  },
  2: {
    label: 'तह २ · माध्यमिक विश्लेषण',
    subtitle: 'श्रृङ्खला, दिशा र तुलनात्मक तर्क',
    timeLimitSec: 35,
    weightYears: 0.65,
    normAgeRange: '११–१५ वर्ष',
  },
  3: {
    label: 'तह ३ · उच्च तार्किक क्षमता',
    subtitle: 'न्यायवाक्य, प्रतिशत र ज्यामितीय म्याट्रिक्स',
    timeLimitSec: 45,
    weightYears: 0.7,
    normAgeRange: '१६–२० वर्ष',
  },
  4: {
    label: 'तह ४ · जटिल समस्या समाधान',
    subtitle: 'कोडिङ, सेट सिद्धान्त र कोणीय गणना',
    timeLimitSec: 55,
    weightYears: 0.75,
    normAgeRange: '२१–२७ वर्ष',
  },
  5: {
    label: 'तह ५ · विशिष्ट अमूर्त चिन्तन',
    subtitle: 'बहु-चर तर्क र उच्च अमूर्त ढाँचा',
    timeLimitSec: 60,
    weightYears: 0.85,
    normAgeRange: '२८–३५+ वर्ष',
  },
};

export const DOMAIN_LABELS: Record<CognitiveDomain, { title: string; short: string; description: string }> = {
  numerical: {
    title: 'संख्यात्मक तर्क',
    short: 'संख्यात्मक',
    description: 'संख्या श्रेणी, अनुपात, प्रतिशत र मानसिक गणितीय गणना।',
  },
  verbal: {
    title: 'भाषिक तथा शाब्दिक तर्क',
    short: 'भाषिक',
    description: 'समानता (Analogy), शब्दार्थ, विपरीतार्थक र साङ्केतिक भाषा।',
  },
  logical: {
    title: 'तार्किक विश्लेषण',
    short: 'तार्किक',
    description: 'न्यायवाक्य, दिशा ज्ञान, नाता सम्बन्ध र क्रम निर्धारण।',
  },
  spatial: {
    title: 'स्थानिक तथा आकृति पहिचान',
    short: 'स्थानिक',
    description: 'ज्यामितीय म्याट्रिक्स, घूर्णन, समरूपता र त्रि-आयामिक कल्पना।',
  },
  problem: {
    title: 'समस्या समाधान र अमूर्त चिन्तन',
    short: 'समस्या समाधान',
    description: 'व्यावहारिक तर्क, समय-घडी कोण र पार्श्व चिन्तन।',
  },
};

export const IQ_CLASSIFICATION_SCALE: Array<{
  min: number;
  max: number | null;
  label: string;
  rangeLabel: string;
  summary: string;
  tone: 'emerald' | 'blue' | 'slate' | 'amber';
}> = [
  {
    min: 140,
    max: null,
    label: 'असाधारण प्रतिभाशाली (Genius)',
    rangeLabel: '१४० वा सोभन्दा माथि',
    summary: 'अत्यन्त उच्च अमूर्त चिन्तन, द्रुत ढाँचा पहिचान र असाधारण विश्लेषणात्मक क्षमता।',
    tone: 'emerald',
  },
  {
    min: 120,
    max: 139.99,
    label: 'अति उत्कृष्ट (Superior)',
    rangeLabel: '१२० – १३९',
    summary: 'जटिल तार्किक र स्थानिक समस्याहरू छिटो र सटीक रूपमा समाधान गर्ने क्षमता।',
    tone: 'emerald',
  },
  {
    min: 110,
    max: 119.99,
    label: 'उच्च औसत (High Average)',
    rangeLabel: '११० – ११९',
    summary: 'उमेरको मानकभन्दा माथिल्लो स्तरको विश्लेषण, स्मृति र तार्किक बुझाइ।',
    tone: 'blue',
  },
  {
    min: 90,
    max: 109.99,
    label: 'औसत (Average)',
    rangeLabel: '९० – १०९',
    summary: 'वास्तविक उमेर अनुरूप सन्तुलित र स्वस्थ बौद्धिक तथा समस्या समाधान क्षमता।',
    tone: 'slate',
  },
  {
    min: 80,
    max: 89.99,
    label: 'निम्न औसत (Low Average)',
    rangeLabel: '८० – ८९',
    summary: 'आधारभूत तर्कमा राम्रो पकड छ; नियमित अभ्यासले जटिल तर्क अझ सबल बनाउन सकिन्छ।',
    tone: 'amber',
  },
  {
    min: 0,
    max: 79.99,
    label: 'विकासोन्मुख स्तर (Developing)',
    rangeLabel: '८० भन्दा कम',
    summary: 'समयको चाप वा कठिन प्रश्नमा अभ्यास बढाउँदा मानसिक उमेर र IQ स्कोर उल्लेखनीय रूपमा सुधार हुन्छ।',
    tone: 'amber',
  },
];

export function classifyIq(iqScore: number): IqClassification {
  for (const band of IQ_CLASSIFICATION_SCALE) {
    if (iqScore >= band.min && (band.max === null || iqScore <= band.max)) {
      return {
        label: band.label,
        rangeLabel: band.rangeLabel,
        summary: band.summary,
        tone: band.tone,
      };
    }
  }
  return {
    label: IQ_CLASSIFICATION_SCALE[IQ_CLASSIFICATION_SCALE.length - 1].label,
    rangeLabel: IQ_CLASSIFICATION_SCALE[IQ_CLASSIFICATION_SCALE.length - 1].rangeLabel,
    summary: IQ_CLASSIFICATION_SCALE[IQ_CLASSIFICATION_SCALE.length - 1].summary,
    tone: 'amber',
  };
}

/**
 * Exact user-requested IQ formula:
 * IQ = (Mental Age ÷ Chronological Age) × 100
 */
export function calculateRatioIq(mentalAge: number, chronologicalAge: number): number {
  if (chronologicalAge <= 0) return 0;
  return Number(((mentalAge / chronologicalAge) * 100).toFixed(1));
}

export function evaluateAssessment(
  questions: Question[],
  attempts: QuestionAttempt[],
  chronologicalAge: number,
  participantName: string
): AssessmentResult {
  const attemptMap = new Map<number, QuestionAttempt>();
  for (const attempt of attempts) {
    attemptMap.set(attempt.questionId, attempt);
  }

  const tiers: DifficultyTier[] = [1, 2, 3, 4, 5];
  const tierBreakdowns: TierBreakdown[] = tiers.map((tier) => {
    const tierQuestions = questions.filter((q) => q.tier === tier);
    const correctCount = tierQuestions.reduce((sum, q) => {
      const a = attemptMap.get(q.id);
      return sum + (a?.isCorrect ? 1 : 0);
    }, 0);
    const weight = TIER_CONFIG[tier].weightYears;
    return {
      tier,
      label: TIER_CONFIG[tier].label,
      weightPerQuestion: weight,
      totalQuestions: tierQuestions.length,
      correctCount,
      earnedMentalYears: Number((correctCount * weight).toFixed(2)),
    };
  });

  const mentalAge = Number(
    tierBreakdowns.reduce((sum, tb) => sum + tb.earnedMentalYears, 0).toFixed(2)
  );
  const iqScore = calculateRatioIq(mentalAge, chronologicalAge);

  const domains: CognitiveDomain[] = ['numerical', 'verbal', 'logical', 'spatial', 'problem'];
  const domainBreakdowns: DomainBreakdown[] = domains.map((domain) => {
    const domainQs = questions.filter((q) => q.domain === domain);
    let correctCount = 0;
    let totalTime = 0;
    for (const q of domainQs) {
      const a = attemptMap.get(q.id);
      if (a?.isCorrect) correctCount += 1;
      totalTime += a?.timeTakenSec ?? q.timeLimitSec;
    }
    return {
      domain,
      label: DOMAIN_LABELS[domain].title,
      totalQuestions: domainQs.length,
      correctCount,
      accuracyPercent: Math.round((correctCount / Math.max(1, domainQs.length)) * 100),
      avgTimeSec: Number((totalTime / Math.max(1, domainQs.length)).toFixed(1)),
    };
  });

  const totalCorrect = attempts.filter((a) => a.isCorrect).length;
  const totalTimedOut = attempts.filter((a) => a.timedOut).length;
  const totalSkipped = attempts.filter((a) => a.skipped).length;
  const totalTimeSec = Number(attempts.reduce((sum, a) => sum + a.timeTakenSec, 0).toFixed(1));
  const avgTimeSec = Number((totalTimeSec / Math.max(1, attempts.length)).toFixed(1));
  const answeredCorrectTimes = attempts.filter((a) => a.isCorrect).map((a) => a.timeTakenSec);
  const fastestTimeSec =
    answeredCorrectTimes.length > 0 ? Number(Math.min(...answeredCorrectTimes).toFixed(1)) : 0;

  return {
    id: `iq-${Date.now()}`,
    completedAt: new Date().toISOString(),
    participantName: participantName.trim() || 'परीक्षार्थी',
    chronologicalAge,
    mentalAge,
    iqScore,
    totalCorrect,
    totalQuestions: questions.length,
    totalTimedOut,
    totalSkipped,
    totalTimeSec,
    avgTimeSec,
    fastestTimeSec,
    tierBreakdowns,
    domainBreakdowns,
    classification: classifyIq(iqScore),
    attempts,
    questionsUsed: questions,
  };
}

const STORAGE_KEY = 'pragya_mapan_iq_history_v1';

export function loadHistory(): AssessmentResult[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveResultToHistory(result: AssessmentResult): AssessmentResult[] {
  const existing = loadHistory();
  const next = [result, ...existing].slice(0, 20);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors cleanly
  }
  return next;
}

export function clearHistoryStorage(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore
  }
}
