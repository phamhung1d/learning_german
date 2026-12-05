import React, { useState, useMemo, useEffect } from 'react';
import {
  CheckCircle2,
  RotateCcw,
  Sparkles,
  AlertCircle,
  BookOpen,
} from 'lucide-react';
import { CEFRLevel, MatchingCategory } from '../types';
import { MATCHING_EXERCISES } from '../data';
import { useProgress } from '../hooks/useProgress';
import { LevelBadge } from '../components/LevelBadge';
import { AudioButton } from '../components/AudioButton';

const CATEGORY_TABS: { value: 'ALL' | MatchingCategory; label: string }[] = [
  { value: 'ALL', label: 'Tất cả dạng nối' },
  { value: 'word_meaning', label: 'Từ Đức – Nghĩa Việt' },
  { value: 'word_image', label: 'Từ Đức – Hình ảnh' },
  { value: 'noun_article', label: 'Danh từ – Mạo từ' },
  { value: 'qa_pair', label: 'Câu hỏi – Trả lời' },
  { value: 'verb_conjugation', label: 'Động từ – Chia ngôi' },
  { value: 'antonym', label: 'Từ trái nghĩa' },
];

export const MatchingPage: React.FC = () => {
  const { progress, markModuleCompleted, setLastVisitedLesson } = useProgress();

  const [levelFilter, setLevelFilter] = useState<'ALL' | CEFRLevel>('ALL');
  const [catFilter, setCatFilter] = useState<'ALL' | MatchingCategory>('ALL');
  const [selectedId, setSelectedId] = useState<string>(MATCHING_EXERCISES[0]?.id || '');

  const [selectedLeftId, setSelectedLeftId] = useState<string | null>(null);
  const [selectedRightId, setSelectedRightId] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [wrongPairFlash, setWrongPairFlash] = useState<{
    leftId: string;
    rightId: string;
  } | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const [feedbackMsg, setFeedbackMsg] = useState<{
    type: 'ok' | 'err';
    text: string;
  } | null>(null);
  const [showExplanations, setShowExplanations] = useState(false);
  const [shuffledRightOrder, setShuffledRightOrder] = useState<string[]>([]);

  const filteredSets = useMemo(() => {
    return MATCHING_EXERCISES.filter((m) => {
      if (levelFilter !== 'ALL' && m.level !== levelFilter) return false;
      if (catFilter !== 'ALL' && m.category !== catFilter) return false;
      return true;
    });
  }, [levelFilter, catFilter]);

  const activeSet =
    filteredSets.find((m) => m.id === selectedId) || filteredSets[0];

  const shuffleRightColumn = (pairIds: string[]) => {
    const arr = [...pairIds];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    setShuffledRightOrder(arr);
  };

  useEffect(() => {
    if (!activeSet) return;
    setSelectedLeftId(null);
    setSelectedRightId(null);
    setMatchedIds([]);
    setMistakes(0);
    setFeedbackMsg(null);
    setShowExplanations(false);
    shuffleRightColumn(activeSet.pairs.map((p) => p.id));
    setLastVisitedLesson(
      `Luyện nối: ${activeSet.title}`,
      'matching',
      '/luyen-noi'
    );
  }, [activeSet?.id, setLastVisitedLesson]);

  const attemptMatch = (leftId: string, rightId: string) => {
    if (!activeSet) return;
    if (leftId === rightId) {
      const nextMatched = [...matchedIds, leftId];
      setMatchedIds(nextMatched);
      setSelectedLeftId(null);
      setSelectedRightId(null);
      const matchedPair = activeSet.pairs.find((p) => p.id === leftId);
      setFeedbackMsg({
        type: 'ok',
        text: `Chính xác! ${matchedPair?.left} ↔ ${matchedPair?.right}`,
      });

      if (nextMatched.length === activeSet.pairs.length) {
        const total = activeSet.pairs.length;
        const scorePct = Math.max(
          40,
          Math.round(((total * 2 - mistakes) / (total * 2)) * 100)
        );
        markModuleCompleted(
          'matching',
          activeSet.id,
          `Luyện nối: ${activeSet.title}`,
          '/luyen-noi',
          `${scorePct}%`
        );
        setShowExplanations(true);
      }
    } else {
      setMistakes((m) => m + 1);
      setWrongPairFlash({ leftId, rightId });
      setFeedbackMsg({
        type: 'err',
        text: 'Chưa khớp! Hãy kiểm tra lại mạo từ / nghĩa của cặp từ này.',
      });
      setTimeout(() => {
        setWrongPairFlash(null);
        setSelectedLeftId(null);
        setSelectedRightId(null);
      }, 550);
    }
  };

  const handleClickLeft = (id: string) => {
    if (matchedIds.includes(id)) return;
    setSelectedLeftId(id);
    if (selectedRightId) {
      attemptMatch(id, selectedRightId);
    }
  };

  const handleClickRight = (id: string) => {
    if (matchedIds.includes(id)) return;
    setSelectedRightId(id);
    if (selectedLeftId) {
      attemptMatch(selectedLeftId, id);
    }
  };

  const handleReset = () => {
    if (!activeSet) return;
    setSelectedLeftId(null);
    setSelectedRightId(null);
    setMatchedIds([]);
    setMistakes(0);
    setFeedbackMsg(null);
    setShowExplanations(false);
    shuffleRightColumn(activeSet.pairs.map((p) => p.id));
  };

  const rightPairs = useMemo(() => {
    if (!activeSet) return [];
    const map = new Map(activeSet.pairs.map((p) => [p.id, p]));
    return shuffledRightOrder
      .map((id) => map.get(id))
      .filter((p): p is NonNullable<typeof p> => Boolean(p));
  }, [activeSet, shuffledRightOrder]);

  const isAllMatched =
    activeSet !== undefined && matchedIds.length === activeSet.pairs.length;
  const computedScore = activeSet
    ? Math.max(
        0,
        Math.round(
          ((matchedIds.length * 2 - Math.min(matchedIds.length, mistakes)) /
            (activeSet.pairs.length * 2)) *
            100
        )
      )
    : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="card-surface p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-navy-900">
            Luyện nối tương tác – Zuordnen ({MATCHING_EXERCISES.length} bài)
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Chọn hai thẻ tương ứng hoặc kéo thả thẻ cột trái sang cột phải để ghép cặp chính xác.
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

      {/* Category Filter */}
      <div className="flex flex-wrap gap-2">
        {CATEGORY_TABS.map((t) => (
          <button
            key={t.value}
            type="button"
            onClick={() => setCatFilter(t.value)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all ${
              catFilter === t.value
                ? 'bg-navy-800 text-white shadow-sm'
                : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Exercise Selector */}
        <div className="lg:col-span-4 card-surface p-4 space-y-2 max-h-[580px] overflow-y-auto">
          {filteredSets.map((ex) => {
            const isSelected = activeSet?.id === ex.id;
            const isDone = progress.completedMatchingIds.includes(ex.id);
            return (
              <button
                key={ex.id}
                type="button"
                onClick={() => setSelectedId(ex.id)}
                className={`w-full text-left p-3.5 rounded-xl border transition-all flex items-start justify-between gap-2 ${
                  isSelected
                    ? 'bg-navy-900 text-white border-navy-900'
                    : 'bg-white hover:bg-slate-50 border-slate-200/80 text-slate-800'
                }`}
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        isSelected
                          ? 'bg-amber-400 text-navy-950'
                          : 'bg-sky-100 text-navy-800'
                      }`}
                    >
                      {ex.level}
                    </span>
                    <span
                      className={`text-[11px] font-medium ${
                        isSelected ? 'text-sky-200' : 'text-slate-500'
                      }`}
                    >
                      {ex.categoryLabel}
                    </span>
                  </div>
                  <div className="text-xs sm:text-sm font-bold">{ex.title}</div>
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

        {/* Matching Board */}
        {activeSet ? (
          <div className="lg:col-span-8 space-y-5">
            <div className="card-surface p-6 space-y-5">
              {/* Top Info & Score */}
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
                <div>
                  <div className="flex items-center gap-2">
                    <LevelBadge level={activeSet.level} />
                    <span className="text-xs font-bold text-sky-700">
                      {activeSet.categoryLabel}
                    </span>
                  </div>
                  <h2 className="text-xl font-extrabold text-navy-900 mt-1">
                    {activeSet.title}
                  </h2>
                  <p className="text-xs text-slate-600 mt-0.5">
                    {activeSet.instruction}
                  </p>
                </div>

                <div className="flex items-center gap-2.5 text-xs font-bold">
                  <span className="px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200">
                    Đã nối: {matchedIds.length}/{activeSet.pairs.length}
                  </span>
                  <span className="px-3 py-1.5 rounded-xl bg-rose-50 text-rose-700 border border-rose-200">
                    Sai: {mistakes}
                  </span>
                  {isAllMatched && (
                    <span className="px-3 py-1.5 rounded-xl bg-amber-100 text-amber-900 border border-amber-300">
                      Điểm: {Math.max(50, 100 - mistakes * 10)}/100
                    </span>
                  )}
                </div>
              </div>

              {/* Feedback Banner */}
              {feedbackMsg && (
                <div
                  className={`p-3 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-2 ${
                    feedbackMsg.type === 'ok'
                      ? 'bg-emerald-50 text-emerald-900 border border-emerald-200'
                      : 'bg-rose-50 text-rose-800 border border-rose-200'
                  }`}
                >
                  {feedbackMsg.type === 'ok' ? (
                    <Sparkles className="w-4 h-4 text-emerald-600 shrink-0" />
                  ) : (
                    <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  )}
                  <span>{feedbackMsg.text}</span>
                </div>
              )}

              {/* Two-Column Interactive Cards (Click OR Drag-and-Drop) */}
              <div className="grid sm:grid-cols-2 gap-4">
                {/* Left Column */}
                <div className="space-y-2.5">
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-400 px-1">
                    Cột A (Tiếng Đức)
                  </div>
                  {activeSet.pairs.map((p) => {
                    const isDone = matchedIds.includes(p.id);
                    const isSelected = selectedLeftId === p.id;
                    const isWrong = wrongPairFlash?.leftId === p.id;

                    return (
                      <div
                        key={p.id}
                        draggable={!isDone}
                        onDragStart={(e) => {
                          e.dataTransfer.setData('text/plain', p.id);
                          setSelectedLeftId(p.id);
                        }}
                        onClick={() => handleClickLeft(p.id)}
                        className={`p-3.5 rounded-xl border-2 transition-all flex items-center justify-between gap-2 select-none ${
                          isDone
                            ? 'bg-emerald-50 border-emerald-400 text-emerald-900 opacity-80 cursor-default'
                            : isWrong
                            ? 'bg-rose-100 border-rose-500 text-rose-900 animate-shake cursor-pointer'
                            : isSelected
                            ? 'bg-navy-900 border-navy-900 text-white shadow-md cursor-pointer'
                            : 'bg-white border-slate-200 hover:border-navy-600 text-navy-900 cursor-pointer'
                        }`}
                      >
                        <div>
                          <div className="text-sm font-bold">{p.left}</div>
                          {p.leftSub && (
                            <div
                              className={`text-[11px] ${
                                isSelected ? 'text-sky-200' : 'text-slate-500'
                              }`}
                            >
                              {p.leftSub}
                            </div>
                          )}
                        </div>
                        <AudioButton text={p.left.replace(/___/g, '')} size="sm" />
                      </div>
                    );
                  })}
                </div>

                {/* Right Column */}
                <div className="space-y-2.5">
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-400 px-1">
                    Cột B (Đáp án ghép nối)
                  </div>
                  {rightPairs.map((p) => {
                    const isDone = matchedIds.includes(p.id);
                    const isSelected = selectedRightId === p.id;
                    const isWrong = wrongPairFlash?.rightId === p.id;

                    return (
                      <div
                        key={p.id}
                        onDragOver={(e) => {
                          if (!isDone) e.preventDefault();
                        }}
                        onDrop={(e) => {
                          e.preventDefault();
                          if (isDone) return;
                          const draggedLeftId = e.dataTransfer.getData('text/plain');
                          if (draggedLeftId) {
                            attemptMatch(draggedLeftId, p.id);
                          }
                        }}
                        onClick={() => handleClickRight(p.id)}
                        className={`p-3.5 rounded-xl border-2 transition-all flex items-center gap-3 select-none min-h-[58px] ${
                          isDone
                            ? 'bg-emerald-50 border-emerald-400 text-emerald-900 opacity-80 cursor-default'
                            : isWrong
                            ? 'bg-rose-100 border-rose-500 text-rose-900 animate-shake cursor-pointer'
                            : isSelected
                            ? 'bg-sky-600 border-sky-600 text-white shadow-md cursor-pointer'
                            : 'bg-white border-slate-200 hover:border-sky-500 text-slate-800 cursor-pointer'
                        }`}
                      >
                        {p.rightVisual && (
                          <span className="text-2xl shrink-0">{p.rightVisual}</span>
                        )}
                        <span className="text-sm font-semibold">{p.right}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Controls: Check Explanations & Retry */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100">
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setShowExplanations((v) => !v)}
                    className="btn-primary text-sm"
                  >
                    <BookOpen className="w-4 h-4" />
                    <span>
                      {showExplanations
                        ? 'Ẩn kiểm tra & giải thích đáp án'
                        : `Kiểm tra & Xem giải thích (${computedScore}%)`}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={handleReset}
                    className="btn-outline text-sm"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>Làm lại (Trộn thẻ)</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Answer Key & Detailed Explanations */}
            {showExplanations && (
              <div className="card-surface p-6 space-y-4 border-emerald-200">
                <h3 className="text-base font-extrabold text-navy-900">
                  Bảng đáp án chuẩn & Giải thích chi tiết
                </h3>
                <div className="space-y-2.5">
                  {activeSet.pairs.map((p, idx) => (
                    <div
                      key={p.id}
                      className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1"
                    >
                      <div className="flex flex-wrap items-center gap-2 text-sm font-bold text-navy-900">
                        <span>
                          {idx + 1}. {p.left}
                        </span>
                        <span className="text-emerald-600">↔</span>
                        <span className="text-sky-700">
                          {p.rightVisual ? `${p.rightVisual} ` : ''}
                          {p.right}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600">{p.explanation}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : null}
      </div>
    </div>
  );
};
