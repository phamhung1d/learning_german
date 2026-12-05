import React, { useMemo, useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  Search,
  Filter,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Layers,
  ClipboardCheck,
  X,
} from 'lucide-react';
import { CEFRLevel, PartOfSpeech } from '../types';
import { TOPICS, VOCABULARY } from '../data';
import { useProgress } from '../hooks/useProgress';
import { WordCard } from '../features/vocabulary/WordCard';
import { VoiceStatusBanner } from '../components/VoiceStatusBanner';

const ITEMS_PER_PAGE = 12;

type SortMode = 'topic' | 'az' | 'za';
type StatusFilter = 'all' | 'favorite' | 'mastered' | 'review' | 'unlearned';

export const VocabularyPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const {
    progress,
    toggleWordFavorite,
    toggleWordMastered,
    toggleWordReviewQueue,
  } = useProgress();

  const initialLevel = (searchParams.get('level') as CEFRLevel | null) || 'ALL';
  const initialTopic = searchParams.get('topic') || 'ALL';

  const [searchQuery, setSearchQuery] = useState('');
  const [levelFilter, setLevelFilter] = useState<'ALL' | CEFRLevel>(
    initialLevel === 'A1' || initialLevel === 'A2' ? initialLevel : 'ALL'
  );
  const [topicFilter, setTopicFilter] = useState<string>(initialTopic);
  const [posFilter, setPosFilter] = useState<'ALL' | PartOfSpeech>('ALL');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [sortMode, setSortMode] = useState<SortMode>('topic');
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    const qLevel = searchParams.get('level');
    const qTopic = searchParams.get('topic');
    if (qLevel === 'A1' || qLevel === 'A2') {
      setLevelFilter(qLevel);
    }
    if (qTopic) {
      setTopicFilter(qTopic);
      const foundTopic = TOPICS.find((t) => t.id === qTopic);
      if (foundTopic) setLevelFilter(foundTopic.level);
    }
  }, [searchParams]);

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, levelFilter, topicFilter, posFilter, statusFilter, sortMode]);

  const availableTopics = useMemo(() => {
    if (levelFilter === 'ALL') return TOPICS;
    return TOPICS.filter((t) => t.level === levelFilter);
  }, [levelFilter]);

  const topicMap = useMemo(() => {
    return Object.fromEntries(TOPICS.map((t) => [t.id, t]));
  }, []);

  const filteredWords = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const list = VOCABULARY.filter((w) => {
      if (levelFilter !== 'ALL' && w.level !== levelFilter) return false;
      if (topicFilter !== 'ALL' && w.topicId !== topicFilter) return false;
      if (posFilter !== 'ALL' && w.partOfSpeech !== posFilter) return false;

      const srs = progress.words[w.id];
      if (statusFilter === 'favorite' && !srs?.favorite) return false;
      if (statusFilter === 'mastered' && !srs?.mastered) return false;
      if (statusFilter === 'review' && !srs?.inReviewQueue) return false;
      if (statusFilter === 'unlearned' && srs?.learned) return false;

      if (q) {
        const fullDe = `${w.article ? w.article + ' ' : ''}${w.german}`.toLowerCase();
        const plainAsciiDe = fullDe
          .replace(/ä/g, 'ae')
          .replace(/ö/g, 'oe')
          .replace(/ü/g, 'ue')
          .replace(/ß/g, 'ss');
        const matchDe = fullDe.includes(q) || plainAsciiDe.includes(q);
        const matchVi = w.vietnamese.toLowerCase().includes(q);
        const matchEx = w.exampleDe.toLowerCase().includes(q);
        if (!matchDe && !matchVi && !matchEx) return false;
      }

      return true;
    });

    if (sortMode === 'az') {
      return [...list].sort((a, b) => a.german.localeCompare(b.german, 'de'));
    }
    if (sortMode === 'za') {
      return [...list].sort((a, b) => b.german.localeCompare(a.german, 'de'));
    }
    return list;
  }, [
    searchQuery,
    levelFilter,
    topicFilter,
    posFilter,
    statusFilter,
    sortMode,
    progress.words,
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredWords.length / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedWords = filteredWords.slice(
    (safePage - 1) * ITEMS_PER_PAGE,
    safePage * ITEMS_PER_PAGE
  );

  const selectedTopicObj = topicFilter !== 'ALL' ? topicMap[topicFilter] : undefined;

  const clearAllFilters = () => {
    setSearchQuery('');
    setLevelFilter('ALL');
    setTopicFilter('ALL');
    setPosFilter('ALL');
    setStatusFilter('all');
    setSortMode('topic');
    setSearchParams({});
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="card-surface p-6 sm:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-navy-900">
            Thư viện Từ vựng A1 – A2 ({VOCABULARY.length} từ)
          </h1>
          <p className="text-sm text-slate-600">
            34 chủ đề chuẩn giáo trình tiếng Đức với đầy đủ mạo từ der/die/das, số nhiều, bảng chia động từ Präsens và phát âm chuẩn.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to={
              topicFilter !== 'ALL'
                ? `/flashcard?topic=${topicFilter}`
                : levelFilter !== 'ALL'
                ? `/flashcard?level=${levelFilter}`
                : '/flashcard'
            }
            className="btn-primary text-sm"
          >
            <Layers className="w-4 h-4" />
            <span>Học Flashcard nhóm này</span>
          </Link>
          {topicFilter !== 'ALL' && (
            <Link
              to={`/kiem-tra?topic=${topicFilter}`}
              className="btn-secondary text-sm"
            >
              <ClipboardCheck className="w-4 h-4" />
              <span>Kiểm tra chủ đề này</span>
            </Link>
          )}
        </div>
      </div>

      <VoiceStatusBanner />

      {/* Search & Multi-Filter Panel */}
      <div className="card-surface p-5 space-y-4">
        <div className="grid md:grid-cols-12 gap-3">
          {/* Search Input */}
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm từ tiếng Đức (vd: Bahnhof, aepfel) hoặc nghĩa tiếng Việt..."
              className="w-full pl-10 pr-9 py-2.5 rounded-xl border border-slate-200 focus:border-navy-600 focus:ring-2 focus:ring-sky-100 outline-none text-sm"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Level Filter */}
          <div className="md:col-span-2">
            <select
              value={levelFilter}
              onChange={(e) => {
                const next = e.target.value as 'ALL' | CEFRLevel;
                setLevelFilter(next);
                setTopicFilter('ALL');
              }}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm font-medium bg-white"
            >
              <option value="ALL">Mọi trình độ (A1+A2)</option>
              <option value="A1">Trình độ A1 (18 chủ đề)</option>
              <option value="A2">Trình độ A2 (16 chủ đề)</option>
            </select>
          </div>

          {/* Topic Filter */}
          <div className="md:col-span-3">
            <select
              value={topicFilter}
              onChange={(e) => setTopicFilter(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm font-medium bg-white"
            >
              <option value="ALL">Tất cả chủ đề ({availableTopics.length})</option>
              {availableTopics.map((t) => (
                <option key={t.id} value={t.id}>
                  [{t.level}] {t.order}. {t.nameDe} – {t.nameVi}
                </option>
              ))}
            </select>
          </div>

          {/* Sort Mode */}
          <div className="md:col-span-2">
            <div className="relative">
              <ArrowUpDown className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                value={sortMode}
                onChange={(e) => setSortMode(e.target.value as SortMode)}
                className="w-full pl-8 pr-3 py-2.5 rounded-xl border border-slate-200 text-sm font-medium bg-white"
              >
                <option value="topic">Theo chủ đề</option>
                <option value="az">Bảng chữ cái A → Z</option>
                <option value="za">Bảng chữ cái Z → A</option>
              </select>
            </div>
          </div>
        </div>

        {/* Secondary Filter Pills: Part of Speech & Study Status */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 mr-1">
              <Filter className="w-3.5 h-3.5" /> Loại từ:
            </span>
            {(
              [
                ['ALL', 'Tất cả'],
                ['noun', 'Danh từ'],
                ['verb', 'Động từ'],
                ['adjective', 'Tính từ'],
                ['phrase', 'Cụm giao tiếp'],
                ['numeral', 'Số đếm'],
                ['adverb', 'Trạng từ'],
              ] as const
            ).map(([val, label]) => (
              <button
                key={val}
                type="button"
                onClick={() => setPosFilter(val as 'ALL' | PartOfSpeech)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                  posFilter === val
                    ? 'bg-navy-800 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                ['all', 'Mọi trạng thái'],
                ['unlearned', 'Chưa học'],
                ['mastered', 'Đã thuộc'],
                ['favorite', 'Yêu thích'],
                ['review', 'Cần ôn tập'],
              ] as const
            ).map(([val, label]) => (
              <button
                key={val}
                type="button"
                onClick={() => setStatusFilter(val)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
                  statusFilter === val
                    ? 'bg-amber-400 text-navy-950'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Topic Highlight Banner if a single topic is selected */}
      {selectedTopicObj && (
        <div className="rounded-2xl bg-sky-50 border border-sky-200/80 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-sky-700">
              Đang xem chủ đề {selectedTopicObj.level} #{selectedTopicObj.order}
            </div>
            <h2 className="text-lg font-extrabold text-navy-900">
              {selectedTopicObj.nameDe} – {selectedTopicObj.nameVi}
            </h2>
            <p className="text-xs text-slate-600">{selectedTopicObj.description}</p>
          </div>
          <button
            type="button"
            onClick={() => {
              setTopicFilter('ALL');
              setSearchParams({});
            }}
            className="btn-outline text-xs py-1.5 px-3 self-start sm:self-center"
          >
            Xem tất cả chủ đề
          </button>
        </div>
      )}

      {/* Results Count & Page Status */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-600">
        <div>
          Tìm thấy <strong className="text-navy-900">{filteredWords.length}</strong> từ vựng •
          Trang <strong className="text-navy-900">{safePage}</strong> / {totalPages}
        </div>
        {(searchQuery ||
          levelFilter !== 'ALL' ||
          topicFilter !== 'ALL' ||
          posFilter !== 'ALL' ||
          statusFilter !== 'all') && (
          <button
            type="button"
            onClick={clearAllFilters}
            className="text-rose-600 hover:text-rose-700 font-semibold self-start"
          >
            Xóa toàn bộ bộ lọc
          </button>
        )}
      </div>

      {/* Word Cards Grid */}
      {paginatedWords.length > 0 ? (
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
          {paginatedWords.map((word) => (
            <WordCard
              key={word.id}
              word={word}
              topic={topicMap[word.topicId]}
              srs={progress.words[word.id]}
              onToggleFavorite={toggleWordFavorite}
              onToggleMastered={toggleWordMastered}
              onToggleReview={toggleWordReviewQueue}
            />
          ))}
        </div>
      ) : (
        <div className="card-surface p-12 text-center space-y-3">
          <p className="text-lg font-bold text-navy-900">
            Không tìm thấy từ vựng phù hợp với bộ lọc hiện tại
          </p>
          <p className="text-sm text-slate-500">
            Hãy thử từ khóa khác hoặc đặt lại bộ lọc chủ đề / trạng thái.
          </p>
          <button
            type="button"
            onClick={clearAllFilters}
            className="btn-primary text-sm mt-2"
          >
            Hiển thị lại tất cả từ vựng
          </button>
        </div>
      )}

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="card-surface p-4 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            className="btn-outline text-xs py-2 px-3.5 disabled:opacity-40"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Trang trước</span>
          </button>

          <div className="flex flex-wrap items-center gap-1">
            {Array.from({ length: totalPages }, (_, i) => i + 1)
              .filter(
                (p) =>
                  p === 1 ||
                  p === totalPages ||
                  Math.abs(p - safePage) <= 2
              )
              .map((p, idx, arr) => {
                const prev = arr[idx - 1];
                const showEllipsis = prev !== undefined && p - prev > 1;
                return (
                  <React.Fragment key={p}>
                    {showEllipsis && (
                      <span className="px-1.5 text-slate-400 text-xs">…</span>
                    )}
                    <button
                      type="button"
                      onClick={() => setCurrentPage(p)}
                      className={`w-8 h-8 rounded-lg text-xs font-bold transition-all ${
                        p === safePage
                          ? 'bg-navy-800 text-white shadow-sm'
                          : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                      }`}
                    >
                      {p}
                    </button>
                  </React.Fragment>
                );
              })}
          </div>

          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            className="btn-outline text-xs py-2 px-3.5 disabled:opacity-40"
          >
            <span>Trang tiếp</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
};
