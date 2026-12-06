import React, { useState, useMemo, useEffect } from 'react';
import {
  BookOpenText,
  Eye,
  EyeOff,
  CheckCircle2,
  RotateCcw,
  Sparkles,
  Search,
  Languages,
  X,
} from 'lucide-react';
import { CEFRLevel, ReadingFormat, VocabWord } from '../types';
import { READING_PASSAGES, VOCABULARY, formatGermanDisplayWord } from '../data';
import { useProgress } from '../hooks/useProgress';
import { ArticleBadge, LevelBadge } from '../components/LevelBadge';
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

interface QuickLookupResult {
  clickedToken: string;
  german: string;
  vietnamese: string;
  article?: VocabWord['article'];
  plural?: string;
  pronunciation?: string;
  exampleDe?: string;
  found: boolean;
}

function lookupGermanToken(
  rawToken: string,
  passageNewWords: { word: string; meaning: string; note?: string }[]
): QuickLookupResult {
  const cleaned = rawToken.replace(/^[^A-Za-zÄÖÜäöüß]+|[^A-Za-zÄÖÜäöüß]+$/g, '');
  const lower = cleaned.toLowerCase();

  if (!lower) {
    return {
      clickedToken: rawToken,
      german: rawToken,
      vietnamese: '',
      found: false,
    };
  }

  // 1. Check passage glossary first
  const inGlossary = passageNewWords.find((nw) => {
    const parts = nw.word.toLowerCase().split(/\s+/);
    return parts.some((p) => p.replace(/[^a-zäöüß]/g, '') === lower);
  });
  if (inGlossary) {
    return {
      clickedToken: cleaned,
      german: inGlossary.word,
      vietnamese: inGlossary.meaning,
      found: true,
    };
  }

  // 2. Exact match in VOCABULARY (german, plural, or verb conjugation)
  const exact = VOCABULARY.find((w) => {
    if (w.german.toLowerCase() === lower) return true;
    if (w.plural && w.plural.toLowerCase().split(/\s+/).includes(lower)) return true;
    if (w.conjugation) {
      const vals = Object.values(w.conjugation).map((v) =>
        v.toLowerCase().split(/\s+/)[0]
      );
      if (vals.includes(lower)) return true;
    }
    return false;
  });

  if (exact) {
    return {
      clickedToken: cleaned,
      german: formatGermanDisplayWord(exact),
      vietnamese: exact.vietnamese,
      article: exact.article,
      plural: exact.plural,
      pronunciation: exact.pronunciation,
      exampleDe: exact.exampleDe,
      found: true,
    };
  }

  // 3. Light inflection stemming (-e, -en, -n, -s, -st, -t, -er, -es)
  const suffixes = ['en', 'er', 'es', 'st', 'e', 'n', 's', 't'];
  for (const suf of suffixes) {
    if (lower.length > suf.length + 2 && lower.endsWith(suf)) {
      const stem = lower.slice(0, -suf.length);
      const match = VOCABULARY.find(
        (w) =>
          w.german.toLowerCase() === stem ||
          w.german.toLowerCase() === stem + 'en' ||
          w.german.toLowerCase() === stem + 'e'
      );
      if (match) {
        return {
          clickedToken: cleaned,
          german: formatGermanDisplayWord(match),
          vietnamese: match.vietnamese,
          article: match.article,
          plural: match.plural,
          pronunciation: match.pronunciation,
          exampleDe: match.exampleDe,
          found: true,
        };
      }
    }
  }

  return {
    clickedToken: cleaned,
    german: cleaned,
    vietnamese:
      'Chưa có trong từ điển nội bộ — bạn có thể nghe phát âm từ này hoặc bấm "Dịch đoạn này" bên cạnh để xem ngữ cảnh.',
    found: false,
  };
}

export const ReadingPage: React.FC = () => {
  const { progress, markModuleCompleted, setLastVisitedLesson } = useProgress();

  const [levelFilter, setLevelFilter] = useState<'ALL' | CEFRLevel>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string>(READING_PASSAGES[0]?.id || '');

  const [showTranslation, setShowTranslation] = useState(false);
  const [revealedParagraphs, setRevealedParagraphs] = useState<Record<number, boolean>>({});
  const [lookupResult, setLookupResult] = useState<QuickLookupResult | null>(null);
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
    setRevealedParagraphs({});
    setLookupResult(null);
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
            Hỗ trợ <strong>chạm vào từng từ tiếng Đức để tra nghĩa ngay</strong>, dịch từng đoạn riêng lẻ và chấm điểm đọc hiểu tự động.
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
                        <span>Ẩn toàn bộ dịch</span>
                      </>
                    ) : (
                      <>
                        <Eye className="w-3.5 h-3.5" />
                        <span>Hiện toàn bộ dịch</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Click-to-Translate Quick Popup Banner */}
              {lookupResult ? (
                <div className="p-4 rounded-2xl bg-amber-50 border border-amber-300/90 flex items-start justify-between gap-3 shadow-xs">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Languages className="w-4 h-4 text-amber-700" />
                      <span className="text-sm font-extrabold text-navy-900">
                        {lookupResult.german}
                      </span>
                      {lookupResult.article && (
                        <ArticleBadge article={lookupResult.article} />
                      )}
                      {lookupResult.pronunciation && (
                        <span className="text-xs font-mono text-slate-500">
                          {lookupResult.pronunciation}
                        </span>
                      )}
                    </div>
                    <p
                      className={`text-xs sm:text-sm ${
                        lookupResult.found
                          ? 'font-bold text-sky-800'
                          : 'text-slate-600'
                      }`}
                    >
                      {lookupResult.vietnamese}
                    </p>
                    {lookupResult.plural && (
                      <p className="text-[11px] text-slate-600">
                        Số nhiều: <strong>{lookupResult.plural}</strong>
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <AudioButton text={lookupResult.german} size="sm" />
                    <button
                      type="button"
                      onClick={() => setLookupResult(null)}
                      className="p-1.5 rounded-lg hover:bg-amber-200/70 text-amber-900"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ) : (
                <div className="px-3.5 py-2 rounded-xl bg-sky-50/70 border border-sky-200/60 text-xs text-sky-900 flex items-center gap-2">
                  <Languages className="w-4 h-4 text-sky-600 shrink-0" />
                  <span>
                    Mẹo: <strong>Bấm trực tiếp vào bất kỳ từ tiếng Đức nào</strong> trong bài đọc bên dưới để tra nghĩa & nghe phát âm ngay lập tức!
                  </span>
                </div>
              )}

              {/* Passage Paragraphs with Clickable Words & Per-Paragraph Translation */}
              <div className="space-y-4 p-5 rounded-2xl bg-slate-50/90 border border-slate-200/80">
                {activePassage.contentDe.map((para, idx) => {
                  const isParaTranslated = showTranslation || Boolean(revealedParagraphs[idx]);
                  const tokens = para.split(/(\s+)/);

                  return (
                    <div key={idx} className="space-y-2 pb-3 last:pb-0 border-b last:border-b-0 border-slate-200/70">
                      <div className="flex items-start justify-between gap-3">
                        <p className="text-sm sm:text-base text-slate-800 leading-relaxed font-medium">
                          {tokens.map((tok, tIdx) => {
                            if (/^\s+$/.test(tok)) return tok;
                            return (
                              <span
                                key={tIdx}
                                onClick={() =>
                                  setLookupResult(
                                    lookupGermanToken(tok, activePassage.newWords)
                                  )
                                }
                                title="Bấm để tra nghĩa từ này"
                                className="hover:bg-amber-200/80 hover:text-navy-950 rounded px-0.5 cursor-pointer transition-colors"
                              >
                                {tok}
                              </span>
                            );
                          })}
                        </p>

                        {activePassage.translationVi[idx] && (
                          <button
                            type="button"
                            onClick={() =>
                              setRevealedParagraphs((prev) => ({
                                ...prev,
                                [idx]: !prev[idx],
                              }))
                            }
                            title="Dịch riêng đoạn này"
                            className={`shrink-0 px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-colors inline-flex items-center gap-1 ${
                              isParaTranslated
                                ? 'bg-sky-600 text-white border-sky-600'
                                : 'bg-white text-sky-700 border-sky-200 hover:bg-sky-50'
                            }`}
                          >
                            <Languages className="w-3 h-3" />
                            <span>{isParaTranslated ? 'Ẩn dịch' : 'Dịch'}</span>
                          </button>
                        )}
                      </div>

                      {isParaTranslated && activePassage.translationVi[idx] && (
                        <p className="text-xs sm:text-sm text-sky-900 bg-sky-50/90 px-3.5 py-2 rounded-xl border border-sky-200/60 whitespace-pre-line">
                          {activePassage.translationVi[idx]}
                        </p>
                      )}
                    </div>
                  );
                })}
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
