import { useMemo, useState } from 'react';
import { AssessmentResult, Question, QuestionAttempt } from './types/quiz';
import {
  clearHistoryStorage,
  evaluateAssessment,
  loadHistory,
  saveResultToHistory,
} from './utils/scoring';
import {
  QuestionBankOverrideMap,
  QuestionSetId,
  buildQuizSessionDeck,
  clearCustomQuestionOverrides,
  getAllMasterQuestions,
  loadCustomQuestionOverrides,
  saveCustomQuestionOverrides,
} from './utils/questionBank';
import { HomeView } from './components/HomeView';
import { QuizEngine } from './components/QuizEngine';
import { ResultsView } from './components/ResultsView';
import { HistoryView } from './components/HistoryView';
import { QuestionBankView } from './components/QuestionBankView';

type AppView = 'home' | 'quiz' | 'results' | 'history' | 'questions';

const SELECTED_SET_STORAGE_KEY = 'pragya_mapan_selected_set_v1';

function loadInitialSetId(): QuestionSetId {
  try {
    const saved = localStorage.getItem(SELECTED_SET_STORAGE_KEY);
    if (saved === 'set1' || saved === 'set2' || saved === 'mixed') return saved;
  } catch {
    // Ignore storage errors
  }
  return 'set2';
}

export default function App() {
  const [view, setView] = useState<AppView>('home');
  const [chronologicalAge, setChronologicalAge] = useState<number>(20);
  const [participantName, setParticipantName] = useState<string>('');
  const [selectedSetId, setSelectedSetId] = useState<QuestionSetId>(() => loadInitialSetId());
  const [questionOverrides, setQuestionOverrides] = useState<QuestionBankOverrideMap>(() =>
    loadCustomQuestionOverrides()
  );
  const [sessionDeck, setSessionDeck] = useState<{
    activeQuestions: Question[];
    reservePool: Question[];
  }>(() => buildQuizSessionDeck(loadInitialSetId(), loadCustomQuestionOverrides()));
  const [activeResult, setActiveResult] = useState<AssessmentResult | null>(null);
  const [history, setHistory] = useState<AssessmentResult[]>(() => loadHistory());

  const handleSelectSetId = (nextSetId: QuestionSetId) => {
    setSelectedSetId(nextSetId);
    try {
      localStorage.setItem(SELECTED_SET_STORAGE_KEY, nextSetId);
    } catch {
      // Ignore storage errors
    }
  };

  const allMasterQuestions = useMemo(
    () => getAllMasterQuestions(questionOverrides),
    [questionOverrides]
  );

  const handleStartQuiz = (age: number, name: string) => {
    setChronologicalAge(age);
    setParticipantName(name);
    setSessionDeck(buildQuizSessionDeck(selectedSetId, questionOverrides));
    setView('quiz');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleQuizComplete = (attempts: QuestionAttempt[], finalQuestions: Question[]) => {
    const computed = evaluateAssessment(
      finalQuestions,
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

  const handleSaveQuestionEdit = (
    questionId: number,
    patch: {
      prompt: string;
      options: [string, string, string, string];
      correctIndex: number;
      timeLimitSec: number;
      explanation: string;
    }
  ) => {
    const next = {
      ...questionOverrides,
      [questionId]: patch,
    };
    setQuestionOverrides(next);
    saveCustomQuestionOverrides(next);
  };

  const handleResetSingleQuestion = (questionId: number) => {
    const next = { ...questionOverrides };
    delete next[questionId];
    setQuestionOverrides(next);
    saveCustomQuestionOverrides(next);
  };

  const handleResetAllQuestions = () => {
    clearCustomQuestionOverrides();
    setQuestionOverrides({});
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
              onClick={() => {
                setView('questions');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                view === 'questions' ? 'text-slate-900' : ''
              }`}
            >
              प्रश्न परिवर्तन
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
            selectedSetId={selectedSetId}
            onSelectSetId={handleSelectSetId}
            onStartQuiz={handleStartQuiz}
            onOpenHistory={() => {
              setView('history');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenQuestionBank={() => {
              setView('questions');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {view === 'questions' && (
          <QuestionBankView
            allQuestions={allMasterQuestions}
            overrides={questionOverrides}
            selectedSetId={selectedSetId}
            onSelectSetId={handleSelectSetId}
            onSaveQuestionEdit={handleSaveQuestionEdit}
            onResetSingleQuestion={handleResetSingleQuestion}
            onResetAllQuestions={handleResetAllQuestions}
            onStartQuiz={() => handleStartQuiz(chronologicalAge, participantName)}
          />
        )}

        {view === 'quiz' && (
          <QuizEngine
            questions={sessionDeck.activeQuestions}
            reserveQuestions={sessionDeck.reservePool}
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
            questions={allMasterQuestions}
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
