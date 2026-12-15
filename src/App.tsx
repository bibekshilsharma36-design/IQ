import { useState } from 'react';
import { IQ_QUESTIONS } from './data/questions';
import { AssessmentResult, QuestionAttempt } from './types/quiz';
import {
  clearHistoryStorage,
  evaluateAssessment,
  loadHistory,
  saveResultToHistory,
} from './utils/scoring';
import { HomeView } from './components/HomeView';
import { QuizEngine } from './components/QuizEngine';
import { ResultsView } from './components/ResultsView';
import { HistoryView } from './components/HistoryView';

type AppView = 'home' | 'quiz' | 'results' | 'history';

export default function App() {
  const [view, setView] = useState<AppView>('home');
  const [chronologicalAge, setChronologicalAge] = useState<number>(20);
  const [participantName, setParticipantName] = useState<string>('');
  const [activeResult, setActiveResult] = useState<AssessmentResult | null>(null);
  const [history, setHistory] = useState<AssessmentResult[]>(() => loadHistory());

  const handleStartQuiz = (age: number, name: string) => {
    setChronologicalAge(age);
    setParticipantName(name);
    setView('quiz');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleQuizComplete = (attempts: QuestionAttempt[]) => {
    const computed = evaluateAssessment(
      IQ_QUESTIONS,
      attempts,
      chronologicalAge,
      participantName
    );
    const updatedHistory = saveResultToHistory(computed);
    setHistory(updatedHistory);
    setActiveResult(computed);
    setView('results');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateToSection = (sectionId: string) => {
    if (view !== 'home') {
      setView('home');
      window.setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleHeaderPrimaryCta = () => {
    if (view === 'quiz') {
      setView('home');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      handleStartQuiz(chronologicalAge, participantName);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F8FA] text-[#0F172A]">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-element brand wordmark */}
          <button
            type="button"
            onClick={() => {
              setView('home');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
          >
            प्रज्ञा मापन
          </button>

          {/* Zone 2: 4 concise single-line nav links */}
          <nav
            aria-label="मुख्य नेभिगेसन"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600"
          >
            <button
              type="button"
              onClick={() => {
                setView('home');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                view === 'home' ? 'text-slate-900' : ''
              }`}
            >
              गृहपृष्ठ
            </button>
            <button
              type="button"
              onClick={() => navigateToSection('methodology')}
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              परीक्षण विधि
            </button>
            <button
              type="button"
              onClick={() => navigateToSection('formula')}
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              IQ सूत्र
            </button>
            <button
              type="button"
              onClick={() => {
                setView('history');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                view === 'history' ? 'text-slate-900' : ''
              }`}
            >
              विगतका नतिजा
            </button>
          </nav>

          {/* Zone 3: 1 Primary CTA */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={handleHeaderPrimaryCta}
              className="px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#1D4ED8] rounded-lg hover:bg-[#1E40AF] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {view === 'quiz' ? 'परीक्षण रद्द गर्नुहोस्' : 'परीक्षण सुरु गर्नुहोस्'}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        {view === 'home' && (
          <HomeView
            defaultAge={chronologicalAge}
            defaultName={participantName}
            historyCount={history.length}
            onStartQuiz={handleStartQuiz}
            onOpenHistory={() => {
              setView('history');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {view === 'quiz' && (
          <QuizEngine
            questions={IQ_QUESTIONS}
            chronologicalAge={chronologicalAge}
            participantName={participantName}
            onComplete={handleQuizComplete}
            onCancel={() => {
              setView('home');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {view === 'results' && activeResult && (
          <ResultsView
            result={activeResult}
            questions={IQ_QUESTIONS}
            onRetake={() => handleStartQuiz(chronologicalAge, participantName)}
            onGoHome={() => {
              setView('home');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {view === 'history' && (
          <HistoryView
            history={history}
            onSelectResult={(res) => {
              setActiveResult(res);
              setView('results');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onClearHistory={() => {
              clearHistoryStorage();
              setHistory([]);
            }}
            onStartNew={() => {
              setView('home');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-slate-200 bg-white mt-12">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <p>
            प्रज्ञा मापन · शैक्षिक तथा स्व-मूल्याङ्कन प्रयोजनका लागि निर्मित ५० प्रश्नको IQ परीक्षण।
          </p>
          <p className="font-mono tabular-nums">
            सूत्र: IQ = (मानसिक उमेर ÷ वास्तविक उमेर) × १००
          </p>
        </div>
      </footer>
    </div>
  );
}
