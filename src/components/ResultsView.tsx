import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Printer,
  RotateCcw,
  SkipForward,
  XCircle,
} from 'lucide-react';
import { AssessmentResult, Question } from '../types/quiz';
import {
  DOMAIN_LABELS,
  OPTION_LETTERS,
  calculateRatioIq,
  classifyIq,
  formatDurationNepali,
  formatNepaliDecimal,
  toNepaliNumber,
} from '../utils/scoring';
import { IqBellCurve } from './IqBellCurve';
import { VisualPuzzleCanvas } from './VisualPuzzleCanvas';

interface ResultsViewProps {
  result: AssessmentResult;
  questions: Question[];
  onRetake: () => void;
  onGoHome: () => void;
}

type ReviewFilter = 'all' | 'correct' | 'incorrect' | 'unanswered';

export const ResultsView: React.FC<ResultsViewProps> = ({
  result,
  questions,
  onRetake,
  onGoHome,
}) => {
  const [filter, setFilter] = useState<ReviewFilter>('all');
  const [compareAge, setCompareAge] = useState<number>(result.chronologicalAge);

  const questionMap = useMemo(() => {
    const map = new Map<number, Question>();
    const source = result.questionsUsed && result.questionsUsed.length > 0 ? result.questionsUsed : questions;
    for (const q of source) map.set(q.id, q);
    return map;
  }, [questions, result.questionsUsed]);

  const filteredAttempts = useMemo(() => {
    return result.attempts.filter((a) => {
      if (filter === 'correct') return a.isCorrect;
      if (filter === 'incorrect') return !a.isCorrect && !a.timedOut && !a.skipped;
      if (filter === 'unanswered') return a.timedOut || a.skipped;
      return true;
    });
  }, [result.attempts, filter]);

  const incorrectCount = result.attempts.filter(
    (a) => !a.isCorrect && !a.timedOut && !a.skipped
  ).length;
  const unansweredCount = result.totalTimedOut + result.totalSkipped;

  const simulatedIq = calculateRatioIq(result.mentalAge, compareAge);
  const simulatedBand = classifyIq(simulatedIq);

  const formattedDate = new Date(result.completedAt).toLocaleDateString('ne-NP', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10">
      {/* Primary Focal Report Card */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 lg:p-10">
        <div className="flex flex-wrap items-start justify-between gap-4 pb-6 mb-7 border-b border-slate-200">
          <div>
            <p className="text-xs text-slate-500 mb-1.5">
              बौद्धिक मापन प्रतिवेदन · {result.participantName} · {formattedDate}
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
              {result.classification.label}
            </h1>
            <p className="text-sm text-slate-600 mt-1.5 max-w-2xl">
              {result.classification.summary}
            </p>
          </div>

          <div className="flex items-center gap-2.5 no-print">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              प्रिन्ट गर्नुहोस्
            </button>
            <button
              type="button"
              onClick={onRetake}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#1D4ED8] text-white text-xs font-semibold hover:bg-[#1E40AF] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              पुनः परीक्षण
            </button>
          </div>
        </div>

        {/* Core 4-Metric Result Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div>
            <p className="text-xs text-slate-500 mb-1">प्राप्त IQ स्कोर</p>
            <p className="font-display text-4xl sm:text-5xl font-bold tabular-nums text-[#1D4ED8] leading-none">
              {formatNepaliDecimal(result.iqScore, 1)}
            </p>
            <p className="text-xs text-slate-500 mt-2">
              वर्ग: {result.classification.rangeLabel}
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-500 mb-1">मानसिक उमेर (Mental Age)</p>
            <p className="font-display text-4xl sm:text-5xl font-bold tabular-nums text-slate-900 leading-none">
              {formatNepaliDecimal(result.mentalAge, 2)}
              <span className="text-lg font-medium text-slate-500 ml-1">वर्ष</span>
            </p>
            <p className="text-xs text-slate-500 mt-2">अधिकतम मान ३५.५० वर्षमध्ये</p>
          </div>

          <div>
            <p className="text-xs text-slate-500 mb-1">वास्तविक उमेर</p>
            <p className="font-display text-4xl sm:text-5xl font-bold tabular-nums text-slate-900 leading-none">
              {toNepaliNumber(result.chronologicalAge)}
              <span className="text-lg font-medium text-slate-500 ml-1">वर्ष</span>
            </p>
            <p className="text-xs text-slate-500 mt-2">परीक्षार्थीले प्रविष्ट गरेको उमेर</p>
          </div>

          <div>
            <p className="text-xs text-slate-500 mb-1">सही उत्तर र समय</p>
            <p className="font-display text-4xl sm:text-5xl font-bold tabular-nums text-slate-900 leading-none">
              {toNepaliNumber(result.totalCorrect)}
              <span className="text-xl font-medium text-slate-400">
                /{toNepaliNumber(result.totalQuestions)}
              </span>
            </p>
            <p className="text-xs text-slate-500 mt-2">
              औसत {formatNepaliDecimal(result.avgTimeSec, 1)} से./प्रश्न · कुल{' '}
              {formatDurationNepali(result.totalTimeSec)}
            </p>
          </div>
        </div>

        {/* Exact Requested Formula Substitution Box */}
        <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-5">
          <p className="text-xs font-medium text-slate-500 mb-2">
            IQ गणनाको सटीक चरणबद्ध सूत्र
          </p>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="font-mono text-sm sm:text-base text-slate-900 tabular-nums space-y-1">
              <div>IQ = (मानसिक उमेर ÷ वास्तविक उमेर) × १००</div>
              <div className="text-[#1D4ED8] font-semibold">
                IQ = ({formatNepaliDecimal(result.mentalAge, 2)} ÷{' '}
                {toNepaliNumber(result.chronologicalAge)}) × १०० ={' '}
                {formatNepaliDecimal(result.iqScore, 1)}
              </div>
            </div>
            <div className="text-xs text-slate-600 sm:text-right">
              <div>सही: {toNepaliNumber(result.totalCorrect)} · गलत: {toNepaliNumber(incorrectCount)}</div>
              <div className="mt-0.5">
                समय समाप्त: {toNepaliNumber(result.totalTimedOut)} · छोडिएको:{' '}
                {toNepaliNumber(result.totalSkipped)}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Bell Curve & Interactive Chronological Age Comparison */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 pb-4 mb-4 border-b border-slate-100">
              <h2 className="text-base font-semibold text-slate-900">
                सामान्य IQ वितरण वक्र (Bell Curve) मा तपाईंको स्थान
              </h2>
              <span className="font-mono text-xs tabular-nums text-slate-500">
                माध्य १०० · SD १५
              </span>
            </div>
            <IqBellCurve iqScore={compareAge === result.chronologicalAge ? result.iqScore : simulatedIq} />
          </div>

          <div className="mt-4 pt-4 border-t border-slate-100 no-print">
            <div className="flex items-center justify-between text-xs mb-1.5">
              <label htmlFor="compare-age-slider" className="font-medium text-slate-700">
                विभिन्न वास्तविक उमेरमा यही मानसिक उमेर ({formatNepaliDecimal(result.mentalAge, 2)} वर्ष) को IQ तुलना:
              </label>
              <span className="font-mono tabular-nums font-semibold text-slate-900">
                उमेर {toNepaliNumber(compareAge)} वर्ष → IQ {formatNepaliDecimal(simulatedIq, 1)}
              </span>
            </div>
            <input
              id="compare-age-slider"
              type="range"
              min={6}
              max={60}
              step={1}
              value={compareAge}
              onChange={(e) => setCompareAge(Number(e.target.value))}
              className="w-full accent-[#1D4ED8] cursor-pointer"
            />
            <div className="flex items-center justify-between text-[11px] text-slate-500 mt-1">
              <span>वर्ग: {simulatedBand.label}</span>
              {compareAge !== result.chronologicalAge && (
                <button
                  type="button"
                  onClick={() => setCompareAge(result.chronologicalAge)}
                  className="text-[#1D4ED8] hover:underline cursor-pointer"
                >
                  आफ्नो वास्तविक उमेर ({toNepaliNumber(result.chronologicalAge)} वर्ष) मा फर्काउनुहोस्
                </button>
              )}
            </div>
          </div>
        </div>

        {/* 5-Domain Cognitive Profile */}
        <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-6">
          <div className="pb-4 mb-5 border-b border-slate-100">
            <h2 className="text-base font-semibold text-slate-900">५ बौद्धिक क्षेत्रगत प्रदर्शन</h2>
            <p className="text-xs text-slate-500 mt-0.5">प्रत्येक विधामा १०-१० प्रश्नको सटीकता र औसत गति</p>
          </div>

          <div className="space-y-4">
            {result.domainBreakdowns.map((dom) => (
              <div key={dom.domain}>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="font-medium text-slate-800">{dom.label}</span>
                  <span className="font-mono tabular-nums text-slate-600">
                    {toNepaliNumber(dom.correctCount)}/{toNepaliNumber(dom.totalQuestions)} (
                    {toNepaliNumber(dom.accuracyPercent)}%) · औसत {formatNepaliDecimal(dom.avgTimeSec, 1)} से.
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#1D4ED8] transition-all duration-300"
                    style={{ width: `${dom.accuracyPercent}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Transparent Mental Age Derivation Table */}
      <section className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 bg-[#F8FAFC] flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              मानसिक उमेर (Mental Age) गणनाको तहगत विवरण
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              प्रत्येक तहमा सही उत्तर संख्या × तहको मानसिक उमेर भारको कुल योगफल
            </p>
          </div>
          <span className="font-mono text-sm font-semibold tabular-nums text-[#1D4ED8]">
            कुल मानसिक उमेर = {formatNepaliDecimal(result.mentalAge, 2)} वर्ष
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500">
                <th className="py-3 px-6">कठिनाइ तह</th>
                <th className="py-3 px-4 text-right">सही / जम्मा</th>
                <th className="py-3 px-4 text-right">भार / सही उत्तर</th>
                <th className="py-3 px-6 text-right">प्राप्त मानसिक उमेर</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {result.tierBreakdowns.map((tb) => (
                <tr key={tb.tier}>
                  <td className="py-3.5 px-6 font-medium text-slate-900">{tb.label}</td>
                  <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-700">
                    {toNepaliNumber(tb.correctCount)} / {toNepaliNumber(tb.totalQuestions)}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-600">
                    × {formatNepaliDecimal(tb.weightPerQuestion, 2)} वर्ष
                  </td>
                  <td className="py-3.5 px-6 text-right font-mono tabular-nums font-semibold text-slate-900">
                    +{formatNepaliDecimal(tb.earnedMentalYears, 2)} वर्ष
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t border-slate-200 bg-[#F8FAFC] text-sm font-semibold text-slate-900">
                <td className="py-3.5 px-6">जम्मा</td>
                <td className="py-3.5 px-4 text-right font-mono tabular-nums">
                  {toNepaliNumber(result.totalCorrect)} / {toNepaliNumber(result.totalQuestions)}
                </td>
                <td className="py-3.5 px-4 text-right text-xs font-normal text-slate-500">
                  कुल योग
                </td>
                <td className="py-3.5 px-6 text-right font-mono tabular-nums text-[#1D4ED8]">
                  {formatNepaliDecimal(result.mentalAge, 2)} वर्ष
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </section>

      {/* Complete 50-Question Review Section */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900">सबै ५० प्रश्नको उत्तर समीक्षा र व्याख्या</h2>
            <p className="text-xs text-slate-500 mt-1">
              प्रत्येक प्रश्नको सही उत्तर, तपाईंले छान्नुभएको विकल्प र तार्किक समाधान हेर्नुहोस्।
            </p>
          </div>

          {/* Interactive Segmented Filter Control */}
          <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-200/70 rounded-lg no-print">
            {(
              [
                { id: 'all', label: `सबै (${toNepaliNumber(result.totalQuestions)})` },
                { id: 'correct', label: `सही (${toNepaliNumber(result.totalCorrect)})` },
                { id: 'incorrect', label: `गलत (${toNepaliNumber(incorrectCount)})` },
                { id: 'unanswered', label: `बाँकी/समय समाप्त (${toNepaliNumber(unansweredCount)})` },
              ] as Array<{ id: ReviewFilter; label: string }>
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  filter === tab.id
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {filteredAttempts.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            यो श्रेणीमा कुनै प्रश्न छैन।
          </div>
        ) : (
          <div className="space-y-4">
            {filteredAttempts.map((attempt) => {
              const q = questionMap.get(attempt.questionId);
              if (!q) return null;

              return (
                <article
                  key={q.id}
                  className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs pb-3 mb-3 border-b border-slate-100">
                    <div className="flex flex-wrap items-center gap-2 text-slate-500">
                      <span className="font-mono font-semibold text-slate-900">
                        प्रश्न {toNepaliNumber(q.id)}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{DOMAIN_LABELS[q.domain].title}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">
                        समय: {formatNepaliDecimal(attempt.timeTakenSec, 1)} /{' '}
                        {toNepaliNumber(q.timeLimitSec)} से.
                      </span>
                    </div>

                    {/* Dual-coded status indicator (Icon + Text) */}
                    {attempt.isCorrect ? (
                      <span className="inline-flex items-center gap-1.5 font-medium text-emerald-700">
                        <CheckCircle2 className="w-4 h-4" />
                        सही उत्तर
                      </span>
                    ) : attempt.timedOut ? (
                      <span className="inline-flex items-center gap-1.5 font-medium text-amber-700">
                        <Clock className="w-4 h-4" />
                        समय समाप्त
                      </span>
                    ) : attempt.skipped ? (
                      <span className="inline-flex items-center gap-1.5 font-medium text-slate-600">
                        <SkipForward className="w-4 h-4" />
                        छोडिएको
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 font-medium text-red-700">
                        <XCircle className="w-4 h-4" />
                        गलत उत्तर
                      </span>
                    )}
                  </div>

                  <p className="text-[15px] font-medium text-slate-900 leading-relaxed mb-3">
                    {q.prompt}
                  </p>

                  {q.visualType && <VisualPuzzleCanvas type={q.visualType} />}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm my-3">
                    <div className="rounded-lg bg-[#F8FAFC] border border-slate-200/80 px-3.5 py-2.5">
                      <span className="text-xs text-slate-500 block mb-0.5">तपाईंको उत्तर</span>
                      <span
                        className={`font-medium ${
                          attempt.isCorrect
                            ? 'text-emerald-700'
                            : attempt.selectedIndex === null
                              ? 'text-slate-500'
                              : 'text-red-700'
                        }`}
                      >
                        {attempt.selectedIndex !== null
                          ? `${OPTION_LETTERS[attempt.selectedIndex]}. ${q.options[attempt.selectedIndex]}`
                          : attempt.timedOut
                            ? 'समयभित्र उत्तर चयन गरिएन'
                            : 'उत्तर छोडियो'}
                      </span>
                    </div>

                    <div className="rounded-lg bg-[#F8FAFC] border border-slate-200/80 px-3.5 py-2.5">
                      <span className="text-xs text-slate-500 block mb-0.5">सही उत्तर</span>
                      <span className="font-medium text-emerald-700">
                        {OPTION_LETTERS[q.correctIndex]}. {q.options[q.correctIndex]}
                      </span>
                    </div>
                  </div>

                  <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed pt-2">
                    <strong className="font-semibold text-slate-800">व्याख्या: </strong>
                    {q.explanation}
                  </p>
                </article>
              );
            })}
          </div>
        )}

        <div className="pt-4 flex flex-wrap items-center justify-center gap-3 no-print">
          <button
            type="button"
            onClick={onGoHome}
            className="px-5 py-2.5 rounded-lg border border-slate-300 bg-white text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            गृहपृष्ठमा जानुहोस्
          </button>
          <button
            type="button"
            onClick={onRetake}
            className="px-5 py-2.5 rounded-lg bg-[#1D4ED8] text-white text-sm font-semibold hover:bg-[#1E40AF] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            नयाँ परीक्षण सुरु गर्नुहोस्
          </button>
        </div>
      </section>
    </div>
  );
};
