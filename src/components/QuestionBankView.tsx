import React, { useMemo, useState } from 'react';
import { ArrowRight, Check, Edit3, RotateCcw, Save, X } from 'lucide-react';
import { DifficultyTier, Question } from '../types/quiz';
import {
  DOMAIN_LABELS,
  OPTION_LETTERS,
  TIER_CONFIG,
  toNepaliNumber,
} from '../utils/scoring';
import {
  QUESTION_SET_LABELS,
  QuestionBankOverrideMap,
  QuestionSetId,
} from '../utils/questionBank';

interface QuestionBankViewProps {
  allQuestions: Question[];
  overrides: QuestionBankOverrideMap;
  selectedSetId: QuestionSetId;
  onSelectSetId: (setId: QuestionSetId) => void;
  onSaveQuestionEdit: (
    questionId: number,
    patch: {
      prompt: string;
      options: [string, string, string, string];
      correctIndex: number;
      timeLimitSec: number;
      explanation: string;
    }
  ) => void;
  onResetSingleQuestion: (questionId: number) => void;
  onResetAllQuestions: () => void;
  onStartQuiz: () => void;
}

export const QuestionBankView: React.FC<QuestionBankViewProps> = ({
  allQuestions,
  overrides,
  selectedSetId,
  onSelectSetId,
  onSaveQuestionEdit,
  onResetSingleQuestion,
  onResetAllQuestions,
  onStartQuiz,
}) => {
  const [tierFilter, setTierFilter] = useState<'all' | DifficultyTier>('all');
  const [setFilter, setSetFilter] = useState<'all' | 'set1' | 'set2'>(
    selectedSetId === 'set1' ? 'set1' : 'set2'
  );
  const [editingId, setEditingId] = useState<number | null>(null);

  const [draftPrompt, setDraftPrompt] = useState('');
  const [draftOptions, setDraftOptions] = useState<[string, string, string, string]>(['', '', '', '']);
  const [draftCorrectIndex, setDraftCorrectIndex] = useState<number>(0);
  const [draftTimeLimit, setDraftTimeLimit] = useState<number>(30);
  const [draftExplanation, setDraftExplanation] = useState('');
  const [savedNoticeId, setSavedNoticeId] = useState<number | null>(null);

  const editedCount = Object.keys(overrides).length;

  const filteredQuestions = useMemo(() => {
    return allQuestions.filter((q) => {
      if (setFilter === 'set1' && q.id > 50) return false;
      if (setFilter === 'set2' && q.id <= 50) return false;
      if (tierFilter !== 'all' && q.tier !== tierFilter) return false;
      return true;
    });
  }, [allQuestions, setFilter, tierFilter]);

  const startEditing = (q: Question) => {
    setEditingId(q.id);
    setDraftPrompt(q.prompt);
    setDraftOptions([...q.options] as [string, string, string, string]);
    setDraftCorrectIndex(q.correctIndex);
    setDraftTimeLimit(q.timeLimitSec);
    setDraftExplanation(q.explanation);
  };

  const handleSave = (e: React.FormEvent, id: number) => {
    e.preventDefault();
    if (!draftPrompt.trim() || draftOptions.some((o) => !o.trim())) return;

    onSaveQuestionEdit(id, {
      prompt: draftPrompt.trim(),
      options: draftOptions.map((o) => o.trim()) as [string, string, string, string],
      correctIndex: draftCorrectIndex,
      timeLimitSec: Math.max(10, Math.min(180, Number(draftTimeLimit) || 30)),
      explanation: draftExplanation.trim(),
    });
    setEditingId(null);
    setSavedNoticeId(id);
    window.setTimeout(() => setSavedNoticeId(null), 2000);
  };

  return (
    <section className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      {/* Header & Active Set Selector */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-slate-500 mb-1">
            १०० प्रश्नको बैंक · सेट चयन र प्रश्न परिवर्तन
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
            प्रश्न सेट र प्रश्न सम्पादन
          </h1>
          <p className="text-sm text-slate-600 mt-1.5 max-w-2xl">
            यहाँबाट तपाईंले परीक्षणका लागि सेट १, सेट २ वा मिश्रित ५० प्रश्न छनोट गर्न, वा कुनै पनि
            प्रश्न, विकल्प र टाइमरलाई आफ्नै आवश्यकता अनुसार बदल्न सक्नुहुन्छ।
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {editedCount > 0 && (
            <button
              type="button"
              onClick={onResetAllQuestions}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:text-red-700 hover:border-red-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              मूल प्रश्नमा फर्काउनुहोस् ({toNepaliNumber(editedCount)})
            </button>
          )}
          <button
            type="button"
            onClick={onStartQuiz}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#1D4ED8] text-white text-xs sm:text-sm font-semibold hover:bg-[#1E40AF] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>छनोट गरिएको सेट सुरु गर्नुहोस्</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Active 50-Question Set Chooser */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        <h2 className="text-sm font-semibold text-slate-900 mb-3">
          परीक्षणमा प्रयोग हुने ५० प्रश्नको सेट छान्नुहोस्
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {(['set1', 'set2', 'mixed'] as QuestionSetId[]).map((id) => {
            const active = selectedSetId === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onSelectSetId(id)}
                className={`text-left rounded-xl border p-4 transition-colors cursor-pointer ${
                  active
                    ? 'border-[#1D4ED8] bg-[#EFF6FF]/70'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="text-sm font-semibold text-slate-900">
                    {QUESTION_SET_LABELS[id].label}
                  </span>
                  {active && <Check className="w-4 h-4 text-[#1D4ED8] shrink-0" />}
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {QUESTION_SET_LABELS[id].description}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Filter Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
          {(
            [
              { id: 'set1', label: 'सेट १ (१–५०)' },
              { id: 'set2', label: 'सेट २ (५१–१००)' },
              { id: 'all', label: 'सबै १०० प्रश्न' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSetFilter(tab.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                setFilter === tab.id
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
          <button
            type="button"
            onClick={() => setTierFilter('all')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              tierFilter === 'all'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            सबै तह
          </button>
          {([1, 2, 3, 4, 5] as DifficultyTier[]).map((tier) => (
            <button
              key={tier}
              type="button"
              onClick={() => setTierFilter(tier)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                tierFilter === tier
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              तह {toNepaliNumber(tier)}
            </button>
          ))}
        </div>
      </div>

      {/* Question Cards & Inline Editor */}
      <div className="space-y-4">
        {filteredQuestions.map((q) => {
          const isEditing = editingId === q.id;
          const isCustom = Boolean(overrides[q.id]);
          const isJustSaved = savedNoticeId === q.id;

          return (
            <article
              key={q.id}
              className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-slate-100 text-xs">
                <div className="flex flex-wrap items-center gap-2 text-slate-500">
                  <span className="font-mono font-semibold text-slate-900">
                    ID #{toNepaliNumber(q.id)}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{TIER_CONFIG[q.tier].label}</span>
                  <span aria-hidden="true">·</span>
                  <span>{DOMAIN_LABELS[q.domain].title}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">
                    {toNepaliNumber(q.timeLimitSec)} से.
                  </span>
                  {isCustom && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="font-medium text-[#1D4ED8]">परिवर्तित</span>
                    </>
                  )}
                  {isJustSaved && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="font-medium text-emerald-700">सुरक्षित गरियो</span>
                    </>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  {isCustom && !isEditing && (
                    <button
                      type="button"
                      onClick={() => onResetSingleQuestion(q.id)}
                      className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-900 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      पूर्ववत्
                    </button>
                  )}
                  {!isEditing && (
                    <button
                      type="button"
                      onClick={() => startEditing(q)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:border-[#1D4ED8] hover:text-[#1D4ED8] transition-colors cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      प्रश्न बदल्नुहोस्
                    </button>
                  )}
                </div>
              </div>

              {isEditing ? (
                <form onSubmit={(e) => handleSave(e, q.id)} className="space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      प्रश्न पाठ
                    </label>
                    <textarea
                      rows={2}
                      required
                      value={draftPrompt}
                      onChange={(e) => setDraftPrompt(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {draftOptions.map((opt, idx) => (
                      <div key={idx}>
                        <div className="flex items-center justify-between text-xs mb-1">
                          <label className="font-medium text-slate-700">
                            विकल्प {OPTION_LETTERS[idx]}
                          </label>
                          <label className="inline-flex items-center gap-1.5 text-slate-600 cursor-pointer">
                            <input
                              type="radio"
                              name={`correct-${q.id}`}
                              checked={draftCorrectIndex === idx}
                              onChange={() => setDraftCorrectIndex(idx)}
                              className="accent-[#1D4ED8]"
                            />
                            सही उत्तर
                          </label>
                        </div>
                        <input
                          type="text"
                          required
                          value={opt}
                          onChange={(e) => {
                            const next = [...draftOptions] as [string, string, string, string];
                            next[idx] = e.target.value;
                            setDraftOptions(next);
                          }}
                          className="w-full h-10 rounded-lg border border-slate-300 px-3 text-sm text-slate-900 focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20"
                        />
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        टाइमर (सेकेन्ड)
                      </label>
                      <input
                        type="number"
                        min={10}
                        max={180}
                        value={draftTimeLimit}
                        onChange={(e) => setDraftTimeLimit(Number(e.target.value))}
                        className="w-full h-10 rounded-lg border border-slate-300 px-3 text-sm font-mono tabular-nums text-slate-900 focus:border-[#1D4ED8] focus:outline-none"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        व्याख्या
                      </label>
                      <input
                        type="text"
                        value={draftExplanation}
                        onChange={(e) => setDraftExplanation(e.target.value)}
                        className="w-full h-10 rounded-lg border border-slate-300 px-3 text-sm text-slate-900 focus:border-[#1D4ED8] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                      रद्द गर्नुहोस्
                    </button>
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#1D4ED8] text-white text-xs font-semibold hover:bg-[#1E40AF] cursor-pointer"
                    >
                      <Save className="w-3.5 h-3.5" />
                      परिवर्तन सुरक्षित गर्नुहोस्
                    </button>
                  </div>
                </form>
              ) : (
                <>
                  <p className="text-[15px] font-medium text-slate-900 leading-relaxed mb-3">
                    {q.prompt}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 text-xs">
                    {q.options.map((opt, idx) => (
                      <div
                        key={idx}
                        className={`rounded-lg border px-3 py-2 ${
                          idx === q.correctIndex
                            ? 'border-emerald-200 bg-emerald-50/70 text-emerald-900 font-medium'
                            : 'border-slate-200 bg-[#F8FAFC] text-slate-700'
                        }`}
                      >
                        <span className="font-semibold mr-1.5">{OPTION_LETTERS[idx]}.</span>
                        {opt}
                      </div>
                    ))}
                  </div>
                </>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
};
