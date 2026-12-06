import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  CheckCircle2,
  AlertTriangle,
  BookOpen,
  Lightbulb,
  RotateCcw,
  Check,
  X,
  Search,
  Shuffle,
  Layers,
  Sparkles,
} from 'lucide-react';
import { CEFRLevel, GrammarExerciseQuestion } from '../types';
import { GRAMMAR_LESSONS } from '../data';
import { useProgress } from '../hooks/useProgress';
import { isGermanAnswerMatch } from '../utils/germanText';
import { LevelBadge } from '../components/LevelBadge';
import { AudioButton } from '../components/AudioButton';
import { GermanCharBar } from '../components/GermanCharBar';

interface PreparedQuestion extends GrammarExerciseQuestion {
  lessonTitle?: string;
  lessonLevel?: CEFRLevel;
  shuffledOptions: string[];
  shuffledCorrectIndex: number;
}

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function prepareQuestion(
  q: GrammarExerciseQuestion,
  lessonTitle?: string,
  lessonLevel?: CEFRLevel
): PreparedQuestion {
  if (q.kind === 'fill_blank') {
    return {
      ...q,
      lessonTitle,
      lessonLevel,
      shuffledOptions: [],
      shuffledCorrectIndex: 0,
    };
  }
  const indexed = q.options.map((text, idx) => ({
    text,
    isCorrect: idx === q.correctIndex,
  }));
  const mixed = shuffleArray(indexed);
  return {
    ...q,
    lessonTitle,
    lessonLevel,
    shuffledOptions: mixed.map((m) => m.text),
    shuffledCorrectIndex: mixed.findIndex((m) => m.isCorrect),
  };
}

export const GrammarPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { progress, markModuleCompleted, setLastVisitedLesson } = useProgress();

  const [pageMode, setPageMode] = useState<'lesson' | 'mixed'>('lesson');
  const [levelFilter, setLevelFilter] = useState<'ALL' | CEFRLevel>('ALL');
  const [searchText, setSearchText] = useState('');
  const [selectedId, setSelectedId] = useState<string>(
    searchParams.get('lesson') || GRAMMAR_LESSONS[0]?.id || ''
  );

  // Single-lesson exercise state
  const [lessonQuestions, setLessonQuestions] = useState<PreparedQuestion[]>([]);
  const [mcqAnswers, setMcqAnswers] = useState<Record<string, number>>({});
  const [fillAnswers, setFillAnswers] = useState<Record<string, string>>({});
  const [focusedFillId, setFocusedFillId] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  // Mixed Drill state
  const [mixScope, setMixScope] = useState<'A1' | 'A2' | 'ALL' | 'CUSTOM'>('ALL');
  const [customLessonIds, setCustomLessonIds] = useState<string[]>([
    'gram-a1-10',
    'gram-a2-01',
    'gram-a2-03',
  ]);
  const [mixCount, setMixCount] = useState<number>(15);
  const [mixKindFilter, setMixKindFilter] = useState<'ALL' | 'mcq' | 'fill_blank'>('ALL');
  const [mixedQuestions, setMixedQuestions] = useState<PreparedQuestion[]>([]);
  const [mixMcqAnswers, setMixMcqAnswers] = useState<Record<string, number>>({});
  const [mixFillAnswers, setMixFillAnswers] = useState<Record<string, string>>({});
  const [mixFocusedFillId, setMixFocusedFillId] = useState<string | null>(null);
  const [mixSubmitted, setMixSubmitted] = useState(false);

  useEffect(() => {
    const qLesson = searchParams.get('lesson');
    if (qLesson && GRAMMAR_LESSONS.some((g) => g.id === qLesson)) {
      setSelectedId(qLesson);
      setPageMode('lesson');
    }
  }, [searchParams]);

  const filteredLessons = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    return GRAMMAR_LESSONS.filter((g) => {
      if (levelFilter !== 'ALL' && g.level !== levelFilter) return false;
      if (q) {
        return (
          g.titleVi.toLowerCase().includes(q) ||
          g.titleDe.toLowerCase().includes(q) ||
          g.summary.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [levelFilter, searchText]);

  const activeLesson =
    GRAMMAR_LESSONS.find((g) => g.id === selectedId) || filteredLessons[0];

  const regenerateLessonQuestions = (lesson: typeof activeLesson) => {
    if (!lesson) return;
    const prepared = shuffleArray(lesson.exercises).map((q) =>
      prepareQuestion(q, lesson.titleVi, lesson.level)
    );
    setLessonQuestions(prepared);
    setMcqAnswers({});
    setFillAnswers({});
    setSubmitted(false);
  };

  useEffect(() => {
    if (activeLesson) {
      regenerateLessonQuestions(activeLesson);
      setLastVisitedLesson(
        `Ngữ pháp: ${activeLesson.titleVi}`,
        'grammar',
        `/ngu-phap?lesson=${activeLesson.id}`
      );
    }
  }, [activeLesson?.id, setLastVisitedLesson]);

  const generateMixedDrill = () => {
    const sourceLessons = GRAMMAR_LESSONS.filter((g) => {
      if (mixScope === 'A1') return g.level === 'A1';
      if (mixScope === 'A2') return g.level === 'A2';
      if (mixScope === 'CUSTOM') return customLessonIds.includes(g.id);
      return true;
    });

    const pool: PreparedQuestion[] = [];
    for (const lesson of sourceLessons) {
      for (const q of lesson.exercises) {
        const qKind = q.kind || 'mcq';
        if (mixKindFilter !== 'ALL' && qKind !== mixKindFilter) continue;
        pool.push(prepareQuestion(q, lesson.titleVi, lesson.level));
      }
    }

    const picked = shuffleArray(pool).slice(0, mixCount);
    setMixedQuestions(picked);
    setMixMcqAnswers({});
    setMixFillAnswers({});
    setMixSubmitted(false);
  };

  useEffect(() => {
    if (pageMode === 'mixed' && mixedQuestions.length === 0) {
      generateMixedDrill();
    }
  }, [pageMode]);

  const handleSelectLesson = (id: string) => {
    setSelectedId(id);
    setSearchParams({ lesson: id });
  };

  const isQuestionCorrect = (
    q: PreparedQuestion,
    mcqMap: Record<string, number>,
    fillMap: Record<string, string>
  ): boolean => {
    if (q.kind === 'fill_blank') {
      return isGermanAnswerMatch(
        fillMap[q.id] || '',
        q.correctText || '',
        q.acceptableAnswers
      );
    }
    return mcqMap[q.id] === q.shuffledCorrectIndex;
  };

  const isQuestionAnswered = (
    q: PreparedQuestion,
    mcqMap: Record<string, number>,
    fillMap: Record<string, string>
  ): boolean => {
    if (q.kind === 'fill_blank') {
      return (fillMap[q.id] || '').trim().length > 0;
    }
    return mcqMap[q.id] !== undefined;
  };

  const handleSubmitPractice = () => {
    if (!activeLesson) return;
    setSubmitted(true);
    const correctCount = lessonQuestions.reduce(
      (acc, q) => acc + (isQuestionCorrect(q, mcqAnswers, fillAnswers) ? 1 : 0),
      0
    );
    markModuleCompleted(
      'grammar',
      activeLesson.id,
      `Ngữ pháp: ${activeLesson.titleVi}`,
      `/ngu-phap?lesson=${activeLesson.id}`,
      `${correctCount}/${lessonQuestions.length}`
    );
  };

  const handleSubmitMixed = () => {
    setMixSubmitted(true);
    const correctCount = mixedQuestions.reduce(
      (acc, q) =>
        acc + (isQuestionCorrect(q, mixMcqAnswers, mixFillAnswers) ? 1 : 0),
      0
    );
    markModuleCompleted(
      'grammar',
      `mixed-${mixScope}-${Date.now()}`,
      `Trộn đề Ngữ pháp (${mixScope === 'CUSTOM' ? 'Tự chọn' : mixScope})`,
      '/ngu-phap',
      `${correctCount}/${mixedQuestions.length}`
    );
  };

  const totalQuestionsBank = useMemo(
    () => GRAMMAR_LESSONS.reduce((acc, g) => acc + g.exercises.length, 0),
    []
  );

  const renderQuestionList = (
    questions: PreparedQuestion[],
    mcqMap: Record<string, number>,
    setMcqMap: React.Dispatch<React.SetStateAction<Record<string, number>>>,
    fillMap: Record<string, string>,
    setFillMap: React.Dispatch<React.SetStateAction<Record<string, string>>>,
    focusedId: string | null,
    setFocusedId: (id: string) => void,
    isSubmitted: boolean,
    showTopicBadge: boolean
  ) => {
    const hasFill = questions.some((q) => q.kind === 'fill_blank');
    return (
      <div className="space-y-4">
        {hasFill && !isSubmitted && (
          <GermanCharBar
            onInsert={(ch) => {
              const targetId =
                focusedId || questions.find((q) => q.kind === 'fill_blank')?.id;
              if (!targetId) return;
              setFillMap((prev) => ({
                ...prev,
                [targetId]: (prev[targetId] || '') + ch,
              }));
            }}
          />
        )}

        {questions.map((q, qIdx) => {
          const isFill = q.kind === 'fill_blank';
          const correct = isQuestionCorrect(q, mcqMap, fillMap);

          return (
            <div
              key={q.id}
              className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-sky-700">
                  Câu {qIdx + 1} • {isFill ? 'Điền từ vào chỗ trống' : 'Trắc nghiệm'}
                </span>
                {showTopicBadge && q.lessonTitle && (
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-white border border-slate-200 text-slate-600">
                    [{q.lessonLevel}] {q.lessonTitle}
                  </span>
                )}
              </div>

              <p className="text-sm font-bold text-navy-900">{q.question}</p>

              {isFill ? (
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      type="text"
                      disabled={isSubmitted}
                      value={fillMap[q.id] || ''}
                      onFocus={() => setFocusedId(q.id)}
                      onChange={(e) =>
                        setFillMap((prev) => ({ ...prev, [q.id]: e.target.value }))
                      }
                      placeholder={q.hint || 'Nhập đáp án tiếng Đức...'}
                      className={`w-full sm:w-80 px-3.5 py-2.5 rounded-xl border text-sm font-semibold outline-none ${
                        isSubmitted
                          ? correct
                            ? 'bg-emerald-50 border-emerald-400 text-emerald-900'
                            : 'bg-rose-50 border-rose-400 text-rose-900'
                          : 'bg-white border-slate-300 focus:border-navy-700'
                      }`}
                    />
                    {q.hint && !isSubmitted && (
                      <span className="text-xs text-slate-500 italic">
                        Gợi ý: {q.hint}
                      </span>
                    )}
                  </div>
                  {isSubmitted && !correct && (
                    <p className="text-xs font-bold text-emerald-700">
                      Đáp án chuẩn: {q.correctText}
                    </p>
                  )}
                </div>
              ) : (
                <div className="grid sm:grid-cols-2 gap-2">
                  {q.shuffledOptions.map((opt, optIdx) => {
                    const isChosen = mcqMap[q.id] === optIdx;
                    const isRightOpt = q.shuffledCorrectIndex === optIdx;

                    let btnStyle =
                      'bg-white border-slate-200 text-slate-800 hover:border-navy-600';
                    if (isSubmitted) {
                      if (isRightOpt) {
                        btnStyle =
                          'bg-emerald-100 border-emerald-400 text-emerald-950 font-bold';
                      } else if (isChosen && !isRightOpt) {
                        btnStyle =
                          'bg-rose-100 border-rose-400 text-rose-900 font-semibold';
                      }
                    } else if (isChosen) {
                      btnStyle =
                        'bg-navy-800 border-navy-800 text-white font-semibold';
                    }

                    return (
                      <button
                        key={optIdx}
                        type="button"
                        disabled={isSubmitted}
                        onClick={() =>
                          setMcqMap((prev) => ({ ...prev, [q.id]: optIdx }))
                        }
                        className={`text-left px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm transition-all ${btnStyle}`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
              )}

              {isSubmitted && (
                <div className="p-3 rounded-xl bg-white border border-slate-200 text-xs text-slate-700">
                  <strong className="text-navy-900">Giải thích: </strong>
                  {q.explanation}
                </div>
              )}
            </div>
          );
        })}
      </div>
    );
  };

  const lessonAnsweredCount = lessonQuestions.filter((q) =>
    isQuestionAnswered(q, mcqAnswers, fillAnswers)
  ).length;
  const lessonCorrectCount = lessonQuestions.filter((q) =>
    isQuestionCorrect(q, mcqAnswers, fillAnswers)
  ).length;

  const mixAnsweredCount = mixedQuestions.filter((q) =>
    isQuestionAnswered(q, mixMcqAnswers, mixFillAnswers)
  ).length;
  const mixCorrectCount = mixedQuestions.filter((q) =>
    isQuestionCorrect(q, mixMcqAnswers, mixFillAnswers)
  ).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="card-surface p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-navy-900">
            Ngữ pháp tiếng Đức A1 – A2 ({GRAMMAR_LESSONS.length} chuyên đề • {totalQuestionsBank} câu bài tập)
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Lý thuyết chi tiết bằng tiếng Việt, bài tập trắc nghiệm & điền từ lồng ghép từ vựng Linie 1 A1.2, hỗ trợ trộn nhiều chuyên đề.
          </p>
        </div>

        {/* Mode Switcher */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setPageMode('lesson')}
            className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition-all ${
              pageMode === 'lesson'
                ? 'bg-navy-800 text-white shadow-sm'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>Học theo chuyên đề</span>
          </button>
          <button
            type="button"
            onClick={() => setPageMode('mixed')}
            className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition-all ${
              pageMode === 'mixed'
                ? 'bg-amber-400 text-navy-950 shadow-sm'
                : 'bg-amber-50 text-amber-900 border border-amber-200 hover:bg-amber-100'
            }`}
          >
            <Shuffle className="w-4 h-4" />
            <span>Luyện tập Trộn nhiều bài</span>
          </button>
        </div>
      </div>

      {/* MODE 1: MIXED GRAMMAR DRILL */}
      {pageMode === 'mixed' ? (
        <div className="space-y-6">
          <div className="card-surface p-6 space-y-5">
            <div className="flex items-center gap-2 font-extrabold text-navy-900 text-lg">
              <Layers className="w-5 h-5 text-amber-500" />
              <h2>Cấu hình đề trộn Ngữ pháp (Mixed Drill)</h2>
            </div>

            <div className="grid md:grid-cols-3 gap-4">
              {/* Scope */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Phạm vi chuyên đề
                </label>
                <div className="grid grid-cols-2 gap-1.5">
                  {(
                    [
                      ['ALL', 'Cả A1 + A2'],
                      ['A1', 'Toàn bộ A1'],
                      ['A2', 'Toàn bộ A2'],
                      ['CUSTOM', 'Tự tích chọn'],
                    ] as const
                  ).map(([val, label]) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setMixScope(val)}
                      className={`py-2 px-3 rounded-xl text-xs font-bold border transition-all ${
                        mixScope === val
                          ? 'bg-navy-800 text-white border-navy-800'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Count */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Số câu mỗi lượt
                </label>
                <div className="grid grid-cols-4 gap-1.5">
                  {[10, 15, 20, 30].map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setMixCount(num)}
                      className={`py-2 rounded-xl text-xs font-bold border transition-all ${
                        mixCount === num
                          ? 'bg-navy-800 text-white border-navy-800'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {num} câu
                    </button>
                  ))}
                </div>
              </div>

              {/* Kind */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Dạng bài tập
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  {(
                    [
                      ['ALL', 'Kết hợp'],
                      ['mcq', 'Trắc nghiệm'],
                      ['fill_blank', 'Điền từ'],
                    ] as const
                  ).map(([val, label]) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setMixKindFilter(val)}
                      className={`py-2 px-2 rounded-xl text-xs font-bold border transition-all ${
                        mixKindFilter === val
                          ? 'bg-navy-800 text-white border-navy-800'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Custom topic checkboxes */}
            {mixScope === 'CUSTOM' && (
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5">
                <div className="flex items-center justify-between text-xs font-bold text-navy-900">
                  <span>
                    Chọn các chuyên đề muốn trộn ({customLessonIds.length} đã chọn):
                  </span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setCustomLessonIds(GRAMMAR_LESSONS.map((g) => g.id))
                      }
                      className="text-sky-700 hover:underline"
                    >
                      Chọn tất cả
                    </button>
                    <button
                      type="button"
                      onClick={() => setCustomLessonIds([])}
                      className="text-rose-600 hover:underline"
                    >
                      Bỏ chọn
                    </button>
                  </div>
                </div>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2 max-h-52 overflow-y-auto pr-1">
                  {GRAMMAR_LESSONS.map((g) => {
                    const checked = customLessonIds.includes(g.id);
                    return (
                      <label
                        key={g.id}
                        className={`flex items-center gap-2 p-2 rounded-xl border text-xs cursor-pointer transition-colors ${
                          checked
                            ? 'bg-sky-50 border-sky-300 text-navy-900 font-semibold'
                            : 'bg-white border-slate-200 text-slate-600'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setCustomLessonIds((prev) => [...prev, g.id]);
                            } else {
                              setCustomLessonIds((prev) =>
                                prev.filter((id) => id !== g.id)
                              );
                            }
                          }}
                        />
                        <span className="truncate">
                          [{g.level}] {g.titleVi}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>
            )}

            <button
              type="button"
              disabled={mixScope === 'CUSTOM' && customLessonIds.length === 0}
              onClick={generateMixedDrill}
              className="btn-accent text-sm"
            >
              <Shuffle className="w-4 h-4" />
              <span>Tạo bộ đề trộn ngẫu nhiên mới</span>
            </button>
          </div>

          {mixedQuestions.length > 0 && (
            <div className="card-surface p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-amber-500" />
                  <h3 className="text-lg font-extrabold text-navy-900">
                    Đề trộn hiện tại ({mixedQuestions.length} câu ngẫu nhiên)
                  </h3>
                </div>
                {mixSubmitted && (
                  <span className="px-4 py-1.5 rounded-xl bg-emerald-100 text-emerald-900 font-extrabold text-sm">
                    Kết quả: {mixCorrectCount} / {mixedQuestions.length} (
                    {Math.round(
                      (mixCorrectCount / Math.max(1, mixedQuestions.length)) * 100
                    )}
                    %)
                  </span>
                )}
              </div>

              {renderQuestionList(
                mixedQuestions,
                mixMcqAnswers,
                setMixMcqAnswers,
                mixFillAnswers,
                setMixFillAnswers,
                mixFocusedFillId,
                setMixFocusedFillId,
                mixSubmitted,
                true
              )}

              <div className="flex flex-wrap items-center gap-3 pt-2">
                {!mixSubmitted ? (
                  <button
                    type="button"
                    disabled={mixAnsweredCount === 0}
                    onClick={handleSubmitMixed}
                    className="btn-primary text-sm"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>
                      Chấm điểm đề trộn ({mixAnsweredCount}/{mixedQuestions.length} đã làm)
                    </span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={generateMixedDrill}
                    className="btn-accent text-sm"
                  >
                    <Shuffle className="w-4 h-4" />
                    <span>Trộn ngay đề mới khác</span>
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      ) : (
        /* MODE 2: SINGLE LESSON STUDY */
        <div className="grid lg:grid-cols-12 gap-6 items-start">
          {/* Left Sidebar Lesson List */}
          <div className="lg:col-span-4 card-surface p-4 space-y-3">
            <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl">
              {(['ALL', 'A1', 'A2'] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setLevelFilter(lvl)}
                  className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    levelFilter === lvl
                      ? 'bg-navy-800 text-white shadow-sm'
                      : 'text-slate-600 hover:text-navy-900'
                  }`}
                >
                  {lvl === 'ALL' ? 'Tất cả' : lvl}
                </button>
              ))}
            </div>

            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder="Tìm chuyên đề ngữ pháp..."
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs focus:border-navy-600 outline-none"
              />
            </div>

            <div className="max-h-[560px] overflow-y-auto space-y-1.5 pr-1">
              {filteredLessons.map((lesson) => {
                const isSelected = activeLesson?.id === lesson.id;
                const isDone = progress.completedGrammarIds.includes(lesson.id);
                return (
                  <button
                    key={lesson.id}
                    type="button"
                    onClick={() => handleSelectLesson(lesson.id)}
                    className={`w-full text-left p-3 rounded-xl border transition-all flex items-start justify-between gap-2 ${
                      isSelected
                        ? 'bg-navy-900 text-white border-navy-900 shadow-sm'
                        : 'bg-white hover:bg-slate-50 border-slate-200/70 text-slate-800'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 mb-1">
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            isSelected
                              ? 'bg-amber-400 text-navy-950'
                              : lesson.level === 'A1'
                              ? 'bg-sky-100 text-navy-800'
                              : 'bg-amber-100 text-amber-900'
                          }`}
                        >
                          {lesson.level} • Bài {lesson.order}
                        </span>
                        <span
                          className={`text-[10px] ${
                            isSelected ? 'text-sky-200' : 'text-slate-400'
                          }`}
                        >
                          {lesson.exercises.length} câu
                        </span>
                      </div>
                      <div className="text-xs sm:text-sm font-bold leading-snug">
                        {lesson.titleVi}
                      </div>
                      <div
                        className={`text-[11px] truncate mt-0.5 ${
                          isSelected ? 'text-sky-200' : 'text-slate-500'
                        }`}
                      >
                        {lesson.titleDe}
                      </div>
                    </div>
                    {isDone && (
                      <CheckCircle2
                        className={`w-4 h-4 shrink-0 mt-1 ${
                          isSelected ? 'text-emerald-400' : 'text-emerald-600'
                        }`}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Detailed Grammar Content */}
          {activeLesson ? (
            <div className="lg:col-span-8 space-y-6">
              <div className="card-surface p-6 sm:p-7 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <LevelBadge level={activeLesson.level} size="md" />
                    <span className="text-xs font-semibold text-slate-500">
                      Chuyên đề #{activeLesson.order}
                    </span>
                  </div>
                  {progress.completedGrammarIds.includes(activeLesson.id) && (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Đã hoàn thành
                    </span>
                  )}
                </div>

                <div>
                  <h2 className="text-2xl font-extrabold text-navy-900">
                    {activeLesson.titleVi}
                  </h2>
                  <p className="text-sm font-semibold text-sky-700 mt-0.5">
                    {activeLesson.titleDe}
                  </p>
                  <p className="text-sm text-slate-600 mt-2">{activeLesson.summary}</p>
                </div>

                {/* 1. Explanation */}
                <div className="pt-4 border-t border-slate-100 space-y-3">
                  <h3 className="font-bold text-navy-900 flex items-center gap-2 text-base">
                    <BookOpen className="w-4 h-4 text-sky-600" />
                    <span>1. Giải thích chi tiết</span>
                  </h3>
                  <div className="space-y-2.5 text-sm text-slate-700 leading-relaxed">
                    {activeLesson.explanation.map((para, i) => (
                      <p key={i}>{para}</p>
                    ))}
                  </div>
                </div>

                {/* 2. Formulas */}
                <div className="pt-4 border-t border-slate-100 space-y-3">
                  <h3 className="font-bold text-navy-900 flex items-center gap-2 text-base">
                    <Lightbulb className="w-4 h-4 text-amber-500" />
                    <span>2. Công thức & Bảng quy tắc</span>
                  </h3>
                  <div className="grid sm:grid-cols-2 gap-3">
                    {activeLesson.formulas.map((f, i) => (
                      <div
                        key={i}
                        className="p-3.5 rounded-xl bg-navy-50/70 border border-navy-100 space-y-1"
                      >
                        <div className="text-xs font-bold uppercase tracking-wider text-navy-700">
                          {f.label}
                        </div>
                        <div className="text-sm font-extrabold text-navy-950 font-mono">
                          {f.pattern}
                        </div>
                        {f.note && (
                          <div className="text-xs text-slate-600">{f.note}</div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* 3. Examples */}
                <div className="pt-4 border-t border-slate-100 space-y-3">
                  <h3 className="font-bold text-navy-900 text-base">
                    3. Ví dụ thực tế & Dịch nghĩa
                  </h3>
                  <div className="space-y-2.5">
                    {activeLesson.examples.map((ex, i) => (
                      <div
                        key={i}
                        className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 flex items-start justify-between gap-3"
                      >
                        <div className="space-y-1">
                          <p className="text-sm font-bold text-navy-900">{ex.de}</p>
                          <p className="text-xs text-slate-700">{ex.vi}</p>
                          {ex.note && (
                            <p className="text-[11px] text-sky-700 font-medium">
                              💡 {ex.note}
                            </p>
                          )}
                        </div>
                        <AudioButton text={ex.de} size="sm" />
                      </div>
                    ))}
                  </div>
                </div>

                {/* 4. Common Mistakes */}
                <div className="pt-4 border-t border-slate-100 space-y-3">
                  <h3 className="font-bold text-navy-900 flex items-center gap-2 text-base">
                    <AlertTriangle className="w-4 h-4 text-rose-500" />
                    <span>4. Lỗi người học thường gặp</span>
                  </h3>
                  <div className="space-y-2.5">
                    {activeLesson.commonMistakes.map((cm, i) => (
                      <div
                        key={i}
                        className="p-3.5 rounded-xl bg-rose-50/50 border border-rose-200/70 space-y-1.5 text-xs sm:text-sm"
                      >
                        <div className="flex flex-wrap items-center gap-3">
                          <span className="inline-flex items-center gap-1 text-rose-700 font-semibold line-through">
                            <X className="w-3.5 h-3.5" /> {cm.wrong}
                          </span>
                          <span className="inline-flex items-center gap-1 text-emerald-700 font-bold">
                            <Check className="w-3.5 h-3.5" /> {cm.right}
                          </span>
                        </div>
                        <p className="text-xs text-slate-700">{cm.reason}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* 5. Diverse Practice Exercises */}
              <div className="card-surface p-6 sm:p-7 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-lg font-extrabold text-navy-900">
                      5. Bài tập vận dụng ({lessonQuestions.length} câu — Trắc nghiệm & Điền từ)
                    </h3>
                    <p className="text-xs text-slate-500">
                      Thứ tự câu hỏi và đáp án tự động đảo ngẫu nhiên mỗi lượt làm
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {submitted && (
                      <div className="px-3.5 py-1.5 rounded-xl bg-emerald-100 text-emerald-900 font-bold text-sm">
                        {lessonCorrectCount} / {lessonQuestions.length} đúng
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={() => regenerateLessonQuestions(activeLesson)}
                      className="btn-outline py-1.5 px-3 text-xs"
                    >
                      <Shuffle className="w-3.5 h-3.5" />
                      <span>Đảo câu mới</span>
                    </button>
                  </div>
                </div>

                {renderQuestionList(
                  lessonQuestions,
                  mcqAnswers,
                  setMcqAnswers,
                  fillAnswers,
                  setFillAnswers,
                  focusedFillId,
                  setFocusedFillId,
                  submitted,
                  false
                )}

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  {!submitted ? (
                    <button
                      type="button"
                      disabled={lessonAnsweredCount === 0}
                      onClick={handleSubmitPractice}
                      className="btn-primary text-sm"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>
                        Chấm điểm bài tập ({lessonAnsweredCount}/{lessonQuestions.length})
                      </span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => regenerateLessonQuestions(activeLesson)}
                      className="btn-secondary text-sm"
                    >
                      <RotateCcw className="w-4 h-4" />
                      <span>Làm lại & Trộn thứ tự</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
};
