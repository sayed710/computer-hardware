import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Layers,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { FLASHCARDS, LEARNING_PATHS, QUIZ_QUESTIONS } from '../data/quizzes';
import { gradeQuizAttempt } from '../engine/quizEngine';
import { bi } from '../i18n/translations';
import { useLabStore } from '../store/useLabStore';
import { HardwareViewport3D } from '../three/HardwareViewport3D';
import { AppModuleId, QuizQuestionType } from '../types/hardware';

type QuizzesTab = 'quiz' | 'paths' | 'flashcards';
type QuizFilterMode = 'all' | 'review' | QuizQuestionType;

export const QuizzesView: React.FC = () => {
  const {
    language,
    theme,
    graphicsQuality,
    reducedMotion,
    progress,
    recordQuizAttempt,
    setActiveModule,
    selectComponent,
  } = useLabStore();

  const [tab, setTab] = useState<QuizzesTab>('quiz');
  const [filterMode, setFilterMode] = useState<QuizFilterMode>('all');
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);

  // Flashcard state
  const [cardIdx, setCardIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const dueReviewIds = useMemo(
    () => Object.keys(progress.spacedRepetition),
    [progress.spacedRepetition]
  );

  const filteredQuestions = useMemo(() => {
    if (filterMode === 'all') return QUIZ_QUESTIONS;
    if (filterMode === 'review') {
      const due = QUIZ_QUESTIONS.filter((q) => dueReviewIds.includes(q.id));
      return due.length > 0 ? due : QUIZ_QUESTIONS.slice(0, 4);
    }
    return QUIZ_QUESTIONS.filter((q) => q.type === filterMode);
  }, [filterMode, dueReviewIds]);

  const scoreResult = useMemo(
    () => (submitted ? gradeQuizAttempt(filteredQuestions, answers) : null),
    [submitted, filteredQuestions, answers]
  );

  const handleSelectOption = (questionId: string, optionIdx: number) => {
    if (submitted) return;
    setAnswers((prev) => ({ ...prev, [questionId]: optionIdx }));
  };

  const handleSubmitQuiz = () => {
    const graded = gradeQuizAttempt(filteredQuestions, answers);
    const now = Date.now();
    recordQuizAttempt(
      {
        id: `quiz-${now}`,
        date: now,
        mode: filterMode,
        score: graded.correctCount,
        total: graded.total,
        percentage: graded.percentage,
      },
      filteredQuestions.map((q) => ({
        questionId: q.id,
        topic: q.topic,
        correct: answers[q.id] === q.correctIndex,
      }))
    );
    setSubmitted(true);
  };

  const handleResetQuiz = (nextMode?: QuizFilterMode) => {
    if (nextMode) setFilterMode(nextMode);
    setAnswers({});
    setSubmitted(false);
  };

  const activeCard = FLASHCARDS[cardIdx % FLASHCARDS.length];
  const answeredCount = filteredQuestions.filter((q) => answers[q.id] !== undefined).length;

  return (
    <div className="h-full overflow-y-auto p-4 sm:p-6 bg-slate-50 dark:bg-slate-950">
      <div className="max-w-6xl mx-auto space-y-5">
        {/* Header & Sub-tabs */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <ClipboardCheck className="w-5 h-5 text-sky-500" />
              {language === 'ar'
                ? 'الاختبارات العملية، مسارات التعلم، وبطاقات المراجعة'
                : 'Practical Quizzes, Learning Paths & Flashcards'}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              {language === 'ar'
                ? 'تدرب على أسئلة CompTIA A+ ومقابلات الدعم الفني مع التكرار المتباعد وتحديد المكونات ثلاثية الأبعاد.'
                : 'Practice CompTIA A+ & IT Help Desk scenarios with spaced repetition and 3D component identification.'}
            </p>
          </div>

          <div className="flex items-center gap-1.5 bg-white dark:bg-slate-900 p-1 rounded-lg border border-slate-200 dark:border-slate-800">
            {(
              [
                { id: 'quiz', label: { ar: 'الاختبار العملي', en: 'Practical Quiz' }, icon: ClipboardCheck },
                { id: 'paths', label: { ar: 'مسارات التعلم', en: 'Learning Paths' }, icon: BookOpen },
                { id: 'flashcards', label: { ar: 'البطاقات التعليمية', en: 'Flashcards' }, icon: Layers },
              ] as const
            ).map((t) => {
              const Icon = t.icon;
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                    active
                      ? 'bg-sky-600 text-white'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {bi(language, t.label)}
                </button>
              );
            })}
          </div>
        </div>

        {/* TAB 1: PRACTICAL QUIZ */}
        {tab === 'quiz' && (
          <div className="space-y-4">
            {/* Mode Filter Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 bg-white dark:bg-slate-900 p-3 rounded-lg border border-slate-200 dark:border-slate-800">
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    { id: 'all', label: { ar: 'اختبار شامل (12)', en: 'Full Exam (12)' } },
                    { id: 'review', label: { ar: `مراجعة الأخطاء (${dueReviewIds.length})`, en: `Spaced Review (${dueReviewIds.length})` } },
                    { id: 'scene-id', label: { ar: 'تحديد 3D', en: '3D Identification' } },
                    { id: 'compatibility', label: { ar: 'التوافق', en: 'Compatibility' } },
                    { id: 'interview', label: { ar: 'أسئلة المقابلات', en: 'IT Interviews' } },
                    { id: 'true-false', label: { ar: 'صح أم خطأ', en: 'True / False' } },
                  ] as const
                ).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => handleResetQuiz(m.id)}
                    className={`px-2.5 py-1 rounded text-xs font-medium border transition-colors ${
                      filterMode === m.id
                        ? 'bg-sky-600 text-white border-sky-500'
                        : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-sky-400'
                    }`}
                  >
                    {bi(language, m.label)}
                  </button>
                ))}
              </div>
              <div className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                {answeredCount} / {filteredQuestions.length}
              </div>
            </div>

            {/* Score Result Summary */}
            {submitted && scoreResult && (
              <div
                data-testid="quiz-result-banner"
                className="p-4 rounded-lg border border-sky-300 dark:border-sky-800 bg-sky-50 dark:bg-sky-950/30 flex flex-wrap items-center justify-between gap-4"
              >
                <div>
                  <div className="text-xs font-mono uppercase text-sky-700 dark:text-sky-400">
                    {language === 'ar' ? 'نتيجة الاختبار المحفوظة' : 'Graded & Saved Result'}
                  </div>
                  <div className="text-2xl font-bold font-mono text-slate-900 dark:text-slate-100 mt-0.5 tabular-nums">
                    {scoreResult.correctCount} / {scoreResult.total} ({scoreResult.percentage}%)
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                    {language === 'ar'
                      ? 'تم تحديث لوحة التقدم وقائمة التكرار المتباعد للأسئلة الخاطئة تلقائياً.'
                      : 'Learning Dashboard and Spaced Repetition review queue have been automatically updated.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleResetQuiz()}
                  className="px-3.5 py-2 rounded-md bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold flex items-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  {language === 'ar' ? 'إعادة الاختبار' : 'Retake Quiz'}
                </button>
              </div>
            )}

            {/* Questions List */}
            <div className="space-y-4">
              {filteredQuestions.map((q, idx) => {
                const chosen = answers[q.id];
                const isCorrect = submitted && chosen === q.correctIndex;
                return (
                  <div
                    key={q.id}
                    className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-4 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-mono">
                        Q{idx + 1} · {q.topic} · {q.difficulty.toUpperCase()}
                      </span>
                      {submitted && (
                        <span
                          className={`font-semibold flex items-center gap-1 ${
                            isCorrect ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                          }`}
                        >
                          {isCorrect ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                          {isCorrect
                            ? language === 'ar'
                              ? 'إجابة صحيحة'
                              : 'Correct'
                            : language === 'ar'
                              ? 'إجابة غير صحيحة'
                              : 'Incorrect'}
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
                      <div className={q.type === 'scene-id' && q.relatedComponentId ? 'md:col-span-8 space-y-3' : 'md:col-span-12 space-y-3'}>
                        <p className="text-sm sm:text-base font-semibold text-slate-900 dark:text-slate-100 leading-relaxed">
                          {bi(language, q.prompt)}
                        </p>

                        <div className="space-y-2">
                          {q.options.map((opt, optIdx) => {
                            const selected = chosen === optIdx;
                            const correctOpt = optIdx === q.correctIndex;
                            let style =
                              'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 hover:border-sky-400';
                            if (submitted) {
                              if (correctOpt) {
                                style =
                                  'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500 text-emerald-900 dark:text-emerald-200';
                              } else if (selected && !correctOpt) {
                                style =
                                  'bg-rose-50 dark:bg-rose-950/40 border-rose-500 text-rose-900 dark:text-rose-200';
                              }
                            } else if (selected) {
                              style = 'bg-sky-600 text-white border-sky-500';
                            }

                            return (
                              <button
                                key={optIdx}
                                type="button"
                                disabled={submitted}
                                onClick={() => handleSelectOption(q.id, optIdx)}
                                className={`w-full text-start px-3.5 py-2.5 rounded-md border text-xs sm:text-sm font-medium transition-colors ${style}`}
                              >
                                {bi(language, opt)}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Mini 3D Component Preview for scene-id questions */}
                      {q.type === 'scene-id' && q.relatedComponentId && (
                        <div className="md:col-span-4 h-44 rounded-lg overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-950">
                          <HardwareViewport3D
                            mode="isolated"
                            isolatedMeshKey={q.relatedComponentId === 'vrm' ? 'motherboard' : q.relatedComponentId}
                            language={language}
                            theme={theme}
                            quality={graphicsQuality}
                            reducedMotion={reducedMotion}
                            compact
                            testId={`quiz-3d-${q.id}`}
                          />
                        </div>
                      )}
                    </div>

                    {submitted && (
                      <div className="p-3 rounded-md bg-slate-100 dark:bg-slate-800/70 text-xs sm:text-sm text-slate-700 dark:text-slate-200">
                        <strong className="font-semibold text-slate-900 dark:text-white">
                          {language === 'ar' ? 'الشرح الهندسي: ' : 'Technical Explanation: '}
                        </strong>
                        {bi(language, q.explanation)}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {!submitted && (
              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  data-testid="submit-quiz-btn"
                  disabled={answeredCount === 0}
                  onClick={handleSubmitQuiz}
                  className="px-5 py-2.5 rounded-lg bg-sky-600 hover:bg-sky-500 disabled:opacity-50 text-white text-sm font-semibold transition-colors"
                >
                  {language === 'ar' ? 'تصحيح وحفظ النتيجة' : 'Grade & Save Quiz'}
                </button>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: LEARNING PATHS */}
        {tab === 'paths' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {LEARNING_PATHS.map((path) => (
              <div
                key={path.id}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5 flex flex-col justify-between space-y-4"
              >
                <div className="space-y-2">
                  <div className="text-[11px] font-mono uppercase tracking-wider text-sky-600 dark:text-sky-400">
                    {path.level}
                  </div>
                  <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                    {bi(language, path.title)}
                  </h2>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {bi(language, path.description)}
                  </p>
                </div>

                <div className="space-y-2 pt-2 border-t border-slate-200 dark:border-slate-800">
                  {path.steps.map((step, sIdx) => (
                    <button
                      key={sIdx}
                      type="button"
                      onClick={() => {
                        setActiveModule(step.targetModule as AppModuleId);
                        if (step.componentId) {
                          selectComponent(step.componentId, true);
                        }
                      }}
                      className="w-full text-start px-3 py-2 rounded-md bg-slate-50 dark:bg-slate-950 hover:bg-sky-50 dark:hover:bg-sky-950/30 border border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-800 dark:text-slate-200 flex items-center justify-between gap-2 transition-colors"
                    >
                      <span>{bi(language, step.label)}</span>
                      <ArrowRight className="w-3.5 h-3.5 text-sky-500 shrink-0 rtl:rotate-180" />
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* TAB 3: INTERACTIVE FLASHCARDS */}
        {tab === 'flashcards' && (
          <div className="max-w-2xl mx-auto space-y-4 py-4">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-mono">
              <span>{activeCard.category}</span>
              <span>
                {cardIdx + 1} / {FLASHCARDS.length}
              </span>
            </div>

            <button
              type="button"
              onClick={() => setFlipped((f) => !f)}
              className="w-full min-h-[240px] p-6 sm:p-8 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-sky-400 transition-colors flex flex-col items-center justify-center text-center space-y-3"
            >
              <div className="text-xs font-mono uppercase tracking-wider text-sky-600 dark:text-sky-400">
                {flipped
                  ? language === 'ar'
                    ? 'الإجابة التقنية'
                    : 'Technical Answer'
                  : activeCard.termEn}
              </div>
              <p className="text-base sm:text-lg font-semibold text-slate-900 dark:text-slate-100 leading-relaxed">
                {flipped ? bi(language, activeCard.back) : bi(language, activeCard.front)}
              </p>
              <span className="text-xs text-slate-500 dark:text-slate-400 pt-2">
                {language === 'ar' ? 'انقر لقلب البطاقة' : 'Click card to flip'}
              </span>
            </button>

            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => {
                  setFlipped(false);
                  setCardIdx((i) => (i - 1 + FLASHCARDS.length) % FLASHCARDS.length);
                }}
                className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-sky-400"
              >
                {language === 'ar' ? 'البطاقة السابقة' : 'Previous Card'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setFlipped(false);
                  setCardIdx((i) => (i + 1) % FLASHCARDS.length);
                }}
                className="px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold"
              >
                {language === 'ar' ? 'البطاقة التالية' : 'Next Card'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
