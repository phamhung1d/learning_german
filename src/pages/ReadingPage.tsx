import React, { useState, useMemo, useEffect } from 'react';
import {
  BookOpenText,
  Eye,
  EyeOff,
  CheckCircle2,
  RotateCcw,
  Sparkles,
  Search,
} from 'lucide-react';
import { CEFRLevel, ReadingFormat } from '../types';
import { READING_PASSAGES } from '../data';
import { useProgress } from '../hooks/useProgress';
import { LevelBadge } from '../components/LevelBadge';
import { AudioButton } from '../components/AudioButton';

const FORMAT_LABELS: Record<ReadingFormat, string> = {
  article: 'Bài viết',
  email: 'Email',
  message: 'Tin nhắn',
  notice: 'Thông báo',
  ad: 'Quảng cáo',
  menu: 'Thực đơn',
  schedule: 'Lịch trình tàu xe',
  story: 'Câu chuyện ngắn',
};

export const ReadingPage: React.FC = () => {
  const { progress, markModuleCompleted, setLastVisitedLesson } = useProgress();

  const [levelFilter, setLevelFilter] = useState<'ALL' | CEFRLevel>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string>(READING_PASSAGES[0]?.id || '');

  const [showTranslation, setShowTranslation] = useState(false);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);

  const filteredPassages = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return READING_PASSAGES.filter((p) => {
      if (levelFilter !== 'ALL' && p.level !== levelFilter) return false;
      if (q) {
        return (
          p.titleDe.toLowerCase().includes(q) ||
          p.titleVi.toLowerCase().includes(q) ||
          p.theme.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [levelFilter, searchQuery]);

  const activePassage =
    filteredPassages.find((p) => p.id === selectedId) || filteredPassages[0];

  useEffect(() => {
    setShowTranslation(false);
    setAnswers({});
    setSubmitted(false);
    if (activePassage) {
      setLastVisitedLesson(
        `Luyện đọc: ${activePassage.titleVi}`,
        'reading',
        '/luyen-doc'
      );
    }
  }, [activePassage?.id, setLastVisitedLesson]);

  const handleSubmit = () => {
    if (!activePassage) return;
    setSubmitted(true);
    const score = activePassage.questions.reduce(
      (acc, q) => acc + (answers[q.id] === q.correctIndex ? 1 : 0),
      0
    );
    markModuleCompleted(
      'reading',
      activePassage.id,
      `Luyện đọc: ${activePassage.titleVi}`,
      '/luyen-doc',
      `${score}/${activePassage.questions.length}`
    );
  };

  const score = activePassage
    ? activePassage.questions.reduce(
        (acc, q) => acc + (answers[q.id] === q.correctIndex ? 1 : 0),
        0
      )
    : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="card-surface p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-navy-900">
            Luyện đọc hiểu – Lesen ({READING_PASSAGES.length} bài đọc)
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Đa dạng văn bản thực tế: Email, tin nhắn, thực đơn, lịch tàu xe, thông báo, quảng cáo kèm từ vựng mới và dịch song ngữ.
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
              {lvl === 'ALL' ? 'Tất cả' : `Trình độ ${lvl}`}
            </button>
          ))}
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Sidebar List */}
        <div className="lg:col-span-4 card-surface p-4 space-y-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm chủ đề bài đọc..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs outline-none focus:border-navy-600"
            />
          </div>

          <div className="max-h-[580px] overflow-y-auto space-y-2 pr-1">
            {filteredPassages.map((p) => {
              const isSelected = activePassage?.id === p.id;
              const isDone = progress.completedReadingIds.includes(p.id);

              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setSelectedId(p.id)}
                  className={`w-full text-left p-3.5 rounded-xl border transition-all flex items-start justify-between gap-2 ${
                    isSelected
                      ? 'bg-navy-900 text-white border-navy-900'
                      : 'bg-white hover:bg-slate-50 border-slate-200/80 text-slate-800'
                  }`}
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          isSelected
                            ? 'bg-amber-400 text-navy-950'
                            : 'bg-sky-100 text-navy-800'
                        }`}
                      >
                        {p.level}
                      </span>
                      <span
                        className={`text-[11px] font-medium ${
                          isSelected ? 'text-sky-200' : 'text-slate-500'
                        }`}
                      >
                        {p.theme} • {FORMAT_LABELS[p.format] || p.format}
                      </span>
                    </div>
                    <div className="text-xs sm:text-sm font-bold truncate">
                      {p.titleDe}
                    </div>
                    <div
                      className={`text-[11px] truncate ${
                        isSelected ? 'text-slate-300' : 'text-slate-500'
                      }`}
                    >
                      {p.titleVi}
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

        {/* Passage Content & Questions */}
        {activePassage ? (
          <div className="lg:col-span-8 space-y-6">
            {/* Reading Text Card */}
            <div className="card-surface p-6 sm:p-7 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <LevelBadge level={activePassage.level} />
                    <span className="px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-700 text-xs font-semibold">
                      {FORMAT_LABELS[activePassage.format] || activePassage.format}
                    </span>
                    <span className="text-xs font-semibold text-sky-700">
                      Chủ đề: {activePassage.theme}
                    </span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-navy-900 pt-1">
                    {activePassage.titleDe}
                  </h2>
                  <p className="text-sm text-slate-600">{activePassage.titleVi}</p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <AudioButton
                    text={activePassage.contentDe.join(' ')}
                    label="Nghe bài đọc"
                    size="sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowTranslation((v) => !v)}
                    className="btn-secondary py-1.5 px-3 text-xs"
                  >
                    {showTranslation ? (
                      <>
                        <EyeOff className="w-3.5 h-3.5" />
                        <span>Ẩn dịch tiếng Việt</span>
                      </>
                    ) : (
                      <>
                        <Eye className="w-3.5 h-3.5" />
                        <span>Hiện dịch tiếng Việt</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Passage Paragraphs */}
              <div className="space-y-3.5 p-5 rounded-2xl bg-slate-50/90 border border-slate-200/80">
                {activePassage.contentDe.map((para, idx) => (
                  <div key={idx} className="space-y-1.5">
                    <p className="text-sm sm:text-base text-slate-800 leading-relaxed font-medium whitespace-pre-line">
                      {para}
                    </p>
                    {showTranslation && activePassage.translationVi[idx] && (
                      <p className="text-xs sm:text-sm text-sky-800 bg-sky-50/90 px-3.5 py-2 rounded-xl border border-sky-200/60 whitespace-pre-line">
                        {activePassage.translationVi[idx]}
                      </p>
                    )}
                  </div>
                ))}
              </div>

              {/* Glossary / New Words */}
              <div className="space-y-2.5 pt-2">
                <h3 className="text-sm font-extrabold text-navy-900 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-amber-500" />
                  <span>Từ vựng mới trong bài ({activePassage.newWords.length} từ)</span>
                </h3>
                <div className="grid sm:grid-cols-2 gap-2.5">
                  {activePassage.newWords.map((nw, i) => (
                    <div
                      key={i}
                      className="p-3 rounded-xl bg-white border border-slate-200/80 flex items-center justify-between gap-2"
                    >
                      <div className="text-xs">
                        <span className="font-bold text-navy-900">{nw.word}</span>
                        <span className="text-slate-600"> — {nw.meaning}</span>
                        {nw.note && (
                          <span className="block text-[11px] text-slate-400">
                            {nw.note}
                          </span>
                        )}
                      </div>
                      <AudioButton text={nw.word} size="sm" />
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Comprehension Questions */}
            <div className="card-surface p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <BookOpenText className="w-5 h-5 text-emerald-600" />
                  <h3 className="text-lg font-extrabold text-navy-900">
                    Câu hỏi đọc hiểu ({activePassage.questions.length} câu)
                  </h3>
                </div>
                {submitted && (
                  <span className="px-3.5 py-1.5 rounded-xl bg-emerald-100 text-emerald-900 font-bold text-sm">
                    Đúng {score} / {activePassage.questions.length} câu
                  </span>
                )}
              </div>

              <div className="space-y-4">
                {activePassage.questions.map((q, idx) => {
                  const chosen = answers[q.id];
                  return (
                    <div
                      key={q.id}
                      className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3"
                    >
                      <p className="text-sm font-bold text-navy-900">
                        Câu {idx + 1}: {q.question}
                      </p>

                      <div className="grid sm:grid-cols-2 gap-2">
                        {q.options.map((opt, optIdx) => {
                          const isChosen = chosen === optIdx;
                          const isCorrect = q.correctIndex === optIdx;

                          let style =
                            'bg-white border-slate-200 text-slate-800 hover:border-navy-600';
                          if (submitted) {
                            if (isCorrect) {
                              style =
                                'bg-emerald-100 border-emerald-400 text-emerald-950 font-bold';
                            } else if (isChosen && !isCorrect) {
                              style =
                                'bg-rose-100 border-rose-400 text-rose-900 font-semibold';
                            }
                          } else if (isChosen) {
                            style =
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
                              className={`text-left px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm transition-all ${style}`}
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

              <div className="flex flex-wrap items-center gap-3">
                {!submitted ? (
                  <button
                    type="button"
                    disabled={
                      Object.keys(answers).length < activePassage.questions.length
                    }
                    onClick={handleSubmit}
                    className="btn-primary text-sm"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>
                      Kiểm tra đáp án ({Object.keys(answers).length}/
                      {activePassage.questions.length})
                    </span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setAnswers({});
                      setSubmitted(false);
                    }}
                    className="btn-secondary text-sm"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>Làm lại câu hỏi</span>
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
