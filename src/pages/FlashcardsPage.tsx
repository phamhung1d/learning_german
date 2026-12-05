import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  Shuffle,
  RotateCw,
  Check,
  X,
  SkipForward,
  Sparkles,
  Clock,
} from 'lucide-react';
import { CEFRLevel, VocabWord } from '../types';
import { TOPICS, VOCABULARY, formatGermanDisplayWord } from '../data';
import { useProgress } from '../hooks/useProgress';
import { AudioButton } from '../components/AudioButton';
import { ArticleBadge, LevelBadge, PosBadge } from '../components/LevelBadge';

export const FlashcardsPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const { progress, reviewFlashcard, getDueReviewWordIds } = useProgress();

  const initialMode = searchParams.get('mode') === 'due' ? 'due' : 'browse';
  const initialLevel = (searchParams.get('level') as CEFRLevel | null) || 'ALL';
  const initialTopic = searchParams.get('topic') || 'ALL';

  const [deckMode, setDeckMode] = useState<'browse' | 'due' | 'favorites'>(initialMode);
  const [levelFilter, setLevelFilter] = useState<'ALL' | CEFRLevel>(
    initialLevel === 'A1' || initialLevel === 'A2' ? initialLevel : 'ALL'
  );
  const [topicFilter, setTopicFilter] = useState<string>(initialTopic);
  const [shuffledOrder, setShuffledOrder] = useState<string[] | null>(null);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [sessionRemembered, setSessionRemembered] = useState(0);
  const [sessionForgot, setSessionForgot] = useState(0);
  const [repeatIds, setRepeatIds] = useState<string[]>([]);

  const dueIds = getDueReviewWordIds();
  const wordStates = Object.values(progress.words);
  const learnedCount = wordStates.filter((w) => w.learned).length;
  const masteredCount = wordStates.filter((w) => w.mastered).length;

  const baseDeck: VocabWord[] = useMemo(() => {
    let pool = VOCABULARY;

    if (deckMode === 'due') {
      const dueSet = new Set([...dueIds, ...repeatIds]);
      pool = VOCABULARY.filter((w) => dueSet.has(w.id));
    } else if (deckMode === 'favorites') {
      pool = VOCABULARY.filter((w) => progress.words[w.id]?.favorite);
    } else {
      if (levelFilter !== 'ALL') {
        pool = pool.filter((w) => w.level === levelFilter);
      }
      if (topicFilter !== 'ALL') {
        pool = pool.filter((w) => w.topicId === topicFilter);
      }
    }

    if (shuffledOrder) {
      const map = new Map(pool.map((w) => [w.id, w]));
      const ordered = shuffledOrder
        .map((id) => map.get(id))
        .filter((w): w is VocabWord => Boolean(w));
      const remaining = pool.filter((w) => !shuffledOrder.includes(w.id));
      return [...ordered, ...remaining];
    }

    // Prioritize words marked as forgot in this session at the end of deck
    if (repeatIds.length > 0 && deckMode === 'browse') {
      const extra = repeatIds
        .map((id) => pool.find((w) => w.id === id))
        .filter((w): w is VocabWord => Boolean(w));
      return [...pool, ...extra];
    }

    return pool;
  }, [
    deckMode,
    levelFilter,
    topicFilter,
    dueIds,
    repeatIds,
    shuffledOrder,
    progress.words,
  ]);

  useEffect(() => {
    setCurrentIndex(0);
    setIsFlipped(false);
    setShuffledOrder(null);
    setRepeatIds([]);
  }, [deckMode, levelFilter, topicFilter]);

  const safeIndex = baseDeck.length > 0 ? Math.min(currentIndex, baseDeck.length - 1) : 0;
  const currentCard = baseDeck[safeIndex];

  const handleNext = useCallback(() => {
    if (baseDeck.length === 0) return;
    setIsFlipped(false);
    setCurrentIndex((prev) => (prev + 1) % baseDeck.length);
  }, [baseDeck.length]);

  const handlePrev = useCallback(() => {
    if (baseDeck.length === 0) return;
    setIsFlipped(false);
    setCurrentIndex((prev) => (prev - 1 + baseDeck.length) % baseDeck.length);
  }, [baseDeck.length]);

  const handleShuffle = () => {
    const ids = baseDeck.map((w) => w.id);
    for (let i = ids.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [ids[i], ids[j]] = [ids[j], ids[i]];
    }
    setShuffledOrder(ids);
    setCurrentIndex(0);
    setIsFlipped(false);
  };

  const handleAnswer = (remembered: boolean) => {
    if (!currentCard) return;
    const label = formatGermanDisplayWord(currentCard);
    reviewFlashcard(currentCard.id, remembered, label);

    if (remembered) {
      setSessionRemembered((c) => c + 1);
      setRepeatIds((prev) => prev.filter((id) => id !== currentCard.id));
    } else {
      setSessionForgot((c) => c + 1);
      // Spaced repetition inside session: push unremembered card back to queue
      setRepeatIds((prev) =>
        prev.includes(currentCard.id) ? prev : [...prev, currentCard.id]
      );
    }

    setIsFlipped(false);
    // In "due" mode a remembered card leaves the deck, so the next card slides into the current index.
    const cardLeavesDeck = remembered && deckMode === 'due';
    if (cardLeavesDeck) {
      setCurrentIndex((prev) => (prev >= baseDeck.length - 1 ? 0 : prev));
    } else if (baseDeck.length > 1) {
      setCurrentIndex((prev) => (prev + 1) % baseDeck.length);
    }
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement) {
        return;
      }
      if (e.code === 'Space') {
        e.preventDefault();
        setIsFlipped((f) => !f);
      } else if (e.code === 'ArrowRight') {
        handleNext();
      } else if (e.code === 'ArrowLeft') {
        handlePrev();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleNext, handlePrev]);

  const availableTopics = useMemo(() => {
    if (levelFilter === 'ALL') return TOPICS;
    return TOPICS.filter((t) => t.level === levelFilter);
  }, [levelFilter]);

  const dueWordsPreview = VOCABULARY.filter((w) => dueIds.includes(w.id));

  return (
    <div className="space-y-6">
      {/* Top Header & SRS Stats */}
      <div className="card-surface p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-navy-900">
            Flashcard & Ôn tập ngắt quãng (Spaced Repetition)
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Từ chưa nhớ sẽ tự động quay lại thường xuyên; từ đã nhớ được giãn lịch ôn (1 → 3 → 7+ ngày).
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2.5 sm:w-auto w-full text-center">
          <div className="px-3.5 py-2.5 rounded-xl bg-sky-50 border border-sky-200/70">
            <div className="text-lg font-extrabold text-navy-900">{learnedCount}</div>
            <div className="text-[11px] text-slate-600 font-medium">Đã học</div>
          </div>
          <div className="px-3.5 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200/70">
            <div className="text-lg font-extrabold text-emerald-700">{masteredCount}</div>
            <div className="text-[11px] text-slate-600 font-medium">Đã thuộc</div>
          </div>
          <div className="px-3.5 py-2.5 rounded-xl bg-amber-50 border border-amber-200/70">
            <div className="text-lg font-extrabold text-amber-800">{dueIds.length}</div>
            <div className="text-[11px] text-slate-600 font-medium">Cần ôn hôm nay</div>
          </div>
        </div>
      </div>

      {/* Mode & Deck Selector */}
      <div className="card-surface p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setDeckMode('browse')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
              deckMode === 'browse'
                ? 'bg-navy-800 text-white shadow-sm'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            Học theo Chủ đề / Trình độ
          </button>
          <button
            type="button"
            onClick={() => setDeckMode('due')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all inline-flex items-center gap-1.5 ${
              deckMode === 'due'
                ? 'bg-amber-400 text-navy-950 shadow-sm'
                : 'bg-amber-50 text-amber-900 border border-amber-200 hover:bg-amber-100'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>Từ cần ôn hôm nay ({dueIds.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setDeckMode('favorites')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
              deckMode === 'favorites'
                ? 'bg-rose-600 text-white shadow-sm'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            Từ yêu thích
          </button>
        </div>

        {deckMode === 'browse' && (
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={levelFilter}
              onChange={(e) => {
                setLevelFilter(e.target.value as 'ALL' | CEFRLevel);
                setTopicFilter('ALL');
              }}
              className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold bg-white"
            >
              <option value="ALL">Cả A1 & A2</option>
              <option value="A1">Trình độ A1</option>
              <option value="A2">Trình độ A2</option>
            </select>

            <select
              value={topicFilter}
              onChange={(e) => setTopicFilter(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold bg-white max-w-xs"
            >
              <option value="ALL">Tất cả chủ đề ({availableTopics.length})</option>
              {availableTopics.map((t) => (
                <option key={t.id} value={t.id}>
                  [{t.level}] {t.nameDe} – {t.nameVi}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Main Interactive Flashcard Stage */}
      {currentCard ? (
        <div className="grid lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 space-y-4">
            {/* Progress & Shuffle Bar */}
            <div className="flex items-center justify-between text-xs font-semibold text-slate-600 px-1">
              <span>
                Thẻ <strong className="text-navy-900">{safeIndex + 1}</strong> /{' '}
                {baseDeck.length}
              </span>
              <div className="flex items-center gap-3">
                <span className="text-emerald-700">Đã nhớ phiên này: {sessionRemembered}</span>
                <span className="text-rose-600">Chưa nhớ: {sessionForgot}</span>
                <button
                  type="button"
                  onClick={handleShuffle}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-slate-200 hover:bg-slate-50 text-navy-800"
                >
                  <Shuffle className="w-3.5 h-3.5" />
                  <span>Trộn thẻ</span>
                </button>
              </div>
            </div>

            {/* 3D Flip Card */}
            <div
              onClick={() => setIsFlipped((f) => !f)}
              className="perspective-1000 cursor-pointer select-none"
            >
              <div
                className={`relative w-full min-h-[340px] sm:min-h-[380px] transition-transform duration-500 transform-style-3d ${
                  isFlipped ? 'rotate-y-180' : ''
                }`}
              >
                {/* FRONT FACE */}
                <div className="absolute inset-0 backface-hidden card-surface p-7 sm:p-10 flex flex-col justify-between border-2 border-slate-200/90">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <LevelBadge level={currentCard.level} size="md" />
                      <PosBadge pos={currentCard.partOfSpeech} />
                    </div>
                    <AudioButton
                      text={formatGermanDisplayWord(currentCard)}
                      label="Nghe phát âm"
                    />
                  </div>

                  <div className="text-center space-y-3 my-auto py-6">
                    {currentCard.emoji && (
                      <div className="text-5xl sm:text-6xl mb-2">{currentCard.emoji}</div>
                    )}
                    <h2 className="text-3xl sm:text-5xl font-extrabold text-navy-900 tracking-tight">
                      {currentCard.german}
                    </h2>
                    <p className="text-sm font-mono text-slate-500">
                      {currentCard.pronunciation}
                    </p>
                  </div>

                  <div className="flex items-center justify-center gap-2 text-xs font-semibold text-slate-400">
                    <RotateCw className="w-3.5 h-3.5" />
                    <span>Nhấn vào thẻ hoặc phím Space để lật xem nghĩa & mạo từ</span>
                  </div>
                </div>

                {/* BACK FACE */}
                <div className="absolute inset-0 backface-hidden rotate-y-180 card-surface p-7 sm:p-10 flex flex-col justify-between border-2 border-sky-300 bg-gradient-to-b from-white to-sky-50/40">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <ArticleBadge article={currentCard.article} />
                      <span className="text-sm font-bold text-navy-900">
                        {formatGermanDisplayWord(currentCard)}
                      </span>
                    </div>
                    <AudioButton
                      text={currentCard.exampleDe}
                      size="sm"
                      label="Nghe câu ví dụ"
                    />
                  </div>

                  <div className="space-y-4 my-auto py-3">
                    <div className="text-center">
                      <span className="text-xs uppercase tracking-wider text-slate-400 font-bold">
                        Nghĩa tiếng Việt
                      </span>
                      <h3 className="text-2xl sm:text-3xl font-extrabold text-sky-700 mt-1">
                        {currentCard.vietnamese}
                      </h3>
                    </div>

                    <div className="flex flex-wrap items-center justify-center gap-2 text-xs">
                      {currentCard.partOfSpeech === 'noun' && (
                        <>
                          <span className="px-3 py-1 rounded-lg bg-white border border-slate-200 font-semibold text-slate-700">
                            Mạo từ: <strong>{currentCard.article || '—'}</strong>
                          </span>
                          <span className="px-3 py-1 rounded-lg bg-white border border-slate-200 font-semibold text-slate-700">
                            Số nhiều: <strong>{currentCard.plural || '—'}</strong>
                          </span>
                        </>
                      )}
                      {currentCard.partOfSpeech === 'verb' && currentCard.conjugation && (
                        <span className="px-3 py-1 rounded-lg bg-white border border-slate-200 font-semibold text-slate-700">
                          er/sie/es: <strong>{currentCard.conjugation.erSieEs}</strong> • wir:{' '}
                          <strong>{currentCard.conjugation.wir}</strong>
                        </span>
                      )}
                      {currentCard.partOfSpeech === 'adjective' && currentCard.antonym && (
                        <span className="px-3 py-1 rounded-lg bg-amber-50 border border-amber-200 font-semibold text-amber-900">
                          Trái nghĩa: <strong>{currentCard.antonym}</strong>
                        </span>
                      )}
                    </div>

                    <div className="p-4 rounded-2xl bg-white border border-slate-200/90 space-y-1 text-center">
                      <p className="text-sm sm:text-base font-bold text-navy-900">
                        „{currentCard.exampleDe}“
                      </p>
                      <p className="text-xs sm:text-sm text-slate-600">
                        {currentCard.exampleVi}
                      </p>
                    </div>
                  </div>

                  <div className="text-center text-xs text-slate-400 font-medium">
                    Đánh giá mức độ nhớ bên dưới để cập nhật lịch Spaced Repetition
                  </div>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
              <button
                type="button"
                onClick={handlePrev}
                className="btn-outline py-3 text-xs sm:text-sm"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Từ trước</span>
              </button>

              <button
                type="button"
                onClick={() => handleAnswer(false)}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-xl font-bold text-xs sm:text-sm bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 transition-all"
              >
                <X className="w-4 h-4" />
                <span>Chưa nhớ</span>
              </button>

              <button
                type="button"
                onClick={() => handleAnswer(true)}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-xl font-bold text-xs sm:text-sm bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm transition-all"
              >
                <Check className="w-4 h-4" />
                <span>Đã nhớ</span>
              </button>

              <button
                type="button"
                onClick={handleNext}
                className="btn-outline py-3 text-xs sm:text-sm"
              >
                <SkipForward className="w-4 h-4" />
                <span>Bỏ qua</span>
              </button>

              <button
                type="button"
                onClick={handleNext}
                className="col-span-2 sm:col-span-1 btn-secondary py-3 text-xs sm:text-sm"
              >
                <span>Tiếp theo</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Right Sidebar: Today's Review Queue */}
          <div className="lg:col-span-4 card-surface p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-navy-900 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-500" />
                <span>Danh sách cần ôn hôm nay</span>
              </h3>
              <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-900">
                {dueWordsPreview.length}
              </span>
            </div>

            {dueWordsPreview.length > 0 ? (
              <div className="max-h-80 overflow-y-auto space-y-2 pr-1">
                {dueWordsPreview.slice(0, 20).map((w) => (
                  <div
                    key={w.id}
                    className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-xs"
                  >
                    <div>
                      <div className="font-bold text-navy-900">
                        {formatGermanDisplayWord(w)}
                      </div>
                      <div className="text-slate-500">{w.vietnamese}</div>
                    </div>
                    <AudioButton text={formatGermanDisplayWord(w)} size="sm" />
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500 leading-relaxed bg-slate-50 p-3.5 rounded-xl border border-slate-100">
                Hiện không có từ vựng nào đến hạn ôn. Khi bạn nhấn <strong>“Chưa nhớ”</strong> hoặc đến ngày hẹn Spaced Repetition, từ vựng sẽ tự động xuất hiện tại đây.
              </p>
            )}
          </div>
        </div>
      ) : (
        <div className="card-surface p-12 text-center space-y-3">
          <h3 className="text-lg font-bold text-navy-900">
            {deckMode === 'due'
              ? 'Bạn đã hoàn thành toàn bộ từ cần ôn tập hôm nay!'
              : 'Chưa có từ vựng nào trong danh sách này'}
          </h3>
          <p className="text-sm text-slate-500">
            Hãy chuyển sang chế độ “Học theo Chủ đề / Trình độ” để khám phá thêm các bộ thẻ mới.
          </p>
          <button
            type="button"
            onClick={() => setDeckMode('browse')}
            className="btn-primary text-sm mt-2"
          >
            Học bộ thẻ theo chủ đề
          </button>
        </div>
      )}
    </div>
  );
};
