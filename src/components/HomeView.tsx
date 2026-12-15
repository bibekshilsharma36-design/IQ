import React, { useState } from 'react';
import { ArrowRight, Clock, Edit3, History } from 'lucide-react';
import {
  DOMAIN_LABELS,
  IQ_CLASSIFICATION_SCALE,
  TIER_CONFIG,
  calculateRatioIq,
  classifyIq,
  formatNepaliDecimal,
  toNepaliNumber,
} from '../utils/scoring';
import { QuestionSetId } from '../utils/questionBank';
import { CognitiveDomain, DifficultyTier } from '../types/quiz';
import { IqBellCurve } from './IqBellCurve';

interface HomeViewProps {
  defaultAge: number;
  defaultName: string;
  historyCount: number;
  selectedSetId: QuestionSetId;
  onSelectSetId: (setId: QuestionSetId) => void;
  onStartQuiz: (age: number, name: string) => void;
  onOpenHistory: () => void;
  onOpenQuestionBank: () => void;
}

const AGE_PRESETS = [12, 16, 20, 25, 30];

export const HomeView: React.FC<HomeViewProps> = ({
  defaultAge,
  defaultName,
  historyCount,
  selectedSetId,
  onSelectSetId,
  onStartQuiz,
  onOpenHistory,
  onOpenQuestionBank,
}) => {
  const [ageInput, setAgeInput] = useState<string>(String(defaultAge));
  const [nameInput, setNameInput] = useState<string>(defaultName);
  const [ageError, setAgeError] = useState<string>('');

  // Interactive formula preview state in right hero column
  const [previewMentalAge, setPreviewMentalAge] = useState<number>(22.4);
  const [previewChronoAge, setPreviewChronoAge] = useState<number>(20);

  const previewIq = calculateRatioIq(previewMentalAge, previewChronoAge);
  const previewBand = classifyIq(previewIq);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = Number(ageInput);
    if (!Number.isFinite(parsed) || parsed < 5 || parsed > 100) {
      setAgeError('कृपया ५ देखि १०० वर्ष बीचको मान्य वास्तविक उमेर लेख्नुहोस्।');
      return;
    }
    setAgeError('');
    onStartQuiz(parsed, nameInput.trim());
  };

  const tiers: DifficultyTier[] = [1, 2, 3, 4, 5];
  const domains: CognitiveDomain[] = ['numerical', 'verbal', 'logical', 'spatial', 'problem'];

  return (
    <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-16">
      {/* Hero 2-Column Split (items-stretch) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
        {/* Left Column: Editorial Headline + Chronological Age Setup Form */}
        <div className="lg:col-span-6 flex flex-col justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500 mb-3">
              ५० बहु-वैकल्पिक प्रश्न · प्रति प्रश्न टाइमर · मानसिक उमेर मापन
            </p>
            <h1 className="text-3xl sm:text-[40px] font-bold tracking-tight text-slate-900 leading-[1.22] mb-4">
              आफ्नो मानसिक उमेर र बौद्धिक क्षमता (IQ) सटीक रूपमा मापन गर्नुहोस्
            </h1>
            <p className="text-[15px] sm:text-base text-slate-600 leading-relaxed mb-7 max-w-[56ch]">
              संख्यात्मक, भाषिक, तार्किक, स्थानिक आकृति र समस्या समाधानका ५ स्तरमा विभाजित ५० प्रश्नहरू
              निर्धारित समयभित्र हल गर्नुहोस्। परीक्षणको नतिजाबाट तपाईंको{' '}
              <strong className="font-semibold text-slate-900">मानसिक उमेर</strong> पत्ता लगाई आधिकारिक
              अनुपात सूत्रद्वारा IQ गणना गरिनेछ।
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            className="rounded-2xl border border-slate-200 bg-white p-6 space-y-5"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="chrono-age-input"
                  className="block text-sm font-medium text-slate-800 mb-1.5"
                >
                  वास्तविक उमेर (वर्ष) <span className="text-red-600">*</span>
                </label>
                <input
                  id="chrono-age-input"
                  type="number"
                  min={5}
                  max={100}
                  step={1}
                  required
                  value={ageInput}
                  onChange={(e) => {
                    setAgeInput(e.target.value);
                    const val = Number(e.target.value);
                    if (val >= 5 && val <= 80) {
                      setPreviewChronoAge(val);
                    }
                    if (ageError) setAgeError('');
                  }}
                  placeholder="जस्तै: २०"
                  className="w-full h-11 rounded-lg border border-slate-300 bg-white px-3.5 text-base font-mono tabular-nums text-slate-900 focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20"
                />
              </div>

              <div>
                <label
                  htmlFor="participant-name-input"
                  className="block text-sm font-medium text-slate-800 mb-1.5"
                >
                  परीक्षार्थीको नाम (ऐच्छिक)
                </label>
                <input
                  id="participant-name-input"
                  type="text"
                  maxLength={40}
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  placeholder="तपाईंको नाम"
                  className="w-full h-11 rounded-lg border border-slate-300 bg-white px-3.5 text-sm text-slate-900 focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20"
                />
              </div>
            </div>

            {/* Quick Age Selectors */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-slate-500 mr-1">छिटो उमेर छनोट:</span>
              {AGE_PRESETS.map((preset) => {
                const active = Number(ageInput) === preset;
                return (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => {
                      setAgeInput(String(preset));
                      setPreviewChronoAge(preset);
                      setAgeError('');
                    }}
                    className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-slate-900 text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {toNepaliNumber(preset)} वर्ष
                  </button>
                );
              })}
            </div>

            {/* Question Set Selector */}
            <div className="pt-1 border-t border-slate-100">
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-xs font-medium text-slate-700">प्रश्न सेट छनोट (५० प्रश्न):</span>
                <button
                  type="button"
                  onClick={onOpenQuestionBank}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#1D4ED8] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  प्रश्न बदल्नुहोस् / सम्पादन
                </button>
              </div>
              <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-100 rounded-lg">
                {(
                  [
                    { id: 'set1', label: 'सेट १ (मूल)' },
                    { id: 'set2', label: 'सेट २ (नयाँ)' },
                    { id: 'mixed', label: 'मिश्रित ५०' },
                  ] as Array<{ id: QuestionSetId; label: string }>
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => onSelectSetId(tab.id)}
                    className={`py-1.5 px-2 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      selectedSetId === tab.id
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {ageError && (
              <p role="alert" className="text-xs font-medium text-red-600">
                {ageError}
              </p>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-[#1D4ED8] text-white text-sm font-semibold hover:bg-[#1E40AF] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>५० प्रश्न परीक्षण सुरु गर्नुहोस्</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              {historyCount > 0 && (
                <button
                  type="button"
                  onClick={onOpenHistory}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 underline-offset-4 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <History className="w-3.5 h-3.5" />
                  विगतका नतिजा ({toNepaliNumber(historyCount)})
                </button>
              )}
            </div>
          </form>
        </div>

        {/* Right Column: Live Interactive Formula & Bell Curve Explorer */}
        <div className="lg:col-span-6 rounded-2xl border border-slate-200 bg-white p-6 sm:p-7 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 pb-4 mb-5 border-b border-slate-100">
              <h2 className="text-base font-semibold text-slate-900">
                IQ सूत्र तथा वितरण पूर्वावलोकन
              </h2>
              <span className="text-xs text-slate-500">अन्तरक्रियात्मक नमुना</span>
            </div>

            {/* Formula Display */}
            <div className="rounded-xl bg-[#F8FAFC] border border-slate-200/80 px-4 py-4 mb-5">
              <p className="text-xs text-slate-500 mb-1.5">आधिकारिक अनुपात IQ सूत्र</p>
              <p className="font-mono text-sm sm:text-[15px] font-medium text-slate-900 tabular-nums">
                IQ = (मानसिक उमेर ÷ वास्तविक उमेर) × १००
              </p>
              <p className="font-mono text-xs sm:text-sm text-[#1D4ED8] mt-1.5 tabular-nums">
                = ({formatNepaliDecimal(previewMentalAge, 1)} ÷ {toNepaliNumber(previewChronoAge)}) × १०० ={' '}
                <strong className="font-semibold">{formatNepaliDecimal(previewIq, 1)}</strong>
              </p>
            </div>

            {/* Live Bell Curve */}
            <IqBellCurve iqScore={previewIq} compact />
          </div>

          {/* Sliders */}
          <div className="mt-4 pt-4 border-t border-slate-100 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <label htmlFor="preview-ma-slider" className="font-medium text-slate-700">
                    मानसिक उमेर
                  </label>
                  <span className="font-mono tabular-nums font-semibold text-slate-900">
                    {formatNepaliDecimal(previewMentalAge, 1)} वर्ष
                  </span>
                </div>
                <input
                  id="preview-ma-slider"
                  type="range"
                  min={6}
                  max={35.5}
                  step={0.5}
                  value={previewMentalAge}
                  onChange={(e) => setPreviewMentalAge(Number(e.target.value))}
                  className="w-full accent-[#1D4ED8] cursor-pointer"
                />
              </div>

              <div>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <label htmlFor="preview-ca-slider" className="font-medium text-slate-700">
                    वास्तविक उमेर
                  </label>
                  <span className="font-mono tabular-nums font-semibold text-slate-900">
                    {toNepaliNumber(previewChronoAge)} वर्ष
                  </span>
                </div>
                <input
                  id="preview-ca-slider"
                  type="range"
                  min={6}
                  max={45}
                  step={1}
                  value={previewChronoAge}
                  onChange={(e) => setPreviewChronoAge(Number(e.target.value))}
                  className="w-full accent-[#1D4ED8] cursor-pointer"
                />
              </div>
            </div>

            <div className="flex items-center justify-between text-xs text-slate-600">
              <span>अनुमानित वर्गीकरण</span>
              <span className="font-semibold text-slate-900">{previewBand.label}</span>
            </div>
          </div>
        </div>
      </section>

      {/* Full-Width 4-Column Structural KPI Strip Below Hero */}
      <section className="grid grid-cols-2 lg:grid-cols-4 border-y border-slate-200 divide-y lg:divide-y-0 lg:divide-x divide-slate-200 bg-white rounded-xl border">
        <div className="p-5 sm:p-6">
          <p className="text-xs text-slate-500 mb-1">कुल प्रश्न संख्या</p>
          <p className="font-display text-2xl font-bold tabular-nums text-slate-900">५० प्रश्न</p>
          <p className="text-xs text-slate-500 mt-1">४ बहु-वैकल्पिक उत्तर (क–घ)</p>
        </div>
        <div className="p-5 sm:p-6">
          <p className="text-xs text-slate-500 mb-1">प्रति प्रश्न टाइमर</p>
          <p className="font-display text-2xl font-bold tabular-nums text-slate-900">३०–६० से.</p>
          <p className="text-xs text-slate-500 mt-1">तह अनुसार स्वतः समायोजित समय</p>
        </div>
        <div className="p-5 sm:p-6">
          <p className="text-xs text-slate-500 mb-1">बौद्धिक क्षेत्रहरू</p>
          <p className="font-display text-2xl font-bold tabular-nums text-slate-900">५ विधा</p>
          <p className="text-xs text-slate-500 mt-1">१० ज्यामितीय चित्र पहेली सहित</p>
        </div>
        <div className="p-5 sm:p-6">
          <p className="text-xs text-slate-500 mb-1">अधिकतम मानसिक उमेर</p>
          <p className="font-display text-2xl font-bold tabular-nums text-slate-900">३५.५ वर्ष</p>
          <p className="text-xs text-slate-500 mt-1">भारित स्तर-आधारित गणना विधि</p>
        </div>
      </section>

      {/* Methodology Section: Mental Age Calculation Tiers & 5 Domains */}
      <section id="methodology" className="scroll-mt-24 space-y-8">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-slate-500 mb-2">परीक्षण संरचना र मूल्याङ्कन विधि</p>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-3">
            मानसिक उमेर (Mental Age) कसरी निर्धारण गरिन्छ?
          </h2>
          <p className="text-sm sm:text-[15px] text-slate-600 leading-relaxed">
            स्ट्यानफोर्ड-बिने (Stanford-Binet) को उमेर-स्तरित सिद्धान्त अनुरूप ५० प्रश्नलाई ५ कठिनाइ तहमा
            विभाजन गरिएको छ। प्रत्येक तहमा सही उत्तर दिँदा त्यस तहको मानसिक उमेर भार जोडिँदै कुल मानसिक
            उमेर प्राप्त हुन्छ।
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-[#F8FAFC] text-xs font-semibold text-slate-600">
                  <th className="py-3.5 px-5">कठिनाइ तह</th>
                  <th className="py-3.5 px-4">प्रश्न क्रम</th>
                  <th className="py-3.5 px-4">उमेर मानक</th>
                  <th className="py-3.5 px-4">प्रति प्रश्न टाइमर</th>
                  <th className="py-3.5 px-4 text-right">भार / सही उत्तर</th>
                  <th className="py-3.5 px-5 text-right">अधिकतम योगदान</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {tiers.map((tier) => {
                  const cfg = TIER_CONFIG[tier];
                  const startQ = (tier - 1) * 10 + 1;
                  const endQ = tier * 10;
                  return (
                    <tr key={tier} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3.5 px-5">
                        <div className="font-medium text-slate-900">{cfg.label}</div>
                        <div className="text-xs text-slate-500 mt-0.5">{cfg.subtitle}</div>
                      </td>
                      <td className="py-3.5 px-4 font-mono tabular-nums text-slate-700 whitespace-nowrap">
                        {toNepaliNumber(startQ)} – {toNepaliNumber(endQ)}
                      </td>
                      <td className="py-3.5 px-4 text-slate-700 whitespace-nowrap">{cfg.normAgeRange}</td>
                      <td className="py-3.5 px-4 font-mono tabular-nums text-slate-700 whitespace-nowrap">
                        <span className="inline-flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-slate-400" />
                          {toNepaliNumber(cfg.timeLimitSec)} से.
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-700 whitespace-nowrap">
                        +{formatNepaliDecimal(cfg.weightYears, 2)} वर्ष
                      </td>
                      <td className="py-3.5 px-5 text-right font-mono tabular-nums font-semibold text-slate-900 whitespace-nowrap">
                        {formatNepaliDecimal(cfg.weightYears * 10, 2)} वर्ष
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot>
                <tr className="border-t border-slate-200 bg-[#F8FAFC] text-sm font-semibold text-slate-900">
                  <td colSpan={4} className="py-3.5 px-5">
                    जम्मा ५० प्रश्नको कुल मानसिक उमेर क्षमता
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-600">
                    ५० प्रश्न
                  </td>
                  <td className="py-3.5 px-5 text-right font-mono tabular-nums text-[#1D4ED8]">
                    ३५.५० वर्ष
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>

        {/* 5 Cognitive Domains Editorial Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 pt-2">
          {domains.map((domain, index) => (
            <div
              key={domain}
              className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col justify-between"
            >
              <div>
                <p className="font-mono text-xs text-slate-400 mb-2">
                  ०{toNepaliNumber(index + 1)}.
                </p>
                <h3 className="text-sm font-semibold text-slate-900 mb-1.5">
                  {DOMAIN_LABELS[domain].title}
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {DOMAIN_LABELS[domain].description}
                </p>
              </div>
              <p className="mt-4 pt-3 border-t border-slate-100 text-xs font-mono tabular-nums text-slate-500">
                १० प्रश्न समावेश
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Formula & IQ Classification Scale */}
      <section id="formula" className="scroll-mt-24 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 space-y-4">
          <p className="text-xs font-medium text-slate-500">गणितीय आधार</p>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
            IQ गणना सूत्र र उदाहरण
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            मानसिक उमेर पत्ता लागेपछि तपाईंले प्रविष्ट गर्नुभएको वास्तविक उमेरले भाग गरी १०० ले गुणन
            गरेर IQ निकालिन्छ।
          </p>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
            <div className="pb-4 border-b border-slate-100">
              <p className="text-xs text-slate-500 mb-1">सूत्र</p>
              <p className="font-mono text-base font-semibold text-slate-900">
                IQ = (मानसिक उमेर ÷ वास्तविक उमेर) × १००
              </p>
            </div>
            <div className="space-y-2 text-sm text-slate-600">
              <p className="font-medium text-slate-900">उदाहरण:</p>
              <p>
                यदि २० वर्षको परीक्षार्थीले ३५ प्रश्न सही मिलाएर मानसिक उमेर{' '}
                <strong className="font-mono text-slate-900">२३.२५ वर्ष</strong> हासिल गरेमा:
              </p>
              <p className="font-mono text-sm text-[#1D4ED8] bg-[#F8FAFC] rounded-lg px-3.5 py-2.5 border border-slate-200/80 tabular-nums">
                IQ = (२३.२५ ÷ २०) × १०० = ११६.३
              </p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 bg-[#F8FAFC]">
            <h3 className="text-sm font-semibold text-slate-900">IQ स्कोर वर्गीकरण तालिका</h3>
          </div>
          <div className="divide-y divide-slate-100">
            {IQ_CLASSIFICATION_SCALE.map((band) => (
              <div
                key={band.rangeLabel}
                className="px-5 py-3.5 grid grid-cols-1 sm:grid-cols-12 gap-2 items-baseline"
              >
                <div className="sm:col-span-3 font-mono text-xs font-semibold tabular-nums text-slate-900">
                  {band.rangeLabel}
                </div>
                <div className="sm:col-span-4 text-sm font-semibold text-slate-800">
                  {band.label}
                </div>
                <div className="sm:col-span-5 text-xs text-slate-600 leading-relaxed">
                  {band.summary}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
