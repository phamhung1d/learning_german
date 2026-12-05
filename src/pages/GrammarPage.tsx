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
} from 'lucide-react';
import { CEFRLevel } from '../types';
import { GRAMMAR_LESSONS } from '../data';
import { useProgress } from '../hooks/useProgress';
import { LevelBadge } from '../components/LevelBadge';
import { AudioButton } from '../components/AudioButton';

export const GrammarPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { progress, markModuleCompleted, setLastVisitedLesson } = useProgress();

  const [levelFilter, setLevelFilter] = useState<'ALL' | CEFRLevel>('ALL');
  const [searchText, setSearchText] = useState('');
  const [selectedId, setSelectedId] = useState<string>(
    searchParams.get('lesson') || GRAMMAR_LESSONS[0]?.id || ''
  );

  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    const qLesson = searchParams.get('lesson');
    if (qLesson && GRAMMAR_LESSONS.some((g) => g.id === qLesson)) {
      setSelectedId(qLesson);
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

  useEffect(() => {
    setAnswers({});
    setSubmitted(false);
    if (activeLesson) {
      setLastVisitedLesson(
        `Ngữ pháp: ${activeLesson.titleVi}`,
        'grammar',
        `/ngu-phap?lesson=${activeLesson.id}`
      );
    }
  }, [activeLesson?.id, setLastVisitedLesson]);

  const handleSelectLesson = (id: string) => {
    setSelectedId(id);
    setSearchParams({ lesson: id });
  };

  const handleSubmitPractice = () => {
    if (!activeLesson) return;
    setSubmitted(true);
    const correctCount = activeLesson.exercises.reduce((acc, ex) => {
      return acc + (answers[ex.id] === ex.correctIndex ? 1 : 0);
    }, 0);
    markModuleCompleted(
      'grammar',
      activeLesson.id,
      `Ngữ pháp: ${activeLesson.titleVi}`,
      `/ngu-phap?lesson=${activeLesson.id}`,
      `${correctCount}/${activeLesson.exercises.length}`
    );
  };

  const handleResetPractice = () => {
    setAnswers({});
    setSubmitted(false);
  };

  const correctCount = activeLesson
    ? activeLesson.exercises.reduce(
        (acc, ex) => acc + (answers[ex.id] === ex.correctIndex ? 1 : 0),
        0
      )
    : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="card-surface p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-navy-900">
            Ngữ pháp tiếng Đức A1 – A2 ({GRAMMAR_LESSONS.length} chuyên đề)
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Giải thích 100% bằng tiếng Việt dễ hiểu, kèm công thức, ví dụ phát âm, lỗi thường gặp và bài tập chấm điểm tự động.
          </p>
        </div>
        <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl self-start">
          {(['ALL', 'A1', 'A2'] as const).map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => setLevelFilter(lvl)}
              className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-all ${
                levelFilter === lvl
                  ? 'bg-navy-800 text-white shadow-sm'
                  : 'text-slate-600 hover:text-navy-900'
              }`}
            >
              {lvl === 'ALL' ? 'Tất cả' : `Ngữ pháp ${lvl}`}
            </button>
          ))}
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Left Sidebar Lesson List */}
        <div className="lg:col-span-4 card-surface p-4 space-y-3">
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
            {/* Lesson Banner */}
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

              {/* 3 & 4. Examples & Translations */}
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

              {/* 5. Common Mistakes */}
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

            {/* 6 & 7. Interactive Exercises + Answers & Explanations */}
            <div className="card-surface p-6 sm:p-7 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-lg font-extrabold text-navy-900">
                    5. Bài tập vận dụng & Giải thích đáp án
                  </h3>
                  <p className="text-xs text-slate-500">
                    Hoàn thành các câu bên dưới và nhấn Chấm điểm để lưu tiến độ
                  </p>
                </div>
                {submitted && (
                  <div className="px-3.5 py-1.5 rounded-xl bg-emerald-100 text-emerald-900 font-bold text-sm">
                    Kết quả: {correctCount} / {activeLesson.exercises.length} câu đúng
                  </div>
                )}
              </div>

              <div className="space-y-5">
                {activeLesson.exercises.map((q, qIdx) => {
                  const chosen = answers[q.id];
                  return (
                    <div
                      key={q.id}
                      className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3"
                    >
                      <p className="text-sm font-bold text-navy-900">
                        Câu {qIdx + 1}: {q.question}
                      </p>

                      <div className="grid sm:grid-cols-2 gap-2">
                        {q.options.map((opt, optIdx) => {
                          const isChosen = chosen === optIdx;
                          const isCorrect = q.correctIndex === optIdx;

                          let btnStyle =
                            'bg-white border-slate-200 text-slate-800 hover:border-navy-600';
                          if (submitted) {
                            if (isCorrect) {
                              btnStyle =
                                'bg-emerald-100 border-emerald-400 text-emerald-950 font-bold';
                            } else if (isChosen && !isCorrect) {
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
                              disabled={submitted}
                              onClick={() =>
                                setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
                              }
                              className={`text-left px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm transition-all ${btnStyle}`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>

                      {submitted && (
                        <div className="p-3 rounded-xl bg-white border border-slate-200 text-xs text-slate-700">
                          <strong className="text-navy-900">Giải thích: </strong>
                          {q.explanation}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                {!submitted ? (
                  <button
                    type="button"
                    disabled={
                      Object.keys(answers).length < activeLesson.exercises.length
                    }
                    onClick={handleSubmitPractice}
                    className="btn-primary text-sm"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>
                      Chấm điểm bài tập ({Object.keys(answers).length}/
                      {activeLesson.exercises.length})
                    </span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleResetPractice}
                    className="btn-secondary text-sm"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>Làm lại bài tập</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
};
