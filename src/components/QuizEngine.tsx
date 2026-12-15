import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Check,
  Clock,
  Pause,
  Play,
  RefreshCw,
  SkipForward,
  Square,
} from 'lucide-react';
import { Question, QuestionAttempt } from '../types/quiz';
import {
  DOMAIN_LABELS,
  OPTION_LETTERS,
  TIER_CONFIG,
  formatDurationNepali,
  formatNepaliDecimal,
  toNepaliNumber,
} from '../utils/scoring';
import { VisualPuzzleCanvas } from './VisualPuzzleCanvas';

interface QuizEngineProps {
  questions: Question[];
  reserveQuestions: Question[];
  chronologicalAge: number;
  participantName: string;
  onComplete: (attempts: QuestionAttempt[], finalQuestions: Question[]) => void;
  onCancel: () => void;
}

export const QuizEngine: React.FC<QuizEngineProps> = ({
  questions,
  reserveQuestions,
  chronologicalAge,
  participantName,
  onComplete,
  onCancel,
}) => {
  const [sessionQuestions, setSessionQuestions] = useState<Question[]>(() => [...questions]);
  const [reservePool, setReservePool] = useState<Question[]>(() => [...reserveQuestions]);
  const [swapCount, setSwapCount] = useState(0);
  const [swapNotice, setSwapNotice] = useState(false);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [attempts, setAttempts] = useState<QuestionAttempt[]>([]);
  const [remainingMs, setRemainingMs] = useState<number>(questions[0].timeLimitSec * 1000);
  const [isPaused, setIsPaused] = useState(false);
  const [confirmEarlyFinish, setConfirmEarlyFinish] = useState(false);
  const [timeoutNotice, setTimeoutNotice] = useState(false);

  const currentQuestion = sessionQuestions[currentIndex];
  const hasCommittedRef = useRef(false);
  const attemptsRef = useRef<QuestionAttempt[]>(attempts);
  attemptsRef.current = attempts;
  const sessionQuestionsRef = useRef<Question[]>(sessionQuestions);
  sessionQuestionsRef.current = sessionQuestions;

  const commitQuestion = useCallback(
    (mode: 'submit' | 'skip' | 'timeout', chosenIdx: number | null, elapsedSec: number) => {
      if (hasCommittedRef.current) return;
      hasCommittedRef.current = true;

      const activeList = sessionQuestionsRef.current;
      const q = activeList[currentIndex];
      const clampedElapsed = Number(Math.min(q.timeLimitSec, Math.max(0.2, elapsedSec)).toFixed(1));
      const finalSelection = mode === 'skip' ? null : chosenIdx;
      const attempt: QuestionAttempt = {
        questionId: q.id,
        selectedIndex: finalSelection,
        isCorrect: finalSelection !== null && finalSelection === q.correctIndex,
        timedOut: mode === 'timeout' && finalSelection === null,
        skipped: mode === 'skip',
        timeTakenSec: clampedElapsed,
        timeLimitSec: q.timeLimitSec,
      };

      const nextAttempts = [...attemptsRef.current, attempt];
      setAttempts(nextAttempts);

      if (currentIndex + 1 >= activeList.length) {
        onComplete(nextAttempts, activeList);
      } else {
        const nextIdx = currentIndex + 1;
        setCurrentIndex(nextIdx);
        setSelectedOption(null);
        setRemainingMs(activeList[nextIdx].timeLimitSec * 1000);
        setTimeoutNotice(false);
        setSwapNotice(false);
        hasCommittedRef.current = false;
      }
    },
    [currentIndex, onComplete]
  );

  // Swap the current question in-place with a reserve question (same tier & domain preferred)
  const handleSwapCurrentQuestion = () => {
    if (timeoutNotice || isPaused || confirmEarlyFinish || reservePool.length === 0) return;

    const currentQ = sessionQuestions[currentIndex];
    let pickIdx = reservePool.findIndex(
      (rq) => rq.tier === currentQ.tier && rq.domain === currentQ.domain
    );
    if (pickIdx === -1) {
      pickIdx = reservePool.findIndex((rq) => rq.tier === currentQ.tier);
    }
    if (pickIdx === -1) {
      pickIdx = 0;
    }

    const replacement = reservePool[pickIdx];
    const nextReserve = reservePool.filter((_, i) => i !== pickIdx);
    const nextSession = [...sessionQuestions];
    nextSession[currentIndex] = replacement;

    setSessionQuestions(nextSession);
    setReservePool(nextReserve);
    setSelectedOption(null);
    setRemainingMs(replacement.timeLimitSec * 1000);
    setSwapCount((c) => c + 1);
    setSwapNotice(true);
    window.setTimeout(() => setSwapNotice(false), 2200);
  };

  // Per-question high-resolution countdown timer
  useEffect(() => {
    if (isPaused || confirmEarlyFinish) return;

    let lastTick = performance.now();
    const interval = window.setInterval(() => {
      const now = performance.now();
      const delta = now - lastTick;
      lastTick = now;

      setRemainingMs((prev) => {
        const next = prev - delta;
        if (next <= 0) {
          window.clearInterval(interval);
          return 0;
        }
        return next;
      });
    }, 100);

    return () => window.clearInterval(interval);
  }, [currentIndex, currentQuestion.id, isPaused, confirmEarlyFinish]);

  // Handle timer expiry cleanly
  useEffect(() => {
    if (remainingMs > 0 || hasCommittedRef.current) return;
    setTimeoutNotice(true);
    const timer = window.setTimeout(() => {
      commitQuestion('timeout', selectedOption, currentQuestion.timeLimitSec);
    }, 550);
    return () => window.clearTimeout(timer);
  }, [remainingMs, commitQuestion, selectedOption, currentQuestion.timeLimitSec]);

  // Keyboard shortcuts (1-4 to pick option, Enter to advance)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isPaused || confirmEarlyFinish || timeoutNotice) return;
      if (e.key >= '1' && e.key <= '4') {
        setSelectedOption(Number(e.key) - 1);
      } else if (e.key === 'Enter' && selectedOption !== null) {
        e.preventDefault();
        const elapsed = currentQuestion.timeLimitSec - remainingMs / 1000;
        commitQuestion('submit', selectedOption, elapsed);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    isPaused,
    confirmEarlyFinish,
    timeoutNotice,
    selectedOption,
    currentQuestion.timeLimitSec,
    remainingMs,
    commitQuestion,
  ]);

  const handleFinishEarly = () => {
    const remainingAttempts: QuestionAttempt[] = sessionQuestions
      .slice(currentIndex)
      .map((q, offset) => {
        if (offset === 0 && selectedOption !== null) {
          const elapsed = Number((q.timeLimitSec - remainingMs / 1000).toFixed(1));
          return {
            questionId: q.id,
            selectedIndex: selectedOption,
            isCorrect: selectedOption === q.correctIndex,
            timedOut: false,
            skipped: false,
            timeTakenSec: Math.max(0.5, elapsed),
            timeLimitSec: q.timeLimitSec,
          };
        }
        return {
          questionId: q.id,
          selectedIndex: null,
          isCorrect: false,
          timedOut: false,
          skipped: true,
          timeTakenSec: 0,
          timeLimitSec: q.timeLimitSec,
        };
      });
    onComplete([...attempts, ...remainingAttempts], sessionQuestions);
  };

  const remainingSec = Math.ceil(remainingMs / 1000);
  const progressRatio = Math.max(0, Math.min(1, remainingMs / (currentQuestion.timeLimitSec * 1000)));
  const isUrgent = remainingSec <= 10;
  const isWarning = !isUrgent && remainingSec <= Math.ceil(currentQuestion.timeLimitSec * 0.35);

  const circleRadius = 46;
  const circumference = 2 * Math.PI * circleRadius;
  const strokeDashoffset = circumference * (1 - progressRatio);

  const tierMeta = TIER_CONFIG[currentQuestion.tier];
  const domainMeta = DOMAIN_LABELS[currentQuestion.domain];
  const totalElapsedSec =
    attempts.reduce((s, a) => s + a.timeTakenSec, 0) +
    (currentQuestion.timeLimitSec - remainingMs / 1000);

  return (
    <section className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
      {/* Top quiet progress bar across all 50 items */}
      <div className="mb-6">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 mb-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-medium text-slate-900">
              प्रश्न {toNepaliNumber(currentIndex + 1)} / {toNepaliNumber(sessionQuestions.length)}
            </span>
            <span aria-hidden="true">·</span>
            <span>{tierMeta.label}</span>
            <span aria-hidden="true">·</span>
            <span>{domainMeta.title}</span>
          </div>
          <div className="font-mono tabular-nums text-slate-600">
            पूरा प्रगति: {toNepaliNumber(Math.round((currentIndex / sessionQuestions.length) * 100))}%
          </div>
        </div>
        <div className="h-1.5 w-full rounded-full bg-slate-200 overflow-hidden">
          <div
            className="h-full bg-[#1D4ED8] transition-transform duration-300 origin-left"
            style={{ transform: `scaleX(${(currentIndex + 1) / sessionQuestions.length})` }}
          />
        </div>
      </div>

      {/* Two-Zone Sandbox Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Zone: Question Canvas & Multiple-Choice Options */}
        <div className="lg:col-span-8 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 relative">
          {/* Paused Overlay */}
          {isPaused && (
            <div className="absolute inset-0 z-20 rounded-2xl bg-white/95 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center">
              <Pause className="w-8 h-8 text-slate-700 mb-3" />
              <h2 className="text-xl font-semibold text-slate-900 mb-2">
                परीक्षण अस्थायी रूपमा रोकिएको छ
              </h2>
              <p className="text-sm text-slate-600 max-w-md mb-6">
                टाइमर निष्पक्ष राख्न प्रश्न लुकाइएको छ। तयार भएपछि सुचारु गर्नुहोस्।
              </p>
              <button
                type="button"
                onClick={() => setIsPaused(false)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#1D4ED8] text-white text-sm font-medium hover:bg-[#1E40AF] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Play className="w-4 h-4" />
                परीक्षण सुचारु गर्नुहोस्
              </button>
            </div>
          )}

          {/* Early Finish Confirmation Overlay */}
          {confirmEarlyFinish && (
            <div className="absolute inset-0 z-20 rounded-2xl bg-white/95 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center">
              <AlertTriangle className="w-8 h-8 text-amber-600 mb-3" />
              <h2 className="text-xl font-semibold text-slate-900 mb-2">
                परीक्षण अहिले नै समाप्त गर्ने?
              </h2>
              <p className="text-sm text-slate-600 max-w-md mb-6">
                तपाईंले अहिलेसम्म {toNepaliNumber(attempts.length)} प्रश्न पूरा गर्नुभएको छ। बाँकी{' '}
                {toNepaliNumber(sessionQuestions.length - attempts.length)} प्रश्न छोडिनेछन् र हालसम्मको
                सही उत्तरबाट मानसिक उमेर तथा IQ गणना गरिनेछ।
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setConfirmEarlyFinish(false)}
                  className="px-4 py-2 rounded-lg border border-slate-300 bg-white text-slate-700 text-sm font-medium hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  परीक्षण जारी राख्नुहोस्
                </button>
                <button
                  type="button"
                  onClick={handleFinishEarly}
                  className="px-4 py-2 rounded-lg bg-[#0F172A] text-white text-sm font-medium hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  अहिल्यै नतिजा गणना गर्नुहोस्
                </button>
              </div>
            </div>
          )}

          {/* Question Metadata Header */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4 mb-5 border-b border-slate-100 text-xs text-slate-500">
            <div className="flex items-center gap-2">
              <span className="font-mono tabular-nums font-medium text-slate-700">
                प्रश्न नं. {toNepaliNumber(currentIndex + 1)} (ID #{toNepaliNumber(currentQuestion.id)})
              </span>
              <span aria-hidden="true">·</span>
              <span>{domainMeta.title}</span>
              <span aria-hidden="true">·</span>
              <span>मानसिक उमेर भार +{formatNepaliDecimal(tierMeta.weightYears, 2)} वर्ष</span>
            </div>
            <span className="font-mono tabular-nums">
              समय सीमा: {toNepaliNumber(currentQuestion.timeLimitSec)} से.
            </span>
          </div>

          {swapNotice && (
            <div
              role="status"
              className="mb-4 flex items-center gap-2 rounded-lg border border-blue-200 bg-blue-50 px-4 py-2 text-xs font-medium text-[#1D4ED8]"
            >
              <RefreshCw className="w-3.5 h-3.5 shrink-0" />
              <span>नयाँ प्रश्न ल्याइयो र टाइमर पुनः सुरु गरियो।</span>
            </div>
          )}

          {/* Question Prompt */}
          <h1 className="text-lg sm:text-[21px] font-semibold leading-relaxed text-slate-900 mb-4">
            {currentQuestion.prompt}
          </h1>

          {/* Optional Spatial SVG Diagram */}
          {currentQuestion.visualType && <VisualPuzzleCanvas type={currentQuestion.visualType} />}

          {/* Timeout Notice Banner */}
          {timeoutNotice && (
            <div
              role="status"
              className="mb-4 flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-medium text-red-700"
            >
              <Clock className="w-4 h-4 shrink-0" />
              <span>समय समाप्त भयो — अर्को प्रश्नमा जाँदैछ...</span>
            </div>
          )}

          {/* Multiple Choice Options */}
          <div className="space-y-3 mt-5" role="radiogroup" aria-label="बहु-वैकल्पिक उत्तरहरू">
            {currentQuestion.options.map((optionText, idx) => {
              const isSelected = selectedOption === idx;
              return (
                <button
                  key={idx}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  disabled={timeoutNotice}
                  onClick={() => setSelectedOption(idx)}
                  className={`w-full min-h-[54px] text-left rounded-xl border px-4 py-3.5 transition-all duration-150 flex items-center justify-between gap-4 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] ${
                    isSelected
                      ? 'border-[#1D4ED8] bg-[#EFF6FF]/80 text-slate-900'
                      : 'border-slate-200 bg-white text-slate-800 hover:border-slate-300 hover:bg-slate-50/70'
                  }`}
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <span
                      className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm font-semibold shrink-0 transition-colors ${
                        isSelected
                          ? 'bg-[#1D4ED8] text-white'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {OPTION_LETTERS[idx]}
                    </span>
                    <span className="text-[15px] sm:text-base font-medium leading-snug">
                      {optionText}
                    </span>
                  </div>
                  {isSelected && <Check className="w-4 h-4 text-[#1D4ED8] shrink-0" />}
                </button>
              );
            })}
          </div>

          {/* Action Footer with Change Question + Skip + Next */}
          <div className="mt-7 pt-5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={timeoutNotice || reservePool.length === 0}
                onClick={handleSwapCurrentQuestion}
                title={
                  reservePool.length > 0
                    ? `अर्को समान स्तरको प्रश्न ल्याउनुहोस् (बाँकी: ${toNepaliNumber(reservePool.length)})`
                    : 'सबै वैकल्पिक प्रश्न प्रयोग भइसके'
                }
                className={`inline-flex items-center gap-2 px-3.5 py-2.5 rounded-lg border text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                  reservePool.length > 0 && !timeoutNotice
                    ? 'border-slate-200 bg-white text-slate-700 hover:text-[#1D4ED8] hover:border-blue-200 hover:bg-blue-50/50 cursor-pointer'
                    : 'border-slate-200 bg-slate-50 text-slate-400 cursor-not-allowed'
                }`}
              >
                <RefreshCw className="w-4 h-4" />
                प्रश्न बदल्नुहोस्
              </button>

              <button
                type="button"
                disabled={timeoutNotice}
                onClick={() => {
                  const elapsed = currentQuestion.timeLimitSec - remainingMs / 1000;
                  commitQuestion('skip', null, elapsed);
                }}
                className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-lg border border-slate-200 bg-white text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <SkipForward className="w-4 h-4" />
                छोड्नुहोस्
              </button>
            </div>

            <div className="flex items-center gap-3">
              <span className="hidden xl:inline text-xs text-slate-400">
                किबोर्ड: १–४ चयन · Enter अर्को
              </span>
              <button
                type="button"
                disabled={selectedOption === null || timeoutNotice}
                onClick={() => {
                  const elapsed = currentQuestion.timeLimitSec - remainingMs / 1000;
                  commitQuestion('submit', selectedOption, elapsed);
                }}
                className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  selectedOption !== null && !timeoutNotice
                    ? 'bg-[#1D4ED8] text-white hover:bg-[#1E40AF] cursor-pointer'
                    : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                }`}
              >
                <span>
                  {currentIndex + 1 === sessionQuestions.length
                    ? 'परीक्षण बुझाउनुहोस्'
                    : 'अर्को प्रश्न'}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Right Zone: Per-Question Countdown Timer + 50-Question Tracker */}
        <aside className="lg:col-span-4 space-y-5">
          {/* Per-Question Timer Card */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-medium text-slate-500">प्रति प्रश्न टाइमर</span>
              <span
                className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                  isUrgent ? 'text-red-600' : isWarning ? 'text-amber-600' : 'text-slate-600'
                }`}
              >
                {isUrgent ? (
                  <>
                    <AlertTriangle className="w-3.5 h-3.5" />
                    अन्तिम समय
                  </>
                ) : isWarning ? (
                  <>
                    <Clock className="w-3.5 h-3.5" />
                    कम समय बाँकी
                  </>
                ) : (
                  <>
                    <Clock className="w-3.5 h-3.5" />
                    सामान्य समय
                  </>
                )}
              </span>
            </div>

            <div className="flex items-center gap-5">
              <div className="relative w-28 h-28 shrink-0">
                <svg viewBox="0 0 108 108" className="w-full h-full -rotate-90">
                  <circle
                    cx="54"
                    cy="54"
                    r={circleRadius}
                    fill="none"
                    stroke="#E2E8F0"
                    strokeWidth="7"
                  />
                  <circle
                    cx="54"
                    cy="54"
                    r={circleRadius}
                    fill="none"
                    stroke={isUrgent ? '#DC2626' : isWarning ? '#D97706' : '#1D4ED8'}
                    strokeWidth="7"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeDashoffset}
                    className="transition-[stroke-dashoffset] duration-100 ease-linear"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span
                    className={`font-mono text-2xl font-semibold tabular-nums leading-none ${
                      isUrgent ? 'text-red-600' : 'text-slate-900'
                    }`}
                  >
                    {toNepaliNumber(remainingSec)}
                  </span>
                  <span className="text-[11px] text-slate-500 mt-1">सेकेन्ड</span>
                </div>
              </div>

              <div className="flex-1 space-y-2 text-xs text-slate-600">
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span>परीक्षार्थी</span>
                  <span className="font-medium text-slate-900 truncate max-w-[120px]">
                    {participantName || 'परीक्षार्थी'}
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span>वास्तविक उमेर</span>
                  <span className="font-mono tabular-nums font-medium text-slate-900">
                    {toNepaliNumber(chronologicalAge)} वर्ष
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span>बदलिएका प्रश्न</span>
                  <span className="font-mono tabular-nums font-medium text-slate-900">
                    {toNepaliNumber(swapCount)} · बाँकी {toNepaliNumber(reservePool.length)}
                  </span>
                </div>
                <div className="flex justify-between py-1">
                  <span>बितेको समय</span>
                  <span className="font-mono tabular-nums font-medium text-slate-900">
                    {formatDurationNepali(totalElapsedSec)}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-5 pt-4 border-t border-slate-100 flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsPaused((p) => !p)}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {isPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                {isPaused ? 'सुचारु' : 'रोक्नुहोस्'}
              </button>
              <button
                type="button"
                onClick={() => setConfirmEarlyFinish(true)}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Square className="w-3.5 h-3.5" />
                समाप्त गर्नुहोस्
              </button>
            </div>
          </div>

          {/* 50-Question Matrix Progress Tracker */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between text-xs text-slate-500 mb-3">
              <span className="font-medium text-slate-800">५० प्रश्नको स्थिति</span>
              <span className="font-mono tabular-nums">
                {toNepaliNumber(attempts.length)} / {toNepaliNumber(sessionQuestions.length)} पूरा
              </span>
            </div>

            <div className="grid grid-cols-10 gap-1.5">
              {sessionQuestions.map((q, idx) => {
                const attempt = attempts[idx];
                const isCurrent = idx === currentIndex;
                let cellStyle = 'bg-slate-50 text-slate-400 border-slate-200';
                if (isCurrent) {
                  cellStyle = 'bg-[#1D4ED8] text-white border-[#1D4ED8] font-semibold';
                } else if (attempt) {
                  if (attempt.timedOut) {
                    cellStyle = 'bg-amber-50 text-amber-800 border-amber-300';
                  } else if (attempt.skipped) {
                    cellStyle = 'bg-slate-200/80 text-slate-600 border-slate-300';
                  } else {
                    cellStyle = 'bg-slate-900 text-white border-slate-900';
                  }
                }
                return (
                  <div
                    key={`${q.id}-${idx}`}
                    title={`प्रश्न ${toNepaliNumber(idx + 1)}`}
                    className={`h-7 rounded-md border text-[11px] font-mono tabular-nums flex items-center justify-center ${cellStyle}`}
                  >
                    {toNepaliNumber(idx + 1)}
                  </div>
                );
              })}
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] text-slate-500">
              <span>गाढा कालो · उत्तर दिइएको</span>
              <span>नीलो · हालको प्रश्न</span>
              <span>पहेंलो · समय समाप्त</span>
              <span>खैरो · छोडिएको</span>
            </div>
          </div>

          <button
            type="button"
            onClick={onCancel}
            className="w-full py-2 text-xs text-slate-500 hover:text-slate-900 transition-colors cursor-pointer"
          >
            गृहपृष्ठमा फर्कनुहोस् (प्रगति सुरक्षित हुँदैन)
          </button>
        </aside>
      </div>
    </section>
  );
};
