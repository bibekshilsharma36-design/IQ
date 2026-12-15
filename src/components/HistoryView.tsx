import React from 'react';
import { ArrowRight, Trash2 } from 'lucide-react';
import { AssessmentResult } from '../types/quiz';
import { formatNepaliDecimal, toNepaliNumber } from '../utils/scoring';

interface HistoryViewProps {
  history: AssessmentResult[];
  onSelectResult: (result: AssessmentResult) => void;
  onClearHistory: () => void;
  onStartNew: () => void;
}

export const HistoryView: React.FC<HistoryViewProps> = ({
  history,
  onSelectResult,
  onClearHistory,
  onStartNew,
}) => {
  return (
    <section className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 py-10 sm:py-12 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-slate-500 mb-1">स्थानीय अभिलेख</p>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
            विगतका IQ परीक्षण नतिजाहरू
          </h1>
        </div>
        {history.length > 0 && (
          <button
            type="button"
            onClick={onClearHistory}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-600 hover:text-red-700 hover:border-red-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            सबै अभिलेख हटाउनुहोस्
          </button>
        )}
      </div>

      {history.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center space-y-4">
          <h2 className="text-lg font-semibold text-slate-900">अहिलेसम्म कुनै परीक्षण पूरा भएको छैन</h2>
          <p className="text-sm text-slate-600 max-w-md mx-auto">
            ५० प्रश्नको IQ परीक्षण पूरा गरेपछि तपाईंको मानसिक उमेर र IQ प्रतिवेदन यहाँ स्वतः सुरक्षित हुनेछ।
          </p>
          <button
            type="button"
            onClick={onStartNew}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#1D4ED8] text-white text-sm font-semibold hover:bg-[#1E40AF] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            परीक्षण सुरु गर्नुहोस्
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-[#F8FAFC] text-xs font-semibold text-slate-600">
                  <th className="py-3.5 px-5">मिति र परीक्षार्थी</th>
                  <th className="py-3.5 px-4 text-right">सही उत्तर</th>
                  <th className="py-3.5 px-4 text-right">मानसिक उमेर</th>
                  <th className="py-3.5 px-4 text-right">वास्तविक उमेर</th>
                  <th className="py-3.5 px-4 text-right">IQ स्कोर</th>
                  <th className="py-3.5 px-4">वर्गीकरण</th>
                  <th className="py-3.5 px-5 text-right">कार्य</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {history.map((item) => {
                  const dateText = new Date(item.completedAt).toLocaleDateString('ne-NP', {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric',
                  });
                  return (
                    <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3.5 px-5">
                        <div className="font-medium text-slate-900">{item.participantName}</div>
                        <div className="text-xs text-slate-500">{dateText}</div>
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-700 whitespace-nowrap">
                        {toNepaliNumber(item.totalCorrect)} / {toNepaliNumber(item.totalQuestions)}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-900 whitespace-nowrap">
                        {formatNepaliDecimal(item.mentalAge, 2)} वर्ष
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-700 whitespace-nowrap">
                        {toNepaliNumber(item.chronologicalAge)} वर्ष
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums font-bold text-[#1D4ED8] whitespace-nowrap">
                        {formatNepaliDecimal(item.iqScore, 1)}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-700">
                        {item.classification.label}
                      </td>
                      <td className="py-3.5 px-5 text-right">
                        <button
                          type="button"
                          onClick={() => onSelectResult(item)}
                          className="text-xs font-semibold text-[#1D4ED8] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          प्रतिवेदन हेर्नुहोस्
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
};
